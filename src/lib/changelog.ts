// Uygulama-içi changelog — istemcide statik veri, ağ çağrısı yok.
// İçerikler TR+EN çift dillidir (PL istenmedi); `dev` satırları repo dili Turkish.
// Yeni sürüm eklerken listeye başa ekle; `date` ISO `YYYY-MM-DD`.
export type ChangeLogUserType = "new" | "improved" | "fixed";

export interface ChangeLogVersion {
  version: string; // "0.29.0"
  date: string; // "2026-09-04"
  summary: { tr: string; en: string }; // kullanıcı-önemli 1-3 cümle
  items: { type: ChangeLogUserType; tr: string; en: string }[]; // tek tek kullanıcı görünen maddeler
  dev: string[]; // dev-level detay satırları (TR, repo dili)
}

export const CHANGELOG: ChangeLogVersion[] = [
  {
    version: "0.33.1",
    date: "2026-12-08",
    summary: {
      tr: "Ayarlar → Hedefler bölümünde günlük enerji ve makro hedeflerini yeniden hesaplayabilirsin.",
      en: "Recalculate your daily calorie and macro targets in Settings → Goals.",
    },
    items: [
      {
        type: "new",
        tr: "Yaş, boy, kilo ve alışılmış aktiviteye göre tahmini koruma enerjini gör. Kaydetmeden önce günlük hedefi ve makroları incele.",
        en: "See maintenance calories estimated from your age, height, weight, and usual activity. Review the daily target and macros before saving.",
      },
      {
        type: "improved",
        tr: "Hesaplanan hedefler alışılmış egzersizi içerir. Kaydedilen egzersiz kalorisi günlük kartta ayrıca görünür.",
        en: "Calculated targets account for usual exercise. Logged exercise calories appear separately on the daily card.",
      },
    ],
    dev: [],
  },
  {
    version: "0.33.0",
    date: "2026-11-21",
    summary: {
      tr: "Android’de Nutrimind’i ana ekrandan açtığında kamera önizlemesi daha çabuk geliyor ve görüntünün tamamı vizöre sığıyor.",
      en: "When you open Nutrimind from your Android home screen, the camera preview starts sooner and shows the full frame.",
    },
    items: [
      {
        type: "improved",
        tr: "Kamera ilk canlı kareyi odak ayarını beklemeden gösteriyor. Yemek ve etiket çerçevesi çekilen alanla eşleşiyor.",
        en: "The preview shows the first live frame while autofocus configures. The meal and label guides match the captured area.",
      },
      {
        type: "fixed",
        tr: "Kamera izninden sonra yeniden deneme çalışıyor. Ekran veya tarama modu değişince bitmemiş çekimler kapatılıyor.",
        en: "Retry works after granting camera access. Pending captures are discarded when the screen closes or the scan mode changes.",
      },
    ],
    dev: [],
  },
  {
    version: "0.32.9",
    date: "2026-11-21",
    summary: {
      tr: "Metinle veya fotoğrafla öğün eklerken Nutrimind artık bu işi yapabildiğini doğruladığı bir Gemini modelini seçiyor.",
      en: "When you add a meal from text or a photo, Nutrimind now chooses a Gemini model it has verified for that task.",
    },
    items: [
      {
        type: "improved",
        tr: "Yeni Gemini modelleri otomatik keşfediliyor ve metin ile görsel okuma için ayrı ayrı deneniyor.",
        en: "Nutrimind automatically discovers new Gemini models and tests their text and image capabilities separately.",
      },
      {
        type: "fixed",
        tr: "Bir model kotasına ulaşırsa veya yanıt vermezse, kalan sürede uygun başka bir model denenebiliyor.",
        en: "If a model reaches its quota or stops responding, Nutrimind can try another suitable model within the remaining time.",
      },
    ],
    dev: [],
  },
  {
    version: "0.32.8",
    date: "2026-11-16",
    summary: {
      tr: "İlerleme sekmesinde geçmiş öğünlerini arayabilirsin. Haftalar başlığının yanındaki arama simgesini açıp yazmaya başladığında, öğün adında veya içeriğinde eşleşme bulunan haftalar anında gösterilir.",
      en: "Search your past meals in the Progress tab. Open the search icon next to Weeks and start typing to instantly filter weeks by meal titles or ingredient names.",
    },
    items: [
      {
        type: "new",
        tr: "Geçmiş öğün araması tüm kayıtlı haftaları kapsar; haftalık toplamları değiştirmeden öğün başlıklarında ve besin içeriklerinde arama yapar.",
        en: "Meal history search covers all recorded weeks, matching meal titles and ingredient names without changing weekly totals.",
      },
      {
        type: "new",
        tr: "Arama alanı masaüstünde üzerine gelince, telefonda dokununca açılır. Klavye ve çevrimdışı kullanım desteklenir; detaylardan geri dönünce araman korunur.",
        en: "The search field opens on hover on desktop or with a tap on mobile. Keyboard and offline use are supported, and your search is kept when returning from details.",
      },
    ],
    dev: [],
  },
  {
    version: "0.32.7",
    date: "2026-11-11",
    summary: {
      tr: "Üstteki gün şeridinden yarını seçerek öğünlerini önceden planlayabilir, ekleyebilir, düzenleyebilir ve silebilirsin. Gün seçimi sırasında görünen gereksiz yatay kaydırma çubuğu da düzeltildi.",
      en: "Select tomorrow in the date strip to plan, add, edit and delete meals ahead of time. The unnecessary horizontal scrollbar appearing during date selection has also been fixed.",
    },
    items: [
      { type: "new", tr: "Yarının öğünleri gün şeridinden seçilip düzenlenebiliyor.", en: "Tomorrow's meals can be selected and edited from the date strip." },
      { type: "fixed", tr: "Seçilen günün vurgusu için kenar boşluğu ayrıldı; gün şeridindeki yatay kaydırma çubuğu gizlendi.", en: "Added space for the selected date highlight and hid the date strip's horizontal scrollbar." },
      { type: "fixed", tr: "nutrition_total alanındaki öğün toplamları artık doğrudan içe aktarılabiliyor; tarifin porsiyon sayısıyla çarpılmıyor.", en: "Meal totals in nutrition_total can now be imported directly, without multiplying by the recipe's serving count." },
    ],
    dev: [],
  },
  {
    version: "0.32.6",
    date: "2026-11-11",
    summary: {
      tr: "JSON içe aktarma daha fazla ChatGPT biçimini tanıyor. Öğün adı, besin değerleri ve malzeme bilgilerinin farklı alanlarda verilmesi artık destekleniyor.",
      en: "JSON import recognizes more ChatGPT formats, including alternative fields for meal names, nutrition and ingredient information.",
    },
    items: [{
      type: "improved",
      tr: "meal, nutrition_estimate, macros, meals ve foods gibi alanlar destekleniyor. Malzeme miktarları sözlük olarak verilse de öğünün toplam değerleri korunuyor.",
      en: "Fields such as meal, nutrition_estimate, macros, meals and foods are supported. Meal totals are preserved when ingredient quantities are supplied as a dictionary.",
    }],
    dev: [],
  },
  {
    version: "0.32.5",
    date: "2026-11-09",
    summary: {
      tr: "ChatGPT'den alınan porsiyon başına öğün JSON'ları artık doğrudan içe aktarılabiliyor. Tarifin porsiyon sayısı besin değerlerini çoğaltmıyor.",
      en: "Per-serving meal JSON from ChatGPT can now be imported directly. The recipe's serving count does not multiply the nutrition values.",
    },
    items: [
      {
        type: "fixed",
        tr: "per_serving, calories_kcal ve protein_g gibi alanlar destekleniyor; bir porsiyonun değerleri AI isteği yapılmadan alınıyor.",
        en: "Fields such as per_serving, calories_kcal and protein_g are supported, importing one serving without an AI request.",
      },
    ],
    dev: [],
  },
  {
    version: "0.32.4",
    date: "2026-11-09",
    summary: {
      tr: "Öğün JSON'unu mevcut analiz alanına yapıştırarak besin değerlerini doğrudan içe aktarabilirsin. Çevrimdışı da çalışır; kalemleri kaydetmeden önce düzenleyebilirsin.",
      en: "Paste meal JSON into the existing analysis field to import its nutrition values directly. It also works offline, and you can edit the items before saving.",
    },
    items: [
      {
        type: "new",
        tr: "JSON öğünleri ve kalem listeleri, verilen kalori ve gramaj korunarak içe aktarılır.",
        en: "Import JSON meals and item lists while preserving the supplied calories and gram amounts.",
      },
      {
        type: "improved",
        tr: "Malzemelerin besin değerleri eksikse öğün toplamı tek kalem olarak kullanılır ve açıklama gösterilir. Geçersiz ya da tutarsız JSON için düzeltme istenir.",
        en: "When ingredient nutrition is incomplete, the meal totals are used as one item with an explanation. Invalid or inconsistent JSON prompts a correction.",
      },
    ],
    dev: [],
  },
  {
    version: "0.32.3",
    date: "2026-11-03",
    summary: {
      tr: "Tarama ekranının yanlışlıkla ön kameraya geçmesine yol açabilen kamera seçimi düzeltildi. İstenen kamera açılamazsa yanlış görüntüyle devam etmek yerine yeniden deneme seçeneği gösteriliyor.",
      en: "Camera selection was corrected to prevent scans from unexpectedly switching to the front camera. If the requested camera cannot be opened, the scanner offers a retry instead of continuing with the wrong view.",
    },
    items: [
      {
        type: "fixed",
        tr: "Tanınmayan kamera adları artık yön tahmini için kullanılmıyor; doğrulanmış arka kamera gereksiz yere değiştirilmiyor.",
        en: "Unrecognized camera names are no longer used to guess direction, and a verified rear camera is not switched unnecessarily.",
      },
      {
        type: "fixed",
        tr: "Kamera yeniden denenirken yanlış yönle devam edilmesi ve tarama kapatıldıktan sonra yeniden kamera istenmesi önlendi.",
        en: "Camera retries no longer continue with a confirmed wrong-facing view or request another camera after scanning is closed.",
      },
    ],
    dev: [
      "Codex'in bilinmeyen etiketlerde yön tahmini yapmayan ve yalnız gözlenen deviceId'yi cache'leyen düzeltmeleri korundu. Son akış yanlış yöndeyse sınırlı exact-facing denemesi ve çoklu cihazda final yön kontrolü eklendi; tek webcam fallback'i korunuyor.",
      "Tanılama gerçek getUserMedia isteğini ve deneme sırasını kaydediyor. İptal edilmiş cached istek fallback başlatmıyor; odak kurulumu sırasında gizlenen sayfanın yerel akışı durduruluyor. Fake media exact kısıtlarını uyguluyor; karar, akış ve taklit regresyon testleri eklendi. Gerçek iPhone donanım doğrulaması yapılmadı.",
    ],
  },
  {
    version: "0.32.2",
    date: "2026-10-30",
    summary: {
      tr: "Kamera düzeltildi: çok mercekli telefonlarda taramayı açınca (barkod, yemek, etiket) artık ana kamera seçiliyor, ilk kare bulanık değil keskin geliyor. Yön değiştirme gerekmiyor.",
      en: "Camera fixed: on multi-camera phones, opening a scan (barcode, food, label) now picks the main camera, so the first frame is sharp instead of blurry. No need to flip back and forth.",
    },
    items: [
      {
        type: "fixed",
        tr: "Çok mercekli telefonlarda taramayı açınca yardımcı (ultra geniş gibi) lens seçilebiliyor, görüntü bulanık geliyordu. Artık ana kamera devreye giriyor.",
        en: "On multi-camera phones, opening a scan could pick an auxiliary lens (like ultra-wide), so the image looked blurry. The main camera is now used.",
      },
    ],
    dev: [
      "resolveCameraPick keep dali yalnizca YONU dogruluyordu (actual===facing) — ultra-genis/telefoto/derinlik de 'environment' dondurdugu icin yanlis lens 'keep' kalip bulanik goruntu sabitleniyordu. Keep dalina lens-kimlik sarti: `wanted` (pickCameraDeviceId'in aux elemesi + min camera2 indeksi ile sectigi ana lens) current'tan farkliysa retry-device. useCameraStream mevcut byDevice+stopAndSettle+resolvedRef cache'iyle ana lense gecip sonraki acilislari tek istekte keskin baslatir.",
    ],
  },
  {
    version: "0.32.1",
    date: "2026-10-18",
    summary: {
      tr: "Egzersiz ekranındaki birkaç sorun giderildi: ekran açıkken arkadaki sayfa artık kaymıyor, uzun aktivite adları kırpılmıyor, listenin dibinde yukarı kaydırmak kolay. Ayrıca Egzersiz Kütüphanesi'nden nereden girdiysen oraya dönüyorsun.",
      en: "Several issues in the exercise screen are fixed: the page behind no longer scrolls while it's open, long activity names are no longer clipped, and scrolling back up from the bottom of the list is easy. The Exercise Library also returns you to wherever you came from.",
    },
    items: [
      {
        type: "fixed",
        tr: "Egzersiz ekranı açıkken arkadaki sayfa kaydırılabiliyordu; artık kilitli.",
        en: "The page behind the exercise screen could still scroll while it was open; it's locked now.",
      },
      {
        type: "fixed",
        tr: 'Hazır aktivitelerin uzun isimleri kırpılıyor ve sağ üstteki "Kaldır" ile karışıyordu; artık tam okunuyor.',
        en: 'Long ready-made activity names were clipped and collided with the "Remove" button in the corner; they now read in full.',
      },
      {
        type: "fixed",
        tr: "Egzersiz listesinin en altına inince yukarı kaydırmak zorlaşıyordu; artık liste içinde rahatça kayıyor.",
        en: "Scrolling back up from the bottom of the exercise list was hard; the list now scrolls smoothly on its own.",
      },
      {
        type: "improved",
        tr: 'Egzersiz ekranındaki "+ Egzersiz ekle" ile kütüphaneye gittiğinde, "Tamam" ya da geri tuşu seni yeniden egzersiz ekranına döndürüyor — Ayarlar\'da bırakmıyor.',
        en: 'When you go to the library via "+ Add exercise", "Done" or the back button returns you to the exercise screen instead of leaving you in Settings.',
      },
    ],
    dev: [
      "ExerciseModal kendi overlay'ini elle kuruyordu (paylasilan <Modal> DEGIL) ve 8 kardes overlay'den sapmisti. Eklenen katmanlar (referans MealActionSheet.tsx): non-passive wheel+touchmove capture blocker (React 17+ touchmove/wheel'i passive kaydeder, onTouchMove.preventDefault etkisiz), scrim touch-none + overscroll-behavior:none, ic scroll overscroll-contain + min-h-0, useDialogFocus (Escape/Tab/odak) + role=dialog + aria-modal, kapatma X'ine aria-label.",
      "Kart tasmasi: preset kartinda isim sag ustteki Kaldir'i (ConfirmButton) ile cakisiyordu (olculen 35px, 360px ekranda). Yatay flex yerine dikey: ikon ust satir, isim tam genislikte alt satir -> 5 kartta da cakisma 0. min-h-0 BURADA BUG SEBEBI DEGIL (flex scroll container'da otomatik min-size 0, CSS Flexbox §4.5) — aile tutarliligi icin eklendi.",
      "Kapanista yarim state (pendingPick/pendingExercise/weightInput/kcalOverride/name) sifirlanir — modal `return null` ile gizlenir ama unmount OLMAZ, yoksa bir sonraki acilista geri gelirdi. Kilo artik O GUNUN olcumu olarak yazilir (exerciseWeight(config,date) o gunu okuyor; todayISO() bugune yaziyordu). Panel max-h 90vh -> 90dvh + pad-safe-b, z-50 -> z-[9999].",
      "Kutuphane donusu: App onExitExerciseLibrary'i YALNIZ settingsTarget==='exercise' iken ('+ Egzersiz ekle' yolu) bagliyor; Ayarlar menusunden girilirse prop verilmez, Geri Ayarlar'a doner. Donus tek history.back()/popstate yolundan (SettingsSheet.handlePopState, subViewRef+exitLibraryRef ile stale closure onlenir) — geçmiste sarkan girdi yok.",
    ],
  },
  {
    version: "0.32.0",
    date: "2026-10-18",
    summary: {
      tr: "Bir öğüne malzeme eklerken artık kendi hafızalı besinlerinden arayıp seçebiliyorsun; istersen kalorileri elle de girebilirsin. Egzersiz ekranı da yenilendi: hazır aktiviteler, süre soran akış ve vücut ağırlığına göre otomatik hesaplanan kalori.",
      en: "When adding an ingredient to a meal you can now search and pick from your own food memory, or type the calories by hand. The exercise screen is rebuilt too: ready-made activities, a duration step, and calories computed automatically from your body weight.",
    },
    items: [
      {
        type: "new",
        tr: "Öğüne malzeme eklemek için boş bir satır açılıyor ve hafızandaki besinlerin arasından arayıp seçebiliyorsun.",
        en: "Adding an ingredient to a meal now opens an empty row where you can search your food memory and pick from it.",
      },
      {
        type: "new",
        tr: 'Listedeki besinlerden biri sana uymuyorsa "Elle gir" diyerek adını ve kalorisini kendin yazabiliyorsun.',
        en: 'If none of the listed foods fits, tap "Enter manually" and enter the name and calories yourself.',
      },
      {
        type: "new",
        tr: "Egzersiz listesinde 13 hazır aktivite var (koşu, yürüyüş, bisiklet, yüzme, yoga vb.).",
        en: "The exercise list ships with 13 ready-made activities (running, walking, cycling, swimming, yoga, and more).",
      },
      {
        type: "improved",
        tr: 'Egzersiz ekranı artık "kaç dakka yaptın" diye soruyor; eskiden her aktivite için sabit bir süre vardı.',
        en: "The exercise screen now asks how many minutes you did, instead of a fixed duration per activity.",
      },
      {
        type: "improved",
        tr: "Yakılan kalori artık vücut ağırlığına göre otomatik hesaplanıyor; herkese aynı rakam yazılmıyor. Sonucu istediğin gibi elle düzeltebilirsin.",
        en: "Burned calories are now computed automatically from your body weight instead of one fixed number for everyone. You can still fine-tune the result by hand.",
      },
      {
        type: "new",
        tr: 'Ayarlar → Egzersiz Kütüphanesi\'nden kendi egzersizlerini ekleyebiliyor ve silebiliyorsun; eklediğin egzersizler artık Egzersiz ekranında "Senin Egzersizlerin" başlığı altında da çıkıyor — dokununca süreyi seçiyorsun, kalori o egzersize verdiğin MET ile hesaplanıyor.',
        en: 'You can add and remove your own exercises in Settings → Exercise Library — and they now show on the exercise screen under "My Exercises": tap one, pick the duration, and calories are computed from the MET you gave it.',
      },
      {
        type: "improved",
        tr: 'Egzersiz ekranındaki "+ Egzersiz ekle" seni doğrudan kütüphaneye götürüyor.',
        en: '"+ Add exercise" on the exercise screen takes you straight to the library.',
      },
      {
        type: "new",
        tr: 'Hazır aktivitelerden kullanmadıklarını kartın köşesindeki "Kaldır" ile listeden çıkarabilirsin (yanlışlıkla dokunmamak için onay ister). Kaldırdıklarını Ayarlar → Egzersiz Kütüphanesi\'ndeki "Kaldırılan şablonlar" bölümünden istediğin zaman geri getirebilirsin.',
        en: 'You can hide ready-made activities you don\'t use with the "Remove" button on the card corner (it asks for confirmation so you don\'t tap it by accident). Bring them back any time from "Removed templates" in Settings → Exercise Library.',
      },
    ],
    dev: [
      "Ogun malzeme secimi (NutritionSheet): pickerFor ile bos iskelet satir; dort dalli render (bos / secim ekrani / elle gir / dolu). Secim ekrani hafizadaki besinleri listeler; elle gir dalinda ad+kalori alanlari. Secim yapilmadan kaydet oncesi iskelet satir duser, ogun toplami degismez (draftLinesToItems kayit yolundan hesaplanir).",
      "BLOKLAYAN 1 (iki yuzey ayrismasi): TemplatePreview elle satiri icin setDraftGrams'i DOGRUDAN cagriyordu, NutritionSheet'te ise lineUpdateFor -> setManualAmount yolu kullaniliyordu. Ayni patlama (225 kcal elle satir; qty=1 -> 225, 10 -> 2250, 100 -> 22500) yalnizca sablon ekraninda canliydi. Duzeltme: TemplatePreview artik lineUpdateFor + isManualDraftLine'i ORTAK kullaniyor (kosul satır satir kopyalanmisti). draftGramHint'in 'scaled' dalindan cikan manualMeasured TERMESI kaldirildi — elle satirda makro artik hic olceklenmiyor, 'olceklandi' yazmak hatayi gorunur kilardi; makrosu dolu elle satir simdi sessiz kalir (uydurulmus geri bildirim de uydurmadir).",
      "Egzersiz kalorisi: src/lib/exercise.ts MET tablosu + burnedKcal(met x 3,5 x kg / 200 x dk). exerciseWeight kilo yoksa null doner; ExerciseModal bir kez sorar, cevabi config.weight'e yazar (asla varsayilan kilo uydurulmaz). Gecmis kayitlar donmus gercek oldugu icin kilo degisince yeniden hesaplanmaz.",
      "Egzersiz katalogu: config.exercise.catalog (CatalogEntry id/name/category/met). withCatalog config'i spread ile kopyalar, entries dokunulmadan tasinir (gunluk kayitlar korunur); ExerciseModal'daki existingExerciseConfig ise ters yonu (catalog korunur) korur — sunucu config.exercise satirini tamamen degistirdigi icin iki yon da sart. 13 gomulu preset config'e hic yazilmaz; kayda yazilan ad, dile bagimsiz nameKey'tir (gorunen ad cevirilir). Kullanici katalogu ExerciseSettings alt ekraninda yonetir.",
      "BLOKLAYAN 2 (katalog yaziliyordu, HICBIR YERDE okunmuyordu): grep parseCatalog -> yalniz ExerciseSettings (yazan yer) + testler. ExerciseModal onu hic import etmiyordu; ekran yalniz EXERCISE_PRESETS.map(...) ciziyordu, CatalogEntry.met burnedKcal'a hic girmiyordu. Duzeltme: ExerciseModal parseCatalog(config[EXERCISE_CONFIG_KEY]) okuyor ve gomulu preset'lerin ALTI 'Senin Egzersizlerin' grubu olarak ciziyor (tek izgara DEGIL: 'futbol maci' gomulu bir preset olarak da var, ayni izgarada hangisinin kullaniciya ait oldugu kaybolurdu; iki baslik Ayarlar'daki baslikla ayni kelimeleri kullanir). Bos katalogda bolum render edilmez. pendingPreset -> PendingPick tek tip: iki kaynak da ayni 'sure sec -> hesaplanan kalori -> kaydet' akisini kullanir, tek fark met'in katalogdan gelmesi. burnedKcal/resolveKcal opsiyonel met aldi (gecersiz met tabloya duser, uydurma yok).",
      "BLOKLAYAN 3 (tarih-bagimsiz kilo): exerciseWeight(config) latestEntry kullaniyordu = DAIMA bugunun son olcumu. DayView modali date={date} ile acar ve gecmis bir gun icin de acabiliyor; 1 Ekim'de 10 Ekim'de kayit yapilsaydi 10 Ekim'in kilosu 1 Ekim'e yazilirdi. exerciseWeight(config, date) imzasi + latestEntryBefore (weight.ts'te zaten vardi, sadece kullanilmamisti); oncelik sirasi: O GUNUN olcumu -> o gunden onceki en yakin olcum -> profil -> null. Bugun icin davranis degismedi.",
      "Uc yonde de config satiri korunur: egzersiz kaydi entries yazar (catalog korunur), katalog yazar (entries korunur), gizlenen sablon hiddenPresets yazar (ikisi de korunur). Gomulu preset gizleme: config.exercise.hiddenPresets = nameKey listesi; preset kodda kalir, kart kosesindeki Kaldir -> ConfirmButton iki adimli onay. Geri getirme ExerciseSettings'te.",
      "6 mevcut kategori disindaki aktiviteler 'custom' (MET 4.0) kovasina duser; yanlis kategori-MET eslesmesi yerine bilinen tablo kullanilir.",
      "Sure/kilo tasmasi: burnedKcal sonlu olmayan sonucu 0'a duser; parseDurationInput girdiyi MAX_DURATION_MIN=1440'a kirpar (MAX_WEIGHT_KG deseniyle simetrik). Number('1e308') sonlu ama carpim Infinity -> JSON stringify null -> sessiz kayit kaybi onlendi.",
      "Olu parseExerciseConfig kaldirildi (ExerciseModal + DayView yeni yollara baglandi).",
      "Tarayici dogrulamasi controller tarafindan yapilacak; sunucu tarafina (server/index.js) dokunulmadi.",
    ],
  },
  {
    version: "0.31.9",
    date: "2026-10-12",
    summary: {
      tr: "AI ile eklediğin kalemlerde miktar (gramaj) düzenlenebilir; miktarı değiştirince kalori ve besin değerleri o kalemin TABAN gramajına göre doğru oranlanıyor (ör. isimde 500g yazıyorsa 380 g girince 380/500). Taban gramaj alınamayan kalemlerde miktar alanı kilitli kalır. Fotoğrafla eklenen öğünlerde porsiyon tahmini otomatik geliyor.",
      en: "Quantity (grams) is editable on AI-added ingredients; changing it scales calories and macros correctly against the item's BASE grams (e.g. 380 g on a 500 g item = 380/500). When no base grams can be derived the amount field stays locked. Photo-added meals now include the AI's portion estimate automatically.",
    },
    items: [
      {
        type: "improved",
        tr: "AI ile eklenen kalemin gramajı düzenlenebilir — yazdığın miktara göre kalori/makrolar oranlanır.",
        en: "AI-added ingredient grams are editable — calories/macros scale with the amount you enter.",
      },
      {
        type: "fixed",
        tr: "AI ile eklenen kalemde gramajı değiştirince kalori/makrolar absürt çıkıyordu (100 yazınca ~19000 kcal). Artık kalemin taban gramajına göre oranlanıyor.",
        en: "Changing grams on an AI-added ingredient produced absurd calories/macros (typing 100 gave ~19000 kcal). Now it scales against the item's base grams.",
      },
      {
        type: "improved",
        tr: "Taban gramaj AI'ın porsiyon tahmininden ya da kalem adındaki '(500g)' gibi ifadeden alınır; ikisi de yoksa miktar alanı kilitli kalır.",
        en: "The base grams come from the AI's portion estimate or a '(500g)' note in the item name; if neither exists the amount field stays locked.",
      },
      {
        type: "fixed",
        tr: "Fotoğrafla (Yemek modu) eklenen kalemlerde miktar 'bilinmiyor' kilitli kalıyordu; artık porsiyon tahmini geliyor, değer düzenlenebilir.",
        en: "Photo-added (Food mode) ingredients used to stay locked as 'unknown amount'; the portion estimate now comes through and is editable.",
      },
    ],
    dev: [
      "server/ai.js metin/fotoğraf istemlerine baseAmount porsiyon kuralı eklendi; itemsToDraftLines tabani isimden cozer (parseGramFromName/resolveBaseGrams); grams>0 icin preserved=false; canEditGrams taban yoksa alani kilitler; setDraftGrams tabansiz dal artik taban UYDURMAZ (kismi-tus patlamasi cozuldu); MealForm baseAmount/grams'i items'a tasir.",
    ],
  },
  {
    version: "0.31.8",
    date: "2026-10-11",
    summary: {
      tr: "AI ile eklediğin öğünler artık kalem kalem kaydediliyor; kaydedilen öğüne dokununca malzemeler satır satır görünüyor ve düzenlenebiliyor. Fotoğrafla eklenen öğünler için de aynı.",
      en: "Meals you add with AI are now saved item by item; tap a saved meal and its ingredients show up line by line, editable. Same for photo-added meals.",
    },
    items: [
      {
        type: "fixed",
        tr: "AI çoklu besin döndürdüğünde ekranda kalem kalem görünüyordu ama kaydedilince tek kaleme (toplama) iniyordu. Artık kaydedilen öğüne dokununca malzemeler satır satır görünüyor ve düzenlenebiliyor.",
        en: "When AI returned several foods, they showed item by item on screen but collapsed into a single (summed) item once saved. Now tapping a saved meal shows its ingredients line by line, editable.",
      },
      {
        type: "improved",
        tr: "Fotoğrafla (Yemek modu) eklenen öğünler de kalem kalem kaydediliyor; onayladığın her kalem kayıtta korunuyor.",
        en: "Photo-added meals (Food mode) are saved item by item too; every item you confirm is preserved in the record.",
      },
      {
        type: "fixed",
        tr: "Bir şablon uygulandığında hafızanda olmayan kalemin adı kayboluyordu; artık adı korunuyor.",
        en: "Applying a template used to lose the name of any ingredient not in your memory; the name is now kept.",
      },
      {
        type: "improved",
        tr: "Günün toplam kalorisi ve makroları değişmiyor — yalnızca öğünün kalem kırılımı ekleniyor.",
        en: "Your day's total calories and macros stay the same — only the meal's item breakdown is added.",
      },
    ],
    dev: [
      "AI (serbest metin + fotoğraf) ogunleri artik MealPayload.items uzerinden kalem kalem saklaniyor; onceden UI'da kalem kalem gorunup kayitta tek toplama iniyordu. Kaydedilen ogun (NutritionSheet) items dalini satir satir gosterip duzenliyor.",
      "Sablon uygulaninca hafizada olmayan kalemin adi items yolu ile korunuyor; toplama dusme kaybi giderildi.",
      "Gun toplamlari (kcal/makro) items yolundan onceki ile ayni; yalnizca kirilim degisti.",
    ],
  },
  {
    version: "0.31.7",
    date: "2026-10-09",
    summary: {
      tr: "Öğün düzenleme ekranında artık her malzemenin kalorisi de görünüyor; ayrıca egzersizle yakılan kalori hedefe yansıyor ve çevrimdışıyken eklenen öğünler kaybolmuyor.",
      en: "The meal edit screen now shows each ingredient's calories too; burned exercise calories count toward your target again, and meals added while offline are no longer lost.",
    },
    items: [
      {
        type: "fixed",
        tr: "Bir öğeye tıklayınca açılan ekranda malzeme satırları yalnızca makroları (P/K/Y) gösteriyordu; artık her malzemenin kalorisi de yazıyor.",
        en: "In the screen that opens when you tap a meal, each ingredient row showed only macros (P/C/F); it now also shows the ingredient's calories.",
      },
      {
        type: "fixed",
        tr: "Egzersizle yakılan kalori günlük hedefe hiç yansımıyordu — kaydettiğin egzersizler görünmez kalıyordu. Artık yakılan kalori hedefinden düşülüyor.",
        en: "Burned exercise calories never counted toward your daily target — saved workouts were invisible. Burned calories are now subtracted from your target.",
      },
      {
        type: "fixed",
        tr: "Çevrimdışıyken (internet yokken) eklediğin bir öğün kaydedilmiyor, sessizce kayboluyordu. Artık kuyruğa alınıyor ve bağlantı gelince otomatik gönderiliyor.",
        en: "A meal you added while offline (no internet) wasn't saved and silently disappeared. It's now queued and sent automatically when you're back online.",
      },
    ],
    dev: [
      "BUG A1 (egzersiz kalorisi): DayView eski gun-basi anahtari (`exercise_${date}`) okurken ExerciseModal tek `exercise` anahtarina (`{entries}`) yaziyordu — goc yari kalmisti, burnedKcal daima 0. Yeni saf helper lib/exercise.ts burnedKcalFor(rawConfig, date) → parseExerciseEntries + exercisesFor; DayView ona baglandi.",
      "BUG A2 (offline ogun): MealForm/ScanSheet `setDayMeals`'ten ONCE ham fetchData() cagiriyordu; offline'da fetch firlayinca setDayMeals'e (offline-aware kuyruk yolu, data.tsx) hic ulasilmiyordu. Yeni saf helper lib/days.ts resolveWriteDays(offline, fetchDays, contextDays): offline -> context, online -> taze fetch, fetch hatasi -> context (cift-yazma tuzagi korunur).",
      'UI: NutritionSheet kalem satirindaki NutrientSummaryLine\'a kcal="inline" eklendi (TemplatePreview kalem satiriyla ayni gosterim).',
      "Temizlik (kullaniciya gorunmez): noUnusedLocals/noUnusedParameters tsconfig'e acildi (~15 dosyada olu import/degisken). Olu modul/fonksiyon silindi: Collapsible.tsx, mealBreakdown.ts(+test), format.ts->formatGrams/formatPercent/currentGreeting/greetingForHour, perfProbe.ts->resetLongTaskProbe, ai.ts->revokeAiConsent. Iki-yuzey tekrari lib/ingredientDraft.ts'e indirildi: aliasOfLine + sumLineNutrition (NutritionSheet + TemplatePreview kopyalari).",
      "Temizlik (kullaniciya gorunmez, ek): sayi animasyon hook'lari birlestirildi — useAnimatedNumber silindi, tek uygulama lib/useAnimatedValue (ease parametresiyle; HeroCalorieCard'in expo egrisi animation.ts'e easeOutExpo olarak tasindi). Kok tasarim prototipleri (support.js + iki .dc.html) docs/archive/prototypes'e tasindi. Tek-cagiranli formatTargetHitRate sarmalayicisi silindi (cagiranlar formatHitRatePct'e bagli).",
      "Ertelenen (follow-up): useSpring tek cagiranli (usePressSpring) — ayri primitif olarak birakildi. server/index.js guard'siz JSON.parse (getDays/getAliases) DONMUS dosya — ayrica bildirildi.",
    ],
  },
  {
    version: "0.31.6",
    date: "2026-10-09",
    summary: {
      tr: "Malzemeyi değiştirirken artık hafızandaki besinleri arayabilirsin; ayrıca cam temada açılır liste arkadaki yazıyla karışmıyor.",
      en: "You can now search your food memory when swapping an ingredient, and in the glass theme the dropdown no longer blends into the text behind it.",
    },
    items: [
      {
        type: "improved",
        tr: "Bir malzemeyi değiştirmek için hafızadaki besinler artık tek tek kaydırmak yerine aranarak bulunuyor. İsim, marka veya takma adla arayabilir, klavyeyle (↑↓, Enter, Esc) seçebilirsin.",
        en: "Swapping an ingredient no longer means scrolling through your whole memory — you can search it. Find by name, brand, or trigger and pick with the keyboard (↑↓, Enter, Esc).",
      },
      {
        type: "fixed",
        tr: "Cam (glass) temada malzeme seçme listesi arkadaki öğün satırlarıyla karışıyordu; menü artık okunur, koyu bir yüzeyde açılıyor.",
        en: "In the glass theme the ingredient picker blended into the meal rows behind it; the menu now opens on a legible, darker surface.",
      },
    ],
    dev: [
      "Iki yuzeydeki (NutritionSheet, TemplatePreview) swap <select>'i AliasPicker ile degistirildi — arama ad+marka+tetikleyici uzerinde (filterAliases), sonuclar rankAliases ile kullanım sikligina gore. AliasPicker'a opsiyonel autoFocus + onDismiss prop'lari eklendi; mevcut cagiranlar (MealForm, TemplatePreview 'ekle' yolu) etkilenmedi.",
      "Swap dugmesi picker ACIKKEN gizlenir (swapKey !== line.key) — toggle denemesi React olay sirasi yuzunden (mousedown dismiss -> re-render -> click yeni closure -> reac) yapisal olarak kirikti; vazgecme dis-tiklama/Escape onDismiss ile karsilaniyor.",
      "GLASS popover: [data-theme=glass] --popover 255 255 255@0.06 -> 25 26 34@0.9. bg-popover/NN alfa soneki glass'ta ise yaramaz (withAlpha companion -a degerini carpar, 0.06*0.98=0.059); opaklik ancak ucgu/a degistirilerek yukselir. TrendChart tooltip de bg-elevated-2/95 -> bg-popover. Velvet ve prefers-reduced-transparency bloklari degismedi.",
      "Kapi testi src/lib/themeSurfaces.test.ts: glass blogunda --popover koyu (r+g+b<200) + --popover-a>=0.5 oldugunu dogrular; beyaz-uclu+ dusuk-alfa regresyonunu engeller.",
    ],
  },
  {
    version: "0.31.5",
    date: "2026-10-08",
    summary: {
      tr: "Öğünleri birleştirince malzemeler kaybolmuyor: 3 malzemeli bir öğünle 2 malzemeli bir öğünü birleştirince tek öğünde 5 malzeme duruyor.",
      en: "Merging meals no longer loses their ingredients: combine a 3-ingredient meal with a 2-ingredient one and the single meal keeps all 5.",
    },
    items: [
      {
        type: "fixed",
        tr: "İki öğünü birleştirince malzeme kayıtları sessizce gidiyordu — birleşik öğünde malzeme satırı hiç kalmıyordu ve Düzenle tek kalem gösteriyordu. Artık malzemeler birleşiyor: 3 + 2 = 5, tek kalemli iki öğün birleşince 2.",
        en: "Merging two meals used to silently drop their ingredient records — the combined meal had no ingredient rows and Edit showed a single item. Ingredients now merge: 3 + 2 = 5, and two single-item meals give 2.",
      },
      {
        type: "fixed",
        tr: "Kaynaksız malzemelerin gramaj toplamı birleşince kaybolmuyor; artık ekleniyor.",
        en: "The combined weight of ingredients that aren't in your memory is no longer dropped when merging — it's added up.",
      },
    ],
    dev: [
      "YENI lib/mealActions.ts mergePayloads(selected, name): sources KATLANIR (flatMap), grams TOPLANIR, templateId BILEREK tasinmaz (iki sablondan gelemez), loggedAt/category en erken kaydtaki. DayView.handleMergeConfirm artik bunu cagiriyor; eskiden elle kurulan entry'ye sources/grams hic yazilmiyordu — birlesik ogun 0 kaleme iniyordu.",
      "grams sifira dusurse alan YAZILMAZ: 0, 'gramaj bilinmiyor' ile '0 gram'i ayirt etmez. Kaynaksiz ogun besini toplamda KALIR (sumMeals); mealToBasketSeed onu kalan olarak 'Ek Kalem' satiri yapar, yani kaybolma yok.",
      "Olcum (tarayici): API ile 3 kaynakli + 2 kaynakli ogun yazildi, UI'dan Birleştir -> GET sources 5 (150,50,30,100,60), kcal 445; sol tikta 5 MİKTAR alani, Düzenle 'Ogun Kalemleri (5)'. Not: nutrition kaynaklarla tutarsiz girilirse fark 'Ek Kalem' olarak korulur (L20) — bu bilincli davranis, 6. kalem degil.",
      "mealActions.test.ts: mergePayloads icin 9 senaryo (3+2=5, tek+tek=2, toplam, kaynaksiz, grams, templateId, en erken loggedAt, ad).",
    ],
  },
  {
    version: "0.31.4",
    date: "2026-10-08",
    summary: {
      tr: "Sağ tık → Düzenle artık öğünün malzeme kayıtlarını ve şablon bağlantısını silmiyor; ayrıca düzenleme ekranında malzemeler tek tek listeleniyor.",
      en: "Edit (from the meal menu) no longer wipes a meal's ingredient records or its template link, and the edit screen now lists each ingredient separately.",
    },
    items: [
      {
        type: "fixed",
        tr: 'Bir öğünü "Düzenle" ile açıp kaydettiğinde malzeme miktarları ve şablon bağlantısı sessizce siliniyordu. Sonradan öğüne tıklayınca malzeme satırları kaybolmuş oluyordu ve gramajı bir daha düzenleyemezdin. Artık kayıt bu alanları koruyor.',
        en: "Opening a meal with Edit and saving used to silently drop its ingredient amounts and template link. Tapping the meal afterwards showed no ingredient rows, and you could never adjust the amounts again. The save now keeps those fields.",
      },
      {
        type: "improved",
        tr: "Düzenleme ekranında malzemeler tek tek listeleniyor. Önce tek satırdı ve yalnızca toplamı değiştirebiliyordun; artık her malzemenin miktarını ayrı ayrı düzenleyebiliyorsun.",
        en: "The edit screen now lists each ingredient separately. It used to be a single row where you could only change the total; now you can adjust every ingredient's amount one by one.",
      },
      {
        type: "fixed",
        tr: "Malzeme adı boşken kaydedilen şablon listeden düşüyordu ve sonradan kaydettiğin başka bir şablon onu sunucudan siliyordu. Artık adı boş malzemeyle şablon kaydedilemiyor; kaydetme işlemi kayıtlı olanları olduğu gibi geri yazıyor.",
        en: "A template saved with an unnamed ingredient used to disappear from the list, and the next template you saved would delete it from the server. You can no longer save a template with an unnamed ingredient, and saving now writes back everything already stored.",
      },
      {
        type: "fixed",
        tr: 'Bir malzemeye özel birim (örneğin 150 g\'lık 1 paket) ekleyip o birimle öğün girince miktar "1 g" görünüyordu. Artık kendi birimiyle görünüyor.',
        en: 'Adding a custom unit to an ingredient (say a 150 g pack) and logging a meal with it used to show "1 g". It now shows the unit you picked.',
      },
    ],
    dev: [
      "MealForm.save: elle kurulan `entry` yerine MealItem + toPayload([...])[0]. templateId/grams/sources/loggedAt artik tek yazim yolunda (NutritionSheet ile ayni); types.ts'deki 'dort uc' şartina MealForm da dahil oldu. `sources` bilerek DESTRUCTURE edilir — kosullu yayilim `undefined`'da eski kaynagi geri getirirdi (NutritionSheet'teki 'sources DAImA yazilir' yorumundaki tuzak).",
      "TASINMA: mealDraftLines + unattributedNutrition NutritionSheet.tsx'ten lib/ingredientDraft.ts'e tasindi ve export edildi (MealForm da kullansin diye). isAmountLocked'in 'kilit kodu olu' bakim notu onun JSDoc'una tasindi.",
      "YENI lib/ingredientDraft.ts mealToBasketSeed(meal, aliases, remainderName): sources[] -> kalem BASINA basket seed. Boylece resolveQuantityMode 'exact' moduna gecer ve kalem gramaji duzenlenebilir. Kaynaksiz/cozulemez ogun tek seed (NutritionSheet'in bolumu-cizme kuralinin aynisi).",
      "KALINTI iki ayri karar: ESİK roundLikeSaved ile (kayit yuvarlandigi icin fark her acilista +-0.5 kcal / +-0.05 g toz uretir; esik yoksa her ac/kapa hayalet kalem ekler), DEGER ham (sum'dan tam cikarilir). Degeri de yuvarlamak CIFT yuvarlama olurdu: round(sum+kalan) === computed ihlal edilir ve toplam her ac/kapa ~1 kcal yukari kayardi. Negatif kalan (elle dusurulmus toplam) tohumlanmaz — 'malzemeler esas'.",
      "YENI lib/templates.ts templateList(config): YAZMA tabani, parser'dan GECMEZ. 5 yazim yolu: DayView saveNewTemplate / applyTemplate(updateTemplate) / saveAsTemplate + AliasPage removeTemplate / saveNewTemplate. parseTemplatesConfig DEGISTIRILMEDI — goruntuleme ondan kalmaya devam eder. Boylece parser'in dusurdugu kayit full-replace ile silinemiyor.",
      "YENI hasUnnamedItem(items): uc kayit kapisi (TemplatePreview disabled + DayView/AliasPage savunmaci) ortak kurali. draftLinesToItems icine KONMADI — oraya koymak satiri sessizce elemek olurdu (L20). tr/en/pl: nutrition.itemNameRequired.",
      "H5 (gosterim): NutritionSheet.tsx + TemplatePreview.tsx NumField suffix='g' -> suffix={line.unit}. Veri zaten dogruydu (sources[].unit, draftLineFromAlias unit: u.name); ekranda sabit 'g' basiliyordu. Diger suffix='g' kullanimlari (AliasForm serving_g, WeightCard kg) meşru, dokunulmadi.",
      "Temizlik: test gunu 2026-10-08 DELETE /api/day/2026-10-08, test sablonlari PUT /api/config/templates {list:[]}. server/data.db elle duzenlenmedi; baska tarihlere dokunulmadi.",
    ],
  },
  {
    version: "0.31.3",
    date: "2026-10-06",
    summary: {
      tr: "Çok malzemeli bir şablonu uygulayınca artık tek öğün oluşuyor: öğünün adı malzemelerin adları, değeri toplamları. Öğün tek satır, altında tüm malzemeler düzenlenebilir duruyor.",
      en: "Applying a multi-ingredient template now creates a single meal: the meal is named after its ingredients and holds their combined nutrition. One row instead of many, with every ingredient still editable underneath.",
    },
    items: [
      {
        type: "improved",
        tr: 'Üç malzemeli bir şablonu ekleyince önce üç ayrı öğün çıkıyordu. Artık tek öğün: adı "Yulaf + Protein tozu + Süt" gibi malzemelerin birleşimi, kalorisi toplamları.',
        en: 'Adding a three-ingredient template used to produce three separate meals. Now it\'s one: named after its ingredients ("Oats + Protein powder + Milk") with their combined calories.',
      },
      {
        type: "fixed",
        tr: "Şablondaki malzemelerden biri hafızada değilse, öğünde malzeme miktarını değiştirince o malzemenin besin değeri sessizce düşüyordu (örneğin 573 kcal 305'e iniyordu). Artık kalan değer korunuyor.",
        en: "If one of the template's ingredients wasn't in your memory, changing an ingredient's amount would silently drop that ingredient's nutrition (573 kcal could become 305). The remainder is now kept.",
      },
    ],
    dev: [
      "YENI sabit: templates.templateItemsToPayload(items, templateId) — sablon uygulamanin YAZIMI. N kalem N MealPayload degil TEK payload: name = kalem adlarinin ' + ' birlestirimi (DayView:74 ve MealForm ayni ayristirmayi kullanir), nutrition = templateTotal, sources = flatMap, templateId tek yazimda. items bosken NULL (bosal ogun uydurma kayit, L21).",
      "BILINCLI KAYIP: sources'ı OLMAYAN kalemin ADI tasinmaz — MealSource yalniz aliasId tutar, ogunun adi tek alandir. Degeri toplama karisir, gramaji `grams` yazilir.",
      "Sozlesme DEGISTI: MealPayload/MealItem.grams artik `sources` VARKEN de yazilir (karmisik sablonda kaynaksiz kalemin gramaji dusmesin diye). Okuyucular kosulsuz kopyaliyordu (api.parseGrams, days.toPayload, offlineProjection), 4 uc dokunmadan gecti; api.test'e grams+sources round-trip eklendi. types.ts yorumlari guncellendi.",
      "KRITIK DUSME (OLCULE YAKALANAN, IKINCI YOL): NutritionSheet.onCommit VE handleApplySave toplami yalniz satirlarin toplamindan kuriyordu. Birlestirilmis karmisik ogunde gramaj degistirmek kaynaksiz kalemin besinini SESSIZCE siliyordu (olculdu: 573.3 -> 305, duzeltme sonrasi 404.6). Iki kayit yolu da `remainder` ekliyor.",
      "YENI lib/nutrition.ts: subtractNutrition(a, b) — addNutrition'in tersi. Mikro besinde ayni kural (iki tarafta da yoksa alan YOK, bilinmiyor != sifir); negatif SONUC KORUNUR cunku o bir 'kalan'dir, 0'a sikistirilsa toplam kaynaksiz kalemi yutardi. NutritionSheet.unattributedNutrition meal.computed - satirlar toplamini hesaplar; carpan ile birlikte olceklenir.",
      "OLCUM (tarayici, gercek ekran): 3 kalemli sablon -> TEK ogun, ad 'Kupiec... + KFD... + Ev yapimi sos', sources 2 + grams 50 + templateId tek kayitta. 90 g -> 45 g: 573.3 -> 404.6 kcal, kaynaksiz kalemin 100 kcal'i KORUNDU, kaydet'e basinca DB ayni degeri tuttu (L20). Temizlendi: test gunu ve test sablonu silindi, konsol hatasiz.",
      "KULLANIM SAYACI ETKISI: bir artik 1 ogun sayiyor (eski N kalem -> N ogun -> N sayim). 'En cok kullanilan 3' siralamasi daha onceki surumlerden farkli olabilir — bu dogru davranis, sayac gercek 'kac kez uygulandi' sorusunu soruyor.",
      "BILINEN GORUNUR BOSLUK (bilincli): duzenleyicide 'Malzemeler' satir toplami ogun toplaminin altinda kalir (kaynaksiz kalemin satiri cizilemez, adi zaten tasinmiyor). Uydurma satir cizilmedi — ad kaybini kullanici 'toplama karissin' secenegiyle kabul etmisti.",
      "GUNCELLEME: TemplateItem.grams yorumu hala 'sources varsa YAZILMAZ' — bu TemplateItem (kalem) icin GECERLI; ogun duzeyindeki MealPayload.grams farkli sozlesme. parseTemplatesConfig kurali DEGISTIRILMEDI.",
    ],
  },
  {
    version: "0.31.2",
    date: "2026-10-05",
    summary: {
      tr: "Tarif ve şablon bölümlerinde dört yorucu adım kalktı: tarifin toplam ağırlığı kendisi topluyor, malzeme seçimi arama kutulu, şablonun miktar değişikliği ne yaptığını söylüyor ve Bugün ekranındaki şablonlar en çok kullandığın üçü gösteriyor.",
      en: "Four tedious steps are gone from recipes and templates: the total weight adds itself up, ingredient picking is searchable, changing an ingredient's amount says what it did, and Today shows your three most-used templates.",
    },
    items: [
      {
        type: "fixed",
        tr: 'Şablonun malzemesinde miktarı değiştirince besin değerlerinin değişip değişmediği belli değildi. Artık hafızadaki bir malzemede miktarı düşürünce "90 g → 45 g için besin değerleri yeniden hesaplandı" yazıyor.',
        en: 'When you changed an ingredient\'s amount in a template, nothing said whether the nutrition went with it. Now for an ingredient in memory it says "Nutrition recalculated for 90 g → 45 g".',
      },
      {
        type: "improved",
        tr: 'Hafızada olmayan bir malzemede miktarı değiştirirsen artık uyarı çıkıyor: "Bu malzeme hafızada yok — miktarı değiştirmek besin değerlerini değiştirmez." Böylece miktar girip sonucun değişmemesine şaşırmıyorsun.',
        en: "Changing the amount of an ingredient that isn't in your memory now warns you: \"This ingredient isn't in memory — changing the amount won't change its nutrition.\" No more surprise when the numbers don't move.",
      },
      {
        type: "improved",
        tr: "Şablonun her malzemesinin kalorisi artık yanında yazıyor. Önceden sadece protein/karb/yağ/lif görünüyordu, kalori yoktu.",
        en: "Every ingredient in a template now shows its calories alongside. You used to see only protein/carbs/fat/fiber.",
      },
      {
        type: "improved",
        tr: 'Bugün ekranındaki şablonlar yan yana sıkışıp taşıyordu. Artık en çok kullandığın üç şablon kart olarak görünüyor ve kullandıkça listedeki yerleri değişiyorlar. Fazlası "+N şablon daha" arkasında.',
        en: 'The templates on Today used to squeeze into each other and overflow. Now your three most-used templates appear as cards and move up as you use them. The rest sit behind "+N more templates".',
      },
      {
        type: "improved",
        tr: 'Çok malzemeli şablonu sıfırdan kurabiliyorsun. "Yeni Şablon" düğmesi hem Hafıza\'da hem de Bugün ekranında; açtığında adını yazıp besin aramaya başlıyorsun, istediğin kadar malzeme ekliyorsun.',
        en: 'You can now build a multi-ingredient template from scratch. The "New Template" button is on both the Memory and Today screens: name it, start searching for foods, add as many ingredients as you like.',
      },
      {
        type: "fixed",
        tr: "Hafızada olmayan bir malzemenin miktarını değiştirince besin değerleri yerinde duruyordu. Artık gramajla oranlanıyor: 100 g için yazdığın 225 kcal'yı 50'ye indirince 113 kcal oluyor.",
        en: "Changing the amount of an ingredient not in your memory left its nutrition untouched. It's now scaled by weight: 225 kcal written for 100 g becomes 113 kcal at 50 g.",
      },
    ],
    dev: [
      "ÖLÇÜMLE DÜZELTILDI (tarayıcı): kullanıcı 'malzeme miktarını azaltamıyorum' dedi. İlk ölçüm yanlış yorumlandı: yapay `grams` kaydıyla test edildi, gerçek akış `mealToTemplate` -> `sources` yazıyor. Gercek `sources`'lu kalemde 90g->45g toplami 338->169 kcal dogru olcekleniyordu. Asil hata: hafizaya BAGLI OLMAYAN kalemde miktar degisiyor ama toplam sabit kaliyordu VE kullaniciya hicbir geri bildirim cikmiyordu (setDraftGrams alias'siz dali nutrition'a BILEREK dokunmuyor).",
      "COZUM: setDraftGrams'in alias'siz dali DEGISTIRILMEDI — `preserved` satirlarda makro kayittan gelen gercek bir deger, gramajla iliskisi bilinmiyor, olcek uydurma olurdu. Degisiklik GORUNURLUKTE: draftGramHint saf fonksiyonu uc dal donuyor (scaled / notInMemory / unresolvableUnit) + kcal='inline'.",
      "YENI sabit: MealPayload/MealItem'e `templateId` (kullanim sayacinin kaynagi). Sayac config'te DEGIL gun verisinden turuyor: updateConfig offline'ta throw ediyor (docs/operations/offline.md), sayac config'te olsaydi offline'da sablon uygulama yolu kirilirdi. DORT uc tasidi: api.ts parseDays, days.ts toPayload, offlineProjection.ts applyOperation, DayView.applyTemplate yazimi. Dordunden biri unutulursa sayac sessizce 0 — hepsine round-trip testi yazildi.",
      "R9 (olculecek risk, ONLENDI): previewTemplate artik NESNE degil KIMLIK tutuyor. templates.list her render'da parseTemplatesConfig ile yeniden uretiliyor (memo'lu degil); nesne tutulsaydi TemplatePreview'in useEffect([template])'i sonsuz kurma dongusu kurardi.",
      "YENI src/components/TemplateShelf.tsx: en cok kullanilan 3 sablon kart (grid-cols-1 sm:grid-cols-3), kalani Modal icinde. StatCardCarousel kopyalanmadi (3 durumlu karusel, bu 2 durumlu). PREF/usePersistedBool EKLENMEDI (YAGNI: acik/kapali modal mount/unmount'undan gelir).",
      "AYNICA: `grams` alani da dort uca baglandi (DayView yazimi, days.ts toPayload, offlineProjection applyOperation, api.ts parseGrams). onceki surumde DayView.applyTemplate `it.grams`'i tasimiyordu — alias'siz kalemler sablon uygulandiginda gramajini kaybediyordu. NutritionSheet.mealDraftLines'in 'kaynaksiz ogun bolumu hic cizmez' kurali DEGISTIRILMEDI: kayit artik veriyi tasiyor, gosterim kurali oldugu gibi.",
      "SABIT: RecipeBuilder'da 'Hafizadaki Besin' DUZ <select> idi — filtreleme, arama, siralama yoktu. Projede zaten AliasPicker vardi (MealForm, TemplatePreview) ve tetikleyicide ariyordu; tarif ekrani tek basina kalmisti. Artik tarifler de AliasPicker kullaniyor.",
      "YENI nutrition.draftIngredientGrams/draftIngredientsTotalG: 'Pişmiş Toplam Ağırlık' alaninin otomatik dolmasi icin SAF hesap (recipe.test.ts, 4 yeni test). RecipeBuilder'da totalGTouched state'i: kullanici alana dokunmadiysa malzemeleri izler, dokunduysa KENDI degeri korunur (pisirme kaybi bilgisi kullanicida).",
      "ÖLÇÜMLE YAKALANAN HATA: ilk yazimda draftIngredientGrams SILINMIS bir hafiza kaydina bagli satiri 50 g sayiyordu, ama kayit yolunda o satir eleniyor (RecipeBuilder parsedIngredients) — toplam gramda sayilip besin toplaminda sayilmayan malzeme 100g hesabini sessizce seyreltirdi. Test yazimi bu tutarsizligi yakaladi; fonksiyon kayit yoluyla hizalandi (alias yoksa 0).",
      "YENI AliasPicker.showTriggers (varsayilan false — öğün formu degismedi). Eslesen tetikleyiciler rozet olarak, en fazla 3. '+N' yalnizca BOS sorguda anlamli: arama varken gosterilmeyenler eslesmeyen tetikleyiciler, onlari 'gizli' saymak yanlis toplam gosterirdi.",
      "Elle satirlarda toplama yalnizca 'g' birimi katilir: 'ml' yogunluk bilinmez, 'adet' agirligi kisiye gore. Gram karsiligi bilinmeyen satir kullaniciya elle yazma alanini birakir.",
      "ÖLÇÜMLE DÜZELTILDI (tarayıcı): kullanici 'malzeme miktarını azaltamıyorum' dedi. Ilk olcum YANLIŞ yorumlandi: yapay `grams` kaydiyla test edildi, gercek akis `mealToTemplate` -> `sources` yaziyor. Gercek `sources`'lu kalemde 90g->45g toplami 338->169 kcal DOGRU olcekleniyordu. Asil hata: hafizaya BAGLI OLMAYAN kalemde miktar degisiyor ama toplam sabit kaliyordu VE kullaniciya hicbir geri bildirim cikmiyordu. Ayrica silme dugmesi ve miktar alani KODDA ZATEN VARDI — kullanici bunlari gorememis.",
      "COZUM: setDraftGrams'in alias'siz dali DEGISTIRILMEDI — `preserved` satirlarda makro kayittan gelen gercek bir deger, gramajla iliskisi bilinmiyor, olcek uydurma olurdu. Degisiklik GORUNURLUKTE: draftGramHint saf fonksiyonu uc dal donuyor (scaled / notInMemory / unresolvableUnit) + kcal='inline'.",
      "YENI sabit: MealPayload/MealItem'e `templateId` (kullanim sayacinin kaynagi). Sayac config'te DEGIL gun verisinden turuyor: updateConfig offline'ta throw ediyor (docs/operations/offline.md), sayac config'te olsaydi offline'da sablon uygulama yolu kirilirdi. DORT uc tasidi: api.ts parseDays, days.ts toPayload, offlineProjection.ts applyOperation, DayView.applyTemplate yazimi. Dordunden biri unutulursa sayac sessizce 0 — hepsine round-trip testi yazildi.",
      "SABIT (OLCULE KOYDURULDU): coklu kalemli sablon kurmanin HICBIR yolu yoktu — sablon yalnizca 'ogun ekle -> Sablon olarak kaydet' ile olusuyordu ve mealToTemplate TEK kalem yaziyordu; AliasPage sablonlari yalnizca listeliyor/siliyordu. Iki giris noktasi eklendi: Hafiza'da 'Yeni Besin'in yaninda 'Yeni Sablon', Bugun sekmesinde 'Sablonlar' basligi satirinda sagi'da '+ Yeni Sablon' (notr gri, vurgulu degil — ikincil ozellik).",
      "TemplatePreview bos sablon modunda: name=='' ise tek iskelet satir PICKER ACIK baslar (yazmadan arama), ad alani cikar, 'Sablonu da guncelle' kutusu gizlenir (guncelleme degil olusturma), kaydet dugmesi ad dolmadan etkinlesmez. onApply imzasi 3. parametre (name) aldi.",
      "KRITIK KOSUL DUZELTMESI: Bugun'da bolum `templates.list.length > 0` ile kosulluydu; o koruma durumunda 'Yeni Sablon' dugmesi tam olarak kaybolur ve ilk sablon yine kurulamazdi. Kapsam sadece TemplateShelf'e indirildi, baslik+dugme her zaman gorunuyor.",
      "SABIT (OLCULE KOYDURULDU, kullanici istegi): hafizada olmayan kalemde 100 g -> 50 g yazilınca ekranda 50 g gorunuyor ama toplam 225 kcal SABIT kaliyordu — setDraftGrams'in alias'siz dali nutrition'a dokunmuyordu. Ekran 50 g derken 225 kcal gostermek L20 ihlaliydi (gosterilen ≠ kaydedilen).",
      "COZUM: DraftLine'a `nutritionGrams` alani (makronun ait oldugu miktar). Taban bir kez kurulur ve olceklemede DEGISMez: 100g/225kcal -> 50g/113kcal -> 100g/225kcal (olculdu). Taban yoksa elle girilen makroda (manualMeasured) ilk gecerli gramaj taban olur. Gecersiz gramajda degerler ESKI kalir (titreme olmaz) — mevcut koruma bozulmadi.",
      "AI KALEMI (kullanici sorusuyla yakalandi): addAIItems `nutritionGrams` YAZMIYORDU -> AI kaleminde miktar degisince oranlama olmaz, 'deger gir' uyarisi cikardi; ama AI besin degerini zaten biliyor. DuZELTILDI: nutritionGrams = baseAmount.",
      "GramEditHint 3 daldan 2 indirildi: notInMemory + unresolvableUnit AYNI seyi soyluyordu ('besin degerini gir') ve ayrim yalniz metni boluyordu. Artik `scaled` | `noNutrition`. `hasNutrition` olcutu makronun gercekten dolu oldugunu bakar (kcal>0 || protein>0) — gramaj tek basina yeterli degil.",
      "Kapı: typecheck 0 · 1194/1194 test (77 dosya) · check:i18n 981x3 PARITY/KEYS/HARDCODED OK · build. Bu turda server/** dokunulmadi.",
    ],
  },
  {
    version: "0.31.1",
    date: "2026-10-03",
    summary: {
      tr: 'Şablonda "Malzeme ekle" artık hafızanı doğrudan açıyor: açtığın anda besin arama kutusu çıkıyor, aradığını yazıp seçiyorsun. Hafızada yoksa "Elle gir" deyip adını ve besin değerlerini kendin yazıyorsun.',
      en: '"Add ingredient" in a template now opens your food memory straight away: a search box appears and you pick what you need. If it isn\'t in memory, tap "Enter manually" and type the name and macros yourself.',
    },
    items: [
      {
        type: "fixed",
        tr: "Şablona malzeme ekle dediğinde boş ekran çıkıyordu; hafızadan besin seçmenin yolu gizli bir düğmenin arkasındaydı. Artık ekle dediğinde hafıza arama kutusu açılıyor.",
        en: "Adding an ingredient to a template showed a blank row, and the way to pick from memory was hidden behind a small button. Now the memory search opens as soon as you tap add.",
      },
      {
        type: "improved",
        tr: 'Hafızada olmayan bir malzeme eklemek istersen "Elle gir" deyip adını ve besin değerlerini yazabiliyorsun. Doldurulmamış satır kaydedilmiyor — boş malzemeli yemek oluşmuyor.',
        en: "If the ingredient isn't in memory, \"Enter manually\" lets you type its name and macros. A row you leave empty isn't saved — no meals with phantom ingredients.",
      },
      {
        type: "fixed",
        tr: 'Şablondaki bir malzemenin miktarını değiştirince satır "elle girilmiş" gibi görünüp malzeme adını elle yazılır hale getiriyordu; kayıttaki ad gizleniyordu. Artık kayıttan gelen malzemeler her zaman yerinde kalıyor.',
        en: "Changing an ingredient's amount in a template made the row look manually entered and hid the recorded name. Recorded ingredients now always stay as they are.",
      },
    ],
    dev: [
      "SABIT: TemplatePreview.addLine bos elle satir acinca hafiza secimi YOKTU; kullaniciya yalniz gizli 'Malzemeyi degistir' dugmesi kaliyordu. Artik addLine yeni satiri acar ve satir UZERINDE AliasPicker acar (arama yazip secmek tek adim), altinda 'Elle gir' cikisi ile elle satir yolu.",
      "YENI DraftLine.blank: hicbir besine baglanmamis iskelet satir. draftLinesToItems bunu eler — 'Malzeme ekle' + 'Sablonu da guncelle' ile name:'' kalemi yazilma riski kapandi. swapDraftLine her iki dalinda da blank:false yazar (aliasId null iken bayrak null kalmamali).",
      "OLCUMLE YAKALANAN HATA (tarayici, izole DB): sablon kayit kalemine (iki kaynakli, preserved:true) gramaj yazilinca preserved dustugu icin satir ELLE sayildi — kayittaki gercek ad 'MALZEME ADI' alanina dustu, miktar kayboldu. Kok neden: preserved 'kayittan mi' sorusunu tek basina yanitlamaz, gecici bir durumdur.",
      "YENI DraftLine.fromRecord: 'kayittan geldi' bilgisi preserved'dan bagimsiz. TemplatePreview'in korunmus satiri fromRecord:true kurar; isManualRow = aliasId===null && !preserved && !fromRecord. setDraftGrams elle dali fromRecord'u YAZMAZ (yayilim tasiyor) — kayittan gelen kalem gramaj alsa da elle sayilmaz. swapDraftLine'in korunmus dalinda da YAZILMAZ (yazmak elle saydirirdi).",
      "OLCUM (dev sunucusu :5173, izole DB kopyasi, canli data.db sha256 dokunulmadan): 'Malzeme ekle' -> HAFIZADAN BESIN SEC acildi; 'yulaf' yazildi -> 'Kupiec Platki Owsiane' dustu; secim baglandi (makro alanlari kapandi, ozet satir cikti); 100g yazildi -> P14,0 K60,0 Y7,3 L6,9, toplam 252->627 kcal (L20: ekran = kayit). Korunmus kaleme 250g -> elle alanlari ACILMADI. Bos iskelet satir + 'Sablonu da guncelle' -> kayitta bos ad yok, sablon 2 kalem kaldi.",
      "Kapı: typecheck 0 · 1162/1162 (77 dosya) · check:i18n 970x3 · build. Bu turda server/** dokunulmadi.",
    ],
  },
  {
    version: "0.31.0",
    date: "2026-10-03",
    summary: {
      tr: "Şablonlar artık düzenlenebilir: içindeki malzemeleri ekleyip çıkarabilir, gramajlarını değiştirebilir, bir malzemenin yerine başkasını koyabilirsin. Kayıtlı öğünlerde de aynı şey geçerli — toplamın altında malzeme malzeme görebilirsin.",
      en: "Templates are now editable: add or remove ingredients, change their amounts, or swap one for another. The same works for logged meals — every ingredient's macros are listed under the total.",
    },
    items: [
      {
        type: "new",
        tr: "Bir öğüne dokununca içindeki her malzeme kendi satırında, gramajı ve makrosuyla listelenir. Gramajı değiştirebilir, malzeme silebilir, yeni malzeme ekleyebilir ya da bir malzemenin yerine başkasını koyabilirsin.",
        en: "Tap a meal and every ingredient is listed on its own row with its amount and macros. Change the amount, remove an ingredient, add a new one, or swap one for another.",
      },
      {
        type: "new",
        tr: "Malzeme değiştirirken gramajı korunur: 150 g tavuk yerine 150 g tofu koyarsan yeni malzemenin makrosu o gramajla hesaplanır.",
        en: "Swapping keeps the weight: swap 150 g chicken for 150 g tofu and the new ingredient's macros are calculated for that amount.",
      },
      {
        type: "new",
        tr: 'Şablona dokununca doğrudan eklemek yerine önizleme açılır: kalemleri orada düzenleyip ekleyebilirsin. "Şablonu da güncelle" kutusu işaretliyse değişiklik kalıcı olur, sonraki kullanımlarda yeni haliyle gelir.',
        en: 'Tapping a template opens a preview instead of adding it straight away: edit the items there, then add. Tick "Also update the template" to make the change stick for next time.',
      },
      {
        type: "improved",
        tr: "Miktar değiştirince makrolar anında yeniden hesaplanır ve kaydettikçe ekranda gördüğün değer veriye aynen yazılır.",
        en: "Macros recalculate the moment an amount changes, and what you see on screen is exactly what gets saved.",
      },
    ],
    dev: [
      "Yeni lib/ingredientDraft.ts (saf, testli): DraftLine cebiri — newDraftLine/draftLineFromAlias/setDraftGrams/swapDraftLine/addDraftLine/removeDraftLine/draftLinesToItems + roundNutrition. Iki yüzey (TemplatePreview, NutritionSheet) ayni modulu paylasir.",
      "roundNutrition 1 ondaliga yuvarlar (sodyum tam sayi): addNutrition kayan nokta artigi birakip girdi alaninda gorunuyordu (42.800000000000004) — lessons.md L20'nin kardes kapatildi.",
      "`preserved` alani: kayittan gelip gramaji COZULEMEYEN kalem. `grams: 0` yazmak uydurma miktar olurdu; ayri bir bayrak sayiyi degil anlami tasiyor. draftLinesToItems iki BAGIMSIZ kapidan gecer: satirin KAYDA GIRECEGI (grams<=0 && !preserved) ve kaynak YAZILACAGI (aliasId && !preserved). Bu iki kosul birlestirilmemeli.",
      "Bu turda server/** dokunulmadi; templates config anahtari zaten serbest JSON (PUT /api/config/:key) oldugu icin backend degisikligi gerekmedi. Canli data.db hic dokunulmadi — olcum izole kopyada yapildi.",
      "TASMA OLCUMU (uretim derlemesi :4173, izole DB kopyasi, 8 adim — hepsi gecti): yulaf 80g->120g (300->450 kcal); Lavaş'a swap (gramaj 120'de KORUNDU, 175/60x120=350); 30 g protein tozu ekleme (+116 kcal); satir silme (543->427); sablon kalici (200g/750 kcal, sources guncellendi); kayit ekraninda 200g->100g (baslik 750->375, DB'ye 375 kcal + qty:100 yazildi); kaynaksiz ogunde malzeme bolumu CIKMADI; konsol hatasi 0.",
      "L20 ihlali iki kez yakalandi ve kapida onarildi: (1) handleApplySave'da `...meal` yayilimi elle duzenlenen makro yaninda ESKI sources'i tasiyordu — hafiza baglantisi koptugu soylenen ama kalan kayit. (2) malzeme basligi ham `lines` uzerinden topluyordu, kayit ise `draftLinesToItems` ile; kullanici bir malzemenin gramajini temizleyince o malzeme ekranda kaliyor ama kayda girmiyordu (150g tavuk + 100g pilavda 377.5 ekrana, 247.5 kayda). Ikisi de testle degil ancak tarayicida yakalandi.",
      "Kapı: typecheck 0 · 1138/1138 (77 dosya) · check:i18n 969x3 · build. NOT: iki 'mutasyon öldürücü' testi silindi — ölçüldü, ikisi de zaten başka testlerin yanında aynı mutasyonları öldürüyordu, kapsam artırmıyordu. Test sayısı şişirmek kapsam değildir.",
    ],
  },
  {
    version: "0.30.9",
    date: "2026-09-24",
    summary: {
      tr: "Yapay zeka öğün analizi artık daha hızlı ve güvenilir: tek sağlayıcıya bağlı değil, ücretsiz modelleri kendiliğinden en iyi sırayla dener ve model isimleri ölünce kendini yeniler.",
      en: "AI meal analysis is now faster and more resilient: it no longer depends on a single provider, tries free models in the best order automatically, and self-refreshes its model names when providers retire them.",
    },
    items: [
      {
        type: "new",
        tr: "Yapay zeka artık birden çok sağlayıcı kullanabiliyor: biri yoğun olursa diğerine geçer, sen fark etmezsin.",
        en: "AI now uses multiple providers: if one is busy it falls back to another without you noticing.",
      },
      {
        type: "improved",
        tr: "Ücretsiz modeller önce denenir; metin girişi görsel analiz kotasını harcamaz ve görsel analiz metin modeline düşmez.",
        en: "Free models are tried first; text input never consumes the vision quota and vision analysis never falls back to a text-only model.",
      },
      {
        type: "improved",
        tr: "Model isimleri artık kendiliğinden tazelenir: sağlayıcı bir modeli emekliye ayırdıysa uygulama listesinden çalışan yenisiyle devam eder.",
        en: "Model names refresh on their own: if a provider retires a model, the app picks a working replacement from its list and keeps going.",
      },
    ],
    dev: [
      "AI zincirinin step üreticileri yeniden yazıldı; `runChain` (bütçe + devre kesici + 5xx kısa devresi + model rotasyonu) DOKUNULMADI. Metin: openrouter→opencode→ollama→gemini-tier1/2/3→cloudflare (deneysel). Görsel: yalnız gemini-tier* (vision modelleri). NIM tamamen kaldırıldı — NVIDIA env/kova/fetch referansı kalmadı.",
      "Yeni server/aiDiscovery.js: servis açılışında + NUTRI_AI_DISCOVER_INTERVAL_MS (varsayılan 6 saat, min 15 dk) aralığıyla sağlayıcı listelerini tarar, canlı adayı aiModels.setDiscovered ile cache'ler. Asla throw etmez; NODE_ENV=test'te başlamaz. Kullanıcıyla etkileşimsiz bakım (klavye dışı).",
      "aiModels PROVIDERS'a openrouter/ollama/cloudflare eklenir; her biri mevcut score() ile sıralanır (duplikasyon yok). Ollama native /api/chat, Cloudflare hesap-id gerektirir (yoksa sessizce devre dışı). listModelIds + setDiscovered export edildi.",
      "Azalan ağ maliyeti: sağlıklı akışta istek-anı model keşfi YOK (önbellek + açılış taraması); keşif yalnız ölü model seviyesinde ya da periyotta. Fiyat/şarj takibi bu sürüm kapsamında DEĞİL (faturalı model eklenince ayrı PR).",
      "Gate: 1082 test + typecheck + check:i18n + build yeşil. Runbook: docs/operations/ai.md bölüm 1/4/7/8 güncellendi.",
    ],
  },
  {
    version: "0.30.8",
    date: "2026-09-24",
    summary: {
      tr: "Su takibi geldi: günlük hedefini görür, tek dokunuşla su eklersin. Barkod taraması da düzeltildi — okuma artık takılmıyor ve iPhone'da da çalışıyor.",
      en: "Water tracking is here: see your daily target and log water with one tap. Barcode scanning is fixed too — it no longer gets stuck, and it works on iPhone.",
    },
    items: [
      {
        type: "new",
        tr: "Su takibi: Bugün ekranında günlük hedefin ve ilerlemen (ör. 1,25 / 2,0 L). +200 / +330 / +500 ml düğmeleriyle tek dokunuşta ekle, istersen ml'yi elle yaz, yanlış girdiysen son ekleneni geri al.",
        en: "Water tracking: your daily target and progress on the Today screen (e.g. 1.25 / 2.0 L). Add with one tap via +200 / +330 / +500 ml, type an exact amount, or undo the last entry if you tapped wrong.",
      },
      {
        type: "new",
        tr: "Ayarlar → Su Takibi: hedefini (ml) değiştir, kilona göre öneri al (35 ml/kg), kartı Bugün ekranından kaldır ya da geri getir. Son 7 kayıtlı günün ortalaması da orada.",
        en: "Settings → Water Tracking: change your target (ml), get a suggestion from your weight (35 ml/kg), and show or hide the card on the Today screen. The average of your last 7 logged days is there too.",
      },
      {
        type: "fixed",
        tr: "Barkod tarayıcı ilk okumadan sonra kilitleniyordu: bir ürün bulunamazsa bir daha hiçbir barkod okunmuyordu. Artık farklı bir ürünü anında okur; aynı ürünün tekrar tekrar sorulmasını da engeller.",
        en: "The barcode scanner locked up after the first read: if a product was not found, no further barcode could be scanned. It now reads a different product instantly and simply avoids re-asking for the same one.",
      },
      {
        type: "fixed",
        tr: "iPhone'da barkod taraması hiç çalışmıyordu (tarayıcı okuma özelliğini desteklemiyor) ama ekran yine de “otomatik okunuyor” diyordu. Artık iPhone'da da gerçekten okuyor; okuma mümkün değilse bunu açıkça söyleyip barkodu elle girme yolunu öne çıkarır.",
        en: 'Barcode scanning never worked on iPhone (the browser has no on-device reader) yet the screen still claimed "reading automatically". It now really scans on iPhone too, and if scanning is impossible it says so plainly and points you to manual entry.',
      },
      {
        type: "improved",
        tr: "Barkod ararken hata olursa “Tekrar dene” düğmesi aynı barkodu yeniden sorar; ürünü baştan taramak gerekmez.",
        en: 'If a barcode lookup fails, a "Try again" button re-asks for the same barcode — no need to scan the product again.',
      },
    ],
    dev: [
      "Su takibi: `config.water` = { targetMl, enabled, log: Record<date, number[]> }. Ölçüler DİZİ olarak saklanır çünkü 'son ekleneni geri al' kayıpsız olmalı; toplam türetilir. Backend DEĞİŞMEDİ (water ayrılmış anahtar değil, PUT /api/config/water hazır).",
      "`src/lib/water.ts` saf + testli (parse/add/remove/total/öneri/sınırlar/görünürlük kuralı); `--water`/`--water-ink` token'ları iki temada eklendi (velvet byte-identity korunur).",
      "BARKOD — iki kök neden: (1) `useBarcodeDetection` ilk okumada interval'i KALICI kapatıyordu ve efektin bağımlılığı (`active`) değişmediği için bir daha kurulmuyordu → ilk okuma 'bulunamadı' ile biterse tarayıcı ölü kalıyordu. (2) `BarcodeDetector` yokken (iOS Safari) hook sessiz no-op'tu ama UI 'otomatik okunuyor' diyordu ve ipucu 'otomatik okunur' yazıyordu.",
      "Çözüm: `barcodeScan.ts` (saf: `shouldAcceptDetection` + `scanOnce` + `scanFrameSize`) ile tarama SÜREKLİ hâle geldi — aynı kod REPEAT_SUPPRESS_MS=10 sn yutulur (OFF kotası), FARKLI kod anında geçer. `useBarcodeDetection` artık `{status}` döner: off | preparing | scanning | unsupported.",
      "iOS çözücüsü: `barcode-detector` 3.2.2 (ponyfill) + aynı sürüm `zxing-wasm` 3.1.3. Paket TEMBEL dinamik import ile yalnızca barkod modunda iner (ana paket değişmez); yerli dedektör varsa (Android/Chrome) hiç indirilmez.",
      "wasm CDN'DEN GELMEZ: `prepareZXingModule({ overrides: { locateFile } })` ile `zxing_reader.wasm` kendi origin'imizden (`/assets/*`, nginx immutable + SW önbelleği) servis edilir; test bunu kilitler (`barcode.test.ts` → 'jsdelivr|unpkg' içermemeli).",
      "Yedek yolda kare 960 px'e küçültülmüş tuvale çizilir (2560x1440'ı her 500 ms'de wasm'a vermek eski telefonlarda ısınma/pil kaybı) ve uçuşta-decode koruması vardır.",
      "`cameraScanSupported()` KALDIRILDI (anlamı artık yanlıştı: iOS'ta taranabilir). Yerine `barcode.ts` (yetenek) + `camera.ts#cameraSupported` (kamera) ayrımı; OffSearch kamera düğmesi artık yalnızca kamerayı sorar.",
      "Tanılama: `barcodeDiag.ts` + `deviceReport` satırı (`barcode family=… attempts=… hits=… last=…`) — bir sonraki 'barkod çalışmıyor' geri bildirimi tahminle değil kayıtla çözülecek.",
      "Dev bayrağı: `?barcodes=none` yerli dedektörü siler (iPhone koşulu) — wasm yolu masaüstünde uçtan uca ölçülebilsin. Yalnızca DEV.",
      "Ek i18n düzeltmesi: `ScanSheet`'te `NumField label=\"Miktar\"` sabit Türkçe basıyordu ve `check:i18n` TR_WORDS listesi bunu kaçırıyordu; `scan.amountLabel` üç dile eklendi + 'Miktar' listeye girdi.",
      "Ek bağlantı düzeltmesi: `onOpenSupplementSettings` prop zinciri vardı ama App hiç geçmiyordu (takviye kartının dişlisi pratikte görünmüyordu); su ile birlikte ikisi de Ayarlar alt-görünümüne bağlandı.",
      "Kapı: typecheck 0 · test 1006+ · check:i18n 3/3 · build ✓. Ana paket boyutu değişmedi (yeni kod tembel chunk + wasm varlığı).",
    ],
  },
  {
    version: "0.30.7",
    date: "2026-09-23",
    summary: {
      tr: "İç geliştirme sürümü: test altyapısının izolasyonu düzeltildi; uygulama davranışında değişiklik yok.",
      en: "Internal maintenance release: fixed test-suite isolation; no change to app behaviour.",
    },
    items: [
      {
        type: "fixed",
        tr: "Uygulamanın arkasındaki sağlamlık düzeltmeleri (kullanıcıya görünen davranışta değişiklik yok).",
        en: "Reliability fixes under the hood (no visible change for you).",
      },
    ],
    dev: [
      "`pnpm test` geliştirici makinesinde 1004/1006 düşüyordu: `server/ai.js` içindeki `loadDotEnvOnce()` test ortamında da repo kökündeki `.env`'i okuyup `loadAi()`'ın sıfırladığı anahtarları (ör. `NVIDIA_NIM_MODEL`) geri dolduruyordu; `ai.test.js` model adı beklentisi `.env`'deki değerle çakışıyordu. CI'da `.env` olmadığı için aynı testler yeşil kalıyordu (works-on-my-machine).",
      "Düzeltme: `loadDotEnvOnce()` `VITEST` ya da `NODE_ENV=test` varsa hiç çalışmıyor. Dev ve prod davranışı aynı (oralarda `VITEST` yok). `server/index.js`'e dokunulmadı (donmuş kural).",
      "Denetim bulgusu #1 (2026-09-23, agy Opus 4.6 çapraz onaylı). Kapı: typecheck 0 · test 1006/1006 · check:i18n 3/3 · build ✓.",
    ],
  },
  {
    version: "0.30.6",
    date: "2026-09-21",
    summary: {
      tr: "Kamera veya fotoğrafla yapay zekâ analizi artık bekletmiyor: en fazla ~25 saniye sürüyor ve hata aldığında mesaj gerçek sebebi söylüyor. Analiz sürerken geçen süreyi görürsün; hata olursa çektiğin kare kaybolmaz, “Tekrar dene” ile aynı fotoğraf yeniden gönderilir.",
      en: "AI analysis from the camera or a photo no longer hangs: it takes at most ~25 seconds, and when it fails the message names the real cause. You can see the elapsed time while it runs, and if it fails your captured frame is kept — “Try again” resends the same photo.",
    },
    items: [
      {
        type: "fixed",
        tr: "Etiket okurken veya yemek fotoğrafı analiz ederken “AI servisi zaman aşımına uğradı” hatası alıyordun ve sonuç hiç gelmiyordu. Sebep: analiz 60 saniyeyi aşabiliyordu, sunucu hâlâ çalışırken ekran hatayı gösteriyordu. Artık bekleyiş en fazla ~25 saniye ve bitince gerçek sonucu (ya da gerçek sebebi) görüyorsun.",
        en: "Reading a label or analysing a food photo could fail with “the AI service timed out” while the result never arrived: analysis could take over 60 seconds, so the screen showed an error while the server was still working. It now stops at ~25 seconds and you get the real result (or the real reason).",
      },
      {
        type: "improved",
        tr: "Analiz hata verdiğinde hata metni gerçek sebebi söylüyor: yapay zekâ sağlayıcısı yoğunsa/yanıt vermiyorsa bunu, gerçekten süre dolduysa onu yazar. Eskiden hangi sebep olursa olsun “zaman aşımı” yazıyordu.",
        en: "When analysis fails, the message now names the real cause: a busy/unresponsive AI provider is reported as such, and a genuine timeout is reported as a timeout. Previously every failure said “timed out”.",
      },
      {
        type: "new",
        tr: "Hata sonrası çektiğin kare saklanır: “Tekrar dene” düğmesi aynı fotoğrafı yeniden gönderir, etiketi baştan çekmen gerekmez. Analiz 6 saniyeyi geçince de geçen süre ekranda görünür.",
        en: "After a failure the frame you captured is kept: the “Try again” button resends the same photo, so you do not have to shoot the label again. Once analysis passes 6 seconds, the elapsed time is shown on screen.",
      },
      {
        type: "fixed",
        tr: "Yapay zekâ sağlayıcılarından biri kullandığı modeli kaldırırsa ya da aniden yanıt vermezse uygulama artık orada takılıp kalmıyor: kullanılabilir başka bir modele kendiliğinden geçiyor ve çalışmayan sağlayıcıyı kısa süreliğine devre dışı bırakıyor.",
        en: "If an AI provider retires the model it uses or suddenly stops responding, the app no longer gets stuck: it moves on to another available model by itself and temporarily stops using the failing provider.",
      },
    ],
    dev: [
      "Kök neden (2026-09-21 canlı olay, kanıtlı): görsel zinciri en kötü 15+15+15+40 = 85 sn sürebiliyordu; prod nginx vhost'unda `location ^~ /api/ { proxy_read_timeout 30s; }` sabit — Node tek seferde res.end() yazdığı için bu bir TOPLAM süre tavanıdır. Üç zincir de sunucu tarafında 67/68/71 sn sürdü, kullanıcı 30. saniyede nginx'in gövdesiz 504'ünü aldı ve istemci onu 'AI zaman aşımı' diye gösterdi; sunucu 37 sn daha boşu boşuna çalışıp kota yaktı.",
      "İkinci kök neden: `runChain` yalnızca SON adımın sonucunu döndürüyordu → gerçek sebep Gemini'nin 503'ü iken kullanıcı 'zaman aşımı' okudu. Üçüncü: yedek zincirin tamamı ölüydü — NIM `meta/llama-3.1-8b-instruct` 410 Gone, nemotron-70b 404 'Not found for account', 11B vision 500, **90B vision 90 sn'de yanıt yok**; OpenCode `deepseek-v4-flash-free` 400 'Model is unavailable', fiyatlı modelleri 401 'No payment method'. Kayıtlarda hiç 429 yok (eski RATE_VISION maddesiyle ilgisiz).",
      "server/ai.js: `AI_BUDGET_MS` (varsayılan 25000) + `MIN_STEP_MS` (2500) — her adımın zaman aşımı kalan bütçeyle kırpılır, kalan yetmezse adım HİÇ başlatılmaz (`skipped: budget`). `VENDOR_5XX_STREAK` (2): aynı sağlayıcının kademeleri art arda 5xx/zaman aşımı verirse kalan kademeler atlanır (429 sayılmaz — kota model başına). `callLLM` artık `buildUrl`/`buildBody(model)` alır ve model seviyesinde hatada (400/404/410) aiModels üzerinden TEK kez model değiştirip aynı istekte yeniden dener. Tek-sağlayıcı zorlama modları da aynı zincirden geçer (bütçe/kod/rapor tek yerde).",
      "server/ai.js: `failureFrom(attempts)` — kod TÜM denemelerden seçilir (kova 429 → sağlayıcı hatası → zaman aşımı → erişilemezlik); yanıt gövdesine `attempts` eklenir (PII yok) ve `CODE_MESSAGES` ile İngilizce gövde metni verilir. `AI_LIMITS` dışa açıldı (değişmez kapısı için); index.js'e DOKUNULMADI.",
      'server/aiHealth.js (yeni, izole): sağlayıcı adımı başına devre kesici — 3 ardışık zaman aşımı / 3 erişilemezlik / 5 sağlayıcı 5xx / tek 401-403-404-410 → 10 dk devre dışı; süre dolunca yarım açık tek deneme. Eşikler ve pencere env\'den ÇAĞRI ANINDA okunur. Açılışta `[ai] {kind:"breaker"}` satırı.',
      "server/aiModels.js (yeni, izole): ücretsiz model keşfi — sağlayıcı listesinden aday süzme (NIM'de guard/embed/rerank elenir, OpenCode'da `-free` önce), boyut/`flash` heuristiğiyle küçük-hızlı model öne (`\\b1b\\b` sınırı: yoksa '51b' içindeki '1b' eşleşiyordu), adayları tek-jetonluk/1×1 PNG yoklamayla doğrulama, 6 saat olumlu / 15 dk olumsuz önbellek. Ağ YALNIZCA model seviyesinde hata gelince açılır (sağlıklı akışta sıfır ek istek). `NUTRI_AI_AUTOMODEL=0` ile kapatılır.",
      "server/aiLog.js: kayda `upstream` (sağlayıcının ham kodu) + `detail` (kırpık, sır maskeli gerekçe) eklendi; `status` artık BİZİM döndüğümüz kod. `recordChain()` istek başına tek satır özet yazar (başarıda da) — ring buffer'a ve sağlayıcı sayaçlarına girmez. `setHealth()` ile devre kesici durumu `/api/ai/status` gövdesine eklenir (index.js değişmedi).",
      "src/lib/aiDeadline.ts (yeni): `withDeadline()` kullanıcı iptali ile süre aşımını tek sinyalde birleştirir ama AYIRT eder (`AbortSignal.any` bilinçli kullanılmadı — iOS Safari sürüm riski). 35 sn; süre aşımında `AiError(504, ai_timeout)` fırlatılır, iptal sessizce geçer. ScanSheet: 6 sn sonra saniye sayacı (`scan.analyzingSeconds`, 3 dilde) + hata sonrası aynı kareyle 'Tekrar dene' (`common.retry`).",
      "Testler: `server/ai.test.js` pencere değişmezi (budget < apiWindow) + asılı fetch ile bütçe aşımı (1 adım, <2 sn, `skipped: budget`) + sağlayıcı 5xx kısa devresi + CANLI OLAY REGRESYONU (503+timeout → 502 `ai_provider_error`, 'zaman aşımı' DEĞİL) + devre kesici atlaması + model keşfi entegrasyonu; yeni `server/aiHealth.test.js` (6), `server/aiModels.test.js` (9), `src/lib/aiDeadline.test.ts` (6). `loadAi` artık aiLog/aiHealth/aiModels durumunu da açıkça sıfırlar (modül yeniden yüklemesine güvenmek bir tur testi yanılttı: aynı test tek başına 504, dosyada 502 veriyordu).",
      "GERÇEK sağlayıcılarla yerel ölçüm (bilerek bozuk GEMINI_MODEL, tek /api/ai/parse dizisi): 21.2 sn (tier1 404 → tier2 zaman aşımı → tier3 200) · 8.0 sn · 16.1 sn · 23.6 sn (tier3 zaman aşımı + NIM gerçek **410 Gone** + keşif denemesi 8.5 sn + opencode `skipped: budget` → 502 `ai_provider_error`, 'zaman aşımı' DEĞİL) · son olarak **1.8 sn** — devre kesici tier1/tier2'yi devre dışı bıraktığı için bekleme 21 sn'den 1.8 sn'ye indi. Bütçe hiç aşılmadı (en kötü 23.6 sn < 25 sn).",
      "Kapı: typecheck 0 · test 1006/1006 · check:i18n 3/3 (PARITY/KEYS/HARDCODED OK) · build ✓. PROD'A ALINMADI: sunucu dosyaları scp + restart ve nginx `proxy_read_timeout 30s → 60s` ayrı onay bekliyor (bkz. tasks/todo.md AÇIK İŞLER, docs/operations/ai.md).",
      "Ders: tasks/lessons.md **L27** — dış katmanın zaman aşımı iç zincirden kısa olamaz; hata mesajı son adımın değil gerçek sebebin olmalı.",
    ],
  },
  {
    version: "0.30.5",
    date: "2026-09-20",
    summary: {
      tr: "iPhone'da tam ekran ekranların geri/kapat düğmeleri status bar'ın altında kalıyordu ve tıklanmıyordu; artık güvenli alan kadar aşağıda. Kamerada da arka lens açılıyor ve ekrana çift dokunarak ön/arka geçiş yapılabiliyor.",
      en: "On iPhone the back/close buttons of full-screen views sat under the status bar and could not be tapped; they now respect the safe area. The camera opens the rear lens, and a double tap switches between cameras.",
    },
    items: [
      {
        type: "fixed",
        tr: "iPhone'da (ana ekrana eklenmiş uygulamada) tam ekran ekranların başlıkları artık durum çubuğunun altında kalıyor: öğün formu, besin ekranı, tarif oluşturma, kurulum sihirbazı ve kameradaki kapatma düğmesi yeniden dokunulabilir.",
        en: "On iPhone (added to the home screen) full-screen headers now clear the status bar: the meal form, nutrition sheet, recipe builder, setup wizard and the camera's close button are tappable again.",
      },
      {
        type: "fixed",
        tr: "Tarama ve etiket okuma artık arka kamerayla açılıyor. Arkaya geçemediğinde uygulama bunu kendiliğinden tekrar dener ve lensi seçer.",
        en: "Scanning and label reading now open the rear camera. When it cannot get there, the app retries on its own and picks the lens.",
      },
      {
        type: "new",
        tr: "Kamerada ekrana çift dokunarak ön/arka kamera arasında geçebilirsin; hangi kameraya geçtiğin kısa süre ekranda görünür.",
        en: "Double-tap the camera screen to switch between the front and rear camera; a short on-screen note tells you which one is active.",
      },
      {
        type: "improved",
        tr: "iPhone'da klavye açıldığında odaklandığın alan artık klavyenin arkasında kalmıyor; sayfa kaydırması da daha akıcı (aşağı çekip yenileme dinleyicisi yalnızca gerektiğinde devreye giriyor).",
        en: "On iPhone the field you focus no longer hides behind the keyboard, and scrolling is smoother (the pull-to-refresh listener now engages only when needed).",
      },
      {
        type: "new",
        tr: "Geri Bildirim ekranına “Tanılama bilgilerini ekle” düğmesi geldi: yaşadığın bir sorunu bildirirken ekran ölçüsü, güvenli alan ve kamera ayarları gibi teknik bilgileri tek dokunuşla ekleyebilirsin. Yemek/hafıza verin gönderilmez ve göndermeden önce metni görebilirsin.",
        en: "The feedback screen has an “Attach technical details” button: when reporting a problem you can add technical facts (screen size, safe-area values, camera settings) with one tap. Your meal/memory data is never included and you can review the text before sending.",
      },
    ],
    dev: [
      "Motivasyon: iOS'ta (standalone) tam ekran sheet başlıkları status bar bölgesinde kalıyordu — geri/kapat düğmeleri TIKLANMIYORDU. Kök neden bir sınıfın VARLIĞI değil YOKLUĞUYDU: Modal.tsx `pad-safe-top` kullanıyordu, sınıf hiçbir yerde tanımlı değildi (derlenmiş CSS'te 0 eşleşme).",
      "src/index.css: `--sat/--sab/--sal/--sar` (env() tek kaynak) + `.pad-safe-t`, `.pad-safe-t-sm`, `.pad-safe-b`, `.pad-safe-b-sm`, `.pad-safe-b-md`; `--kb: 0px` (tanımsız değişkenle yazılan calc() padding'i TÜMDEN düşürürdü). Dev-only `html[data-emulate-ios=…]` blokları.",
      "src/lib/safeArea.test.ts: KAPI — JSX'te kullanılan her `pad-safe*` sınıfı index.css'te tanımlı olmalı, ham `env(safe-area-inset-*)` yasak, viewport'a sabitlenen (`fixed inset-0` + `h-[100dvh]`) her yüzey alt sınıf taşımalı. `pad-safe-top` ölü adı bir daha geçemez. Yorumlar taranmaz (geçmişi anlatan not yasak değil).",
      "src/lib/camera.ts: `pickCameraDeviceId(devices, facing)` (ön/arka genel), `measuredFacing(settings, devices)` (facingMode → otorite; yoksa deviceId↔etiket; ikisi de yoksa null = 'bilinmiyor'), `resolveCameraPick()` → keep/retry-device/retry-facing, `describeConstraints()`. `useCameraStream(active, {facing})` → `switchCamera()`; ilk açılışta çözülen lens `resolvedRef` ile önbelleklenir (sonraki açılışlar tek istek).",
      "Kapatılan iki mekanizma: (M2) `if (pick && current && …)` kapısı kaldırıldı — deviceId gelmese bile ana lense geçilir; (M1) yön ölçülemezse `facingMode: {exact}` ile TEK (sınırlı) yeniden deneme, olmazsa yumuşak kısıta geri çekilme.",
      "Kamera geçişi: vizörde çift dokunuş (`lib/doubleTap.ts` saf kapı + `hooks/useDoubleTap`, masaüstü için dblclick de bağlı ve çift ateşleme yutulur). Vizör AYRI bir z şeridi (z-[5]); alt kontroller z-10 ile üstünde kaldığı için deklanşöre dokunmak kamerayı DEĞİŞTİRMEZ. `touch-action: manipulation` iOS çift-dokunuş zoom'unu engeller.",
      "Tanılama: `lib/cameraDiag.ts` (12 kayıtlık halka tampon, PII yok: kısıtlar + dönen track ayarları + cihaz etiketleri), `lib/deviceReport.ts` + `lib/perfProbe.ts` (longtask sayacı), `FeedbackForm` → 'Tanılama bilgilerini ekle' (mevcut geri bildirim kanalı; arkadaşın iPhone'unda Web Inspector olmadığı için tek kanıt yolu).",
      "iOS klavye: `lib/keyboard.ts` (saf `keyboardInset`, MIN_KEYBOARD_PX=100 ile adres çubuğu gürültüsü elenir) + `hooks/useKeyboardInset` → `--kb`; MealForm/AliasForm/NutritionSheet/RecipeBuilder/OnboardingModal gövdeleri `pb-[calc(1rem_+_var(--kb))]`, odakta `scrollIntoView`.",
      "Okuma takılması: `usePullToRefresh` non-passive `touchmove`'u artık yalnızca çekilebilir dokunuşta bağlar (sayfa kaydırma yolu JS'e bağımlı değil); karar `lib/pullToRefresh.ts`'te saf ve testli.",
      "Perf: canlı `<video>` üstündeki 4 `backdrop-blur` katmanı (mod hapları, galeri, iki ipucu) yalnızca kamera HAZIR DEĞİLKEN uygulanıyor. Ölçüm iPhone'dan tanılama raporuyla gelecek (masaüstü GPU'su gösterge değil).",
      "Ölçüm tazeliği: `subscribeViewport()` (visualViewport resize/scroll) — MealActionSheet ve ProductGuide yerleşimi iOS'ta bayat `innerHeight` ile yerleşiyordu.",
      "index.html: `apple-mobile-web-app-title` + apple-touch-icon `sizes`.",
      "Doğrulama: Preview'da `?emulate=island` → MealForm geri düğmesi 73→113 px (emülasyon kapalıyken 14→54, masaüstü değişmedi); tarama sheet'i kapatma X'i 73 px; çift dokunuş '⇄ Front camera'; `--kb: 300px` → gövde padding-bottom 316 px. Kapı: typecheck 0 · test 972/972 · check:i18n 3/3 OK · build ✓.",
      "Taklit edilemeyenler (dürüstçe): gerçek inset değerleri, gerçek iOS WebKit davranışı, klavye, kamera donanımı — son kapı arkadaşın telefonu ve 6 maddelik teyit listesi (docs/superpowers/plans/2026-09-20-ios-hardening.md).",
    ],
  },
  {
    version: "0.30.4",
    date: "2026-09-16",
    summary: {
      tr: "Öğün eklerken yapay zekâ hatası alındığında artık hatanın sebei sunucu günlüğüne kaydediliyor: “x saniye sonra tekrar dene” tarzı hataların hangi dakikada, hangi sağlayıcı kademesinde tıkandığı bundan sonra kanıtlı görülebilecek.",
      en: "When an AI error occurs while logging a meal, the cause is now recorded in the server log: for “retry in x seconds” style errors, the exact minute and the failing provider tier can now be traced with evidence.",
    },
    items: [
      {
        type: "improved",
        tr: "Yapay zekâ hataları artık iz bırakıyor: hız sınırı, zaman aşımı ya da sağlayıcı hatası ayrımı sunucu günlüğüne kaydediliyor. Aynı hatayı tekrar yaşarsan sebei tahmin etmek yerine dakikasıyla birlikte görebileceksin.",
        en: "AI errors now leave a trace: rate limit, timeout and provider failures are recorded in the server log. If the same error happens again, you will see the reason with its timestamp instead of guessing.",
      },
    ],
    dev: [
      "Motivasyon: canlıda “x sn sonra tekrar dene” olayının izi yoktu — server/ai.js hataları yalnızca HTTP yanıtına çeviriyordu, tek console.error bile yoktu; kova 429'u ile upstream kota hatası ayırt edilemiyordu.",
      "server/aiLog.js (yeni izole modül): 200 kayıtlık ring buffer + sağlayıcı başına calls/ok/errors + kova doluluk snapshot'ı; hata durumunda tek satır “[ai] {...}” JSON stdout'a (journalctl'de grep '\\[ai\\]'). PII yok: prompt/görsel/uid kaydedilmez; modül asla throw etmez.",
      "server/ai.js: her sağlayıcı adımı (gemini-tier1/2/3, nim, nim-vision, opencode) callLLM dönüşlerinde aiLog.record — kova 429'u retryAfter ile, upstream hatada sağlayıcının gerçek HTTP kodu (502'ye çevrilmeden), timeout/unreachable 504, 200'de gecikme. Davranış değişikliği yok.",
      "server/index.js: izinli desen (1 require + 1 if bloğu) ile GET /api/ai/status — oturum kapısı ardında, PUBLIC_PATHS'e eklenmedi; sahibin teşhis ucu (son kayıtlar + kova dolulukları).",
      "Doğrulama: +15 yeni test (aiLog birim + ai entegrasyon), toplam 886/886 yeşil; typecheck / check:i18n / build yeşil.",
    ],
  },
  {
    version: "0.30.3",
    date: "2026-09-15",
    summary: {
      tr: "Yeni kayıt olan kullanıcıda kurulum sonrası sürüm notları ekranı ile tanıtım turu aynı anda açılıyordu; sıra artık net: önce kurulum, sonra kısa tur, en son sürüm notları.",
      en: "For new users the release-notes screen and the walkthrough used to open at the same time right after setup; the order is now clear: setup, then the short tour, then the release notes.",
    },
    items: [
      {
        type: "fixed",
        tr: "Yeni hesapta kurulum sihirbazını bitirdiğinde tanıtım turu, “Ne Var Yeni?” ekranı açıkken başlıyordu ve iki ekran üst üste biniyordu. Artık kurulum → tur → sürüm notları sırasıyla açılıyor; ikisi hiçbir koşulda aynı anda görünmüyor.",
        en: "On a new account the walkthrough started while the “What's new?” screen was open, so the two overlapped. They now appear in order — setup, tour, release notes — and never at the same time.",
      },
    ],
    dev: [
      "Kök neden: `sihirbaziAtla` bayrağı profili yazmadan ÖNCE açıyordu (`setSihirbazKapatildi(true)` → `await updateConfig`). O ağ turu boyunca hem `sihirbazAcik` hem `guideAcik` false kalıyor, sürüm popup'ı efektini tetikliyordu; yazma dönünce tur bayrağı true olup popup'ın üstüne biniyordu. Tarayıcıda üretildi (izole boş DB): 15 ms'de [], 22 ms'de [Ne Var Yeni?], 55 ms'de [Ne Var Yeni? | Hızlı Tur].",
      "Düzeltme iki katmanlı: (1) `guideAcik` artık `hasCompletedOnboarding || sihirbazKapatildi` kullanır — kapatma zaten tamamlanma sayıldığı için tur AYNI render'da sıraya girer ve ağ turunu beklemez; (2) `shouldShowGuide` yeni bir `changelogOpen` kapısı aldı, yani tur popup açıkken başlamaz (Ayarlar > “Ne Var Yeni?” tur sırası beklerken elle açılabiliyor). Kapı KARŞILIKLI: popup da tur/sihirbaz açıkken açılmaz.",
      "Doğrulama (izole boş DB + üretim derlemesi): kapatma yolu 18 ms'de yalnız [Hızlı Tur]; tamamlama yolu (5/5 “Hedeflerimi Kaydet”) 76 ms'de yalnız [Hızlı Tur]; tur “Atla” → 22 ms'de [Ne Var Yeni?]. Üç senaryoda da üst üste binme yok.",
      "guide.test.ts +3 test: popup açıkken tur başlamaz, popup kapanınca başlar (kapı kalıcı engel değil), `forceOpen` bile popup açıkken beklemez.",
    ],
  },
  {
    version: "0.30.2",
    date: "2026-09-15",
    summary: {
      tr: "Kurulum sihirbazı yenilendi: soru sayacı artık anlaşılır, küçük ekranlarda hiçbir şey taşmıyor ve adımlar arasında geçerken yön hissi var. Giriş/kayıt ekranının üstünde bir dil seçici var — telefonun dili neyse o seçili gelir, kayıt olmadan önce değiştirebilirsin. Arayüzü İngilizce veya Lehçe kullandığında artık hiçbir yerde Türkçe metin kalmıyor: kalori halkası, sağlık skoru, dışa aktarma başlıkları, ay/gün adları ve hata mesajları dahil her şey seçtiğin dilde.",
      en: "The setup wizard has been refreshed: the step counter is clearer, nothing overflows on small screens and moving between steps now has a direction. There is a language picker above the sign-in/sign-up form — it defaults to your phone's language and you can change it before creating an account. When you use the interface in English or Polish, no Turkish text is left anywhere: the calorie ring, health score, export headers, weekday names and error messages are all in your language.",
    },
    items: [
      {
        type: "improved",
        tr: "Kurulum sihirbazı elden geçirildi: “1 / 5” sayacı yerine beş bölmeli bir ilerleme göstergesi, adımlar arasında sağdan/soldan gelen yumuşak geçiş ve seçeneklerin kademeli girişi.",
        en: "The setup wizard was reworked: a five-segment progress indicator instead of the “1 / 5” badge, gentle direction-aware transitions between steps and a staggered entrance for the options.",
      },
      {
        type: "fixed",
        tr: "Küçük ekranlarda (320–360 px) sihirbazdaki başlık ve sayaç üst üste biniyordu; hedef adımındaki kartların iç boşluğu hiç uygulanmıyordu ve makro değerleri üç haneli olduğunda kırpılıyordu. Hepsi düzeltildi.",
        en: "On small screens (320–360 px) the wizard's title and counter collided; the goal step's cards had no inner padding at all, and three-digit macro values were clipped. All fixed.",
      },
      {
        type: "new",
        tr: "Giriş/kayıt ekranının üstünde dil seçici: telefonunun dili otomatik seçili gelir, hesap açmadan önce Türkçe/English/Polski arasında geçebilirsin. Seçim anında tüm ekran o dile döner.",
        en: "A language picker above the sign-in/sign-up form: it starts with your phone's language and you can switch between Türkçe/English/Polski before creating an account. The screen switches immediately.",
      },
      {
        type: "fixed",
        tr: "Kahraman kalori halkasının altındaki metinler (“kcal kaldı”, “Hedefe ulaşıldı”, “kcal aşıldı”) ve ekran okuyucu açıklaması artık seçtiğin dilde.",
        en: "The text under the hero calorie ring (“kcal left”, “Goal met”, “kcal over”) and its screen-reader description now follow your language.",
      },
      {
        type: "fixed",
        tr: "Beslenme Hedefleri ekranının başlığı, sağlık skoru cümlesi (“Kalori ve protein yolunda”) ve CSV dışa aktarma sütun başlıkları artık çevriliyor.",
        en: "The Nutrition Goals heading, the health-score sentence and the CSV export column headers are now translated.",
      },
      {
        type: "fixed",
        tr: "Haftanın gün adları (takvim şeritleri ve grafikler) dil değiştirdiğinde artık anında güncelleniyor — önceden sayfa yenilenene kadar eski dilde kalıyordu.",
        en: "Weekday names (calendar strips and charts) now update immediately when you change the language — they used to stay in the old language until you refreshed the page.",
      },
      {
        type: "fixed",
        tr: "“Beslenme Hedeflerini Düzenle” ekranındaki Profil Adı kutusu, sesli olarak saklanan gömülü profil adını gösteriyordu: İngilizce arayüzde “Varsayılan” yazıyordu. Artık seçtiğin dilde görünüyor (“Default”, “Domyślny”) — ama adı değiştirmediysen kaydettiğinde veriye çevrilmiş hâli yazılmıyor, ad dile bağlı kalmaya devam ediyor. Kendi yazdığın ad ise aynen korunuyor.",
        en: "The Profile Name box on the “Edit Nutrition Goals” screen showed the built-in profile's stored name, which is kept in Turkish: it read “Varsayılan” even in the English interface. It now follows your language (“Default”, “Domyślny”) — and if you did not rename it, saving no longer writes the translated name into your data, so it keeps following the language. A name you typed yourself is preserved exactly.",
      },
      {
        type: "fixed",
        tr: "Giriş/kayıt hataları, kamera ve görsel hataları, AI hata mesajları, alışveriş çakışması uyarısı ve “besin hafızaya kaydedildi ama bugüne eklenemedi” bildirimi dahil tüm hata metinleri seçtiğin dilde.",
        en: "All error messages follow your language: sign-in/sign-up errors, camera and image errors, AI errors, the sync conflict warning and the “saved to food memory but not added to today” notification.",
      },
      {
        type: "improved",
        tr: "AI analizi artık yanıtı senin dilinde üretiyor: İngilizce arayüzde yemek adları da İngilizce gelir.",
        en: "AI analysis now answers in your language: in the English interface the food names come back in English too.",
      },
    ],
    dev: [
      'Kapı: scripts/check-i18n.mjs artik Uc kontrol yapar — PARITY (3 dil anahtar/placeholder), KEYS (kodda t("...") ile istenen her anahtar locale\'de var mi) ve HARDCODED (sabit Turkce metin dedektoru).',
      "HARDCODED dedektoru uc imzayi birlikte arar: Turkce'ye ozgu harfler, `\\u01xx` kacislari ve ASCII Turkce kelime listesi (Hedef/Beslenme/Ekle...). Muafiyet: satir bazli `// i18n-exempt: <gerekce>` + 3 dosya (changelog.ts, i18n.ts, goals.ts profil ADLARI veri degeri).",
      "ring.ts artik SAF: cevrilmis metin degil `{key, params}` doner (RingMessage); sayilar locale-duyarli formatNumber ile METIN olarak tasinir. Ceviri CalorieRing'de t() ile yapilir. ring.test.ts anahtar+param sozlesmesini ve uc dilde cevrilebilirligini dogrular.",
      "healthScore.ts: Turkce ek uretecleri (getPlainName/getLocativeName/'ve') silindi; liste baglaci `format.ts: formatList` ile Intl.ListFormat uzerinden dile gore uretilir (ES2022 oldugu icin korumali calisma-zamani erisimi).",
      "format.ts: WEEKDAY_SHORT import aninda bir kez hesaplanan sabitti -> dil degisince takvim adlari bayatliyordu (WeekStrip/TrendChart/ReportView/WeekBars). Artik `weekdayShortList()` locale anahtarina bagli onbellekle calisir.",
      "nutrients.ts: `label`/`compactLabel` (Turkce etiketler) ve `short` (mono onek 'S'/'DY') alanlari kaldirildi -> `nutrient.<key>` ve `nutrientShort.<key>` anahtarlari. CSV basliklari ve 'eksik veri' rozeti artik dile duyarli.",
      "exporters.ts: validateBackup/exportMealsToCsv/exportAliasesToCsv `t: TFunction` alir (computeHealthScore ile ayni desen). off.ts missingLabels(food, t).",
      "server/ai.js: istemler TR/EN/PL sablonlarina ayrildi (PROMPTS); `lang` parametresi normalizeLang ile en/tr/pl'ye dusurulur, taninmazsa 'en'. Hata govdelerine kararli `code` eklendi (ai_disabled/ai_rate_limit/ai_timeout/...), istemci code'u i18n'e esler.",
      "server/index.js: /api/ai/parse ve /api/ai/vision'a `lang: b.lang` (2 satir; kullanici onayi alindi). Baska degisiklik yok.",
      "offlineSync.ts: cakisma mesaji artik IndexedDB'ye METIN degil `conflict` KODU olarak yazilir; SyncStatus operationErrorText() ile aktif dile cevirir (operasyon gunlerce kuyrukta kalabilir, dil degisebilir).",
      "bilesenler/LanguagePicker.tsx (yeni): AuthScreen (compact) ve SettingsSheet (full) ayni bileseni kullanir. Acilir menu yok, satir ici 3 segment -> yeni overlay/diyalog dogmaz (AGENTS.md K9).",
      "OnboardingModal: gecersiz `p-4.5` siniflari kaldirildi (Tailwind 3.4 spacing'de 4.5 yok -> ic bosluk hic uygulanmiyordu), `onboarding.stepStatus` {{total}} aldi, stepCounter eklendi, adim 5 izgarasi 2/3 kolona duyarli, adim basligi odaklanir (ekran okuyucu duyurur).",
      "index.css: .wizard-step-forward/back (18px yonlu translate3d + opacity, --ease-glass) ve .wizard-opt-in (menuItemIn yeniden kullanimi + inline animation-delay).",
    ],
  },
  {
    version: "0.30.1",
    date: "2026-09-15",
    summary: {
      tr: "Yeni hesaplarda kurulumun hemen ardından altı adımlık kısa bir tur başlıyor: tur uygulamayı baştan gezmez, ekranda duran ilgili bölümü vurgular ve istediğin an atlanabilir. Ayarlar'daki “Kilo & Vücut Geçmişi” ekranı artık gerçekten senin verilerini gösteriyor — son ölçümün, hedef kilon, yolun yüzde kaçını aldığın, kilo grafiği ve tüm ölçümlerinin listesi; önceden herkese aynı sabit değerleri gösteriyordu. Hedef kilonu artık Profil Bilgileri'nden değiştirebilirsin ve Ayarlar daha anlaşılır bir sıraya girdi.",
      en: "New accounts now get a short six-step tour right after setup: it doesn't march you through the app — each step highlights the part of the screen that's already there, and you can skip it at any time. The “Weight & Body History” screen in Settings now shows your real data — your latest measurement, your target weight, how far along you are, the weight chart and the full list of your measurements; it used to show the same fixed placeholders to everyone. You can now change your target weight in Profile too, and Settings itself is ordered more sensibly.",
    },
    items: [
      {
        type: "new",
        tr: 'Yeni hesapta ilk kurulumdan sonra altı adımlık kısa bir rehber açılıyor; her adımda "Sonraki" ile ilerler, "Atla" ile çıkarsın. Rehber her adımda ekrandaki ilgili bölümü vurguluyor (kalori özeti, öğün ekleme, Hafıza, + düğmesi, İlerleme, Ayarlar), yani gerçek arayüzü öğretiyor.',
        en: 'A short six-step guide now appears after first-time setup; move on with "Next" or leave with "Skip". Each step highlights the relevant part of the screen (calorie summary, adding a meal, Memory, the + button, Progress, Settings) so you learn the real interface.',
      },
      {
        type: "improved",
        tr: "Rehberi Ayarlar'dan istediğin zaman yeniden başlatabilirsin; gördükten sonra kendiliğinden tekrar çıkmaz ve hesabına bağlıdır (başka bir cihazda da yine çıkmaz).",
        en: "You can restart the tour from Settings at any time; it won't come back on its own and it's tied to your account (so it stays dismissed on your other devices too).",
      },
      {
        type: "fixed",
        tr: "“Kilo & Vücut Geçmişi” ekranındaki sahte değerler kaldırıldı: “mevcut kilo” artık en son ölçümün, “hedef kilo” ise gerçekten belirlediğin hedef; ilerleme çubuğu bu iki değere göre hesaplanıyor.",
        en: "The fake numbers on the “Weight & Body History” screen are gone: “current weight” is your latest measurement, “target weight” is the goal you actually set, and the progress bar is computed from those two.",
      },
      {
        type: "new",
        tr: "O ekranda artık ölçüm geçmişin listeleniyor (tarih, kilo ve önceki ölçüme göre fark) ve yanlış/eski bir kaydı tek dokunuşla silebiliyorsun.",
        en: "That screen now lists your measurement history (date, weight and the change since the previous one) and lets you delete a wrong or stale entry with one tap.",
      },
      {
        type: "new",
        tr: "Hedef kilonu Profil Bilgileri'nde değiştirebilirsin — kurulum sırasında girdiğin bu değer şimdiye kadar hiçbir yerde kullanılmıyordu.",
        en: "You can change your target weight in Profile — the value you entered during setup was never used anywhere until now.",
      },
      {
        type: "improved",
        tr: "Kurulumda girdiğin kilo, kilo geçmişinin başlangıç ölçümü olarak kaydediliyor; geçmiş boş kalmıyor ve ilerleme yüzdesi ilk günden anlamlı.",
        en: "The weight you enter during setup is now saved as the starting measurement of your weight history, so the history isn't empty and the progress percentage is meaningful from day one.",
      },
      {
        type: "improved",
        tr: "Ayarlar yeniden sıralandı: veri yedekleme/gizlilik/geri bildirim kendi bölümünde, bölüm başlıkları içeriğiyle uyumlu ve “Çıkış Yap” en sonda.",
        en: "Settings was reordered: data backup, privacy and feedback now sit together, section titles match what's inside them, and “Log out” is last.",
      },
      {
        type: "fixed",
        tr: "Profil bilgileri (ad, yaş, boy, kilo) artık hesabına kaydediliyor — önceden yalnızca bu cihazda saklanıyordu; profil kartı ve alanlar da boşken uydurma değerler (29 yaş / 78 kg gibi) göstermiyor.",
        en: "Your profile info (name, age, height, weight) is now saved to your account — it used to live only on this device; the profile card and fields no longer show made-up values (like age 29 / 78 kg) when empty.",
      },
      {
        type: "fixed",
        tr: "Android geri tuşu, Escape ve ekranın dışına dokunma rehberi temiz biçimde kapatıyor; arka plandaki sayfa kilitli kalıyor ve kapanınca odak açtığın yere dönüyor.",
        en: "The Android back button, Escape and tapping outside close the tour cleanly; the page behind stays locked and focus returns to where you opened it.",
      },
    ],
    dev: [
      'Kok neden: SettingsSheet\'teki weight alt-gorunumu gercek veriye baglanmamis bir yer tutucuydu — mevcut kilo localStorage->profile.weightKg->literal "78", hedef kilo i18n `settings.targetWeightValue` (3 dilde sabit "75 kg"), cubuk sabit `w-3/4`.',
      "Onboarding'in topladigi `profile.targetWeightKg` uygulamada HIC okunmuyordu (grep: yalnizca OnboardingModal + tdee tipi) — hedef kilo artik tek dogruluk kaynagi bu alan.",
      "lib/weight.ts: sortedEntries/latestEntry/seedEntry/parseBodyStats/profileWeightEntries/weightProgress (saf + testli). weightProgress tek formulle iki yonde calisir ve [0,1] kirpilir; |hedef-baslangic|<0.05 ise pct=null.",
      "components/WeightSettings.tsx (yeni): ozet + gercek ilerleme + RangePicker/WeightTrendCard + olcum listesi (tek tek silme); yazma yolu WeightCard'in kendisi (tek yazar).",
      "profileWeightEntries: yalnizca kilo alani BU oturumda duzenlendiyse yazar — sadece adi duzeltmek icin kaydetmek bugunun olcumunu bayat form degeriyle eziyordu.",
      "handleSaveProfile artik `config.profile`a yaziyor (onceden SADECE localStorage) ve form onceligi config-first'e cevrildi; `hasCompletedOnboarding` spread ile korunuyor.",
      "Sihirbaz bitisinde `seedEntry` ile bugune baslangic olcumu yazilir (try/catch — kurulumu bloklamaz; o gun kayit varsa dokunmaz).",
      'Uydurma veri temizligi: avatar fallback literal `"EB"` -> jenerik ikon; form varsayilanlari "29"/"78"/"178" -> bos; profil kartindaki kg yalnizca gercek deger varsa yazilir.',
      'Ayarlar sirasi: veri satiri Hesap & Profil -> Veri & Destek (ilk satir); kilo satiri hedeflerin altina; Destek blogu veri/gizlilik/geri bildirim/destek/yardim/surum sirasinda; `settings.accountActions` basligi "Hesap Islemleri" -> "Uygulama & Hesap"; olu anahtar `targetWeightValue` 3 dilden silindi (796 -> 814 anahtar).',
      "Backend DEGISMEDI; `config.weight` sekli (`{entries}`) ayni — migration yok.",
      "lib/guide.ts (saf): GUIDE_VERSION + parseGuideState/isGuideDone/shouldShowGuide + GUIDE_STEPS; guide.test.ts karar matrisini ve adim tablosunu kilitler.",
      "Rehber durumu `config.guide` altinda (RESERVED_CONFIG_KEYS'e dokunulmadi; anahtar `^[a-z][a-z0-9_]{0,31}$` desenine uyuyor) — backend DEGISMEDI.",
      "components/ProductGuide.tsx: tek portal, uc katman (seffaf perde + box-shadow spotlight + kart); yerlesim lib/anchor.placeAnchoredPanel ile, odak/geri-tusu useDialogFocus/useModalHistory/useBodyScrollLock ile (elle focus trap YOK).",
      "Kapilanma yolu = skipped, son adimda Tamam = completed; niyet ref'te tutulup useModalHistory'nin onClose'unda okunuyor (geri tusu ile X ayni onClose'a dusuyor).",
      "data-guide-target isaretleri: StatCardCarousel (day-summary), DayView iki ekleme CTA'si (add-meal), BottomNav sekmeleri (${tab.id}-tab) + FAB (fab).",
      "Hedef bulunamazsa kart ekranin ortasina duser (tur yarida kesilmez); changelog popup'i rehber kapanana kadar erteleniyor.",
    ],
  },
  {
    version: "0.30.0",
    date: "2026-09-13",
    summary: {
      tr: "Bir öğüne uzun basarak (ya da satırdaki ⋮ düğmesiyle) işlem menüsünü açabilirsin: şablon olarak kaydet, aynısından bir tane daha ekle, düzenle, seç, tarif olarak kaydet (100 g) ve sil. Menü, dokunduğun satırın yanında yüzen yuvarlak bir panel olarak açılır; parmağını kaldırırken aksiyon kendiliğinden çalışmaz ve arkadaki sayfa kaymaz.",
      en: "Long-press a meal (or use its ⋮ button) to open its actions: save as a template, add another one, edit, select, save as a recipe (100 g) and delete. The menu floats as a rounded panel next to the row you touched; lifting your finger won't trigger an action, and the page behind stays put.",
    },
    items: [
      {
        type: "new",
        tr: "Öğüne uzun basınca işlem menüsü açılıyor; öğünü tek dokunuşla şablon olarak kaydedebiliyorsun.",
        en: "Long-pressing a meal opens an action menu; you can save the meal as a template with one tap.",
      },
      {
        type: "new",
        tr: "Menü, dokunduğun satıra demirlenen yüzen yuvarlak bir panel: basış noktasından büyüyerek açılır, satırlar 30 ms arayla gelir, kapanırken aynı yoldan geri çekilir.",
        en: "The menu is a floating rounded panel anchored to the row you touched: it grows from your press point, its rows arrive 30 ms apart, and it retracts the same way when it closes.",
      },
      {
        type: "new",
        tr: "Uzun basarken satırın altında 500 ms'lik bir dolgu göstergesi ilerliyor: ne kadar tutman gerektiğini ve basışın nereye gittiğini gösterir.",
        en: "While you hold, a 500 ms fill indicator advances along the bottom of the row, showing how long to hold and where the press is heading.",
      },
      {
        type: "new",
        tr: "Menüden öğünü bugüne kopyalayabilir, seçim moduna alabilir ve tarif olarak kaydedebilirsin.",
        en: "From the menu you can copy a meal to today, add it to a selection, or save it as a recipe.",
      },
      {
        type: "fixed",
        tr: "Uzun basıp parmağını kaldırınca menü kendiliğinden bir aksiyon çalıştırmıyor ya da kapanmıyor (parmağın kalkışı menüye geçmiyor).",
        en: "Lifting your finger after a long press no longer triggers or dismisses the menu by itself (the release doesn't leak into the menu).",
      },
      {
        type: "fixed",
        tr: "Menü açıkken arkadaki sayfa hiç kaymıyor; kaydırma denemeleri menü kapanana kadar yutulur.",
        en: "While the menu is open the page behind cannot scroll; scroll attempts are swallowed until it closes.",
      },
      {
        type: "fixed",
        tr: "Kaydedilmiş şablonlar Bugün sekmesinde yeniden görünüyor (tek dokunuşla ekleme çipleri).",
        en: "Saved templates are visible again on the Today tab as one-tap add chips.",
      },
      {
        type: "improved",
        tr: '"Şablon olarak kaydet" ve "Tarif olarak kaydet (100 g)" artık ne yaptıklarını söylüyor: şablon öğünü tek dokunuşla geri getirir, tarif hafızada 100 g\'ı üzerinden hesaplanan yeni bir besin yaratır.',
        en: '"Save as a template" and "Save as a recipe (100 g)" now say what they do: a template brings the meal back with one tap, a recipe creates a new food in memory measured per 100 g.',
      },
      {
        type: "improved",
        tr: "Menü klavyeyle de tam kullanılabiliyor: Tab panelin içinde kalır, Escape kapatır ve kapanınca odak menüyü açtığın satıra geri döner.",
        en: "The menu is fully keyboard-usable: Tab stays inside the panel, Escape closes it, and focus returns to the row you opened it from.",
      },
      {
        type: "fixed",
        tr: "Menüdeki satırlar (sil, düzenle, şablon kaydet) artık çıkış animasyonunu beklemeden kapanmıyor; bekleme süresi kısaltıldı ve hareket her aksiyonda aynı.",
        en: "Menu rows (delete, edit, save as template) no longer drop the panel without its exit motion; the wait is shorter and every action now moves the same way.",
      },
      {
        type: "fixed",
        tr: "Tam ekran pencerelerde (öğün ekle/düzenle, besin ekle, tarif, besin detayı, ilk kurulum) klavye kullanırken Tab artık pencerenin dışına kaçmıyor, Escape kapatıyor ve kapanınca odak açtığın yere dönüyor.",
        en: "In full-screen sheets (add/edit meal, add food, recipe, nutrition detail, onboarding) Tab no longer escapes the window, Escape closes it, and focus returns to where you opened it.",
      },
    ],
    dev: [
      "lib/mealActions.ts (saf): mealToTemplate, duplicatePayload, buildRecipePreset, canSaveAsRecipe, mealMenuActions, mealSheetReducer.",
      "Uzun basma: lib/longPress.ts + hooks/useLongPress.ts; usePressSpring handler'lari ile birlestirildi, sentetik click yutulur, `holding` dolgu gostergesini besler.",
      "Basış kapısı (lib/pressGate.ts + hooks/usePressGate.ts): iki fazlı (basili: zaman asimi yok / birakildi: 400 ms click penceresi); capture asamasinda click yutulur, `data-gated` hover/active'i sondurur. Sizinti uretim derlemesinde olculdu (click perdeye dusuyordu).",
      "lib/anchor.ts (saf): placeAnchoredPanel — alt/ust secimi, kenar kisitlari, transform-origin basis noktasindan; MealActionSheet artik paylasilan Modal'i degil kendi yuvarlak panelini kullaniyor (portal + FAB malzeme dili).",
      "Arka plan kilidi: onTouchMove preventDefault React 17+ (passive) yuzunden ETKISIZDI — wheel/touchmove icin pasif olmayan pencere dinleyicisi eklendi; panelin kendi govdesi muaf.",
      "Animasyon: index.css .menu-panel-in/out, .menu-item-in (30 ms stagger), .menu-step-in, .hold-fill — iki temada da calisir (velvet dahil).",
      "Sablon cipleri enableScan'den ayrildi (o bayrak artik hic true gecmiyordu — cipsler ölüydü); HistoryPage showTemplates={false}.",
      "Menu → MealForm/RecipeBuilder gecisi afterHistoryBackSettles ile sarili (zombi gecmis girdisi yok).",
      "updateConfig cevrimdisi kuyruga girmedigi icin 'Sablona ekle' offline'da pasif; sil/cogalt kuyruga girer.",
      "Inceleme sertlestirmesi: useLongPress onPointerLeave + pencere seviyesinde pointerup emniyeti (capture kaybolsa da jest sonlanir); clearClickSuppression artik gercekten donuyor (tipcheck kirikti).",
      "Simetrik cikis TEK yoldan yonetiliyor: MealActionSheet.closeThen(cikis animasyonu → aksiyon) — sil/sablon/cogalt/duzenle/sec/tarif yollarinin HEPSI ayni hareketi izler; unmount'ta cikis zamanlayicisi temizlenir.",
      "aria-modal iddiasi karsilandi: Tab tuzagi + kapanista odak iadesi (Modal.tsx deseni). menu-panel-out artik girisin baslangic degerine (scale 0.92) doner.",
      "anchor: kenar bosluklari yalnizca sigdiginda uygulanir (cok dar WebView'da tasma yok); kullanilmayan PANEL_MIN_WIDTH kaldirildi.",
      "Diyalog odak yonetimi tek kaynakta: lib/focusTrap.ts (saf: FOCUSABLE_SELECTOR, nextTrapIndex, acik diyalog yigini) + hooks/useDialogFocus.ts. Modal/ScanSheet/MealActionSheet'teki uc elle kopya teklesti; OnboardingModal ve dort data-modal tam-ekran sheet (MealForm, RecipeBuilder, AliasForm, NutritionSheet) ayni hook'a baglandi — aria-modal ilan edip tuzak kurmayan iddia kapandi.",
      "Ic ice diyaloglarda Escape artik tek katmani kapatir (kamera sheet'i icindeki onay karti + Modal ayni olayda ikisi birden kapaniyordu) — yigin tepesini lib/focusTrap.ts belirler.",
      "Olcumle bulunan iki hata: (1) kapsayici `visibility: hidden` iken focus() SESSIZCE basarisiz oluyordu (yerlesim olculmeden once odak cagriliyordu) — hook artik `ready` ile yeniden deniyor ve basariyi olcuyor; (2) odagi tasiyan efekt ayri bir efekte bolununce previouslyFocused artik panelin kendisi oluyordu ve kapanista odak BODY'ye donuyordu — yakalama ref'e alinip odak denemesinden ONCE yapiliyor.",
      "Menu cikis animasyonu 160 ms → 120 ms (MealActionSheet EXIT_MS + index.css menu-panel-out/menu-scrim-out birlikte): sil 159 ms, duzenle 166 ms (click→form), Escape 30 ms.",
    ],
  },
  {
    version: "0.29.0",
    date: "2026-09-08",
    summary: {
      tr: "Kayıtlı besinler için varsayılan birim seçebilirsin. Yeni öğünlerde yumurtayı adet, protein tozunu ölçek gibi kendi alışkanlığına uygun şekilde kullanmak artık daha hızlı.",
      en: "You can now choose a default unit for saved foods. New meals can start with the unit you actually use, such as pieces for eggs or scoops for protein powder.",
    },
    items: [
      {
        type: "new",
        tr: "Her kayıtlı besin için varsayılan birim belirleme desteği eklendi.",
        en: "Added support for choosing a default unit for each saved food.",
      },
      {
        type: "improved",
        tr: "Yeni öğünlerde varsayılan birimin porsiyon miktarı otomatik olarak doğru dönüştürülüyor.",
        en: "Default meal quantities are now automatically converted to the selected unit.",
      },
    ],
    dev: ["Alias defaultUnit alanı; g fallback'i ve özel birim serving dönüşümü."],
  },
  {
    version: "0.28.9",
    date: "2026-09-07",
    summary: {
      tr: "Güvenlik iyileştirmeleri yapıldı: beklenmedik hatalar artık detay sızdırmıyor, öğün ve besin kayıtlarında giriş doğrulaması güçlendirildi.",
      en: "Security improvements: unexpected errors no longer leak details, and stricter input validation was added for meal and food entries.",
    },
    items: [
      {
        type: "fixed",
        tr: "Beklenmedik hatalarda teknik detayların (iç klasör yolları vb.) ekrana düşmesi engellendi.",
        en: "Unexpected errors no longer expose technical details (such as internal file paths) on screen.",
      },
      {
        type: "fixed",
        tr: "Öğün ve besin kayıtlarında giriş doğrulaması güçlendirildi: geçersiz kayıtlar sunucuda reddediliyor.",
        en: "Input validation strengthened for meal and food entries: invalid records are now rejected on the server.",
      },
    ],
    dev: [
      "Beklenmedik 500'ler client'a genel mesaj döner (madde 13).",
      "server/meals.js izole modülü ile /api/day öğe doğrulaması (madde 6,25).",
    ],
  },
  {
    version: "0.28.8",
    date: "2026-09-04",
    summary: {
      tr: "Artık uygulama içinden doğrudan geri bildirim gönderebilir ve yeni özellik isteyebilirsin. Ayrıca her güncellemeden sonra nelerin değiştiğini bu changelog ekranından görebilirsin.",
      en: "You can now send feedback and request new features right from the app. You can also see what changed in every update from this in-app changelog screen.",
    },
    items: [
      {
        type: "new",
        tr: 'Uygulama içinden geri bildirim ve özellik isteği gönderebilirsin ("Özellik iste ve geri bildirim" bölümünde).',
        en: 'Send feedback and feature requests from inside the app (in the "Request a feature & feedback" section).',
      },
      {
        type: "new",
        tr: "Her sürüm sonrası değişiklikleri sana gösteren changelog eklendi (bu ekran).",
        en: "Added a changelog that shows you what changed after each release (this screen).",
      },
    ],
    dev: [],
  },
  {
    version: "0.28.0",
    date: "2026-08-31",
    summary: {
      tr: "0.28 serisiyle uygulama çevrimdışı da kullanılabilir hale geldi: internet olmasa bile kayıtlarını tutar, bağlanınca otomatik senkronize eder. Arayüz Türkçe, İngilizce ve Lehçe olarak tamamen çevrildi; kamera ve barkod tarama elden geçirildi. Ayrıca Android (Play Store) hazırlıkları başladı.",
      en: "With the 0.28 series the app now works offline: you can keep logging without an internet connection and it syncs automatically once you're back online. The whole interface is now fully translated into Turkish, English and Polish; camera and barcode scanning were reworked. Android (Play Store) groundwork also began.",
    },
    items: [
      {
        type: "new",
        tr: "Çevrimdışı destek: internet olmadan da kayıt yapabilir, verilerin bağlantı gelince otomatik senkronize olur.",
        en: "Offline support: log entries without an internet connection; data syncs automatically when you're back online.",
      },
      {
        type: "new",
        tr: "Tüm arayüz Türkçe, İngilizce ve Lehçe dillerine eksiksiz çevrildi.",
        en: "The full interface is now translated into Turkish, English and Polish.",
      },
      {
        type: "improved",
        tr: "Kamera ve barkod tarama deneyimi iyileştirildi.",
        en: "Camera and barcode scanning experience improved.",
      },
      {
        type: "improved",
        tr: "Android sürümü ve Play Store yayını için hazırlıklar başladı.",
        en: "Preparations started for an Android build and Play Store release.",
      },
    ],
    dev: [
      "feat(offline): yazma kuyrugu + projection + conflict korumali sync + SyncStatus UI",
      "feat(offline): sync cift sekme korumasi (Web Locks) + arama/barkod/kamera cevrimdisinda kilitli",
      "feat(i18n): react-i18next kurulumu + EN/TR/PL tam geçiş (Sayfalar/Modal'lar/leaf card'lar)",
      "fix(camera): ScanSheet elle giriş + önizleme geri navigasyonu; barkod modunda manuel giriş",
      "feat(capacitor): Android platformu + Play Store sarmalayıcı hazırlığı",
      "feat(ai): fotoğraf yükleme için tek seferlik onay + Sentry crash raporlama",
    ],
  },
];

export const CHANGELOG_LATEST = CHANGELOG[0]?.version ?? null;
