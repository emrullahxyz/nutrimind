# Android PWA kamera uygulama planı

**Hedef** — Nutrimind’de Tara’ya dokunan kullanıcı hızla canlı görüntüyü görür, telefonunun 1× kamerasına yakın bir kadrajda yemeği veya etiketi çeker ve gördüğü alanı onay ekranında bulur.

**Kapsam** — Android’de ana ekrandan açılan Nutrimind PWA. Mevcut React, TypeScript ve tarayıcı kamera API’leri kullanılacak. Davranış değişiklikleri `ScanSheet` üzerinden Android ve standalone koşullarının birlikte sağlandığı yola uygulanacak. iPhone akışının korunması bir kabul koşulu.

**Dayanak** — ChatGPT Android’de incelenen uygulama içi çekim akışı CameraX kullanıyor. Nutrimind’in Android PWA sürümünde deneyimi belirleyen kararlar kamera seçimi, önizlemenin ne zaman gösterildiği ve görüntünün nasıl sığdırıldığı. Kullanıcının 0.32.7 raporunda ilk arka kamera kapatılıp ikinci arka kamera açıldı. İki ekran görüntüsünde aynı tuşlar Nutrimind’de yaklaşık %27 büyük. Vizörü doldurmak için yapılan ölçekleme yaklaşık 1,08×. İlk kameranın fiziksel 1× lense daha yakın olup olmadığı henüz ölçülmedi.

## 1. Aynı telefonda başlangıç ölçümünü al

- [x] `src/lib/cameraDiag.ts` ve `src/lib/deviceReport.ts` üzerinden mevcut isteğe bağlı rapora kamera açma sayısı, ilk canlı kare süresi ve vizörün gerçek ölçülerini ekle. Tarayıcı bildiriyorsa aktif track’in zoom oranını da kaydet. Eksik değeri “bilinmiyor” olarak bırak.
- [ ] Süreyi Tara eyleminden ilk gösterilen video karesine kadar `performance.now()` ile ölç. İzin penceresinin ilk kez gösterildiği açılışı ayrı tut. Telefonu sabitle, aynı ışıkta önce mevcut sürümle ölçüm al. Görsel referans telefonun Fotoğraf modundaki 1× kadrajı. ChatGPT’de aynı telefonda çekim açılışı gözlemlenebiliyorsa kullanıcı deneyimi referansı olarak ayrıca kaydet.
- [x] Ölçüm içeren ve eski biçimdeki kayıtları `src/lib/deviceReport.test.ts` ve `src/lib/cameraDiag.test.ts` içinde doğrula.

## 2. Doğru arka kamerayı tek istekte aç

- [x] `src/components/ScanSheet.tsx` içinde Android standalone koşulunu belirle. Standalone denetimi için `src/lib/safeArea.ts` içindeki `isStandalone` fonksiyonunu kullan. Yeni davranışı `useCameraStream` seçeneğiyle etkinleştir. Diğer çağıranların varsayılanı mevcut akış olsun.
- [x] `src/lib/camera.ts` içinde ilk adayı `facingMode: { ideal: "environment" }` ile aç. Doğrulanmış arka kamerayı yalnızca sayısal indeks veya genel kamera etiketi nedeniyle kapatma. Gerçekten ön kamera geldiyse mevcut yön düzeltmesini kullan. Dönen arka kameranın etiketi açıkça yardımcı lensi tanımlıyorsa ve listede ana lens adıyla görünen başka bir kamera varsa bir kez onu dene.
- [ ] Geliştirme önizlemesinde aynı telefon ve aynı sığdırma ayarıyla önce Chrome’un seçtiği kamerayı, sonra önceki sürümün seçtiği kamerayı karşılaştır. Referanstaki iki sabit nokta arasındaki mesafeyi ekran genişliğine bölerek ölçek farkını ölç. Yakın çekimde etiket okunurluğunu da kontrol et.
- [ ] Chrome’un seçimi kabul ölçüsünü karşılıyorsa onu kullan. Diğer kamera gerekiyorsa doğrulanmış seçimi o cihaz ve origin için hatırla ve sonraki açılışta doğrudan iste. Telefonun raporundaki kimliği koda yazma. Saklanan kimlik geçersizleşirse temizle ve varsayılan kameraya dön. İki aday da dar kalırsa tarayıcının sunduğu zoom aralığını ve ham kareyi kaydet; fiziksel 1× eşleşmesini doğrulanmış sayma.
- [x] `src/lib/cameraStream.test.ts` içinde olağan açılışta tek istek, yanlış yön, eski cihaz kimliği ve kamera kapatılıp tekrar açıldığında seçim davranışını sınayan testleri çalıştır.

Karşılaştırılacak iki lensi aynı origin’de ve aynı Android PWA kurulumunda dene. Kamera izni verildikten sonra Chrome DevTools’ta `navigator.mediaDevices.enumerateDevices()` ile kameraları listele. Önce `localStorage.removeItem("nutrimind:android-rear-camera")` ile varsayılan akışı ölç. Diğer adayı denemek için `localStorage.setItem("nutrimind:android-rear-camera", deviceId)` çağrısıyla o origin’de listelenen cihaz kimliğini ayarla ve tarayıcıyı yeniden açmadan Tara ekranını kapatıp aç. Kalıcı yerel tercihi 1× ve etiket testini kazanan alternatif için tut. Rapor akış başlatma süresini ölçer. Düğmeye dokunmayla ilk kare arasındaki süreyi kabul testinde ayrıca ölç.

