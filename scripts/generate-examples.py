from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json, re
R=Path('outputs'); B=R/'ornek-ders-dosyalari'; A=B/'Algoritma Editörü'; F=B/'Akış Diyagramı Tasarımcısı'
lessons=[]
def lesson(title,note,code,*tests): lessons.append((title,note,code,tests))
def p(e): return ('p',e)
def t(s): return p(json.dumps(s,ensure_ascii=False))
def r(n,k='int'): return ('r',n,k)
def s(n,e,k='int'): return ('s',n,e,k)
def q(c,y,n=()): return ('q',c,y,n)
def f(i,a,b,c): return ('f',i,a,b,c)
def w(c,b): return ('w',c,b)
def a(n,*v): return ('a',n,v)
def z(n,i,e): return ('z',n,i,e)
lesson('Ekrana Merhaba Yazar','YAZ komutu tırnak içindeki metni ekrana gönderir.',[t('Merhaba!')],('','Merhaba!'))
lesson('İki Mesajı Sırayla Gösterir','Komutlar yukarıdan aşağı uygulanır. Her çıktı yeni satıra yazılır.',[t('Birinci adım'),t('İkinci adım')],('','Birinci adım\nİkinci adım'))
lesson('Bir Sayıyı Değişkende Saklar','Değişkenin adı yas, değeri 12. Yazdırırken değişkenin adını tırnaksız kullan.',[s('yas','12'),p('yas')],('','12'))
lesson('Bir Değişkenin Değerini Artırır','Önce sayac 3 olur. Sonraki komut eski değere 1 ekler.',[s('sayac','3'),s('sayac','sayac + 1'),p('sayac')],('','4'))
lesson('İki Değişkenin Değerini Takas Eder','Eski a değerini gecici değişkeninde sakla. Sonra iki değeri yer değiştir.',[s('a','4'),s('b','9'),s('gecici','a'),s('a','b'),s('b','gecici'),p('a'),p('b')],('','9\n4'))
lesson('Girilen İsme Merhaba Der','Bir isim yazıp Enter tuşuna bas. Program ismi selamlama metniyle birleştirir.',[r('isim','str'),p('"Merhaba, " + isim')],('Ada','Merhaba, Ada'),('Efe','Merhaba, Efe'))
lesson('Girilen Sayıyı Ekrana Geri Yazar','Bir tam sayı gir. Girilen değer once değişkene aktarılır, sonra gösterilir.',[r('sayi'),p('sayi')],('7','7'),('-6','-6'))
lesson('İki Sayıyı Toplar','İki tam sayıyı sırayla gir. Program ikisinin toplamını yazar.',[r('a'),r('b'),p('a + b')],('8\n4','12'),('-2\n5','3'))
lesson('İki Sayının Farkını Bulur','İkinci sayı birinciden çıkarılır. Giriş sırası sonucu değiştirir.',[r('a'),r('b'),p('a - b')],('9\n4','5'),('4\n9','-5'))
lesson('İki Sayıyı Çarpar','İki tam sayı gir. Yıldız işareti çarpma anlamına gelir.',[r('a'),r('b'),p('a * b')],('6\n7','42'),('-3\n4','-12'))
lesson('Bir Sayının Yarısını Bulur','Sayıyı 2’ye böl. Tek bir tam sayının yarısı ondalıklı olabilir.',[r('sayi'),p('sayi / 2')],('7','3.5'),('10','5'))
lesson('Tam Bölüm ve Kalanı Hesaplar','// kaç tam grup olduğunu, % ise kaç tane arttığını verir.',[r('sayi'),p('sayi // 5'),p('sayi % 5')],('17','3\n2'),('20','4\n0'))
lesson('Bir Sayının Karesini Alır','** 2, sayının kendisiyle çarpılmasıdır. Negatif bir değerle de dene.',[r('sayi'),p('sayi ** 2')],('6','36'),('-4','16'))
lesson('Dikdörtgenin Alanını Hesaplar','Kısa ve uzun kenarı gir. Alan, iki kenar uzunluğunun çarpımıdır.',[r('kisa'),r('uzun'),p('kisa * uzun')],('4\n9','36'),('5\n5','25'))
lesson('Dikdörtgenin Çevresini Hesaplar','Her kenar uzunluğundan iki tane vardır. Parantez, toplamı önce hesaplatır.',[r('kisa'),r('uzun'),p('2 * (kisa + uzun)')],('4\n9','26'),('5\n5','20'))
lesson('Üç Notun Ortalamasını Bulur','Üç notu topla ve toplamı 3’e böl.',[r('a'),r('b'),r('c'),p('(a + b + c) / 3')],('60\n75\n90','75'),('20\n30\n40','30'))
lesson('Dakikayı Saniyeye Çevirir','Bir dakika 60 saniyedir. Girilen dakika sayısını 60 ile çarp.',[r('dakika'),p('dakika * 60')],('3','180'),('0','0'))
lesson('Saniyeyi Dakika ve Saniyeye Ayırır','60’a tam bölüm dakikayı, kalan ise artan saniyeyi verir.',[r('sure'),p('sure // 60'),p('sure % 60')],('125','2\n5'),('60','1\n0'))
lesson('Celsius Sıcaklığını Fahrenheit Dereceye Çevirir','Dereceyi 9 ile çarp, 5’e böl ve 32 ekle. Ondalık değer için nokta kullan.',[r('derece','float'),p('derece * 9 / 5 + 32')],('0','32'),('37.5','99.5'))
lesson('Ondalıklı Fiyattan Sepet Toplamını Hesaplar','Önce bir ürünün fiyatını, sonra adedini gir. Ondalık değer için nokta kullan.',[r('fiyat','float'),r('adet'),p('fiyat * adet')],('12.5\n3','37.5'),('2.75\n4','11'))
lesson('Not Sınırına Göre Geçti veya Kaldı Yazar','50 ve üzeri geçer. 49, 50 ve 51 ile sınır davranışını karşılaştır.',[r('puan'),q('puan >= 50',[t('Geçti')],[t('Kaldı')])],('49','Kaldı'),('50','Geçti'),('51','Geçti'))
lesson('Bir Sayının Çift mi Tek mi Olduğunu Bulur','2’ye bölümden kalan sıfırsa sayı çifttir. 0 da çift sayıdır.',[r('sayi'),q('sayi % 2 == 0',[t('Çift')],[t('Tek')])],('8','Çift'),('-3','Tek'),('0','Çift'))
lesson('Sayıyı Pozitif Negatif veya Sıfır Diye Sınıflandırır','İlk karar pozitifliği, ikinci karar sıfırı ve negatif sayıları ayırır.',[r('sayi'),q('sayi > 0',[t('Pozitif')],[q('sayi < 0',[t('Negatif')],[t('Sıfır')])])],('4','Pozitif'),('-1','Negatif'),('0','Sıfır'))
lesson('İki Sayıdan Büyüğünü Seçer','İlk sayı ikinciye eşit veya büyükse ilkini, aksi durumda ikinciyi yazdır.',[r('a'),r('b'),q('a >= b',[p('a')],[p('b')])],('5\n9','9'),('11\n4','11'),('3\n3','3'))
lesson('Üç Sayıdan En Küçüğünü Bulur','Önce ilk sayının en küçük olduğunu varsay. Daha küçük bir değer bulunca değişkeni güncelle.',[r('a'),r('b'),r('c'),s('en_kucuk','a'),q('b < en_kucuk',[s('en_kucuk','b')]),q('c < en_kucuk',[s('en_kucuk','c')]),p('en_kucuk')],('2\n5\n7','2'),('8\n1\n6','1'),('5\n4\n-3','-3'))
lesson('Sayının 1 ile 10 Arasında Olup Olmadığını Denetler','İki sınır da dahildir. Sayının iki koşulu birden sağlaması gerekir.',[r('sayi'),q('sayi >= 1 and sayi <= 10',[t('Aralıkta')],[t('Aralık dışında')])],('1','Aralıkta'),('10','Aralıkta'),('11','Aralık dışında'))
lesson('Hafta Sonu Günlerini Ayırt Eder','Pazartesi 1, cumartesi 6, pazar 7. Cumartesi veya pazarsa hafta sonudur.',[r('gun'),q('gun == 6 or gun == 7',[t('Hafta sonu')],[t('Hafta içi')])],('5','Hafta içi'),('6','Hafta sonu'),('7','Hafta sonu'))
lesson('Yaşa Göre Bilet Türünü Belirler','0 ve üzeri bir yaş gir. 12’den küçükler çocuk, 65 ve üzeri ileri yaş biletini alır.',[r('yas'),q('yas < 12',[t('Çocuk bileti')],[q('yas >= 65',[t('65+ bileti')],[t('Tam bilet')])])],('11','Çocuk bileti'),('12','Tam bilet'),('65','65+ bileti'))
lesson('Alışverişte İndirimli Fiyatı Hesaplar','100 ve üzeri alışverişe yüzde 10 indirim uygulanır.',[r('tutar','float'),q('tutar >= 100',[s('tutar','tutar * 0.9','float')]),p('tutar')],('80','80'),('100','90'),('150','135'))
lesson('Bölen Sıfırken Uyarı Gösterir','Bölmeden önce böleni kontrol et. Bölen sıfırsa bölme işlemini yapma.',[r('bolunen'),r('bolen'),q('bolen != 0',[p('bolunen / bolen')],[t('Sıfıra bölünemez')])],('9\n2','4.5'),('9\n0','Sıfıra bölünemez'))
lesson('Birden Beşe Kadar Sayar','Döngüde aynı komut farklı i değerleriyle tekrarlanır.',[f('i','1','5',[p('i')])],('','1\n2\n3\n4\n5'))
lesson('Beşten Bire Geriye Doğru Sayar','Sayaç her turda 1 azalır. Sıfır olduğunda döngü sona erer.',[s('i','5'),w('i >= 1',[p('i'),s('i','i - 1')]),t('Bitti')],('','5\n4\n3\n2\n1\nBitti'))
lesson('Bir Mesajı İstenen Sayıda Tekrarlar','Tekrar sayısını gir. Sıfır girersen mesaj yazılmaz.',[r('n'),f('i','1','n',[t('Merhaba')])],('3','Merhaba\nMerhaba\nMerhaba'),('0',''))
lesson('Birden N Sayısına Kadar Toplam Alır','Toplam sıfırdan başlar. Her turda sayacı toplamın üzerine ekle.',[r('n'),s('toplam','0'),f('i','1','n',[s('toplam','toplam + i')]),p('toplam')],('5','15'),('0','0'),('10','55'))
lesson('Birden N Sayısına Kadar Çiftleri Gösterir','Her turda önce sayının çift olup olmadığını kontrol et.',[r('n'),f('i','1','n',[q('i % 2 == 0',[p('i')])])],('8','2\n4\n6\n8'),('1',''))
lesson('Bir Sayının Çarpım Tablosunu Gösterir','Girilen sayının 1’den 10’a kadar olan çarpımlarını sırayla yazdırır.',[r('sayi'),f('i','1','10',[p('sayi * i')])],('3','3\n6\n9\n12\n15\n18\n21\n24\n27\n30'))
lesson('Bir Sayının Faktöriyelini Bulur','Sıfır veya daha büyük bir tam sayı gir. Çarpım 1’den başlar, bu yüzden 0 faktöriyel 1’dir.',[r('n'),s('carpim','1'),f('i','1','n',[s('carpim','carpim * i')]),p('carpim')],('5','120'),('0','1'))
lesson('Girilen Üç Sayıyı Döngüyle Toplar','Her turda bir sayı oku ve önceki toplamın üzerine ekle.',[s('toplam','0'),f('i','1','3',[r('sayi'),s('toplam','toplam + sayi')]),p('toplam')],('4\n7\n2','13'),('-2\n2\n0','0'))
lesson('Sıfır Girilene Kadar Sayıları Toplar','Sıfır bitirme işaretidir. Önce bir sayı oku, sıfır olmadığı sürece toplamaya devam et.',[s('toplam','0'),r('sayi'),w('sayi != 0',[s('toplam','toplam + sayi'),r('sayi')]),p('toplam')],('2\n7\n0','9'),('0','0'),('5\n-2\n0','3'))
lesson('Beş Girdi İçinde Pozitif Olanları Sayar','Beş sayı gir. Yalnızca sıfırdan büyük değerler sayacı artırır.',[s('adet','0'),f('i','1','5',[r('sayi'),q('sayi > 0',[s('adet','adet + 1')])]),p('adet')],('-1\n0\n7\n2\n-4','2'),('1\n2\n3\n4\n5','5'))
lesson('Doğru Tahmine Kadar Sorup Denemeleri Sayar','Gizli sayı 7. Tahmin doğru olana kadar her girdi sayılır.',[s('adet','1'),r('tahmin'),w('tahmin != 7',[r('tahmin'),s('adet','adet + 1')]),p('adet')],('7','1'),('1\n9\n7','3'))
lesson('Dizinin İlk ve Son Değerini Gösterir','Dizi birden çok değeri tutar. Üç elemanlı dizide indeksler 0, 1 ve 2’dir.',[a('notlar',10,20,30),p('notlar[0]'),p('notlar[2]')],('','10\n30'))
lesson('Dizinin Ortasındaki Değeri Değiştirir','İkinci elemanın indeksi 1’dir. Eski ve yeni değer sırayla gösterilir.',[a('puanlar',4,6,8),p('puanlar[1]'),z('puanlar','1','20'),p('puanlar[1]')],('','6\n20'))
lesson('Dizideki Bütün Değerleri Sırayla Gösterir','Döngü sayacı dizinin indeksini seçer. Dört eleman için 0’dan 3’e ilerle.',[a('veriler',4,9,2,7),f('i','0','3',[p('veriler[i]')])],('','4\n9\n2\n7'))
lesson('Dizideki Değerleri Toplar','Döngü her turda diziden bir elemanı toplamın üzerine ekler.',[a('veriler',4,9,2,7),s('toplam','0'),f('i','0','3',[s('toplam','toplam + veriler[i]')]),p('toplam')],('','22'))
lesson('Dizideki En Büyük Değeri Bulur','İlk elemanı başlangıçtaki en büyük değer kabul et, diğer elemanları onunla karşılaştır.',[a('veriler',-4,-1,8,3),s('en_buyuk','veriler[0]'),f('i','1','3',[q('veriler[i] > en_buyuk',[s('en_buyuk','veriler[i]')])]),p('en_buyuk')],('','8'))
lesson('Aranan Sayının Dizide Kaç Kez Geçtiğini Bulur','Bir hedef sayı gir. Dizide her eşleşme bulunduğunda sayaç 1 artar.',[a('veriler',4,2,4,7,4),r('hedef'),s('adet','0'),f('i','0','4',[q('veriler[i] == hedef',[s('adet','adet + 1')])]),p('adet')],('4','3'),('9','0'),('2','1'))
lesson('Yazılan Kelimenin Harf Sayısını Bulur','Bir kelime gir. Program kaç karakterden oluştuğunu gösterir.',[r('kelime','str'),p(('UZUNLUK kelime','len(kelime)'))],('masa','4'),('Öykü','4'))
lesson('Kelimenin İlk Harfini Gösterir','Metinde ilk karakterin indeksi 0’dır. Önce kelimenin boş olup olmadığı kontrol edilir.',[r('kelime','str'),q(('UZUNLUK kelime > 0','len(kelime) > 0'),[p('kelime[0]')],[t('Kelime boş')])],('Elma','E'),('çilek','ç'))
lesson('İki Kelimenin Aynı Olup Olmadığını Denetler','İki kelimeyi sırayla gir. Büyük ve küçük harfler farklı kabul edilir.',[r('birinci','str'),r('ikinci','str'),q('birinci == ikinci',[t('Aynı')],[t('Farklı')])],('kalem\nkalem','Aynı'),('Kalem\nkalem','Farklı'),('kitap\nmasa','Farklı'))

