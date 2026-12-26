# Portfolyo sitesi

Tek sayfalık kişisel portfolyo ve sade bir admin sayfası. Angular 21. `npm start` ile http://localhost:4200 adresinde açılır; `/api` istekleri `proxy.conf.mjs` ile http://localhost:5234 adresindeki arka uca gider.

- `src/main.ts`: adrese göre siteyi veya admin'i açar. Router yok; admin kodu yalnızca `/admin` açılınca iner.
- `src/app/icerik.ts`: içeriğin yapısı. Arka uçtaki `Icerik.cs` ile aynı kalmalı.
- `src/app/portfolyo/`: sitenin şablonu ve logolar.
- `src/app/admin/`: içerik düzenleme. Bilerek düz: animasyon ve tasarım kuralları burada geçerli değil.
- `src/css/tokens.css`: renkler, yazılar, boşluklar, süreler. Değer değiştirilecekse burada değiştir.
- `src/css/portfolyo.css`: bölümlerin görünümü. Renkleri `var(--...)` ile kullan, elle renk kodu yazma.
- `src/js/portfolyo.js`: animasyonlar, imleç ve sürprizler. Sayfa çizildikten sonra `Portfolyo.baslat()` bir kez çalışır ve DOM'u değiştirir; içerik ondan önce hazır olmalı.
- `tokens.json`: aynı değerlerin kullanım notlu hali. `tokens.css` değişirse bunu da güncelle.

## Dikkat

- Metin, proje, bağlantı, fotoğraf ve CV `/admin` sayfasından değişir, koddan değil.
- Yayında arka uç (`Sayfa.cs`) `index.html` içindeki `<!--meta-->` bölümünü ve `<app-root></app-root>` etiketini içerikle doldurur. İkisini de silme.
- Yayında güvenlik ilkesi (CSP, `Sayfa.cs`) yalnızca kendi dosyalarımıza izin verir. Dışarıdan betik, yazı tipi, görsel veya istek eklenirse orada da izin verilmeli; `onclick=""` gibi satır içi olaylar çalışmaz.
- Paylaşım görseli `public/onizleme.png` (1200x630). İsim değişirse yenile.
- Açılış perdesini `index.html` içindeki betik çizer, `portfolyo.js` yazı tipi inince kaldırır.
- `pf-esnek` yazıları hem `data-yazi` içinde hem içteki `<span>` içinde aynı olmalı.
- `angular.json` içindeki `inlineCritical: false` kalsın: açılırsa CSS geç yüklenir ve dev yazılar yanlış fontla ölçülür.

# Tasarım kuralları

Tek sayfa üzerinde aşağı doğru akan kişisel portfolyo için kurallar. Sayfa siyah beyazdır, renk araya girer, her bölüm hareketle gelir.

## Üç ilke

- **Önce siyah beyaz.** Bir bölümün en az dörtte üçü `zemin` ve `murekkep` olarak kalır. Renk hiçbir bölümde zemin olmaz.
- **Renk çift gelir ve uyumsuzdur.** Her bölüm kendi rengini ve aykırı eşini kullanır. Üçüncü bir renk ekleme.
- **Hareket bir şeye cevap verir.** Kaydırmaya, imlece veya bölümün görünmesine. Kendi kendine sonsuza dek dönen bir şey olmaz; tek istisna Giriş'teki borsa grafiğidir.

## Bölümler ve renkler

| Bölüm | Zemin | Renk | Aykırı eş |
| --- | --- | --- | --- |
| Giriş | siyah | `nar` | `kobalt` |
| Ben kimim | beyaz | `cimen` | `limon` |
| İşler | siyah | `kobalt` | `limon` |
| İletişim | beyaz | `nar` | `kobalt` |

Zemini bölüme `data-theme="siyah"` veya `data-theme="beyaz"` vererek seç. İki komşu bölüm aynı zeminde olmasın. `Serit` Giriş'in devamı sayılır ve bütün renkleri birden taşıyan tek parçadır.

Pembe tonları neredeyse yok: `sakiz` yalnızca `Serit` içinde küçük bir karedir. Zemin, dolgu veya aykırı eş olarak kullanma, yeni pembe tonu ekleme.

Renkler düz ve dolu bloklar olarak girer. Gradyan, gölge ve yarı saydam renk kullanma. `nar`, `cimen`, `limon` ve `sakiz` üstüne `renk-ustu-koyu`, `kobalt` üstüne `renk-ustu-acik` yaz. Renkli yazı kullanma: renk zemindir, yazı siyah veya beyazdır.

## Yazı

