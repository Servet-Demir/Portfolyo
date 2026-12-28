# Servet Demir, portfolyo

Kişisel portfolyo sitem: [servetdemir.com](https://servetdemir.com). Spiralli bir kağıt defter gibi tasarlandı; projelerimi, deneyimimi, kullandığım araçları ve GitHub katkılarımı gösterir.

## Özellikler

- Türkçe ve İngilizce içerik; dil tarayıcıdan seçilir, düğmeyle değişir.
- Açılır kitap sahnesi, sürüklenebilir parçalar ve bölümleri anlatan kağıt kukla.
- Defter sayfası gibi çevrilen bölüm geçişleri (View Transitions API).
- Kapatılabilen kağıt sesleri.
- Bir yıllık GitHub katkıları ve son hareketler, kendi Vercel fonksiyonumdan.
- Azaltılmış hareket tercihine (`prefers-reduced-motion`) uyum.

## Teknolojiler

React, Vite, CSS ve Vercel Functions. Rafa kaldırılan Voxel teması (`src/v5`) Three.js kullanır.

## Çalıştırma

```sh
npm install
npm run dev
```

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusunu açar |
| `npm run build` | `dist/` klasörüne derler |
| `npm run preview` | Derlenen siteyi yerelde gösterir |
| `npm run lint` | ESLint çalıştırır |

`npm run dev`, `/api/github` adresini sunmaz; GitHub bölümünde yalnız profil bağlantısı görünür. Fonksiyonu yerelde denemek için `npx vercel dev` kullanın.

## Ortam değişkeni

| Ad | Açıklama |
|---|---|
| `GITHUB_TOKEN` | `api/github.js` için, yalnız herkese açık veriyi okuyan fine-grained GitHub token'ı |

## Klasörler

| Yol | İçerik |
|---|---|
| `src/data.js` | Sitedeki Türkçe ve İngilizce metinler |
| `src/v6/` | Yayındaki Kağıt teması |
| `src/v5/`, `src/avatar/` | Rafa kaldırılan Voxel teması ve [SameDesk](https://github.com/berkaycinar-dev/SameDesk) için yazdığım avatar |
| `src/router.js` | Bölüm adresleri (`/projects`, `/github` gibi) |
| `api/github.js` | GitHub verisini getiren Vercel fonksiyonu |
| `public/` | CV, simge ve SameDesk görselleri |