## 3. İlk kareyi geciktiren beklemeyi kaldır

- [x] Doğru akış hazır olunca hemen `video.srcObject` üzerinden bağla ve oynatmayı başlat. Sürekli otomatik odağı destekleyen cihazlarda ayarı paralel uygula. Odak reddi önizlemeyi engellemesin.
- [x] Deklanşörü ilk gösterilen kareyle etkinleştir. `requestVideoFrameCallback` bulunmayan ortamlarda oynatma durumu, kullanılabilir kare verisi ve pozitif video boyutlarını birlikte kontrol et. Yalnızca metadata gelmesi hazır sinyali vermesin.
- [x] Hızlı kapatıp açma, arka plana alma ve kamera değiştirmede önceki akışın track’lerini, bekleyen dinleyicileri ve kare callback’ini temizle. Eski bir callback yeni vizörü hazır gösteremesin.
- [x] `src/lib/cameraStream.test.ts` içinde odağı beklemede bırakıp önizlemenin bağlandığını doğrula. Oynatma reddi, ilk kare gelmeden arka plana alma ve doğru akıştan ilk kare geldiğinde deklanşörün açılması için ayrı vakalar ekle.

## 4. Vizör ve çekilen alanı eşleştir

- [x] Android PWA’da video karesinin tamamını ortalayarak sığdır. Görüntü dışında kalan alan siyah olabilir. Mevcut yemek, etiket ve barkod kontrollerini koru.
- [x] `src/lib/camera.ts` içinde görünür video dikdörtgenini gerçek video ve sahne boyutlarından hesapla. Sığdırma ölçeği `Math.min(viewW / videoW, viewH / videoH)`. Görüntüyü ortalayınca kalan yatay ve dikey boşlukları hesaba kat.
- [x] `src/components/ScanSheet.tsx` içinde kılavuzu bu görüntü dikdörtgeni içinde üret. Deklanşörde aynı ofset ve ölçekle kaynak piksellere dön. Ekran yönü değişirken sahne ve video ölçülerinin güncellenmesini bekle. Ön kameranın merkezlenmiş kılavuzu mevcut ayna davranışını kullanır.
- [x] `src/lib/camera.test.ts` içinde dikey 1440×2560 kaynak, kullanıcının ekran oranı, yatay ekran ve kare kaynakla test et. Videonun dört kenarı kendi kaynak kenarlarına eşlenmeli. Önceki `cover` testleri geçmeli.

## 5. Telefonda kabul

- [ ] Aynı Android telefonda, önceden verilmiş izinle, eski ve yeni sürümde birer ilk açılış ve beşer kapatıp yeniden açılış ölç. Normal yeniden açılışta tek başarılı kamera isteği, görünür lens sıçraması olmaması ve ilk kareye kadar geçen ortanca sürenin düşmesi hedeflenir. Süreleri milisaniye olarak karşılaştır.
- [ ] Aynı konumdan telefonun 1× referansı ile yeni PWA vizörünü tekrar karşılaştır. Önerilen kabul hedefi sabit nesnenin ekrandaki genişliğinde en fazla %5 fark. Bu eşik hedef cihaz için doğrulanacak bir ürün tercihidir.
- [ ] Yemek ve Etiket modlarında köşelere yerleştirilen işaretler onay ekranında aynı sınırlar içinde kalmalı. Barkod modunda bilinen bir ürün okunmalı. Kapatma, geri dönme ve ikinci çekim çalışmalı. iPhone platform seçimi mevcut kamera yolunu kullanmalı.
- [x] `pnpm typecheck`, `pnpm test`, `pnpm check:i18n` ve `pnpm build` geçti. Test süiti 400 dosyada 7.202 test çalıştırdı. Sürüm hazırlanırken `src/lib/version.ts` ve `src/lib/changelog.ts` için depo sürüm kuralını uygula.

### Otomatik doğrulama

- Chromium üretim derlemesinde Android ana ekran profili beş yeniden açılışta da tek kamera isteği yaptı. Beklemede bırakılan odak ayarı ilk kareyi durdurmadı. Yemek ve Etiket kılavuzları çekilen görüntüyle eşleşti. Yatay kadraja geçiş akışı yeniden açmadı. Ön kameraya geçerken deklanşör yeni akışın ilk karesine kadar kapalı kaldı.
- WebKit üretim derlemesinde iPhone Safari ve iPhone ana ekran profillerinin kamera istekleri, önizleme sığdırması, Yemek ve Etiket kırpmaları, tekrar çekim ve kapatma davranışı önceki derlemeyle eşleşti.
- Tarayıcı doğrulaması sentetik kamera kaynağı kullandı. Fiziksel cihazdaki 1× kadraj karşılaştırması, açılış süresi ve barkod okuması saha kabulünde ölçülecek.