- Başlıklar Anybody ile, gerisi Hanken Grotesk ile yazılır.
- Anybody'nin harf genişliği değişir. Genişliği 50 ile 150 arasında tam sayı ver; hareket eden yazıda `--gen` değişkenini kullan. Küsuratlı değer her karede yeni font ürettirir ve sayfayı takar. `public/fonts` içindeki `-v4` dosyalarında “i” ve “İ” harflerinin noktası düzeltildi (aslında genişleyince bozuluyor); yazı tipini aslıyla değiştirme.
- Bir genişliğin ilk çizimi pahalıdır. `portfolyo.js` içindeki `isit` kullanılacak genişlikleri boş anlarda önceden üretir; yeni bir hareketli yazı veya `--gen` aralığı eklersen oradaki listeye de ekle.
- Türkçe harfler (ğ, Ğ, ş, Ş, İ, ₺) küçük `-turkce-` dosyalarındadır, `latin-ext` yalnızca başka dillerin harfleri için iner. Tarayıcı yazı tiplerini bir yıl saklar: dosyayı değiştirirsen adındaki sürümü artır, `public/404.html` içindeki adları da güncelle.
- Dar harf dinlenen, geniş harf seçili demektir. Menüde, düğmede ve proje adında bu anlam aynıdır.
- `dev` stilini sayfada bir kez kullan: İletişim'deki çağrı. Giriş'te onun yerini borsa grafiği tutar; isim yanında düz başlıktır.
- Dev yazının yanındaki blok düz renk değil kare dokusudur (`kareler`): harflerin yanında dolu, uzaklaştıkça küçülür, imlecin altında tersine döner. Bölümün iki renginden başkasını kullanmaz.
- Giriş'teki borsa grafiği (`grafik`) aynı kare dokusundan çizilir: yükselen mum `kobalt`, düşen `nar`, ortalama çizgisi `murekkep`. Açılışta soldan sağa çizilir. Sonra kendi kendine akar, imlece ve parmağa tepki vermez. Ekranda değilken, sayfa kayarken ve hareket azaltma açıkken durur. Veri gerçek değildir.
- Tamamı büyük harfle yazma. İ, ı, ğ ve ş harflerini olduğu gibi bırak.

## Hareket

Beş hareket var, yenisini eklemeden önce bunlardan birini kullan.

| Hareket | Nerede | Ne zaman |
| --- | --- | --- |
| Esneme | Başlıklar, menü, düğme, proje adı | Açılışta, imleçle veya parmakla |
| Perde | Her bölümün üst kenarı | Kaydırdıkça renkli sütunlar yukarı çekilir |
| Dolma | Düğme, proje satırı, boyanan kelime | Üzerine gelince veya görününce |
| Yükselme | Bölüm içeriği | İlk göründüğünde bir kez, `ara` gecikmesiyle sırayla |
| Kayma | `Serit` ve fotoğrafın arkasındaki blok | Kaydırma hızıyla |

- Esneyen yazı komşularını oynatmaz: satırın eni ve boyu animasyon boyunca aynı kalır.
- Telefonda dev harfler parmakla esner, kaydırmayla değil. Proje satırı ekranın ortasına gelince seçilir.
- Kaydırırken veya imleçle hareket eden parça kendi katmanında olsun (`will-change:transform`) ve yalnızca `transform` ile oynasın; yoksa her karede sayfa yeniden çizilir.
- Süre olarak yalnızca `sure-kisa`, `sure-orta` ve `sure-uzun`, eğri olarak `egri` kullan.
- Zıplama, dönme ve bulanıklık yok.
- Cihazında hareketi azalt ayarı açık olanlar aynı sayfayı son haliyle, hareketsiz görür.

## İmleç ve sürprizler

- Fareyle gezende imleç bir ok ve peşinden esneyen renkli bir bloktur (`Imlec`). Blok, tıklanınca ne olacağını tek kelimeyle söyleyebilir.
- Sayfada beş küçük sürpriz saklıdır (`Surprizler`). Hiçbiri kutu, bildirim veya renk değişimi kullanmaz; yenisini eklersen o da ses çıkarmasın, okumayı kesmesin ve geri alınabilsin.
  - Dev yazının bloğuna tıklayınca harfler yeniden yükselir ve kare dokusundan bir halka geçer.
  - `ters` yazınca veya beşinci blok tıklamasında başlıklar tersten yazılır.
  - `simit` yazınca imlecin bloğu simit olur. Yuvarlak köşenin tek istisnası budur.
  - Sayfa sonunda kaydırmakta ısrar edince “Bana yaz” kısa süre “Hadi yaz” olur (`data-israr`, harf sayısı `data-esne` ile aynı olmalı).
  - Fare 20 saniye durunca harfler bir kez dalgalanır ve grafik baştan çizilir.

## Yerleşim

- Köşeler keskindir: `kose-duz`.
- Her bölüm en az bir ekran boyudur, üstte ve altta `bosluk-5` bırakır. Mobilde bu `bosluk-4` olur.
- Kenar boşluğu masaüstünde `bosluk-3`, mobilde `bosluk-2`.
- Bölümleri kart kutularına ayırma. Ayırmak için boşluk, `cizgi` veya zemin değişimi yeter.
- Fotoğraflar siyah beyaz gösterilir, arkalarına bölümün rengi gelir.

## Erişilebilirlik

- Odak halkası 3px `murekkep` ve 4px boşlukludur; `kobalt` satırda `renk-ustu-acik` olur. Kaldırma.
- Dokunulan her şey en az 44px yüksekliktedir.
- `sonuk` yalnızca siyah ve beyaz zeminde kullanılır.

## Metin dili

- Birinci tekil şahısla ve düz konuş: “İşlerimi gör”, “Bana yaz”.
- Düğme, basınca ne olacağını söyler.
- Emoji ve ünlem kullanma.

## Simgeler ve logo

Tek istisna İletişim'deki sosyal hesap logolarıdır: tek renk, yazıyla aynı renkte, `src/app/portfolyo/logolar.ts` içinde. Bunun dışında simge seti ve logo yok; gerektiğinde yazı veya düz renk bloğu kullan. Menüde ve tarayıcı sekmesinde “simittin” yazar, logonun yerini o tutar.

