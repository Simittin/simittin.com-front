import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icerik } from '../icerik';

@Component({
  selector: 'app-root',
  imports: [FormsModule, NgTemplateOutlet],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
  host: { '(window:beforeunload)': 'cikarkenSor($event)' },
})
export class Admin {
  protected readonly oturum = signal<boolean | null>(null);
  protected readonly icerik = signal<Icerik | null>(null);
  protected readonly mesaj = signal('');
  protected readonly mesgul = signal(false);
  protected readonly ziyaretler = signal<{ gun: string; goruntulenme: number; tekil: number }[]>([]);
  protected sifre = '';
  // Düz metin olarak düzenlenen iki alan
  protected serit = '';
  protected ifade = '';
  private kayitli = '';

  constructor() {
    this.calistir(async () => {
      const r = await fetch('/api/oturum');
      if (r.status !== 401) await this.denetle(r);
      if (r.ok) await this.yukle();
      this.oturum.set(r.ok);
    });
  }

  protected giris() {
    this.calistir(async () => {
      const r = await this.gonder('POST', '/api/giris', { sifre: this.sifre });
      if (r.status === 401) throw new Error('Şifre yanlış.');
      if (r.status === 429) throw new Error('Çok fazla deneme yapıldı. Bir dakika sonra yeniden dene.');
      await this.denetle(r);
      this.sifre = '';
      // Oturum düzenlerken dolduysa kaydedilmemiş değişiklikler durur
      if (!this.icerik()) await this.yukle();
      this.oturum.set(true);
    });
  }

  protected cikis() {
    if (this.degisti() && !confirm('Kaydedilmemiş değişiklikler silinecek. Çıkılsın mı?')) return;
    this.calistir(async () => {
      await this.denetle(await fetch('/api/cikis', { method: 'POST' }));
      this.icerik.set(null);
      this.oturum.set(false);
    });
  }

  protected kaydet() {
    this.calistir(async () => {
      if (this.ifade.split('*').length % 2 === 0) throw new Error('Öne çıkan yazıda kapanmamış bir * var.');
      const yeni = this.topla();
      await this.denetle(await this.gonder('PUT', '/api/icerik', yeni));
      this.kayitli = JSON.stringify(yeni);
      this.mesaj.set('Kaydedildi.');
    });
  }

  protected dosyaSec(olay: Event, alan: 'foto' | 'cv') {
    const giris = olay.target as HTMLInputElement;
    const dosya = giris.files?.[0];
    if (!dosya) return;
    this.calistir(async () => {
      const form = new FormData();
      giris.value = '';
      form.append('dosya', alan === 'foto' ? await this.temizle(dosya) : dosya);
      const r = await this.denetle(await fetch(`/api/${alan}`, { method: 'POST', body: form }));
      this.icerik()![alan] = (await r.json()).adres;
      this.mesaj.set('Yüklendi. Sitede görünmesi için Kaydet’e bas.');
    });
  }

  /** Yeniden çizerek küçültür; telefonun fotoğrafa yazdığı konum gibi bilgiler de böylece silinir. */
  private async temizle(dosya: File) {
    const resim = await createImageBitmap(dosya).catch(() => {
      throw new Error('Fotoğraf açılamadı. JPG, PNG veya WebP seç.');
    });
    const oran = Math.min(1, 1600 / Math.max(resim.width, resim.height));
    const tuval = new OffscreenCanvas(Math.round(resim.width * oran), Math.round(resim.height * oran));
    tuval.getContext('2d')!.drawImage(resim, 0, 0, tuval.width, tuval.height);
    return new File([await tuval.convertToBlob({ type: 'image/jpeg', quality: 0.85 })], 'foto.jpg');
  }

  protected tasi(liste: unknown[], i: number, yon: number) {
    [liste[i], liste[i + yon]] = [liste[i + yon], liste[i]];
  }

  protected cikarkenSor(olay: BeforeUnloadEvent) {
    if (this.degisti()) olay.preventDefault();
  }

  private async yukle() {
    const icerik: Icerik = await (await this.denetle(await fetch('/api/icerik'))).json();
    this.serit = icerik.serit.join('\n');
    this.ifade = icerik.ifade.map((p) => (p.boyali ? `*${p.metin}*` : p.metin)).join('');
    this.ziyaretler.set(await (await this.denetle(await fetch('/api/ziyaret'))).json());
    this.icerik.set(icerik);
    this.kayitli = JSON.stringify(this.topla());
  }

  private topla(): Icerik {
    const i = this.icerik()!;
    const adres = (a: string) => a.trim() || '#';
    return {
      ...i,
      eposta: i.eposta.trim(),
      serit: this.serit.split('\n').map((s) => s.trim()).filter(Boolean),
      ifade: this.ifade
        .split('*')
        .map((metin, n) => ({ metin, boyali: n % 2 === 1 }))
        .filter((p) => p.metin),
      isler: i.isler.map((x) => ({ ...x, adres: adres(x.adres) })),
      sosyal: i.sosyal.map((x) => ({ ...x, adres: adres(x.adres), nick: x.nick?.trim() || null })),
    };
  }

  private degisti() {
    return !!this.icerik() && JSON.stringify(this.topla()) !== this.kayitli;
  }

  private gonder(method: string, adres: string, govde: unknown) {
    return fetch(adres, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(govde),
    });
  }

  private async denetle(r: Response) {
    if (r.ok) return r;
    if (r.status === 401) {
      this.oturum.set(false);
      throw new Error('Oturum kapanmış. Yeniden giriş yap, değişikliklerin duruyor.');
    }
    const sorun = await r.json().catch(() => null);
    throw new Error(sorun?.detail ?? `Sunucu hatası (${r.status}).`);
  }

  private async calistir(is: () => Promise<void>) {
    this.mesgul.set(true);
    this.mesaj.set('');
    try {
      await is();
    } catch (e) {
      this.mesaj.set(e instanceof TypeError ? 'Sunucuya ulaşılamıyor.' : (e as Error).message);
    } finally {
      this.mesgul.set(false);
    }
  }
}
