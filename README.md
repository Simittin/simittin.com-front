# simittin.com – ön yüz

Tek sayfalık kişisel portfolyo ve içeriğini düzenleyen sade bir admin sayfası. Angular 21.

## Çalıştırma

Node.js 24 gerekir. Önce [arka ucu](https://github.com/Simittin/simittin.com-back) `http://localhost:5234` adresinde başlat, sonra:

```bash
npm install
npm start
```

- Site: http://localhost:4200
- Admin: http://localhost:4200/admin

`npm run build` yayın dosyalarını `dist/simittin-front/browser` klasörüne yazar. Yayında bu klasörü arka uç sunar (`Site` ayarı). `main` dalına her push'ta GitHub Actions derler ve bu klasörü `yayin` dalına koyar (`.github/workflows/yayinla.yml`); Plesk o dalı sunucudaki `site` klasörüne çeker.

## Yapı

| Yer | İçerik |
| --- | --- |
| `src/app/portfolyo` | Site |
| `src/app/admin` | Admin sayfası, siteyi gezenler indirmez |
| `src/css`, `src/js` | Tasarım ve animasyonlar |
| `CLAUDE.md` | Tasarım kuralları |

Yazı tipleri Anybody ve Hanken Grotesk (SIL OFL, lisansları `public/fonts` içinde; Anybody'de “i” ve “İ” noktaları düzeltildi). Logolar [Simple Icons](https://simpleicons.org).
