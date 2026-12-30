# Raf — Kişisel E-Kitaplık (Masaüstü & Mobil PWA Uygulaması)

3D izometrik ahşap kitaplık arayüzü, gerçek çevrimdışı okuma desteği, yerleşik fon müziği motoru, 5 farklı okuma modu ve EPUB / PDF / TXT kitap desteğine sahip **hem masaüstü (Windows / macOS / Linux)** hem **mobil (PWA)** e-kitap uygulaması.

## Özellikler

- **3D İzometrik Ahşap Kitaplık**: Kalın cilt sırtı, altın yaldız şeritler, üstten görünen sayfa katmanları ve Atatürk portreli *Nutuk* dâhil 7 hazır Türkçe eser.
- **Gerçek Masaüstü Deneyimi (Electron)**:
  - Geniş ekranlara özel koyu ceviz sol yan menü, çoklu kitap rafları ve yerel Türkçe üst menü çubuğu (`Dosya`, `Gezinme`, `Görünüm`, `Yardım`).
  - `Ctrl+O` ile yerel dosya seçici, çift tıklamayla `.epub` / `.pdf` / `.txt` açma, `← / →` sayfa çevirme, `F` odak modu, `M` fon müziği kısayolları.
  - Yerel `raf://` protokolü sayesinde açık ağ portu olmadan %100 çevrimdışı çalışma.
- **EPUB, PDF & TXT İçe Aktarma**: Yerel PDF.js motoruyla otomatik 1. sayfa kapağı çıkarma, EPUB kapak/bölüm ayrıştırma ve Türkçe kodlama destekli TXT okuma.
- **Çevrimdışı Fon Müziği Motoru**: Web Audio API ile gerçek zamanlı sentezlenen 6 ortam sesi (*Yağmurlu Akşam, Lo-Fi Piyano, Şömine Başında, Deniz Kıyısı, Kütüphane Sessizliği, Gece Ormanı*) ve **Uyku Zamanlayıcısı**.
- **5 Okuma Modu**: *Gündüz, Sepya, Orman (Göz Dostu), Gece ve AMOLED*, Dikey Akış ve Sayfa Çevirme modları, mavi ışık filtresi, yer imleri ve kişisel notlar.

## Masaüstü Uygulaması Olarak Çalıştırma & Paketleme

Bilgisayarında [Node.js](https://nodejs.org/) (v18+) kuruluysa proje klasöründe şu komutları çalıştırman yeterlidir:

```bash
# Bağımlılıkları kur (Electron ve electron-builder)
npm install

# Masaüstü uygulamasını hemen başlat
npm start
```

### Kurulabilir Paket (`.exe`, `.dmg`, `.AppImage`) Oluşturma

```bash
# Windows kurulum (.exe) ve taşınabilir (portable .exe) üret
npm run build:win

# macOS (.dmg / .zip) üret
npm run build:mac

# Linux (.AppImage / .deb) üret
npm run build:linux
```

Üretilen kurulum dosyaları `dist/` klasörüne kaydedilir.

## Mobil / Web (PWA) Olarak Çalıştırma

```bash
npm run web
```

Tarayıcıda `http://localhost:8080` adresini açıp telefonlarda **Ana Ekrana Ekle** ile uygulama olarak kurabilirsin.
