import { InjectionToken } from '@angular/core';

/** Arka uçtaki Icerik.cs ile aynı yapı. */
export interface Icerik {
  ad: string;
  soyad: string;
  tanitim: string;
  serit: string[];
  ifade: { metin: string; boyali: boolean }[];
  hakkimda: string;
  bilgiler: { baslik: string; deger: string }[];
  /** Boşsa yer tutucu gösterilir. */
  foto: string;
  isler: { ad: string; tur: string; yil: string; adres: string }[];
  eposta: string;
  /** nick doluysa bağlantı yerine tıklayınca kopyalanan nick gösterilir. */
  sosyal: { ad: string; adres: string; nick: string | null }[];
  /** Boşsa menüde CV bağlantısı çıkmaz. */
  cv: string;
}

export const ICERIK = new InjectionToken<Icerik>('icerik');
