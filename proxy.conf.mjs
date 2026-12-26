import { readFileSync } from 'node:fs';

const hedef = 'http://localhost:5234';

export default {
  '/api': { target: hedef },
  // Geliştirme sunucusu her adrese ana sayfayı verir. Yayındaki gibi bilinmeyen adreste 404 sayfası çıksın.
  '^/(?!api/|@|(admin)?([?#]|$))': {
    target: hedef,
    bypass(istek, yanit) {
      if (istek.headers.accept?.includes('text/html')) {
        yanit.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        yanit.end(readFileSync('public/404.html'));
      }
      // Adres dönünce istek arka uca gitmez
      return istek.url;
    },
  },
};
