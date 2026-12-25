export interface Icerik {
  ad: string;
  soyad: string;
  tanitim: string;
  serit: string[];
  ifade: { metin: string; boyali?: boolean }[];
  hakkimda: string;
  bilgiler: { baslik: string; deger: string }[];
  /** Boşsa yer tutucu gösterilir. */
  foto: string;
  isler: { ad: string; tur: string; yil: string; adres: string }[];
  eposta: string;
  /** nick doluysa bağlantı yerine tıklayınca kopyalanan nick gösterilir. */
  sosyal: { ad: string; adres: string; nick?: string | null }[];
}

export const ICERIK: Icerik = {
  ad: 'Adın',
  soyad: 'Soyadın',
  tanitim: 'Mesleğini ve kime ne yaptığını burada tek cümleyle söyle.',
  serit: ['Tasarım', 'Yazılım', 'Animasyon', 'Fotoğraf'],
  ifade: [
    { metin: 'Buraya kendini anlatan iki cümle yaz. ' },
    { metin: 'En iyi yaptığın işi', boyali: true },
    { metin: ' ve ' },
    { metin: 'nasıl çalıştığını', boyali: true },
    { metin: ' söyle, önemli kelimeleri boya.' },
  ],
  hakkimda:
    'Kısa bir paragraf: nereden geldin, şu an neyle uğraşıyorsun, bundan sonra ne yapmak istiyorsun.',
  bilgiler: [
    { baslik: 'Şehir', deger: 'Yaşadığın şehir' },
    { baslik: 'Şu an', deger: 'Çalıştığın yer veya okul' },
    { baslik: 'Diller', deger: 'Konuştuğun diller' },
  ],
  foto: '',
  isler: [
    { ad: 'Birinci proje', tur: 'Web sitesi', yil: 'Yıl', adres: '#' },
    { ad: 'İkinci proje', tur: 'Mobil uygulama', yil: 'Yıl', adres: '#' },
    { ad: 'Üçüncü proje', tur: 'Marka tasarımı', yil: 'Yıl', adres: '#' },
    { ad: 'Dördüncü proje', tur: 'Kısa film', yil: 'Yıl', adres: '#' },
  ],
  eposta: 'sen@ornek.com',
  sosyal: [
    { ad: 'LinkedIn', adres: '#' },
    { ad: 'GitHub', adres: '#' },
    { ad: 'Instagram', adres: '#' },
    { ad: 'Steam', adres: '#' },
    { ad: 'Twitter', adres: '#' },
    { ad: 'YouTube', adres: '#' },
    { ad: 'League of Legends', adres: '#', nick: 'Nick#TR1' },
  ],
};
