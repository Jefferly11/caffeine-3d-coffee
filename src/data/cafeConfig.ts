/**
 * Single configuration file for store identity, hours, delivery links,
 * facilities, promos, and Google Reviews slots.
 * Replace bracketed [PLACEHOLDER] strings with real shop details before launch.
 */

export interface DaySchedule {
  dayIndex: number; // 0 = Sunday .. 6 = Saturday
  label: string;
  openHour: number; // 0..23
  openMin: number;
  closeHour: number; // 0..23
  closeMin: number;
  closed?: boolean;
}

export interface FacilityItem {
  id: string;
  label: string;
  detail: string;
  icon: 'wifi' | 'outlet' | 'smoking' | 'musala' | 'parking' | 'meeting';
}

export interface DeliveryPartner {
  id: 'gofood' | 'grabfood' | 'shopeefood';
  label: string;
  description: string;
  url: string;
  configured: boolean;
}

export interface PromoOffer {
  id: string;
  title: string;
  tag: string;
  description: string;
  code: string;
  scheduleNote: string;
}

export interface ReviewSlot {
  id: string;
  reviewerName: string;
  source: string;
  quote: string;
  isPlaceholder: boolean;
}

export const CAFE_CONFIG = {
  brandName: 'Caffeine',
  tagline: 'Kedai kopi small-batch, ruang kerja nyaman, dan studio gelas kopi 3D interaktif.',
  timezone: 'Asia/Jakarta',
  timezoneLabel: 'WIB',

  // Location & Google Maps (replace with your real Google Maps address / coordinates)
  addressLabel: '[ALAMAT LENGKAP KEDAI, KOTA]',
  mapsQuery: 'Monas Jakarta Indonesia',
  mapsShareUrl: '', // Paste real https://maps.app.goo.gl/... link when ready

  // Quick Contact & Socials
  phoneDisplay: '[NO. TELEPON KEDAI]',
  whatsappNumber: '', // e.g. '6281234567890' (digits only, no +)
  email: 'hello@caffeine-studio.example',
  instagramHandle: '@caffeine.studio.example',
  instagramUrl: '',
  tiktokHandle: '@caffeine.studio.example',
  tiktokUrl: '',

  // Operational notice banner (leave empty '' when normal schedule applies)
  specialNotice:
    'Template Demo: Ganti alamat, jadwal, tautan WhatsApp, GoFood/GrabFood/ShopeeFood, dan ulasan Google di src/data/cafeConfig.ts.',

  // Daily opening schedule (editable)
  schedule: [
    { dayIndex: 1, label: 'Senin', openHour: 8, openMin: 0, closeHour: 22, closeMin: 0 },
    { dayIndex: 2, label: 'Selasa', openHour: 8, openMin: 0, closeHour: 22, closeMin: 0 },
    { dayIndex: 3, label: 'Rabu', openHour: 8, openMin: 0, closeHour: 22, closeMin: 0 },
    { dayIndex: 4, label: 'Kamis', openHour: 8, openMin: 0, closeHour: 22, closeMin: 0 },
    { dayIndex: 5, label: 'Jumat', openHour: 8, openMin: 0, closeHour: 23, closeMin: 0 },
    { dayIndex: 6, label: 'Sabtu', openHour: 9, openMin: 0, closeHour: 23, closeMin: 0 },
    { dayIndex: 0, label: 'Minggu', openHour: 9, openMin: 0, closeHour: 22, closeMin: 0 },
  ] as DaySchedule[],

  // Facilities for WFC / studying / hangouts
  facilities: [
    {
      id: 'wifi',
      label: 'Wi-Fi Cepat',
      detail: 'Tersedia di area indoor & outdoor untuk kerja atau meeting online.',
      icon: 'wifi',
    },
    {
      id: 'outlet',
      label: 'Stopkontak',
      detail: 'Titik colokan listrik di sepanjang meja panjang dan sudut sofa.',
      icon: 'outlet',
    },
    {
      id: 'smoking',
      label: 'Area Smoking & AC',
      detail: 'Ruangan indoor full AC non-smoking, terpisah dari teras outdoor.',
      icon: 'smoking',
    },
    {
      id: 'musala',
      label: 'Musala Bersih',
      detail: 'Area ibadah nyaman lengkap dengan tempat wudu terpisah.',
      icon: 'musala',
    },
    {
      id: 'parking',
      label: 'Area Parkir',
      detail: 'Parkir motor dan mobil di halaman depan kedai ([KAPASITAS PARKIR]).',
      icon: 'parking',
    },
    {
      id: 'meeting',
      label: 'Ruang Meeting',
      detail: 'Meja reservasi untuk rapat tim kecil dan diskusi kelompok.',
      icon: 'meeting',
    },
  ] as FacilityItem[],

  // Delivery partners (set configured: true and paste real store URLs when live)
  deliveryPartners: [
    {
      id: 'gofood',
      label: 'GoFood',
      description: 'Pesan antar instan area sekitar kedai.',
      url: '',
      configured: false,
    },
    {
      id: 'grabfood',
      label: 'GrabFood',
      description: 'Pengiriman cepat langsung dari coffee bar.',
      url: '',
      configured: false,
    },
    {
      id: 'shopeefood',
      label: 'ShopeeFood',
      description: 'Tersedia untuk bundling kopi & pastry.',
      url: '',
      configured: false,
    },
  ] as DeliveryPartner[],

  // Seasonal promo templates (honestly labeled as template / sample until shop confirms)
  promos: [
    {
      id: 'promo-morning',
      title: 'Bundle Pagi: Kopi + Croissant',
      tag: 'Promo Contoh',
      description: 'Diskon paket sarapan untuk pemesanan pick-up Cappuccino atau Americano dengan Butter Croissant.',
      code: 'PAGI15',
      scheduleNote: 'Berlaku pukul 08:00 - 11:00 WIB (ganti sesuai promo asli kedai)',
    },
    {
      id: 'promo-literan',
      title: 'Paket Literan Kumpul Kantor',
      tag: 'Bulk Order',
      description: 'Harga hemat untuk pemesanan minimal 3 botol ukuran 1 liter dengan pilihan susu oat atau soy.',
      code: 'LITERAN',
      scheduleNote: 'Pesan H-1 lewat formulir bulk order di bawah',
    },
  ] as PromoOffer[],

  // Honest Google Reviews placeholders (NO fabricated names, avatars, or ratings!)
  googleReviewsUrl: '',
  googleRatingDisplay: '[RATING GOOGLE ASLI]',
  googleReviewCountDisplay: '[JUMLAH ULASAN]',
  reviewSlots: [
    {
      id: 'rev-1',
      reviewerName: '[NAMA PELANGGAN GOOGLE 1]',
      source: 'Slot Ulasan Google #1',
      quote: 'Masukkan kutipan asli dari ulasan pelanggan di Google Business Profile kedaimu di src/data/cafeConfig.ts.',
      isPlaceholder: true,
    },
    {
      id: 'rev-2',
      reviewerName: '[NAMA PELANGGAN GOOGLE 2]',
      source: 'Slot Ulasan Google #2',
      quote: 'Contoh area kutipan untuk pengalaman suasana WFC, kualitas espresso, atau keramahan barista.',
      isPlaceholder: true,
    },
    {
      id: 'rev-3',
      reviewerName: '[NAMA PELANGGAN GOOGLE 3]',
      source: 'Slot Ulasan Google #3',
      quote: 'Semua data ulasan di sini sengaja dibiarkan sebagai placeholder agar tidak menampilkan testimoni palsu.',
      isPlaceholder: true,
    },
  ] as ReviewSlot[],
};

