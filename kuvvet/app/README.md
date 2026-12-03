# Kuvvet — iOS uygulaması

`../index.html` içindeki uygulamanın App Store'a gönderilebilen yerel iOS sürümü.
[Capacitor](https://capacitorjs.com) ile sarılmıştır: arayüz aynı dosyadan gelir, iOS tarafı gerçek bir Xcode projesidir.

## Web sürümünden farkları

- **İnternetsiz çalışır.** 3B kütüphanesi (three.js) ve Barlow yazı tipleri uygulamanın içinde gelir.
- **Veriler telefonda kalır.** Kayıtlar WebView deposuna ve ayrıca iOS `UserDefaults`'a (Preferences eklentisi) yazılır. Bulut eşitleme yalnızca claude.ai sürümünde vardır.
- **Dinlenme bildirimi.** Dinlenme sürerken uygulamadan çıkarsan, süre bitince kilit ekranına bildirim gelir.
- **Titreşim.** Set tamamlarken ve dinlenme bitince titreşim olur.
- **Yedek alma.** "Dışa aktar", iOS Paylaş menüsünü açar (Dosyalar, AirDrop, Mail…).

## Proje yapısı

```
kuvvet/index.html          uygulamanın kendisi (claude.ai Artifact ile aynı dosya)
kuvvet/app/scripts/build.mjs  index.html → www/ (çevrimdışı paket)
kuvvet/app/ios/            Xcode projesi (Swift Package Manager, CocoaPods yok)
.github/workflows/kuvvet-ios.yml  Mac'siz bulutta derleme + TestFlight'a yükleme
```

Uygulama kimliği (Bundle ID): `com.nbarisunal.kuvvet`. Değiştirmek istersen `capacitor.config.json` ve `ios/App/App.xcodeproj/project.pbxproj` içindeki `PRODUCT_BUNDLE_IDENTIFIER` alanlarını birlikte güncelle.

## Gerekenler

1. **Apple Developer Program üyeliği.** Yıllık 99 USD, https://developer.apple.com/programs/ adresinden. Bireysel hesap yeterli. Onay genelde 1–2 gün sürer.
2. **İki derleme yolundan biri:** Mac + Xcode (B yolu), ya da Mac yoksa GitHub Actions (A yolu).

## A yolu — Mac olmadan (GitHub Actions → TestFlight)

1. **App Store Connect'te uygulama kaydı:** https://appstoreconnect.apple.com → Uygulamalar → **+** → Yeni Uygulama.
   - Platform iOS, ad "Kuvvet". Ad alınmışsa "Kuvvet: Antrenman Günlüğü" gibi bir ad dene.
   - Paket kimliği `com.nbarisunal.kuvvet`, SKU `kuvvet1`.
   - Paket kimliği listede yoksa önce https://developer.apple.com/account/resources/identifiers adresinden **App ID** olarak ekle.
2. **API anahtarı:** App Store Connect → Kullanıcılar ve Erişim → Entegrasyonlar → App Store Connect API → **+**.
   - Erişim **Yönetici (Admin)** olmalı; imzalama sertifikasını otomatik oluşturmak için gerekiyor.
   - `.p8` dosyasını indir. Yalnızca bir kez indirilebilir.
   - **Key ID** ve sayfanın üstündeki **Issuer ID** değerlerini not al.
3. **Team ID:** https://developer.apple.com/account → Üyelik ayrıntıları.
4. **GitHub sırları:** depoda Settings → Secrets and variables → Actions → New repository secret ile şunları ekle:
   - `APPLE_TEAM_ID`
   - `ASC_KEY_ID`
   - `ASC_ISSUER_ID`
   - `ASC_KEY_P8`: `.p8` dosyasının tüm metni, `-----BEGIN PRIVATE KEY-----` satırı dahil.
5. **Derleme:** Actions → **Kuvvet iOS** → Run workflow → "TestFlight'a yükle" kutusunu işaretle → Run.
   - 10–20 dakika içinde derleme App Store Connect → TestFlight'ta görünür.
   - Apple'ın işlemesi birkaç dakika daha sürer.
6. **Telefona kurulum:** TestFlight sekmesinde kendini dahili test kullanıcısı olarak ekle. iPhone'a **TestFlight** uygulamasını kur; Kuvvet orada çıkar.

Her `kuvvet/` değişikliği gönderildiğinde iş akışı imzasız bir simülatör derlemesi de çalıştırır. Bu sırların gerekmediği bir "derleniyor mu?" kontrolüdür.

## B yolu — Mac ile

Gerekenler: Node.js 24+ ve güncel Xcode (App Store yüklemeleri için Apple en yeni sürümü ister).

```bash
cd kuvvet/app
npm ci
npm run sync        # index.html → www/ → ios/
npm run open        # Xcode'u açar
```

Xcode'da:
1. **App** hedefi → Signing & Capabilities → Team olarak hesabını seç.
2. iPhone'unu kabloyla bağlayıp ▶︎ ile çalıştır.
3. Mağazaya göndermek için Product → Archive → Distribute App → App Store Connect.

`kuvvet/index.html` her değiştiğinde `npm run sync` çalıştır.

## App Store'a gönderim (TestFlight'tan sonra)

App Store Connect'te uygulama sayfasını doldur:
- **Ekran görüntüleri:** 6.9" iPhone (1320×2868) gerekli. Yalnızca iPhone hedeflendiği için iPad görüntüsü gerekmez.
- **Açıklama, anahtar kelimeler, destek URL'si** ve **gizlilik politikası URL'si.** Veri toplanmıyorsa kısa bir sayfa yeter; GitHub Pages ya da Notion olabilir.
- **Uygulama Gizliliği:** "Veri toplamıyoruz". Uygulama hiçbir sunucuya veri göndermiyor.
- **Yaş derecelendirmesi:** 4+. **Kategori:** Sağlık ve Fitness.
- Derlemeyi seç → **İncelemeye Gönder.** İnceleme genelde 1–3 gün sürer.

İnceleme notu önerisi: "Uygulama tamamen çevrimdışı çalışır, hesap gerektirmez. Antrenman başlatmak için Ana sayfa → "Boş antrenman başlat"."
