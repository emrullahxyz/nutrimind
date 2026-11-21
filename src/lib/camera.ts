// ============================================================================
// Nutrimind — kamera yaşam döngüsü, barkoddan BAĞIMSIZ.
//
// NEDEN AYRI BİR DOSYA (bu bir yeniden düzenleme değil, bug düzeltmesi):
// Kamera açma mantığı `offScanner.ts`'te barkod dedektörüne KİLİTLİYDİ —
//   • eski `cameraScanSupported()` (off.ts, v0.30.8'de KALDIRILDI) üç koşul
//     istiyordu, İLKİ `BarcodeDetector`,
//   • `useOffScanner`'ın efekti de `if (!Ctor) { setScanning(false); return; }`
//     ile kamerayı hiç başlatmıyordu.
// `BarcodeDetector` iOS Safari'de YOK. Yemek fotoğrafı ve besin etiketi okuma ise
// barkoda hiç ihtiyaç duymuyor; ama o kilit yüzünden bu cihazlarda kamera HİÇ
// açılmıyordu — "kamera yemek tanıma yapamıyor" şikâyetinin yapısal sebebi buydu.
//
// Burada kamera (getUserMedia + <video>) tek başına ele alınıyor; barkod tarama
// ONUN ÜSTÜNDE opsiyonel bir katman (`useBarcodeDetection`). `useOffScanner`
// artık bu ikisinin bileşimi — `OffSearch`'ün gördüğü API değişmedi.
// ============================================================================
import { useCallback, useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { FOOD_BARCODE_FORMATS } from "./off";
import type { BarcodeDetectorLike } from "./off";
import {
  BARCODE_SCAN_INTERVAL_MS,
  FALLBACK_MAX_DIM,
  FALLBACK_SCAN_INTERVAL_MS,
  barcodeSupportSync,
  loadBarcodeDetector,
  markBarcodeCapability,
  nativeDetector,
} from "./barcode";
import { scanFrameSize, scanOnce } from "./barcodeScan";
import type { LastDetection } from "./barcodeScan";
import { barcodeDiag } from "./barcodeDiag";
import type { VisionMode } from "../types";
import i18n from "../i18n/i18n";
import {
  cameraDiag,
  summarizeDevices,
  summarizeSettings,
  truncateNote,
} from "./cameraDiag";

/**
 * CANLI kamera modları. "Galeri" bilerek burada YOK: o bir mod değil, bir eylem —
 * dosya seçiciyi açar ve seçim bitince kullanıcı yine içinde bulunduğu canlı moda
 * döner. Eskiden dördüncü bir "mod" gibi durması, "Food Label"a basınca da galeri
 * açılması bug'ıyla aynı kafa karışıklığının parçasıydı.
 */
export type ScanMode = "scan_food" | "barcode" | "food_label";

/** Tarama modu → görsel analiz istemi. `barcode` yerel dedektörle çalıştığı için
 *  AI'a hiç gitmez. Galeriden seçilen görsel de o anki modun istemini kullanır:
 *  etiket modundayken galeriden seçilen fotoğraf da etiket olarak okunur. */
export function visionModeFor(mode: ScanMode): VisionMode {
  return mode === "food_label" ? "food_label" : "food_photo";
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// --- Asist çerçevesi ----------------------------------------------------------

/**
 * Mod başına çerçeve geometrisi. `aspect` = genişlik / yükseklik.
 *
 * Çerçeve yalnızca dekor değil: yakalanan kare tam olarak buraya KIRPILIYOR
 * (`cropRectFor`). Model tüm sahne yerine sadece ilgili bölgeyi gördüğü için
 * etiket okuma belirgin biçimde iyileşiyor.
 */
const GUIDE_SPEC: Record<ScanMode, { widthPct: number; aspect: number }> = {
  // Barkod yatay bir şerittir; uzun-ince çerçeve kullanıcıyı doğru mesafeye zorlar.
  barcode: { widthPct: 0.86, aspect: 2.6 },
  // Besin değerleri tablosu neredeyse her zaman DİKEY bir liste.
  food_label: { widthPct: 0.74, aspect: 0.68 },
  // Tabak kare-ish bir alana daha iyi oturuyor.
  scan_food: { widthPct: 0.84, aspect: 1 },
};

/** Dikey çerçeve kısa ekranlarda taşmasın diye üst sınır. */
const MAX_HEIGHT_PCT = 0.62;

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(Math.max(v, lo), hi);
}

/**
 * Verilen görüntüleme alanı için asist çerçevesini (CSS pikseli, alanın kendi
 * koordinatlarında, ortalanmış) döner. Alan henüz ölçülmemişse (ilk render'da
 * 0×0) null — çağıran çerçeveyi çizmez.
 */
export function guideRectFor(mode: ScanMode, viewW: number, viewH: number): Rect | null {
  if (viewW <= 0 || viewH <= 0) return null;
  const spec = GUIDE_SPEC[mode];

  let width = viewW * spec.widthPct;
  let height = width / spec.aspect;

  const maxH = viewH * MAX_HEIGHT_PCT;
  if (height > maxH) {
    height = maxH;
    width = height * spec.aspect;
  }
  // Genişlik de taşmasın (çok dar ve kısa alanlarda olabilir).
  if (width > viewW) {
    width = viewW;
    height = width / spec.aspect;
  }

  return { x: (viewW - width) / 2, y: (viewH - height) / 2, width, height };
}

type PreviewFit = "cover" | "contain";

/** The full video rectangle in stage coordinates, including any overflow. */
export function previewRectFor(
  videoW: number,
  videoH: number,
  viewW: number,
  viewH: number,
  fit: PreviewFit,
): (Rect & { scale: number }) | null {
  if (videoW <= 0 || videoH <= 0 || viewW <= 0 || viewH <= 0) return null;
  const scale = fit === "contain"
    ? Math.min(viewW / videoW, viewH / videoH)
    : Math.max(viewW / videoW, viewH / videoH);
  const width = videoW * scale;
  const height = videoH * scale;
  return { x: (viewW - width) / 2, y: (viewH - height) / 2, width, height, scale };
}

/** Map the on-screen guide to source video pixels. */
export function cropRectFor(
  videoW: number,
  videoH: number,
  viewW: number,
  viewH: number,
  guide: Rect,
  fit: PreviewFit = "cover",
): Rect {
  const preview = previewRectFor(videoW, videoH, viewW, viewH, fit);
  if (!preview) {
    return { x: 0, y: 0, width: Math.max(1, videoW), height: Math.max(1, videoH) };
  }

  const { scale } = preview;
  const x = clamp((guide.x - preview.x) / scale, 0, Math.max(0, videoW - 1));
  const y = clamp((guide.y - preview.y) / scale, 0, Math.max(0, videoH - 1));
  const width = clamp(guide.width / scale, 1, videoW - x);
  const height = clamp(guide.height / scale, 1, videoH - y);

  return { x, y, width, height };
}

// --- Yetenek ------------------------------------------------------------------

/**
 * Kamera bu tarayıcıda açılabilir mi? `BarcodeDetector` ARANMAZ — yemek/etiket
 * çekimi ona ihtiyaç duymuyor, barkod yolu da artık wasm yedeğiyle çalışıyor
 * (bkz. `barcode.ts`).
 */
export interface CameraDeviceLike {
  deviceId: string;
  label: string;
  kind: string;
}

/**
 * Kamera yönü. `environment` = arkaya bakan (yemek/etiket/barkod için doğru
 * olan), `user` = öne bakan (kullanıcı çift dokunuşla geçebilir).
 */
export type CameraFacing = "environment" | "user";

/** Cihaz etiketleri yalnızca İZİNDEN SONRA dolar; bu eşlemeler tarayıcının
 *  verdiği DONANIM adı üzerinde çalışır, arayüz metni değil. */
// i18n-exempt: cihaz ETİKETİ eşlemesi (tarayıcının verdiği donanım adı), arayüz metni değil
const LABEL_FRONT_RE = /front|user|selfie|ön kamera/i;
// i18n-exempt: cihaz ETİKETİ eşlemesi (yardımcı lens adları)
const LABEL_BACK_RE = /back|rear|environment|arka/i;
// i18n-exempt: cihaz ETİKETİ eşlemesi (yardımcı lens adları)
const LABEL_AUX_RE =
  /ultra|wide[-\s]?angle|telephoto|\btele\b|zoom|depth|macro|monochrome|infrared|\bir\b/i;
const LABEL_EXPLICIT_AUX_RE = /ultra|telephoto|\btele\b|macro|depth|monochrome|infrared/i;
const LABEL_PRIMARY_REAR_RE = /\b(?:main|primary)\b|^(?:back|rear) camera$/i;

/** `camera2 3, facing back` → 3; indeks yoksa Infinity (iOS, masaüstü). */
function camera2Index(label: string): number {
  const m = /camera2\s+(\d+)/i.exec(label);
  return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
}

/**
 * Çok kameralı telefonlarda istenen yöndeki ANA kamerayı seçer.
 *
 * `facingMode: "environment"` yalnızca "arkaya bakan bir kamera" diyor; hangisi
 * olduğunu GARANTİ ETMİYOR. Cihaz ultra-geniş lensi verdiğinde iki şey birden
 * bozuluyor: ultra-geniş lensler genelde SABİT ODAKLI olduğu için yakın çekim
 * (besin etiketi) net çıkmıyor, ayrıca daha düşük çözünürlüklü oluyorlar.
 *
 * Eleme sırası: önce istenen yöne bakanlar, sonra arka için yardımcı lensler
 * (ultra-geniş, telefoto, derinlik, makro) atılır. Kalanlar arasında Android'in
 * "camera2 N, facing back" etiketindeki EN KÜÇÜK indeks seçilir — Camera2
 * API'sinde 0 numaralı arka kamera ana kameradır.
 */
export function pickCameraDeviceId(
  devices: CameraDeviceLike[],
  facing: CameraFacing = "environment",
): string | null {
  const inputs = devices.filter((d) => d.kind === "videoinput" && d.deviceId);
  if (inputs.length === 0) return null;
  // Etiketler yalnızca izin verildikten SONRA dolar. Boşken hangi lensin
  // hangisi olduğu bilinemez; yanlış kamerayı (ör. ön kamerayı) seçmektense
  // hiç dokunmamak doğru — çağıran KARARI kendi ölçümüyle verir (bkz.
  // `resolveCameraPick`; eskiden buradaki boş etiket, ikinci isteği
  // tamamen iptal ediyordu ve ön kamera öylece kalıyordu).
  if (inputs.every((d) => !d.label.trim())) return null;

  if (facing === "user") {
    const front = inputs.filter((d) => LABEL_FRONT_RE.test(d.label));
    return front[0]?.deviceId ?? (inputs.length === 1 ? inputs[0].deviceId : null);
  }

  const back = inputs.filter((d) => LABEL_BACK_RE.test(d.label));
  // Unknown/localized names do not prove direction. Let facingMode select it.
  if (back.length === 0) return inputs.length === 1 ? inputs[0].deviceId : null;

  const main = back.filter((d) => !LABEL_AUX_RE.test(d.label));
  const pool = main.length > 0 ? main : back;

  // `sort` kararlı: indeks yoksa (iOS, masaüstü) sıralama bozulmaz, ilki seçilir.
  return [...pool].sort((a, b) => camera2Index(a.label) - camera2Index(b.label))[0].deviceId;
}

/** Geriye dönük ad: yalnızca arka kamera. Testler ve çağıranlar bunu kullanır. */
export function pickBackCameraDeviceId(devices: CameraDeviceLike[]): string | null {
  return pickCameraDeviceId(devices, "environment");
}

// --- Yön kararı ---------------------------------------------------------------

export interface CameraSettingsLike {
  deviceId?: string;
  facingMode?: string;
  width?: number;
  height?: number;
}

export interface CameraPickInput {
  facing: CameraFacing;
  devices: CameraDeviceLike[] | null;
  settings: CameraSettingsLike | null;
  keepMatchingRear?: boolean;
}

export type CameraDecisionKind = "keep" | "retry-device" | "retry-facing";

export interface CameraDecision {
  kind: CameraDecisionKind;
  /** Yeniden istekte `deviceId: {exact}` olarak kullanılacak cihaz (varsa). */
  deviceId: string | null;
  reason: string;
  /** Ölçülebilen gerçek yön; ölçülemiyorsa null. */
  actualFacing: CameraFacing | null;
}

/**
 * ELDEKİ AKIŞIN hangi yöne baktığını söyler — "ne istediğimiz" değil, "ne
 * geldiği". İki kaynak sırayla denenir:
 *   1. `getSettings().facingMode` — varsa OTORİTE (tarayıcı kendi söylüyor),
 *   2. `getSettings().deviceId` + etiketli cihaz listesi — eşleştirme.
 * İkisi de yoksa `null`: "bilmiyoruz". iOS bazı sürümlerde deviceId'yi
 * vermiyor; bu yüzden bilinmezlik BİR HATA DEĞİL, ele alınması gereken bir
 * durumdur (eski kod bunu "dokunma" diye yorumlayıp ön kamerada kalıyordu).
 */
export function measuredFacing(
  settings: CameraSettingsLike | null | undefined,
  devices: CameraDeviceLike[] | null | undefined,
): CameraFacing | null {
  const raw = settings?.facingMode;
  if (raw === "environment" || raw === "user") return raw;

  const id = settings?.deviceId;
  if (!id || !devices) return null;
  const hit = devices.find((d) => d.kind === "videoinput" && d.deviceId === id);
  if (!hit || !hit.label.trim()) return null;
  if (LABEL_FRONT_RE.test(hit.label)) return "user";
  if (LABEL_BACK_RE.test(hit.label)) return "environment";
  return null;
}

/**
 * ÖLÇÜLMÜŞ ARİZA (iPhone, standalone): yemek/etiket taramasında ÖN kamera açıldı
 * ve arkaya geçmenin hiçbir yolu yoktu. İki mekanizma birden mümkündü ve ikisi
 * de burada kapatılır:
 *   M1 — `facingMode: {ideal: "environment"}` YUMUŞAK bir kısıt; tarayıcı ilk
 *        çağrıda yok sayıp varsayılanı (ön kamera) verebiliyor.
 *   M2 — eski kod ana-lens geçişini `if (pick && current && …)` ile korumuştu:
 *        `getSettings().deviceId` gelmeyen bir cihazda (iOS) bu kapı `false`
 *        oluyor ve geçiş HİÇ denenmiyordu. Yön "bilinmiyor" diye hiç
 *        dokunmamak, ön kamerada kalmak demekti.
 *
 * Karar kuralları:
 *   • ölçülen yön istenenle AYNI → `keep` (gereksiz durdur/başlat yok),
 *   • ölçülen yön FARKLI → hedef lens biliniyorsa ona geç (`retry-device`),
 *     bilinmiyorsa sert yön isteği (`retry-facing`),
 *   • ölçülemedi → hedef lens biliniyorsa ona geç, bilinmiyorsa sert yön isteği.
 * Çağıran lens geçişini ve gerekirse bir sert yön isteğini sınırlı dener.
 */
export function resolveCameraPick({
  facing,
  devices,
  settings,
  keepMatchingRear,
}: CameraPickInput): CameraDecision {
  const wanted = devices ? pickCameraDeviceId(devices, facing) : null;
  const actual = measuredFacing(settings, devices);
  const current = settings?.deviceId ?? null;

  if (actual === facing) {
    const known = current;
    // Yön aynı olması yetmez: ultra-geniş/telefoto/derinlik de "environment"
    // döner. Hedef lens biliniyorsa ve mevcut lens ondan farklıysa ana lense geç.
    if (!(keepMatchingRear && facing === "environment") && wanted && current && wanted !== current) {
      return {
        kind: "retry-device",
        deviceId: wanted,
        reason: `wrong-lens:${actual}`,
        actualFacing: actual,
      };
    }
    return { kind: "keep", deviceId: known, reason: "verified", actualFacing: actual };
  }

  if (actual !== null) {
    // Yanlış yöndeyiz: önce HEDEF LENSE geçmeyi dene, lens bilinmiyorsa sert yön.
    if (wanted && wanted !== current) {
      return { kind: "retry-device", deviceId: wanted, reason: `wrong-facing:${actual}`, actualFacing: actual };
    }
    return { kind: "retry-facing", deviceId: null, reason: `wrong-facing:${actual}`, actualFacing: actual };
  }

  // Ölçülemedi — iOS'un imzası. Hedef lens biliniyorsa ona geç.
  if (wanted && wanted !== current) {
    return { kind: "retry-device", deviceId: wanted, reason: "unverified", actualFacing: null };
  }
  if (wanted && wanted === current) {
    // İstediğimiz lens zaten açık; ölçemiyoruz ama yanlış olduğunu da bilmiyoruz.
    return { kind: "keep", deviceId: wanted, reason: "unverified-but-picked", actualFacing: null };
  }
  return { kind: "retry-facing", deviceId: null, reason: "unverified-no-device", actualFacing: null };
}

function resolveAndroidRearCamera(
  settings: CameraSettingsLike | null,
  devices: CameraDeviceLike[] | null,
  preferred: string | undefined,
  isAuxiliary: boolean,
): CameraDecision {
  const actualFacing = measuredFacing(settings, devices);
  if (preferred && actualFacing === null) {
    // The exact request for the previously verified lens succeeded.
    return { kind: "keep", deviceId: preferred, reason: "unverified-but-picked", actualFacing };
  }
  if (isAuxiliary && actualFacing === "environment") {
    const primary = devices?.find(({ kind, label, deviceId }) =>
      kind === "videoinput" && deviceId && deviceId !== settings?.deviceId &&
      LABEL_BACK_RE.test(label) && LABEL_PRIMARY_REAR_RE.test(label.trim()) &&
      !LABEL_EXPLICIT_AUX_RE.test(label),
    );
    if (primary) {
      return { kind: "retry-device", deviceId: primary.deviceId, reason: "auxiliary-lens", actualFacing };
    }
  }
  return resolveCameraPick({ facing: "environment", settings, devices, keepMatchingRear: true });
}

/**
 * Tanılama kaydı için kısıtın TEK SATIR özeti: "facingMode.ideal=environment",
 * "facingMode.exact=user", "deviceId.exact=ios-back", "default".
 * Rapor, arızanın hangi adımda olduğunu bu satırdan okur — tahmine yer bırakmaz.
 */
export function describeConstraints(constraints: MediaStreamConstraints | null | undefined): string {
  const v = constraints?.video;
  const dict = typeof v === "object" && v !== null ? (v as MediaTrackConstraints) : null;
  if (!dict) return "default";

  const params = (x: unknown): ConstrainDOMStringParameters | null =>
    typeof x === "object" && x !== null ? (x as ConstrainDOMStringParameters) : null;

  const mode = dict.facingMode;
  if (mode !== undefined) {
    const p = params(mode);
    if (p?.exact) return `facingMode.exact=${String(p.exact)}`;
    if (p?.ideal) return `facingMode.ideal=${String(p.ideal)}`;
    return `facingMode=${String(mode)}`;
  }

  const id = dict.deviceId;
  if (id !== undefined) {
    const p = params(id);
    return `deviceId.exact=${String(p?.exact ?? id)}`;
  }
  return "default";
}

export function cameraSupported(): boolean {
  const g = globalThis as unknown as {
    navigator?: { mediaDevices?: { getUserMedia?: unknown } };
    isSecureContext?: boolean;
  };
  if (typeof g.navigator?.mediaDevices?.getUserMedia !== "function") return false;
  return g.isSecureContext === true;
}

// --- Akış ---------------------------------------------------------------------

export interface UseCameraStreamResult {
  videoRef: MutableRefObject<HTMLVideoElement | null>;
  /** Akış bağlandı ve oynuyor — deklanşör ancak bundan sonra anlamlı. */
  ready: boolean;
  error: string | null;
  /** Kamerayı yeniden dener (izin reddi / geçici hata sonrası). Eskiden `cameraError`
   *  bir kez set edilince hiçbir yerde null'a dönmüyordu; tek bir başarısız deneme
   *  sheet kapanana kadar ekranda yapışık kalıyordu. */
  retry: () => void;
  /** Şu an aktif olan yön. */
  facing: CameraFacing;
  /** Ön/arka geçişi. Kamera değiştirmek YENİ bir akış ister (mobilde iki kamerayı
   *  aynı anda açmak reddediliyor), bu yüzden akış durdurulup yeniden kurulur. */
  switchCamera: () => void;
}

export interface UseCameraStreamOptions {
  /** Başlangıç yönü. Varsayılan `"environment"`: barkod/etiket/yemek çekimi
   *  arkaya bakan kamerayı ister. */
  facing?: CameraFacing;
  androidStandalone?: boolean;
}

// An origin-local override for a rear camera verified against the device's 1× view.
const ANDROID_REAR_CAMERA_KEY = "nutrimind:android-rear-camera";

function preferredAndroidRearCamera(): string | undefined {
  try {
    return window.localStorage?.getItem(ANDROID_REAR_CAMERA_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function forgetAndroidRearCamera(deviceId: string) {
  try {
    if (preferredAndroidRearCamera() === deviceId) window.localStorage.removeItem(ANDROID_REAR_CAMERA_KEY);
  } catch {
    // Storage can be blocked independently of camera permission.
  }
}

function playToFirstFrame(
  video: HTMLVideoElement,
  onFrame: () => void,
  onFailure: (note: string) => void,
): () => void {
  const supportsFrameCallback = typeof video.requestVideoFrameCallback === "function";
  let frameRequest: number | undefined;
  let finished = false;

  const cleanup = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timeout);
    if (frameRequest !== undefined) video.cancelVideoFrameCallback?.(frameRequest);
    if (!supportsFrameCallback) {
      video.removeEventListener("playing", checkPlayable);
      video.removeEventListener("loadeddata", checkPlayable);
    }
  };
  const acceptFrame = () => {
    if (finished) return;
    cleanup();
    onFrame();
  };
  const checkPlayable = () => {
    if (!supportsFrameCallback && !video.paused && video.readyState >= 2
      && video.videoWidth > 0 && video.videoHeight > 0) {
      acceptFrame();
    }
  };
  const fail = (note: string) => {
    if (finished) return;
    cleanup();
    onFailure(note);
  };
  const timeout = window.setTimeout(() => fail("first-frame-timeout"), 3000);
  if (supportsFrameCallback) {
    frameRequest = video.requestVideoFrameCallback(() => {
      frameRequest = undefined;
      acceptFrame();
    });
  } else {
    video.addEventListener("playing", checkPlayable);
    video.addEventListener("loadeddata", checkPlayable);
  }
  try {
    void video.play().then(checkPlayable, (e: unknown) => fail(truncateNote(e)));
  } catch (e) {
    fail(truncateNote(e));
  }
  return cleanup;
}

/**
 * `active` true olduğu sürece kamera akışı yaşar. Efektin temizliği HER çıkışta
 * (kapatma, mod değişimi, unmount) parçaları durdurur — açık kalan kamera gerçek
 * bir hatadır, telefonun ışığı yanık kalır.
 */
export function useCameraStream(
  active: boolean,
  options: UseCameraStreamOptions = {},
): UseCameraStreamResult {
  const androidStandalone = options.androidStandalone === true;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const initialFacing = options.facing ?? "environment";
  const [facing, setFacing] = useState<CameraFacing>(initialFacing);
  const retry = useCallback(() => {
    // Mount the video in the same render that schedules the next acquisition.
    if (androidStandalone) setError(null);
    setAttempt((a) => a + 1);
  }, [androidStandalone]);
  /** Yön başına ÇÖZÜLMÜŞ lens: ilk açılışta bir kez "yanlış lens mi?" bedelini
   *  ödüyoruz, sonraki açılışlar doğrudan doğru lensin `deviceId`'siyle başlar
   *  (kamera her açılışta iki kez durdurulup başlatılmaz). Geçersiz kalırsa
   *  istek hata verir ve girdi silinip akış sıfırdan çözülür. */
  const resolvedRef = useRef<Partial<Record<CameraFacing, string>>>({});
  const releaseAndroidPreview = useRef<(() => void) | null>(null);
  const switchCamera = useCallback(() => {
    if (androidStandalone) {
      releaseAndroidPreview.current?.();
      setReady(false);
      retry();
    }
    setFacing((f) => (f === "environment" ? "user" : "environment"));
  }, [androidStandalone, retry]);
  // Sayfa gizlenince async başlatma zinciri de abortsun: `stopped` gibi senkron
  // okunan bir bayrak — state olsa zincir yarıştan önce yeni değeri göremez.
  const hiddenRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    // Her yeni denemede eski hata silinir. Eskiden `cameraError` bir kez set
    // edilince hiçbir yerde null'a dönmüyordu: tek bir izin reddi, sonraki tüm
    // denemelerde ekranda yapışık kalıyordu.
    setError(null);
    // Efekt gizliyken de kurulabilir (ör. gizli sayfada retry): bayrağı o anki
    // gerçeğe senkronla — ilk koruma noktasındaki `document.hidden` kontrolünü
    // görmeden getUserMedia'ya girmemek için.
    hiddenRef.current = document.hidden;

    let stopped = false;
    let stream: MediaStream | null = null;
    let cancelFirstFrame: (() => void) | undefined;

    const release = () => {
      stopped = true;
      cancelFirstFrame?.();
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };

    // --- Kısıtlar ---------------------------------------------------------
    // ÇÖZÜNÜRLÜK İSTEMEK ŞART. İstenmediğinde tarayıcı düşük bir varsayılan
    // seçiyordu (Android'de sıklıkla 640x480) ve bu İKİ şeyi birden bozuyordu:
    //   1. Akış telefon ekranına büyütüldüğü için görüntü BULANIK,
    //   2. çerçeveye kırpılan bölge o küçük kareden alındığı için AI'a giden
    //      etiket okunamayacak kadar küçük gidiyordu ("bazen algılıyor bazen
    //      algılamıyor" şikâyetinin sebebi).
    // `ideal` desteklenmiyorsa HATA VERMEZ, tarayıcı en yakınını seçer.
    const RES = { width: { ideal: 2560 }, height: { ideal: 1440 } } as const;
    const byFacing = (f: CameraFacing, strict = false): MediaStreamConstraints => ({
      video: { facingMode: strict ? { exact: f } : { ideal: f }, ...RES },
    });
    const byDevice = (id: string): MediaStreamConstraints => ({
      video: { deviceId: { exact: id }, ...RES },
    });

    if (stopped || hiddenRef.current) return;
    if (androidStandalone) releaseAndroidPreview.current = release;
    const startedAt = androidStandalone ? performance.now() : 0;
    const keepMatchingRear = androidStandalone && facing === "environment";

    const devicesNow = async (): Promise<CameraDeviceLike[] | null> => {
      try {
        return (await navigator.mediaDevices.enumerateDevices?.()) ?? null;
      } catch {
        return null; // cihaz listesi yok — karar "bilinmiyor" üzerinden verilir
      }
    };
    const settingsOf = (s: MediaStream | null): CameraSettingsLike | null =>
      (s?.getVideoTracks?.()[0]?.getSettings?.() as CameraSettingsLike | undefined) ?? null;

    /** Kamerayı bırakır ve YENİ istekten önce kısa bir bekleme koyar: iOS akışı
     *  eşzamanlı bırakmıyor, hemen gelen ikinci istek reddedilebiliyor
     *  (`NotReadableError`) — "kamera bazen hiç açılmıyor" sınıfının kardeşi. */
    const stopAndSettle = async (s: MediaStream | null) => {
      if (!s) return;
      s.getTracks().forEach((t) => t.stop());
      await new Promise<void>((res) => window.setTimeout(res, 60));
    };

    let requestAttempt = 0;
    let used = byFacing(facing);
    let devices: CameraDeviceLike[] | null = null;
    let strictTried = false;
    let requestFailed = false;
    const acquire = async (constraints: MediaStreamConstraints) => {
      used = constraints;
      requestAttempt += 1;
      requestFailed = false;
      const video = constraints.video as MediaTrackConstraints;
      if (typeof video.facingMode === "object" && "exact" in video.facingMode) strictTried = true;
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e) {
        requestFailed = true;
        if (!stopped && !hiddenRef.current) {
          cameraDiag.record({
            facing, attempt: requestAttempt, requested: describeConstraints(used),
            result: "failed", got: "n/a", devices: summarizeDevices(devices), note: truncateNote(e),
          });
        }
        throw e;
      }
    };

    void (async () => {
      try {
        let preferred = keepMatchingRear ? preferredAndroidRearCamera() : undefined;
        const cached = preferred ?? resolvedRef.current[facing];
        try {
          stream = await acquire(cached ? byDevice(cached) : byFacing(facing));
        } catch (e) {
          if (stopped || hiddenRef.current) return;
          if (!cached) throw e;
          if (androidStandalone && (e as Error)?.name === "NotAllowedError") throw e;
          if (preferred && ["NotFoundError", "OverconstrainedError"].includes((e as Error)?.name)) {
            forgetAndroidRearCamera(preferred);
          }
          preferred = undefined;
          // Önbellekteki lens artık yok/değişmiş: girdiyi at, sıfırdan çöz.
          delete resolvedRef.current[facing];
          stream = await acquire(byFacing(facing));
        }
        if (stopped || hiddenRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          stream = null;
          return;
        }

        // İlk akış izni alır (etiketler ancak bundan sonra dolar), ardından
        // "gerçekten doğru lens mi?" sorusu ÖLÇÜLEREK cevaplanır.
        const isAuxiliary = keepMatchingRear && !preferred &&
          LABEL_EXPLICIT_AUX_RE.test(stream.getVideoTracks()[0]?.label ?? "");
        if (!keepMatchingRear || isAuxiliary || settingsOf(stream)?.facingMode !== "environment") {
          devices = await devicesNow();
        }
        if (androidStandalone && (stopped || hiddenRef.current)) return;
        let settings = settingsOf(stream);
        const decision = keepMatchingRear
          ? resolveAndroidRearCamera(settings, devices, preferred, isAuxiliary)
          : resolveCameraPick({ facing, devices, settings });
        if (preferred && decision.actualFacing === "user") forgetAndroidRearCamera(preferred);
        if (!androidStandalone || decision.kind !== "keep") {
          cameraDiag.record({
            facing,
            attempt: requestAttempt,
            requested: describeConstraints(used),
            result: decision.kind === "keep" ? "ok" : "retry",
            got: summarizeSettings(settings),
            devices: summarizeDevices(devices),
            note: decision.reason,
          });
        }
        if (decision.kind === "keep" && decision.deviceId) {
          resolvedRef.current[facing] = decision.deviceId;
        }

        if (decision.kind !== "keep" && !stopped && !hiddenRef.current) {
          // Bilinen hedef lense, bilinmiyorsa doğrudan sert yön isteğine geç.
          const next =
            decision.kind === "retry-device" && decision.deviceId
              ? byDevice(decision.deviceId)
              : byFacing(facing, true);
          const previous = stream;
          stream = null;
          await stopAndSettle(previous);
          if (stopped || hiddenRef.current) return;
          try {
            stream = await acquire(next);
          } catch {
            if (stopped || hiddenRef.current) return;
            stream = await acquire(byFacing(facing));
          }
          if (stopped || hiddenRef.current) {
            stream.getTracks().forEach((t) => t.stop());
            stream = null;
            return;
          }
          devices = await devicesNow();
          settings = settingsOf(stream);
          const settled = measuredFacing(settings, devices);
          const finalPick = resolveCameraPick({ facing, devices, settings, keepMatchingRear });
          if (finalPick.deviceId && finalPick.kind === "keep") {
            resolvedRef.current[facing] = finalPick.deviceId;
          }
          cameraDiag.record({
            facing,
            attempt: requestAttempt,
            requested: describeConstraints(used),
            // "Ok" demek için YÖN ÖLÇÜLMÜŞ olmalı; ölçülemeyen ama doğru lensle
            // açılan akış `unverified` olarak kaydedilir (uydurma yok).
            result: settled === facing ? "ok" : settled ? "failed" : "unverified",
            got: summarizeSettings(settings),
            devices: summarizeDevices(devices),
            note: finalPick.reason,
          });
        }

        const wrongFacing = () => {
          const actual = measuredFacing(settings, devices);
          return actual !== null && actual !== facing &&
            (devices?.filter((device) => device.kind === "videoinput").length ?? 0) > 1;
        };
        if (wrongFacing() && !strictTried) {
          const previous = stream;
          stream = null;
          await stopAndSettle(previous);
          if (stopped || hiddenRef.current) return;
          stream = await acquire(byFacing(facing, true));
          if (stopped || hiddenRef.current) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          devices = await devicesNow();
          settings = settingsOf(stream);
          const finalPick = resolveCameraPick({ facing, devices, settings, keepMatchingRear });
          if (finalPick.kind === "keep" && finalPick.deviceId) {
            resolvedRef.current[facing] = finalPick.deviceId;
          }
          cameraDiag.record({
            facing, attempt: requestAttempt, requested: describeConstraints(used),
            result: measuredFacing(settings, devices) === facing ? "ok" : wrongFacing() ? "failed" : "unverified",
            got: summarizeSettings(settings), devices: summarizeDevices(devices), note: finalPick.reason,
          });
        }
        if (wrongFacing()) {
          delete resolvedRef.current[facing];
          release();
          setError(i18n.t("camera.errFacing"));
          return;
        }

        const active = stream;
        if (stopped || hiddenRef.current || !active) {
          active?.getTracks().forEach((t) => t.stop());
          return;
        }

        if (androidStandalone) {
          const video = videoRef.current;
          if (!video) {
            release();
            return;
          }
          const track = active.getVideoTracks()[0];
          const current = () => !stopped && !hiddenRef.current && video.srcObject === active;
          const record = {
            facing, attempt: requestAttempt, requested: describeConstraints(used),
            got: summarizeSettings(settings), devices: summarizeDevices(devices),
          };
          video.srcObject = active;
          cancelFirstFrame = playToFirstFrame(video, () => {
            if (!current()) return;
            setReady(true);
            const firstFrameMs = Math.round(performance.now() - startedAt);
            const actual = measuredFacing(settings, devices);
            const zoom = (track?.getSettings?.() as { zoom?: number } | undefined)?.zoom;
            const zoomRange = (track?.getCapabilities?.() as {
              zoom?: { min?: number; max?: number };
            } | undefined)?.zoom;
            cameraDiag.record({
              ...record, result: actual === facing ? "ok" : "unverified",
              note: actual === facing ? "verified" : "unverified",
              preview: {
                firstFrameMs, stageWidth: video.clientWidth, stageHeight: video.clientHeight,
                videoWidth: video.videoWidth, videoHeight: video.videoHeight,
                zoom, zoomMin: zoomRange?.min, zoomMax: zoomRange?.max,
              },
            });
          }, (note) => {
            if (!current()) return;
            cameraDiag.record({ ...record, result: "failed", note });
            release();
            setError(i18n.t("camera.errNotStarted"));
          });
          // Keep the current resolution and start autofocus independently of playback.
          if (track && !stopped) {
            try {
              const constraints = track.getConstraints?.() ?? {};
              void track.applyConstraints({
                ...constraints,
                advanced: [...(constraints.advanced ?? []), { focusMode: "continuous" } as MediaTrackConstraintSet],
              }).catch(() => {});
            } catch {
              // Unsupported focus controls must not interrupt the preview.
            }
          }
          return;
        }

        // Sürekli otomatik odak. Bazı Android cihazlarda `getUserMedia` akışı
        // sabit odakla başlıyor; etiket gibi YAKIN çekimlerde görüntü net
        // olmuyor. Desteklenmeyen cihazda `applyConstraints` reddediyor —
        // sessizce yutuyoruz, kamera yine çalışır.
        const track = active.getVideoTracks()[0];
        if (track) {
          try {
            await track.applyConstraints({
              advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet],
            });
          } catch {
            /* cihaz desteklemiyor — sorun değil */
          }
        }
        if (stopped || hiddenRef.current) {
          active.getTracks().forEach((track) => track.stop());
          return;
        }

        const video = videoRef.current;
        if (!video) {
          release();
          return;
        }
        // muted + playsInline JSX tarafında: mobil tarayıcılar sessiz olmayan
        // videoyu kendiliğinden oynatmaz.
        video.srcObject = active;

        // Metadata gelmeden `play()` çağırmak bazı Android tarayıcılarında
        // reddediliyor — kameranın "bazen hiç açılmaması" bununla uyumlu.
        // Ölçüler gelene kadar bekliyoruz; `videoWidth` deklanşörün de ön koşulu.
        if (!video.videoWidth) {
          await new Promise<void>((res) => {
            const done = () => {
              video.removeEventListener("loadedmetadata", done);
              res();
            };
            video.addEventListener("loadedmetadata", done);
            // Olay hiç gelmezse takılı kalmayalım.
            window.setTimeout(done, 3000);
          });
        }
        if (stopped || hiddenRef.current) return;

        // `play()` reddi tek başına ölümcül değil: akış bağlı ve kare akıyor
        // olabilir. Kamerayı kapatmak yerine devam ediyoruz.
        try {
          await video.play();
        } catch {
          /* autoplay reddi — aşağıdaki videoWidth kontrolü asıl kararı verir */
        }
        if (stopped || hiddenRef.current) return;
        if (!video.videoWidth) {
          release();
          setError(i18n.t("camera.errNotStarted"));
          return;
        }
        setReady(true);
      } catch (e) {
        if (stopped || hiddenRef.current) return;
        if (!requestFailed) {
          cameraDiag.record({
            facing, attempt: requestAttempt, requested: describeConstraints(used), result: "failed",
            got: summarizeSettings(settingsOf(stream)), devices: summarizeDevices(devices), note: truncateNote(e),
          });
        }
        release();
        setError(i18n.t("camera.errOpen", { detail: String((e as Error)?.message ?? e) }));
      }
    })();

    return () => {
      if (androidStandalone) releaseAndroidPreview.current = null;
      setReady(false);
      release();
    };
    // `attempt` bilerek bağımlılıkta: "tekrar dene" tam olarak bu efekti yeniden kurar.
    // `facing` de öyle: çift dokunuş yönü değiştirir, akış yeniden kurulur.
  }, [active, androidStandalone, attempt, facing]);

  // Sayfa arka plana alınınca kamerayı durdur, geri gelince yeniden başlat.
  // Mobilde uygulama değiştirince kamera LED'inin yanık kalmasını önler.
  useEffect(() => {
    if (!active) return;

    const onVisibility = () => {
      if (document.hidden) {
        // Bayrağı senkron kur: halihazırda bağlı akışı durdururken, async
        // başlatma zinciri de (getUserMedia in-flight ise) bir sonraki koruma
        // noktasında abort eder — "LED yanık kaldı" hatasının kaçan penceresi.
        hiddenRef.current = true;
        if (releaseAndroidPreview.current) {
          releaseAndroidPreview.current();
        } else {
          const stream = videoRef.current?.srcObject as MediaStream | null;
          stream?.getTracks().forEach((t) => t.stop());
          if (videoRef.current) videoRef.current.srcObject = null;
        }
        setReady(false);
      } else {
        hiddenRef.current = false;
        retry();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [active, retry]);

  return { videoRef, ready, error, retry, facing, switchCamera };
}

// --- Barkod katmanı -----------------------------------------------------------

export interface UseBarcodeDetectionOptions {
  videoRef: MutableRefObject<HTMLVideoElement | null>;
  active: boolean;
  onDetected: (barcode: string) => void;
  discardStaleFrames?: boolean;
}

/**
 * Barkod katmanının durumu — arayüz bunu DOĞRUDAN gösterir. "Yetenek yok"
 * artık sessiz bir no-op DEĞİL, görünür bir durumdur (`unsupported`); aksi
 * hâlde iOS'ta kullanıcı "otomatik okunuyor" nabzını sonsuza kadar izliyordu.
 */
export type BarcodeDetectorStatus = "off" | "preparing" | "scanning" | "unsupported";

/**
 * Canlı `<video>` üzerinde barkod arar.
 *
 * v0.30.8'DE DEĞİŞEN İKİ ŞEY:
 *   1. OKUMA SONRASI DURMAZ. Eskiden ilk okumada interval kalıcı kapanıyordu ve
 *      efektin bağımlılığı değişmediği için bir daha kurulmuyordu → ilk okuma
 *      "ürün bulunamadı" ile biterse tarayıcı o oturum boyunca ölüydü. Artık
 *      aynı kod `REPEAT_SUPPRESS_MS` boyunca yutulur (OFF kotası korunur),
 *      FARKLI kod anında geçer (bkz. `barcodeScan.ts` — saf + testli karar).
 *   2. Yerli `BarcodeDetector` yoksa wasm yedeği yüklenir (`preparing`), bu
 *      yüzden durum döndürür. Kamera her koşulda AÇIK kalır.
 */
export function useBarcodeDetection({
  videoRef,
  active,
  onDetected,
  discardStaleFrames = false,
}: UseBarcodeDetectionOptions): { status: BarcodeDetectorStatus } {
  const onDetectedRef = useRef(onDetected);
  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  const [status, setStatus] = useState<BarcodeDetectorStatus>("off");
  /** Bastırma penceresi durumu — okuma iletilmese de yaşamaya devam eder ki
   *  aynı ürün arka arkaya OFF'a sorulmasın. */
  const lastRef = useRef<LastDetection | null>(null);

  useEffect(() => {
    if (!active) {
      setStatus("off");
      lastRef.current = null; // moddan çıkıp dönünce aynı ürün yeniden okunabilir
      return;
    }

    let stopped = false;
    let timer: number | null = null;
    /** Aynı anda tek kare: wasm çözümü bir kareden uzun sürebilir, birikmesin. */
    let inFlight = false;
    let canvas: HTMLCanvasElement | null = null;

    markBarcodeCapability();
    setStatus(barcodeSupportSync() === "native" ? "scanning" : "preparing");

    const stop = () => {
      stopped = true;
      if (timer !== null) window.clearInterval(timer);
      timer = null;
    };

    void (async () => {
      // Yerli varsa indirme yok; yoksa burada wasm iner ("preparing" gösterilir).
      const Ctor = await loadBarcodeDetector();
      if (stopped) return;
      if (!Ctor) {
        setStatus("unsupported");
        return;
      }
      const native = nativeDetector() !== null;

      let detector: BarcodeDetectorLike;
      try {
        // Desteklenmeyen biçim istemek Chrome'da fırlatır — kesişim alınır.
        const supported = (await Ctor.getSupportedFormats?.()) ?? null;
        const formats = supported
          ? FOOD_BARCODE_FORMATS.filter((f) => supported.includes(f))
          : [...FOOD_BARCODE_FORMATS];
        detector = new Ctor(formats.length > 0 ? { formats } : undefined);
      } catch (e) {
        barcodeDiag.record("capability", `detector-init-failed:${(e as Error)?.name ?? "Error"}`);
        setStatus("unsupported");
        return; // kamera yine de açık kalır
      }
      if (stopped) return;
      setStatus("scanning");

      timer = window.setInterval(() => {
        const video = videoRef.current;
        if (!video || stopped || inFlight) return;

        // Yedek yolda kare küçültülür: 2560x1440'ı her yarım saniyede wasm'a
        // vermek eski telefonlarda ısınma ve pil kaybı demekti. Kırpma yapılmaz
        // (barkod zaten çerçevenin içinde olur), yalnızca ölçek düşer.
        let source: CanvasImageSource = video;
        if (!native) {
          if (video.videoWidth === 0 || video.videoHeight === 0) return;
          const size = scanFrameSize(video.videoWidth, video.videoHeight, FALLBACK_MAX_DIM);
          if (size.width === 0 || size.height === 0) return;
          canvas ??= document.createElement("canvas");
          if (canvas.width !== size.width) canvas.width = size.width;
          if (canvas.height !== size.height) canvas.height = size.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(video, 0, 0, size.width, size.height);
          source = canvas;
        }

        inFlight = true;
        const stream = video.srcObject;
        const isCurrent = () => !discardStaleFrames ||
          (!stopped && videoRef.current === video && video.srcObject === stream);
        void scanOnce({
          detector,
          source,
          last: lastRef.current,
          now: Date.now(),
          onAttempt: () => barcodeDiag.record("detect", native ? "native" : "wasm"),
          onHit: (code) => { if (isCurrent()) barcodeDiag.record("hit", code); },
          onDetected: (code) => { if (isCurrent()) onDetectedRef.current(code); },
        })
          .then((result) => {
            if (isCurrent()) lastRef.current = result.last;
          })
          .finally(() => {
            inFlight = false;
          });
      }, native ? BARCODE_SCAN_INTERVAL_MS : FALLBACK_SCAN_INTERVAL_MS);
    })();

    return stop;
  }, [active, discardStaleFrames, videoRef]);

  return { status };
}
