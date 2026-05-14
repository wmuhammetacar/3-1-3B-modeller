# 🏗️ 3+1 Daire – 3D Mimari Görselleştirme

Modern 3+1 daire planının interaktif 3D mimari görselleştirmesi. **Three.js** ile tamamen prosedürel olarak üretilmiş – hiçbir harici asset (resim, model) kullanılmamıştır.

![3D Model](https://img.shields.io/badge/Three.js-3D_Model-blue) ![STL Export](https://img.shields.io/badge/Export-STL%2FOBJ-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎯 Özellikler

- **209 m² Brüt / 174 m² Net** – 16 odalı detaylı plan
- **Prosedürel dokular** – Parke, seramik, mermer, beton, kumaş (Canvas2D runtime)
- **PBR malzeme sistemi** – Bump map, roughness map destekli
- **8 kamera görünümü** – Genel, Plan, 3D, Salon, Ebeveyn, Mutfak, Çocuk, Banyo
- **Gece/Gündüz modu** – Animasyonlu ışık geçişi
- **Teknik çizim katmanı** – Akslar, kesitler, ölçüler, elektrik tesisatı
- **3D Baskı Export** – STL Binary/ASCII ve OBJ formatında dışa aktarma
- **Mobilya + vitrifiye** – Her oda tamamen döşenmiş
- **Mobil destek** – Responsive, touch-friendly

## 🖨️ 3D Yazıcı Export

Sağ araç çubuğundaki **✎ butonuna** tıklayarak 3D baskı panelini açabilirsiniz:

- **Ölçek**: 1:50, 1:100, 1:150, 1:200
- **Katman seçimi**: Döşeme, duvarlar, mobilya, kapılar vs.
- **Format**: STL Binary (önerilen), STL ASCII, OBJ
- İndirilen `.stl` dosyasını **Cura / PrusaSlicer / BambuStudio** ile dilimleyip basabilirsiniz

## 🚀 Çalıştırma

```bash
# Herhangi bir HTTP sunucusu ile
python3 -m http.server 8080
# veya
npx serve .
```

Tarayıcıda `http://localhost:8080` adresini açın.

## 📁 Dosya Yapısı

```
studio-daire-3d/
├── index.html          # Ana sayfa + CSS + UI
├── app.js              # 3D sahne + model + export (84 KB)
└── vendor/
    ├── three.min.js     # Three.js kütüphanesi
    └── STLExporter.js   # STL/OBJ export motoru
```

## 🏠 Oda Planı

| Oda | Alan | Zemin |
|-----|------|-------|
| Salon + Yemek | 55.4 m² | Laminat Parke |
| Antre + Hol | 36.7 m² | Seramik |
| Ebeveyn Yatak | 25.9 m² | Laminat Parke |
| Mutfak | 21.3 m² | Laminat Parke |
| Koridor | 18.0 m² | Seramik |
| Çocuk Odası 1 | 18.1 m² | Laminat Parke |
| Çocuk Odası 2 | 17.1 m² | Laminat Parke |
| Banyo | 9.2 m² | Islak Zemin |
| Giyinme Odası | 7.5 m² | Laminat Parke |
| 3× Balkon | 38.7 m² | Deck |

## 🛠️ Teknoloji

- **Three.js** – WebGL 3D rendering
- **Vanilla JS** – Sıfır dependency
- **Canvas2D** – Prosedürel doku üretimi
- **PBR** – Physically Based Rendering

## 📄 Lisans

MIT
