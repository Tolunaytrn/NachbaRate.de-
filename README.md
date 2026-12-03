# NachbaRate

Almanya, Polonya ve Çekya'daki mahalleler ve apartmanlar için kiracı yorum platformu.
Eski kiracılar oturdukları mahalleyi ve binayı puanlar ve yorumlar. Arayüz: DE, EN, PL, CS, TR.

## Yazılımdaki yasal uyum özellikleri
- **DSA Md. 16:** Herkes "Melden" ile bildirebilir (ad, e-posta, gerekçe, iyi niyet beyanı).
- **DSA Md. 17:** Kaldırılan yorumun gerekçesi yazan kişiye "Hesabım" sayfasında gösterilir. Bildiren kişiye hazır Almanca karar e-postası admin panelinden açılır.
- **DSGVO Md. 15/17/20:** "Hesabım" sayfasında veri indirme (JSON), yorum silme, hesap silme.
- **TDDDG § 25:** Harita (OpenFreeMap) ancak tıklayınca yüklenir. Yazı tipi siteye gömülü, Google'a istek yok. Takip çerezi yok.
- **UWG § 5b:** "So funktionieren Bewertungen" sayfası ve her özetin altında link. Örnek veriler hep "Beispiel" etiketli.
- **TDDDG § 19:** Takma adla yazılır, e-posta gösterilmez.
- **Kişilik hakkı:** Filtre DE/PL/CS/TR dillerinde daire/kat bilgisi, kişi ismi, telefon, e-posta ve hakaret yakalar. Müstakil ev yorumlanamaz.
- **Kayıt:** 16 yaş ve kullanım şartları onayı.
- **Gegendarstellung:** Bina yönetiminin cevabı admin panelinden yorumun altına eklenebilir.

## Site ne yapıyor
- **Harita:** Berlin'in 12 ilçesi (Bezirk) ortalama puana göre renklenir.
- **96 mahalle (Ortsteil):** Her birinin kendi sayfası, puanları ve yorumları var.
- **Bina yorumları:** Adres aranır, bina seçilir, yorum yazılır. Sadece çok daireli binalar, daire bazında yorum yok.
- **Otomatik filtre:** Daire veya kat bilgisi, kişi isimleri, telefon, e-posta ve hakaret engellenir.
- **"Melden" (Bildir) butonu:** DSA (AB Dijital Hizmetler Yasası) gereği herkes yorumu bildirebilir.
- **Moderasyon paneli:** Türkçe, `#/admin` adresinde.
- **Diller:** Almanca, İngilizce, Türkçe.
- **Yasal sayfalar (taslak):** Impressum (künye), Datenschutz (gizlilik), Nutzungsbedingungen (kullanım şartları), "So funktionieren Bewertungen" (yorumlar nasıl işler).

## Siteyi yayına açmak (bir kere yapılır)
1. GitHub'da bu depoda **Settings → Pages** sayfasına girin.
2. **Source** seçeneğini **GitHub Actions** yapın.
3. Birkaç dakika sonra site şu adreste açılır: `https://tolunaytrn.github.io/NachbaRate.de-/`

Bu adımdan sonra site **demo modunda** çalışır: yorumlar sadece ziyaretçinin kendi tarayıcısında saklanır. Gerçek, herkesin göreceği yorumlar için Supabase (ücretsiz veritabanı) gerekir:

## Gerçek veritabanı (Supabase, ücretsiz)
1. https://supabase.com adresinde hesap açın, yeni proje oluşturun. **Region: Frankfurt (eu-central-1)** seçin.
2. Projede **SQL Editor** açılır. Önce `supabase/schema.sql`, sonra `supabase/migration_002.sql` dosyasının içeriği yapıştırılıp **Run** denir.
3. **Authentication → URL Configuration** bölümünde **Site URL** olarak sitenin adresi girilir.
4. **Project Settings → API** sayfasından `Project URL` ve `anon public` anahtarı kopyalanır.
5. GitHub'da **Settings → Secrets and variables → Actions → Variables** bölümüne iki değişken eklenir:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. **Actions** sekmesinden "Deploy to GitHub Pages" tekrar çalıştırılır.
7. Sitede kendi e-postanızla giriş yapılır. Sonra SQL Editor'da şu komut çalıştırılır, böylece moderatör olursunuz:
   ```sql
   insert into admins (user_id) select id from auth.users where email = 'SIZIN@EPOSTA.de';
   ```

## Yayına almadan önce (abiniz için)
- `src/pages/Legal.tsx` dosyasında `[KÖŞELİ PARANTEZ]` içindeki yerler gerçek isim, adres ve e-postayla doldurulmalı.
- Yasal metinler **taslaktır**. Bir Medienrecht (medya hukuku) avukatına kontrol ettirilmeli.

## Geliştirici notları
```bash
npm install
npm run dev      # yerel geliştirme
npm run build    # üretim derlemesi (dist/)
```
Teknoloji: React, Vite, TypeScript, MapLibre (OpenFreeMap haritaları), Photon adres araması, Supabase (Postgres + giriş sistemi).
Supabase ayarları yoksa uygulama otomatik olarak demo moduna (localStorage) geçer.

İlçe sınırları: Amt für Statistik Berlin-Brandenburg, CC BY 3.0 DE (Berliner Morgenpost aracılığıyla).
