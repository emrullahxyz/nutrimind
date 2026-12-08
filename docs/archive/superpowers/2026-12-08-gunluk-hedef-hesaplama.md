# Günlük hedef hesaplama uygulama planı
## Durum

| Alan | Tamamlanma kanıtı |
|---|---|
| Enerji ve makro | `src/lib/tdee.ts:44`, `src/lib/tdee.ts:85`, `src/lib/tdee.ts:144` ve `src/lib/tdee.test.ts`. Sekiz NASEM referans örneği ve BKİ sınırları doğrulandı. 79.593 geçerli makro dağılımı ayrıca tarandı. |
| Önizleme ve elle giriş | `src/components/OnboardingModal.tsx:56`, `src/components/OnboardingModal.test.tsx` ve `src/App.tsx:283`. Mobil Chrome kayıt akışında 2.275 kcal örneği ve elle 1.100 kcal kaydı geçti. |
| Hedef profilleri ve Ayarlar | `src/lib/api.ts:156`, `src/lib/goals.ts:281` ve `src/components/GoalsForm.tsx:290`. Seçili profil yeniden hesaplandı ve diğer profiller, besinler ve gün atamaları korundu. Açık formda yeni değer görüldü ve tekrar kaydedildi. |
| Kayıt ve çakışma | `src/lib/goalSetup.ts:35`, `src/lib/goalSetup.ts:126`, `src/App.tsx:148` ve `src/lib/goalSetup.test.ts`. Profil yazımı hata verince yeniden deneme kalori hedefini ikinci kez yazmadı. Çevrimdışı hata sonrası bağlantı geri geldiğinde kayıt tamamlandı. Silinen profil ve dışarıdan eklenen profiller açık seçim gerektirdi. |
| Egzersiz | `src/components/HeroCalorieCard.tsx:31` ve `src/components/HeroCalorieCard.test.tsx`. Mobil Chrome'da 300 kcal egzersizle yeni hedef 2.200, eski hedef 2.500 kcal göründü. |
| Son kontrol | Kod commit'i `ec5de50`. TypeScript, 87 dosyada 1.676 test, 3 dilde 1.011 anahtar ve üretim derlemesi geçti. Mevcut interpolasyon ve paket boyutu uyarıları sürdü. |

> Uygulayıcılar görevleri sırasıyla ve kendi doğrulama adımlarıyla yürütür. Uygulama sırasında `superpowers:subagent-driven-development` veya `superpowers:executing-plans` kullanılır.

**Amaç.** Nutrimind'de yetişkinler için kaynaklı bir günlük koruma tahmini ve bu tahminle tutarlı makrolar üretmek, kilo değişimi ve manuel hedef akışlarını korumak.

**Mimari.** Saf hesaplama sonucu sihirbazın önizlemesini ve kaydettiği değerleri besler. Hesaplanan hedefin yöntemi hedef profiliyle birlikte saklanır. Profil ve isteğe bağlı başlangıç tartısı, mevcut API uçlarıyla ve yeniden denenebilir adımlarla kaydedilir.

**Teknoloji.** React, TypeScript, Vitest, react-i18next ve mevcut Node/SQLite API.

**Tasarım sözleşmesi.** Bu belgedeki kararlar ve kabul matrisi.

## Genel kurallar

- Başlamadan `pnpm typecheck` çalıştır. Son kapıda `pnpm typecheck`, `pnpm test`, `pnpm check:i18n` ve `pnpm build` çalıştır.
- `server/index.js` ve SQLite dosyasına dokunma. Hedefleri `updateGoals`, profil ve tartıyı `updateConfig` ile yaz. Sunucudan yeniden oku.
- Yeni kullanıcı metinlerini TR, EN, PL dillerine ekle. Saf hesaplayıcı çeviri anahtarı için sabit hata kodu döndürür.
- Su, şeker, sporcu/klinik beslenme ve geçmiş hedeflerin nasıl çözümlendiği bu çalışmanın kapsamı dışında.

## Model ve kapsam kararları