def expr(e, flow=False):
    if isinstance(e,tuple): return e[int(flow)]
    if flow: return e
    return re.sub(r'"(?:\\.|[^"\\])*"|\b(?:and|or)\b',lambda m:{'and':'VE','or':'VEYA'}.get(m[0],m[0]),e)

def algorithm(title,note,nodes,tests):
    variables={}
    def scan(group):
        for k,*v in group:
            if k in ('r','s','f'): variables[v[0]]='int' if k=='f' else v[-1]
            if k=='q': scan(v[1]); scan(v[2])
            if k=='w': scan(v[1])
            if k=='f': scan(v[3])
    scan(nodes)
    first,expected=tests[0]
    lead=['BAŞLA','# '+title,'# '+note]
    if first: lead.append('# Örnek giriş sırası: '+first.replace('\n',' → '))
    lead.append('# Beklenen çıktı: '+(expected.replace('\n',' → ') or 'Çıktı yok'))
    types={'int':'TAMSAYI','str':'METİN','float':'ONDALIK'}
    lead.extend(f'{types[k]} {n}' for n,k in variables.items())
    counter=0
    def line(node):
        k,*v=node
        if k=='p': return 'YAZ '+expr(v[0])
        if k=='s': return f'{v[0]} = {expr(v[1])}'
        if k=='r': return f'OKU "{v[0]}: ", {v[0]}'
        if k=='z': return f'{v[0]}[{v[1]}] = {expr(v[2])}'
    def chain(cond,yes,no):
        one=line(yes[0]) if len(yes)==1 else None
        if not one: return None
        if not no: return f'EĞER {expr(cond)} İSE {one}'
        other=line(no[0]) if len(no)==1 else None
        if len(no)==1 and no[0][0]=='q': other=chain(*no[0][1:])
        return f'EĞER {expr(cond)} İSE {one} DEĞİLSE {other}' if other else None
    def render(group):
        nonlocal counter
        for node in group:
            k,*v=node
            direct=line(node)
            if direct: lead.append(direct)
            elif k=='q':
                result=chain(*v)
                if not result: raise ValueError(v)
                lead.append(result)
            elif k in ('f','w'):
                counter+=1; i=counter
                if k=='f':
                    index,low,high,body=v
                    lead.append(f'{index} = {low}')
                    condition=f'{index} <= {high}'
                else: condition,body=v
                lead.extend([f'İKEN tur{i}, @ilk{i}, @son{i}, {expr(condition)}',f'@ilk{i}: PAS'])
                render(body)
                lead.append(f'@son{i}: '+(f'{index} = {index} + 1' if k=='f' else 'PAS'))
            elif k=='a':
                name,values=v
                lead.append(f'TAMSAYIDİZİSİ {name}[{len(values)}]')
                lead.extend(f'{name}[{i}] = {value}' for i,value in enumerate(values))
    render(nodes)
    return '\n'.join([*lead,'BİTİR',''])

