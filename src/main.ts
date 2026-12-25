import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { ICERIK, Icerik } from './app/icerik';
import { PortfolyoSayfasi } from './app/portfolyo/portfolyo';

// index.html içindeki betik isteği sayfa yüklenirken başlatır
declare const icerikIstegi: Promise<Icerik>;

if (location.pathname.startsWith('/admin')) {
  import('./app/admin/admin')
    .then((m) => bootstrapApplication(m.Admin, appConfig))
    .catch((err) => console.error(err));
} else {
  icerikIstegi
    .then((icerik) => {
      document.title = `${icerik.ad} ${icerik.soyad}`;
      document.querySelector('meta[name=description]')!.setAttribute('content', icerik.tanitim);
      return bootstrapApplication(PortfolyoSayfasi, {
        providers: [...appConfig.providers, { provide: ICERIK, useValue: icerik }],
      });
    })
    .catch((err) => {
      console.error(err);
      document.querySelector('.pf-acilis')?.remove();
      document.body.textContent = 'Site şu an açılamıyor. Birazdan yeniden dene.';
    });
}