35 yaşında 175 cm ve 75 kg az aktif bir erkek için NASEM koruma tahmini 2775,42 kcal/gün. Mifflin–St Jeor aynı girdilerle 1673,75 kcal/gün dinlenme harcaması verir. EFSA, Henry dinlenme denklemlerini 1,4/1,6/1,8/2,0 PAL ile çarpar ve AB grup referansları için BKİ 22 üzerinden ağırlık varsayar. Nutrimind koruma tahmini için NASEM 2023 Tablo 5-16'yı, yetişkin aktiviteleri için Tablo 5-4'ü kullanır. Denklem yaş (yıl), boy (cm), ağırlık (kg) ve aktivite kategorisiyle toplam enerjiye ulaşır. NASEM yetişkin örnekleminde ortalama mutlak hata erkekler için 266, kadınlar için 191 kcal/gün. Bu grup ölçümleri kişiye özel hata payı olarak gösterilmez. [NASEM denklem ve performans tabloları](https://www.nationalacademies.org/read/26818/chapter/7) · [Mifflin ve ark.](https://pubmed.ncbi.nlm.nih.gov/2305711/) · [EFSA enerji görüşü](https://pmc.ncbi.nlm.nih.gov/articles/PMC13159830/)

Otomatik öneri genel olarak sağlıklı, 19 yaş ve üzerindeki, gebelik veya emzirme döneminde olmayan yetişkinlerle sınırlıdır. Tıbbi beslenme planı izleyen, bu koşulları onaylayamayan veya modelin gerektirdiği cinsiyet kategorisini seçmek istemeyen kullanıcı manuel hedef ekranına geçebilir. Sağlık durumu cevabı yalnızca oturumluk tutulur. Form yaş için 19–120 tam yıl, boy için 100–250 cm, ağırlık için 25–400 kg sonlu değer kabul eder. Bu aralıklar ürünün veri giriş sınırlarıdır. Alışılmış aktivite açıklaması iş, ulaşım, ev işleri ve egzersizi birlikte kapsar. Eski beşli aktivite seçimini yeni kategoriye dönüştürmek yerine yeni hesapta dört seçenekten birini açıkça seçtir. [Health Canada etkinlik örnekleri](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html)

Koruma modunda günlük hedef koruma tahminidir. Uygun yetişkinde kayıp için koruma tahmininin %90'ı, kazanım için %110'u en yakın tam kcal'a yuvarlanarak başlangıç önerisi olur. Önizleme koruma ile günlük hedefi ve aradaki farkı gösterir. Kullanıcı değeri koruma tahmininden en fazla %15 sapacak şekilde düzenleyebilir. Farkın işareti hedef yönüyle aynı olmalı. Hesaplanan koruma ve önerilen günlük hedef 1200 kcal/gün üstünde ve sonlu olmalı. Uygulanamayan öneride sayı kırpılmaz. %10, %15 ve 1200 eşiği uygulamanın otomatik yardım politikasıdır. Önizleme onaylanınca kayıt yapılır. Uzmandan alınan hedef dahil, manuel hedef belirleme ayrı girişten sürer.

Kilo kaybı önerisi genel yetişkin eşiğiyle mevcut BKİ ≥25, hedef BKİ ≥18,5 ve hedef ağırlık mevcut ağırlıktan düşük olduğunda sunulur. Koruma için ayrı hedef kilo istenmez. Kilo alımı için hedef ağırlık mevcut ağırlıktan yüksek olmalı. Mevcut BKİ <18,5, açıklanamayan kilo değişimi veya mevcut/şüphelenilen yeme bozukluğu otomatik öneriyi kapatır. Sağlık cevabı ve hesaplanan BKİ ayrı veri olarak kaydedilmez. 18,5 ve 25, nüfus düzeyi sınıflandırma eşikleridir. NICE bazı köken gruplarında daha düşük eşikler kullanır. Uygulama bireysel kilo değerlendirmesi yapmaz. NASEM koruma tahmininden sonra zaman içindeki ağırlıkla kademeli ayarlama önerir. Hall modelinde harcama ağırlığa göre değişir. Arayüz kg/hafta veya hedef tarih vaat etmez. NICE 800–1200 kcal aralığını uzman destekli programlara ayırır. [NHS yetişkin fazla kilo rehberi](https://www.nhs.uk/conditions/overweight-and-obesity/) · [NICE BKİ değerlendirmesi](https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity) · [NHS istemsiz kilo kaybı](https://www.nhs.uk/symptoms/unintentional-weight-loss/) · [NICE yeme bozuklukları](https://www.nice.org.uk/guidance/ng69/chapter/Recommendations) · [NASEM uygulama bölümü](https://www.nationalacademies.org/read/26818/chapter/9) · [Hall ve ark.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593/) · [NICE NG246 enerji yaklaşımı](https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet)

Makro politikası TÜBER yetişkin enerji paylarını kullanır: karbonhidrat %45–60, protein %10–20, yağ %20–35. Başlangıç seçimi %55/%15/%30. EFSA'nın sağlıklı yetişkin nüfusu için 0,83 g/kg/gün protein referansı, uygunluk kontrolünde kullanılır. Lif hedefi 25 g/gün. Lif ayrı bir hedef alanıdır. 4/4/9, uygulamanın öneri bütçesi için kullandığı enerji eşitliğidir. [TÜBER 2022, yetişkin referans tabloları](https://hsgm.saglik.gov.tr/depo/birimler/saglikli-beslenme-ve-hareketli-hayat-db/Dokumanlar/Rehberler/Turkiye_Beslenme_Rehber_TUBER_2022_min.pdf) · [EFSA protein referansı](https://efsa.onlinelibrary.wiley.com/doi/full/10.2903/j.efsa.2012.2557) · [EFSA lif referansı](https://www.efsa.europa.eu/sites/default/files/2017_09_DRVs_summary_report.pdf)

## Görev 1. Saf enerji ve makro hesaplayıcısı

**Dosyalar.** `src/lib/tdee.ts`, `src/lib/tdee.test.ts`; yeni paylaşılan tip gerekiyorsa `src/types.ts`.

- [x] `estimateMaintenance(input)` için tablo testleri ekle. Girdi `gender`, `age`, `heightCm`, `weightKg`, `pal` alanlarından oluşur. PAL anahtarları `inactive | low_active | active | very_active` ve bantları sırasıyla [1,00; 1,53), [1,53; 1,68), [1,68; 1,85), [1,85; 2,50). Sonuç `{ ok: true, kcalRaw, kcal }` veya `{ ok: false, reason: "invalidInput" | "energyOutOfScope" }`. Girdi geçerliyse `kcal = Math.round(kcalRaw)`. Sonlu olmayan sonuçta, ham veya yuvarlanmış sonuç ≤1200 ise `energyOutOfScope`. Kadın 120 yıl / 100 cm / 25 kg, hareketsiz sonucu 608,45 kcal ile otomatik yardım kapalı. Ham değerin sıfır, negatif, `NaN` ve `Infinity` olduğu durumlarda da aynı sonuç doğrulanır.
- [x] Sekiz formülü `sabit + yaşK × yaş + boyK × boy + kiloK × kilo` şeklinde uygula. Katsayıları uygulama sırasıyla tablodan al.

| Kategori | Erkek: sabit / yaş / boy / kilo | Kadın: sabit / yaş / boy / kilo |
|---|---|---|
| Inactive | 753.07 / -10.83 / 6.50 / 14.10 | 584.90 / -7.01 / 5.72 / 11.71 |
| Low active | 581.47 / -10.83 / 8.30 / 14.94 | 575.77 / -7.01 / 6.60 / 12.14 |
| Active | 1004.82 / -10.83 / 6.52 / 15.91 | 710.25 / -7.01 / 6.54 / 12.34 |
| Very active | -517.88 / -10.83 / 15.61 / 19.11 | 511.83 / -7.01 / 9.07 / 12.56 |

| Test girdisi | Inactive | Low active | Active | Very active |
|---|---:|---:|---:|---:|
| Erkek, 35 yıl, 175 cm, 75 kg | 2569,02 | 2775,42 | 2960,02 | 3268,07 |
| Kadın, 22 yıl, 165 cm, 63 kg | 2112,21 | 2275,37 | 2412,55 | 2645,44 |

- [x] `suggestMacros(kcal: number, weightKg: number)` için test ekle. Başarılı sonuç `{ ok: true, nutrition: { kcal, protein, carbs, fat, fiber } }`. Geçersiz veri için `invalidInput`, uygulanabilir tahsis bulunmazsa `macroInfeasible` döndür. Her bir gram en fazla bir ondalık. En fazla 1 kcal yuvarlama farkı. Protein referansının, enerji yüzdelerinin, lifin ve enerji toplamının yuvarlanmış sonuçta aynı anda sağlandığını test et.
- [x] 0,1 g adımlarla çalış. `pMin = ceil(10 * max(kcal * 0.10 / 4, weightKg * 0.83))`, `pMax = floor(10 * kcal * 0.20 / 4)`. Protein için önce %15'e en yakın uygulanabilir adımı seç. Yağı %30'a en yakın 0,1 g adımlarından seçerken %20–35 aralığına ve karbonhidrat için enerji bırakmasına bak. Karbonhidratı kalan `(kcal - 4*P - 9*Y)/4` üzerinden 0,1 g'a yuvarla, %45–60 sınırı ve enerji hatası ≤1 kcal kontrolünü yap. Yuvarlama sınırında karbonhidratın aralığındaki en yakın adımı kullan. Sonlu, pozitif ve uygulanabilir sonuç yoksa hata döndür. Lif 25 g. Testlerde aralık kıyaslamalarında kayan nokta toleransı `1e-8`.
- [x] `validateGoalAdjustment({ mode, heightCm, currentKg, targetKg, maintenanceKcal, enteredKcal })` saf doğrulamasını ekle. Koruma modunda sonuç `maintenanceKcal`. Değişim modunda hem mevcut hem hedef kilo için 25–400 kg sonluluk/aralık denetimini uygula. `-1`, 0, boş değer, `NaN` ve sonsuzluk reddedilir. BKİ hesabı `kg / (heightCm / 100) ** 2` ile yapılır. Geçerli girişte `enteredKcal` yoksa başlangıç önerisini üret. Enerji için `abs(kcal - maintenanceKcal) <= 0.15 * maintenanceKcal`, farkın işareti ve `Number.isInteger(kcal) && kcal > 1200` aranır. Hatalar `weightDirection`, `bmiOutOfScope`, `kcalDirection`, `kcalRange` veya `invalidInput`. Sağlık uygunluğu oturumluk UI kontrolünden gelir ve kaydetme öncesi tekrar değerlendirilir. Hesaplama ve kayıt butonu aynı doğrulama sonucunu kullanır.
- [x] `pnpm test src/lib/tdee.test.ts` çalıştır. Eski `calculateTDEE` çağrılarını uygulama geçişinden sonra kaldır. Tarihsel hata örneklerini yeni akış için regresyon olarak tut.

## Görev 2. Önizleme, manuel seçenek ve hedef kaynağı

**Dosyalar.** `src/components/OnboardingModal.tsx`, `src/components/GoalsForm.tsx`, `src/components/SettingsSheet.tsx`, `src/types.ts`, `src/lib/api.ts`, `src/lib/goals.ts`, `src/i18n/locales/{tr,en,pl}.json`. Testler `src/lib/api.test.ts`, `src/lib/goals.test.ts` ve `src/components/OnboardingModal.test.tsx`.

- [x] Eksik seçim, uyumsuz hedef yönü, geri dönüp boyu değiştirme ve kcal düzenleme senaryolarını test et. `OnboardingModal` içinde boş veya geçersiz alanları varsayılan yaş, boy, kilo ya da cinsiyetle dolduran `currentInput` yerine doğrulanmış girdi üret. Otomatik önizleme alanları salt gösterim olarak kalsın. Hesaplanan kcal ve gramlar aynı sonuçtan gelsin. Kilo değişiminde girilen kcal değiştiğinde tüm gramlar yeniden türesin. Önceki adım değiştiğinde öneri anında yeniden doğrulansın. Kaydet butonu ve `handleFinish` aynı geçerlilik kontrolünü uygulasın.
- [x] Uygun olmayan kullanıcıya, makro ayrışımı bulunamayan girdiye ya da kendi gramlarını isteyen kullanıcıya Ayarlar → Hedefler'deki mevcut `GoalsForm` yolunu aç. Mevcut hedefleri taşı, giriş yapılmadan kayıt başlatma. Elle yönetilen hedeflere hesaplama sınırlarını uygulama. Sabit −500/+350 açıklamalarını üç dilde kaldır. Önerinin ilk etiketi “Tahmini koruma enerjisi”, seçilen değerin etiketi “Günlük hedef” olsun.
- [x] `GoalProfile` için bağımsız opsiyonel `energyMethod?: "nasem2023" | "weeklySplit"` ve `exercisePolicy?: "included" | "add"` alanlarını ekle. `parseGoals` her alanı kendi tanınan değerleriyle okur. Doğrudan onaylanan öneri `nasem2023` ve `included` taşır. Sonradan elle kcal düzenlenirse `energyMethod` temizlenir fakat `exercisePolicy` kalır. Ad/lif düzenlemeleri her iki alanı korur. `applySuggestion` dağıtımdaki antrenman/dinlenme profillerini `weeklySplit` ile ve tabanın egzersiz politikasıyla oluşturur. Haftalık dağıtımın kaynak profillerinde farklı politikalar varsa uygulamadan önce kullanıcı dağıtımın üreteceği profiller için “Egzersiz hedefe dahil” veya “Egzersizi hedefe ekle” seçimini yapar. Haftalık şablondaki mevcut kaynaklar `weekProfiles` ile çözülür. Elle oluşturulan profillerin varsayılan davranışı `add`. Gün istisnası mevcut profil kimliğine bağlandığında o profilin politikası kullanılır. Sunucu `goalsError` denetiminden sonra PUT gövdesini JSON olarak saklar, istemcinin `parseGoals` kodu ise yalnızca seçtiği alanları döndürür. V1, eski V2, bilinmeyen değer, iki alanın birlikte ve ayrı ayrı yazılıp okunması, haftalık dağıtım ve elle ince ayar için test ekle.
- [x] Ayarlar → Profil kayıtlarında eski `bmr` ve `tdee` alanlarını güncel bir tahmin olarak kullanma. Boy, yaş veya kilo kaydedildiğinde hedefleri kendiliğinden güncelleme. Hedefler ekranına açık “Hedefi yeniden hesapla” girişi ekle. Var olan form verisini taşı, yeni PAL seçimi gerekli olduğunda boş başlat. Kaydetmeden önce seçili profilin adı ve eski/yeni değerler görünür. Yalnızca seçili profilin kcal, protein, karbonhidrat, yağ, lif ve yöntem alanlarını değiştir. Diğer besin hedeflerini, adları, profil listesini, haftalık atamaları ve gün istisnalarını koru.

## Görev 3. Kayıt, tekrar deneme ve egzersiz

**Dosyalar.** `src/App.tsx`, `src/components/OnboardingModal.tsx`, `src/components/DayView.tsx`, `src/components/StatCardCarousel.tsx`, `src/components/HeroCalorieCard.tsx`. Yeni odaklı testler `src/lib/goalSetup.test.ts`, `src/components/OnboardingModal.test.tsx`, `src/components/HeroCalorieCard.test.tsx`. Kayıt kararları bileşenden test edilemiyorsa `src/lib/goalSetup.ts` içinde saflaştır.

- [x] `App` otomatik açılışında öğünsüz hesap kontrolüne profil verisi ve v2 hedef içeriği kontrolü ekle. Yalnızca yapılandırılmamış varsayılan tek profil otomatik kurulum alır. Boş günleri olsa da adı/değerleri değiştirilmiş, ek profili, haftalık ataması veya istisnası olan hesap hesaplayıcıya açık girişle ulaşır. Yeni hesapta sunucunun düz varsayılanı parse edildiğinde tek `default` profilde 2600/145/360/72/30 bulunur. Sıfır hedefli parse sonucu ve eski hesap için de mevcut açılış davranışını test et. Otomatik akışta kayıt anındaki taze hedefler özel hale geldiyse kullanıcıdan yeniden seçmesini iste.
- [x] `App.sihirbaziTamamla` için mevcut hedef → profil → isteğe bağlı başlangıç tartısı sırasını koru. İlk istek öncesinde taze sunucu verisinden hesap kimliği, değiştirilen profil kimliği ve alanları, önceki/hedef değerleri içeren tek kayıt niyeti oluştur. Niyeti yalnızca bellek içinde tut. Form gönderildiği anda ref ile kilitle. Gönderim sürerken kapat, atla, geri ve ikinci gönderim eylemlerini engelle. Oturum değişirse niyeti temizle. Tarayıcı depolamasının erişilebilirliği kayıt önkoşulu değildir.
- [x] İlk yazımda ve her yeniden denemede `fetchData()` ile sunucu durumunu oku. Sahip olunan alanlar istenen değerdeyse o adımı atla. Alanlar başlangıç değerindeyse yalnızca sahip olunan alanları taze yapı üzerine birleştir ve mevcut bağlam işleviyle yaz. Bunların dışında bir değer varsa çakışmayı bildir, kullanıcıya güncel hedefi göster ve yeniden onay iste. Hedef adımı doğrulanmadan `hasCompletedOnboarding` yazma. Profil adımı yazılmadan önce taze profilde diğer alanları koru. Ağ yanıtı veya refetch kaybolduğunda bu oturumun bekleyen kaydını bellekte tut. Sayfa yenilendiğinde kalan sunucu değerleri korunur. Hesaplayıcıya yeniden giren kullanıcı güncel değerleri görür, eksik girdileri tamamlar ve yeniden açıkça onaylar. API ölçülü çakışma kontrolü sağlar: taze okuma görülen değişiklikleri saptar, iki sekmede eşzamanlı yazım için atomiklik garantisi yoktur.
- [x] Hedef ve profil doğrulandığında niyeti temizle. İlk kurulumda taze tartı geçmişinde bugüne ait ölçüm yoksa `seedEntry` ile ekle. Mevcut günün ölçümüne dokunma. Tartı isteği hata verirse hedef tamamlandı olarak kalır ve ayrı bildirim gösterilir. Yeniden hesaplama tartı yazımı başlatmaz. Başarı ve hata yollarında mevcut Modal odak/geçmiş davranışı korunsun. Atla akışı hedeflere yazmasın.
- [x] `DayView` içinde etkin profili `effectiveProfile(goals, date)` ile çöz. `StatCardCarousel` üzerinden `HeroCalorieCard`a `addExerciseToTarget = profile.exercisePolicy !== "included"` aktar. `adjustedTarget = target + (addExerciseToTarget ? burnedKcal : 0)`. Egzersizin hedefe dahil olduğu profilde egzersiz enerjisi ayrı satırda ve artı öneki olmadan görünür. Halka, kalan kcal ve hedef yüzdesi aynı `adjustedTarget` değerini kullanır. Politikası ayrı belirtilmemiş eski veya manuel profilde mevcut ilave ve gösterim sürer. Egzersiz kaydı, MET hesabı ve tarih bazlı çözüm aynı kalır.

## Kabul ve doğrulama

| Alan | Girdi veya hata | Beklenen |
|---|---|---|
| NASEM kaynak örneği | Kadın, 22 yıl, 165 cm, 63 kg, az aktif | 2275,37 ham, 2275 kcal; profilde yöntem var |
| Aktivite ve birimler | Erkek, 35 yıl, 175 cm, 75 kg | Hareketsiz 2569,02; az aktif 2775,42; PAL çarpanı eklenmez |
| Makro örneği | 2275 kcal ve 63 kg, koruma | P 85,3 g / KH 312,9 g / Y 75,8 g / lif 25 g; 2275 kcal |
| Önceki bütçe hatası | Kadın, 40/150/100, hareketsiz, hedef 85 kg | Eski öneri 1392 kcal'ye karşı 1850 kcal makro veriyordu. Yeni koruma 2334 kcal, otomatik kayıp 2101 kcal, makrolar bütçeye uyar ve onay bekler |
| Önceki yön hatası | Kadın, 65/145/45, hareketsiz, hedef 40 kg | Eski davranış 1044 koruma tahminine 1200 hedefi veriyordu. Yeni koruma tahmini 1486 kcal. Mevcut BKİ <25 nedeniyle otomatik kayıp kapalı |
| Kazanım ve düzenleme | Erkek, 35/175/75, hareketsiz, hedef 80 kg | Koruma 2569 kcal, öneri 2826 kcal. 2954 kcal geçerli, 2955 ve 2500 geçersiz |
| Kayıp sınırları | Mevcut BKİ 24,99 veya hedef BKİ 18,49 | Otomatik kayıp kapalı. Mevcut BKİ 25,00 ve hedef BKİ 18,50 sınırları, diğer koşullar uygunsa kabul edilir |
| Protein uygulanabilirliği | 1500 kcal / 100 kg | 0,83 g/kg için en az 83 g gerekir; %20 üst sınırı 75 g; öneri çıkmaz, manuel seçenek görünür |
| Doğrulama | Yaş 18/19, gebelik/emzirme, açıklanamayan değişim, yeme bozukluğu, boş seçim, NaN/sonsuzluk, negatif hedef kilo, düşük koruma kcal, ters/eşit hedef kilo, yanlış kcal yönü | Yalnızca uygun girdilerle hesap ve kayıt; özel durumlarda manuel uzman hedefi yolu |
| Manuel ve program | Manuel kcal değişikliği; dahil tabandan haftalık bölme; karma tabandan haftalık bölme; weekday ve override | Manuel kcal enerji yöntemini siler, egzersiz politikasını korur. Haftalık bölme dahil politikayı taşır, karma kaynakta açık politika seçimi ister. Etkin hedef sırası korunur |
| Kayıt | Hedef yazımı başarılı, profil başarısız; sunucu yazımı başarılı, refetch başarısız; kalıcı depolama kapalı; sayfa yenilenir; başka cihaz düzenler | Taze sunucu değerleriyle adım atlama, kalıcı yerel niyet oluşturmama, yenileme veya çakışmada açık onay |
| Kapatma | İşlem sürerken ESC, geri, çift tıklama, atla ve hesap değişimi | Bir kayıt akışı; aynı hesaba ait veriler; kapatma profilin tamamlanmış alanlarını ezmez |
| Egzersiz | Günlük hedef 2200 kcal, egzersiz 300 kcal; bir NASEM ve bir manuel etkin profil | NASEM halkası 2200 ve ayrı 300; manuel halka 2500; aynı gün için kalan kcal ve yüzde tutarlı |
| Diller | Uygunluk, PAL, yön, hata, yeniden deneme ve sonuç ekranları | TR/EN/PL anahtar ve placeholder eşliği; sabit kalori farkı metni yok |

- [x] Her görevden önce ilgili yeni testin beklenen nedenle başarısız olduğunu, uygulamadan sonra geçtiğini kaydet.
- [x] Son kapıda `pnpm typecheck`, `pnpm test`, `pnpm check:i18n`, `pnpm build` çalıştır. Ardından yerel backend ve `pnpm preview` ile yeni kurulum, mevcut hesabın hedefi, manuel gün planı, offline/yeniden deneme ve egzersiz halkasını dene. Doğrulama çıktılarıyla görevleri işaretle.