def flow(title,note,nodes,tests):
    uid=0
    def mk(kind,**props):
        nonlocal uid
        uid+=1
        return dict(t=kind,id=uid,**props)
    def render(group):
        out=[]
        for k,*v in group:
            if k=='p': out.append(mk('out',e=expr(v[0],True),nl='1'))
            elif k=='r': out.append(mk('in',v=v[0],ty=v[1],p=v[0]+':'))
            elif k=='s': out.append(mk('set',v=v[0],e=expr(v[1],True)))
            elif k=='q': out.append(mk('if',c=expr(v[0],True),a=render(v[1]),b=render(v[2]),el=[]))
            elif k=='f': out.append(mk('for',v=v[0],m='r',s=v[1],e=v[2],body=render(v[3])))
            elif k=='w': out.append(mk('wh',c=expr(v[0],True),body=render(v[1])))
            elif k=='a': out.append(mk('arr',v=v[0],m='list',s=str(len(v[1])),e=', '.join(map(str,v[1]))))
            elif k=='z': out.append(mk('set',v=f'{v[0]}[{v[1]}]',e=expr(v[2],True)))
        return out
    return dict(v=1,prog=[mk('cm',tx=title),mk('cm',tx=note),*render(nodes)],funcs=[],tests=[dict(i=i,o=o) for i,o in tests])

