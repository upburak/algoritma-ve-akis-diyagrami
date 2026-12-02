# Algoritma ve Akış

Algoritma ve Akış, programlamaya sıfırdan başlayan öğrenciler için Türkçe bir eğitim uygulamasıdır. Öğrenci aynı problemi iki yolla çözebilir. **Algoritma Editörü** ile çözümünü Türkçe komutlarla yazar. **Akış Diyagramı Tasarımcısı** ile adımları bloklara dönüştürür ve oluşan Python kodunu inceler.

Uygulama sınıfta, bilgisayar laboratuvarında ve bireysel çalışmada kullanılabilir. İki çalışma alanı tek bir uygulama içinde açılır. Tarayıcı sürümü PWA olarak kurulabilir. Windows sürümü ise masaüstüne bir kısayol oluşturur ve 100 örnek dosyayı uygulamayla birlikte getirir.

## Uygulamayı aç

- [Tarayıcı sürümü](https://upburak.github.io/algoritma-ve-akis-diyagrami/)
- [Windows yükleyicisi, PWA paketi ve örnek dosyalar](https://github.com/upburak/algoritma-ve-akis-diyagrami/releases/latest)

Tarayıcı sürümünü açmak için kurulum gerekmez. Windows yükleyicisiyle kullanmak için sürüm sayfasından **Algoritma-ve-Akis-Guncel-Kur.exe** dosyasını indir. Yalnızca örnekleri istiyorsan **Algoritma-ve-Akis-100-Baslangic-Ornegi.zip** dosyasını seç.

**Tarayıcı bağlantısı açılmazsa** [PWA ZIP dosyasını](https://github.com/upburak/algoritma-ve-akis-diyagrami/releases/download/v1.0.0/Algoritma-ve-Akis-PWA.zip) çıkarıp içindeki `index.html` dosyasını yerel olarak açabilir veya [Windows yükleyicisini](https://github.com/upburak/algoritma-ve-akis-diyagrami/releases/download/v1.0.0/Algoritma-ve-Akis-Guncel-Kur.exe) kullanabilirsin.

## Çalışma alanları

![Ana sayfada aynı not örneğinin Türkçe algoritma ve akış diyagramı olarak yan yana gösterimi](docs/gorseller/ana-sayfa.jpg)

### Algoritma Editörü

![Türkçe algoritma solda, 50 girdisine verilen Geçti sonucu ve puan değişkeni sağda](docs/gorseller/algoritma-editoru.jpg)

- `BAŞLA`, `BİTİR`, `OKU`, `YAZ`, `EĞER` ve `İKEN` gibi Türkçe komutlarla algoritma yaz.
- Satır numaralarıyla kodunu takip et. Terminalde girdi ver, sonucu gör ve gerektiğinde çalıştırmayı durdur.
- **Değişkenler** panelinden çalışırken değişen değerleri izle. **Hız** ayarından yürütmeyi yavaşlat.
- **Komutlar** bölümünden sözdizimini ve kısa kullanım örneklerini incele.
- **Aç** ile `.alg` veya `.txt` dosyası yükle. **Kaydet** ile çalışmanın bir kopyasını al.

Başlangıç örneği, girilen notun geçme sınırına ulaşıp ulaşmadığını kontrol eder:

```text
BAŞLA
TAMSAYI puan
OKU puan
EĞER puan >= 50 İSE YAZ "Geçti" DEĞİLSE YAZ "Kaldı"
BİTİR
```

**Çalıştır** düğmesine bas, terminalde `50` yaz ve Enter tuşuna bas. Önce `49`, sonra `51` ile tekrar dene. Böylece sınır değerde ne olduğunu görürsün.

### Akış Diyagramı Tasarımcısı

![Geçti ve Kaldı dallarını gösteren akış diyagramı, Python çıktısı ve geçen üç test](docs/gorseller/akis-diyagrami.jpg)

- **+** düğmesinden girdi, çıktı, atama, karar ve döngü blokları ekle.
- Diyagramı çalıştır ve hangi bloğun yürütüldüğünü izle. Her adımı kendin ilerletmek için hız menüsünden **Elle** seçeneğini kullan.
- Diyagramla birlikte üretilen Python kodunu incele. Kodu kopyalayabilir veya `.py` dosyası olarak indirebilirsin.
- Girdi ve beklenen çıktı ekleyip **Testleri çalıştır** düğmesiyle birden fazla durumu dene.
- **Kaydet** ile diyagramın ve testlerinin `.json` kopyasını al. **Aç** ile daha sonra kaldığın yerden devam et.

Yukarıdaki not örneğinin akışı şöyle ilerler: **Başla → Puanı oku → Puan ≥ 50? → Geçti veya Kaldı yaz → Bitir**.

## İlk ders için 100 örnek dosya

50 konu, iki araç için ayrı biçimde hazırlanmıştır. **Aynı numara iki klasörde de aynı problemi gösterir.** Dosya adlarında örneğin yaptığı iş yazar. İlk örnekler ekrana yazı yazdırma ve değişkenden başlar. Sonraki örneklerde hesaplama, koşul, döngü, dizi ve metin işlemleri görülür.

| Dosya türü | Sayı | Nerede açılır? |
| --- | ---: | --- |
| `.alg` | 50 | **Algoritma Editörü → Aç** |
| `.json` | 50 | **Akış Diyagramı Tasarımcısı → Aç** |

**01 - Ekrana Merhaba Yazar** ile başla. Önce algoritmayı çalıştır, sonra aynı numaralı diyagramı aç ve **Testleri çalıştır** düğmesine bas. Girdi isteyen örneklerde, paketteki **Örnekleri Açma Rehberi** ilk denemen için girdi sırasını ve beklenen sonucu gösterir.

Windows yükleyicisi örnekleri `C:\Algoritma-ve-Akis\Örnekler` klasörüne ekler. Tarayıcı sürümünü kullanıyorsan örnek ZIP’ini bir kez çıkar. Her derste kullanacağın dosyayı ilgili araçtan açabilirsin.

## Kurulum ve çevrimdışı kullanım

### Tarayıcıya PWA olarak kurma

1. Tarayıcı sürümünü HTTPS adresinden aç.
2. **Uygulamayı yükle** düğmesi görünüyorsa onu kullanabilirsin. Kurulum seçeneği tarayıcı menüsünde de bulunabilir.
3. İlk açılışta uygulama dosyalarının önbelleğe alınabilmesi için sayfanın çevrimiçi yüklenmesini bekle. Sonraki açılışlarda uygulama çevrimdışı çalışabilir.

Yerel geliştirmede `localhost` veya `127.0.0.1` kullanılabilir. HTML dosyasını doğrudan açmak ile tarayıcıya PWA olarak kurmak ayrı kullanım biçimleridir.

### Windows’a kurma

1. **Releases** sayfasından güncel kurulum EXE’sini indir.
2. Yükleyiciyi çalıştır ve yönetici iznini onayla. Uygulama `C:\Algoritma-ve-Akis` klasörüne kurulur.
3. Masaüstündeki **Algoritma ve Akış** kısayolunu aç. Kısayol, uygulamanın kendi bilgisayarında çalışması için gereken yerel sunucuyu ve varsayılan tarayıcıyı başlatır.

Windows yükleyicisi dijital olarak imzalanmamıştır. Uygulamayı kullanmak için Python veya Node.js kurman gerekmez. Dışa aktarılan `.py` dosyasını bağımsız çalıştırmak için Python gerekir.

## Çalışmalar nerede saklanır?

Araç değiştirirken açık algoritma ve diyagram oturum içinde korunur. Tarayıcıyı kapatmadan veya sayfayı yenilemeden önce **Kaydet** ile dosyaya al. PWA önbelleği uygulamanın dosyalarını saklar. **Tema** tercihi, tarayıcı izin verdiğinde aynı profil ve adres için hatırlanır. Uygulamaya giriş yapmak için bir hesap gerekmez.

## Geliştirme

Arayüz Vue 3 ve Ant Design Vue ile hazırlanır. Derleme esbuild ile yapılır. Windows yükleyicisi ve yerel başlatıcı C# ile derlenir.

```sh
npm ci
npm run build
npm test
```

- `npm run build` tek dosyalık web sürümünü `outputs/index.html` konumuna ve PWA dosyalarını `outputs/pwa/` klasörüne üretir.
- `npm test` tema seçimi, gezinme, dosya açma, öğretim örnekleri, PWA önbelleği ve seçili Python çıktı karşılaştırmalarını denetler. Python karşılaştırmaları için Python 3, `python` komutuyla erişilebilir olmalıdır.
- Windows yükleyicisini yeniden derlemek için önce `npm run build`, sonra `python scripts/generate-examples.py` çalıştır. Ardından Windows PowerShell’de `./scripts/build-windows.ps1` komutunu çalıştır. Betik, Windows .NET Framework C# derleyicisini kullanır.

### GitHub Pages üzerinden yayınlama

PWA klasörünün içeriğini, `index.html` ve `sw.js` yan yana kalacak şekilde repodaki `docs/` klasörüne kopyala. **Settings → Pages** bölümünden **Deploy from a branch**, dal olarak **main**, klasör olarak **/docs** seç. Windows yükleyicisini ve örnek paketini **Releases** altında indirmeye sun.

## Kapsam

Akış diyagramının tarayıcıdaki çalışma motoru, ders örnekleri için tasarlanmış bir Python alt kümesini destekler. Desteklenen örnekler ve seçili uç durumlar Python 3 ile karşılaştırılmıştır. Tam Python ortamı gereken çalışmalarda dışa aktarılan kodu Python’da çalıştır.

Hata bildirirken hangi çalışma alanını kullandığını, örnek dosyanın numarasını, girdiğin değerleri ve beklediğin sonucu yaz. Mümkünse gördüğün hata metnini de ekle.


## Lisans

Bu proje [MIT Lisansı](LICENSE) ile yayımlanmıştır.