export interface OpenStatusResult {
  isOpen: boolean;
  label: string;
  detail: string;
  todayDayIndex: number;
}

/**
 * Computes real-time open/closed status based on Asia/Jakarta (WIB) wall clock.
 */
export function getStoreOpenStatus(now: Date = new Date()): OpenStatusResult {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: CAFE_CONFIG.timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const wd = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 10) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const dayIndex = weekdayMap[wd] ?? 1;

  const today =
    CAFE_CONFIG.schedule.find((s) => s.dayIndex === dayIndex) ?? CAFE_CONFIG.schedule[0];
  const pad = (n: number) => String(n).padStart(2, '0');

  if (today.closed) {
    return {
      isOpen: false,
      label: 'Tutup Hari Ini',
      detail: `Jadwal ${today.label} sedang libur.`,
      todayDayIndex: dayIndex,
    };
  }

  const nowMins = hour * 60 + minute;
  const openMins = today.openHour * 60 + today.openMin;
  const closeMins = today.closeHour * 60 + today.closeMin;
  const isOpen = nowMins >= openMins && nowMins < closeMins;

  if (isOpen) {
    return {
      isOpen: true,
      label: 'Buka Sekarang',
      detail: `Tutup pukul ${pad(today.closeHour)}:${pad(today.closeMin)} ${CAFE_CONFIG.timezoneLabel}`,
      todayDayIndex: dayIndex,
    };
  }

  return {
    isOpen: false,
    label: 'Sedang Tutup',
    detail: `Jadwal ${today.label}: ${pad(today.openHour)}:${pad(today.openMin)} - ${pad(today.closeHour)}:${pad(today.closeMin)} ${CAFE_CONFIG.timezoneLabel}`,
    todayDayIndex: dayIndex,
  };
}

export function formatScheduleTime(s: DaySchedule): string {
  if (s.closed) return 'Tutup';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(s.openHour)}:${pad(s.openMin)} - ${pad(s.closeHour)}:${pad(s.closeMin)}`;
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