assert len(lessons)==50
A.mkdir(parents=True,exist_ok=True); F.mkdir(parents=True,exist_ok=True)
book=[
'# Algoritma ve Akış — İlk 50 alıştırma','',
'Her konu için aynı örneğin iki sürümü vardır. Numara iki klasörde de aynıdır.','',
'- **Algoritma Editörü** bölümünde **Aç** düğmesiyle .alg dosyasını seç. **Çalıştır** düğmesine bas. Program girdi isterse her değerden sonra Enter tuşuna bas.',
'- **Akış Diyagramı Tasarımcısı** bölümünde **Aç** düğmesiyle aynı numaralı .json dosyasını seç. **Testleri çalıştır** ile hazır girdileri dene. Diyagramı adım adım izlemek için çalışma hızını **Elle** yap.','',
'İlk beş örnek girdi istemez. Bir örnek girdi istiyorsa değer sırası dosyada ve aşağıdaki tabloda gösterilir. Oklar sonraki değere geçişi gösterir.','',
'| No | Örnek | İlk deneme girdisi | Beklenen çıktı |','|---|---|---|---|']
for i,(title,note,nodes,tests) in enumerate(lessons,1):
    name=f'{i:02} - {title}'
    (A/(name+'.alg')).write_text(algorithm(title,note,nodes,tests),encoding='utf-8-sig',newline='\r\n')
    (F/(name+'.json')).write_text(json.dumps(flow(title,note,nodes,tests),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    first,expected=tests[0]
    book.append(f"| {i:02} | {title} | {first.replace(chr(10),' → ') or 'Girdi yok'} | {expected.replace(chr(10),' → ') or 'Çıktı yok'} |")
(B/'Örnekleri Açma Rehberi.md').write_text('\n'.join(book)+'\n',encoding='utf-8')
archive=R/'Algoritma-ve-Akis-100-Baslangic-Ornegi.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as kit:
    for path in sorted(B.rglob('*')):
        if path.is_file(): kit.write(path,path.relative_to(B))
with ZipFile(archive) as kit:
    assert kit.testzip() is None
    assert sum(n.endswith('.alg') for n in kit.namelist())==50
    assert sum(n.endswith('.json') for n in kit.namelist())==50
print(f'{len(lessons)} çift, {sum(len(l[3]) for l in lessons)} hazır girdi-çıktı senaryosu.')
