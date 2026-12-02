# Algoritma ve Akış — PWA kurulumu

## Bu bilgisayarda deneme

1. ZIP dosyasını çıkarın.
2. Çıkardığınız klasörde PowerShell açın ve şu komutu çalıştırın:

   ```powershell
   python -m http.server 8080 --bind 127.0.0.1
   ```

   Windows'ta Python başlatıcısı kullanıyorsanız komutun başındaki `python` yerine `py -3` yazabilirsiniz.

3. Aynı bilgisayarda Chrome veya Edge ile [yerel uygulamayı](http://127.0.0.1:8080/) açın.
4. Üst bölümdeki **Uygulamayı yükle** düğmesine veya tarayıcı menüsündeki yükleme seçeneğine basın. İlk açılışta uygulamanın çevrimdışı dosyaları hazırlanır. Ardından test sunucusunu durdurup uygulamayı yeniden açabilirsiniz.

## Okulda paylaşım

Paketteki dosyaları klasör yapısıyla birlikte bir **HTTPS** web sunucusuna yükleyin. Paylaşacağınız adres bu klasörün adresidir. Kurulum ve çevrimdışı önbellek için ilk açılış o adresten yapılır. Dosyaya çift tıklayarak açmak tarayıcıda çalışabilir, ancak PWA kurulum seçeneği için adresin HTTPS veya aynı cihazdaki localhost/127.0.0.1 olması gerekir.

Tema seçimi tarayıcı profiline ve uygulama adresine bağlıdır. Algoritma ve diyagramlar uygulamanın **Kaydet** düğmesiyle dosyaya alınır. Çevrimdışı önbellek uygulamanın kendisini saklar.

## Doğrulama

Chrome'da **Uygulamayı yükle** düğmesi göründü. Yerel sunucu durdurulduktan sonra uygulama yeni bir adresten yeniden açıldı. Tasarımcıda hazır örneğin üç testi geçti ve editörde 50 girdisi Geçti çıktısını verdi. Test cihazında işletim sistemi düzeyinde kalıcı kurulum yapılmadı.
