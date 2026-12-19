export type MenuGroup = 'All' | 'Kopi' | 'Non-Kopi' | 'Makanan' | 'Saved';
export type CupDrinkId = 'cappuccino' | 'espresso' | 'americano' | 'iced-latte';
export type CupFinishId = 'cream' | 'espresso' | 'sandstone';
export type LatteArtId = 'tulip' | 'rosetta' | 'heart';
export type LightingMoodId = 'bar' | 'morning';
export type CameraPresetId = 'hero' | 'top' | 'side';
export type RoastLevel = 'Light' | 'Medium' | 'Dark' | 'N/A';
export type MenuSortId = 'featured' | 'price-asc' | 'price-desc' | 'roast';

export interface FlavorProfile {
  body: number;
  acidity: number;
  sweetness: number;
  intensity: number;
}

export interface MilkOption {
  label: string;
  extraPrice: number;
}

export interface MenuItem {
  id: string;
  name: string;
  group: Exclude<MenuGroup, 'All' | 'Saved'>;
  subLabel: string;
  price: number; // IDR
  sizeLabel: string;
  roast: RoastLevel;
  origin: string;
  tastingNotes: string;
  description: string;
  image: string;
  cupPreset?: CupDrinkId;
  bestSeller?: boolean;
  milkOptions: MilkOption[];
  sugarOptions: string[];
  canExtraShot: boolean;
  profile: FlavorProfile;
}

export interface RoastNoteCard {
  id: string;
  title: string;
  origin: string;
  process: string;
  roast: Exclude<RoastLevel, 'N/A'>;
  elevation: string;
  note: string;
  brewGuide: string;
  badgeText: string;
  profile: FlavorProfile;
}

export interface GalleryItem {
  id: string;
  title: string;
  area: 'Indoor' | 'Outdoor' | 'Coffee Bar';
  caption: string;
  image: string;
}

export interface BulkPackage {
  id: string;
  label: string;
  unitLabel: string;
  basePrice: number; // IDR per unit
  minQty: number;
  description: string;
}

export interface CartEntry {
  key: string;
  itemId: string;
  name: string;
  image: string;
  size: 'Regular' | 'Large';
  milk: string;
  sugar?: string;
  extraShot: boolean;
  note?: string;
  unitPrice: number;
  quantity: number;
}

export const LARGE_SIZE_EXTRA = 6000;
export const EXTRA_SHOT_PRICE = 10000;

export const DEFAULT_MILK_OPTIONS: MilkOption[] = [
  { label: 'Fresh Milk', extraPrice: 0 },
  { label: 'Oat Milk', extraPrice: 8000 },
  { label: 'Soy Milk', extraPrice: 5000 },
  { label: 'Almond Milk', extraPrice: 8000 },
];

export const DEFAULT_SUGAR_OPTIONS = [
  '0% Tanpa Gula',
  '50% Less Sugar',
  '75% Normal',
  '100% Manis',
];

export const CUP_DRINKS: Array<{
  id: CupDrinkId;
  label: string;
  roastNote: string;
  isIced: boolean;
}> = [
  { id: 'cappuccino', label: 'Cappuccino', roastNote: 'Microfoam lembut & tulip latte art', isIced: false },
  { id: 'espresso', label: 'Espresso', roastNote: 'Double shot dengan krema hazelnut', isIced: false },
  { id: 'americano', label: 'Americano', roastNote: 'Long black dengan aroma cokelat bersih', isIced: false },
  { id: 'iced-latte', label: 'Iced Latte', roastNote: 'Lapisan susu dingin & espresso segar', isIced: true },
];

export const CUP_FINISHES: Array<{
  id: CupFinishId;
  label: string;
  color: string;
  saucerColor: string;
  roughness: number;
  metalness: number;
  swatch: string;
}> = [
  {
    id: 'cream',
    label: 'Porcelain Cream',
    color: '#F4EDE1',
    saucerColor: '#EDE2D0',
    roughness: 0.16,
    metalness: 0.04,
    swatch: '#F4EDE1',
  },
  {
    id: 'espresso',
    label: 'Matte Espresso',
    color: '#26170E',
    saucerColor: '#1E1109',
    roughness: 0.62,
    metalness: 0.08,
    swatch: '#26170E',
  },
  {
    id: 'sandstone',
    label: 'Raw Sandstone',
    color: '#C7AE94',
    saucerColor: '#B89D81',
    roughness: 0.72,
    metalness: 0.02,
    swatch: '#C7AE94',
  },
];

export const LATTE_ART_OPTIONS: Array<{ id: LatteArtId; label: string }> = [
  { id: 'tulip', label: 'Tulip' },
  { id: 'rosetta', label: 'Rosetta' },
  { id: 'heart', label: 'Heart' },
];

export const CAMERA_PRESETS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'hero', label: '3/4 View' },
  { id: 'top', label: 'Top Art' },
  { id: 'side', label: 'Profile' },
];

export const LIGHTING_MOODS: Array<{ id: LightingMoodId; label: string }> = [
  { id: 'bar', label: 'Espresso Bar' },
  { id: 'morning', label: 'Morning Light' },
];

export interface BrewMethodSpec {
  id: string;
  label: string;
  ratio: number;
  defaultDoseG: number;
  tempC: number;
  grind: string;
  time: string;
  summary: string;
}

export const BREW_METHODS: BrewMethodSpec[] = [
  {
    id: 'espresso',
    label: 'Espresso',
    ratio: 2,
    defaultDoseG: 18,
    tempC: 93,
    grind: 'Halus',
    time: '26 - 30 detik',
    summary: 'Ekstraksi ganda pekat dengan tekstur sirup dan krema cokelat kemerahan.',
  },
  {
    id: 'v60',
    label: 'V60 Pour-Over',
    ratio: 16,
    defaultDoseG: 15,
    tempC: 94,
    grind: 'Sedang-halus',
    time: '2 mnt 45 dtk',
    summary: 'Seduhan filter bersih yang menonjolkan aroma bunga dan keasaman buah segar.',
  },
  {
    id: 'french-press',
    label: 'French Press',
    ratio: 15,
    defaultDoseG: 20,
    tempC: 95,
    grind: 'Kasar',
    time: '4 menit rendam',
    summary: 'Imersi penuh menghasilkan body tebal dengan rasa cokelat manis yang lembut.',
  },
  {
    id: 'iced-flash',
    label: 'Iced Flash Brew',
    ratio: 14,
    defaultDoseG: 18,
    tempC: 93,
    grind: 'Sedang-halus',
    time: '2 mnt 30 dtk',
    summary: 'Seduhan panas langsung di atas es (40% bobot air berupa es) agar aroma tetap segar.',
  },
];

export const MENU_GROUPS: MenuGroup[] = ['All', 'Kopi', 'Non-Kopi', 'Makanan', 'Saved'];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    group: 'Kopi',
    subLabel: 'Espresso & Microfoam',
    price: 34000,
    sizeLabel: '210 ml',
    roast: 'Medium',
    origin: 'Gayo Highlands, Aceh',
    tastingNotes: 'Kacang almond panggang, cokelat susu, kulit jeruk',
    description:
      'Double espresso seimbang dengan susu hangat dan microfoam halus berpola tulip.',
    image: './images/drink-cappuccino.jpg',
    cupPreset: 'cappuccino',
    bestSeller: true,
    milkOptions: DEFAULT_MILK_OPTIONS,
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true,
    profile: { body: 4, acidity: 2, sweetness: 4, intensity: 3 },
  },
  {
    id: 'iced-caramel-latte',
    name: 'Iced Caramel Latte',
    group: 'Kopi',
    subLabel: 'Kopi Dingin',
    price: 36000,
    sizeLabel: '350 ml',
    roast: 'Light',
    origin: 'Yirgacheffe, Ethiopia',
    tastingNotes: 'Krim manis, madu melati, karamel panggang',
    description:
      'Susu dingin dan sirup karamel di atas es batu bening, ditutup perlahan dengan espresso segar.',
    image: './images/drink-icedlatte.jpg',
    cupPreset: 'iced-latte',
    bestSeller: true,
    milkOptions: DEFAULT_MILK_OPTIONS,
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true,
    profile: { body: 2, acidity: 4, sweetness: 5, intensity: 2 },
  },
  {
    id: 'americano',
    name: 'Americano',
    group: 'Kopi',
    subLabel: 'Black Coffee',
    price: 26000,
    sizeLabel: '280 ml',
    roast: 'Medium',
    origin: 'Antigua, Guatemala',
    tastingNotes: 'Kakao gelap, kacang pecan panggang, finish bersih',
    description:
      'Espresso segar dituang di atas air panas tersaring agar lapisan krema tetap utuh.',
    image: './images/drink-americano.jpg',
    cupPreset: 'americano',
    milkOptions: [
      { label: 'Hitam (Tanpa Susu)', extraPrice: 0 },
      { label: 'Splash Fresh Milk', extraPrice: 3000 },
      { label: 'Splash Oat Milk', extraPrice: 6000 },
    ],
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true,
    profile: { body: 3, acidity: 3, sweetness: 3, intensity: 4 },
  },
  {
    id: 'espresso',
    name: 'Double Espresso',
    group: 'Kopi',
    subLabel: 'Signature Shot',
    price: 24000,
    sizeLabel: '60 ml',
    roast: 'Dark',
    origin: 'Toraja, Sulawesi',
    tastingNotes: 'Gula aren, dark cocoa, kayu manis',
    description:
      'Delapan belas gram kopi giling halus diekstraksi pada sembilan bar untuk krema tebal.',
    image: './images/drink-espresso.jpg',
    cupPreset: 'espresso',
    milkOptions: [
      { label: 'Tanpa Susu', extraPrice: 0 },
      { label: 'Pendamping Air Soda', extraPrice: 4000 },
    ],
    sugarOptions: ['0% Tanpa Gula', '50% Gula Terpisah'],
    canExtraShot: true,
    profile: { body: 5, acidity: 2, sweetness: 2, intensity: 5 },
  },
  {
    id: 'house-latte',
    name: 'House Latte',
    group: 'Kopi',
    subLabel: 'Milk Coffee',
    price: 35000,
    sizeLabel: '240 ml',
    roast: 'Medium',
    origin: 'Huila, Colombia',
    tastingNotes: 'Ara karamel, biskuit panggang, kenari',
    description:
      'Double espresso lembut dipadukan susu steamed creamy yang cocok dinikmati pagi maupun sore.',
    image: './images/drink-doppio.jpg',
    cupPreset: 'cappuccino',
    milkOptions: DEFAULT_MILK_OPTIONS,
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true,
    profile: { body: 4, acidity: 2, sweetness: 5, intensity: 2 },
  },
  {
    id: 'flat-white',
    name: 'Flat White',
    group: 'Kopi',
    subLabel: 'Ristretto & Milk',
    price: 35000,
    sizeLabel: '190 ml',
    roast: 'Medium',
    origin: 'Kintamani, Bali',
    tastingNotes: 'Madu, hazelnut, sentuhan jeruk halus',
    description:
      'Double ristretto pekat menyatu dengan susu tipis berkilau untuk keseimbangan rasa kopi yang kuat.',
    image: './images/drink-flatwhite.jpg',
    cupPreset: 'cappuccino',
    milkOptions: DEFAULT_MILK_OPTIONS,
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true,
    profile: { body: 4, acidity: 3, sweetness: 4, intensity: 4 },
  },
  {
    id: 'matcha-latte',
    name: 'Ceremonial Matcha',
    group: 'Non-Kopi',
    subLabel: 'Teh Hijau Jepang',
    price: 38000,
    sizeLabel: '240 ml',
    roast: 'N/A',
    origin: 'Uji, Kyoto',
    tastingNotes: 'Umami halus, daun teh segar, manis lembut',
    description:
      'Bubuk matcha grade seremonial dikocok bersama susu hangat atau dingin tanpa rasa pahit berlebih.',
    image: './images/drink-matcha.jpg',
    bestSeller: true,
    milkOptions: DEFAULT_MILK_OPTIONS,
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true, // dirty matcha option!
    profile: { body: 3, acidity: 1, sweetness: 4, intensity: 3 },
  },
  {
    id: 'signature-chocolate',
    name: 'Dark Chocolate',
    group: 'Non-Kopi',
    subLabel: 'Kakao Hangat / Dingin',
    price: 34000,
    sizeLabel: '250 ml',
    roast: 'N/A',
    origin: 'Kakao Sulawesi',
    tastingNotes: 'Cokelat hitam pekat, krim susu, karamel tipis',
    description:
      'Lelehan cokelat kakao lokal 70% diseduh perlahan dengan susu pilihan hingga kental dan hangat.',
    image: './images/drink-choco.jpg',
    milkOptions: DEFAULT_MILK_OPTIONS,
    sugarOptions: DEFAULT_SUGAR_OPTIONS,
    canExtraShot: true, // mocha option!
    profile: { body: 5, acidity: 1, sweetness: 4, intensity: 3 },
  },
  {
    id: 'butter-croissant',
    name: 'Butter Croissant',
    group: 'Makanan',
    subLabel: 'Fresh Pastry',
    price: 28000,
    sizeLabel: '1 porsi',
    roast: 'N/A',
    origin: 'Dapur Bakery Harian',
    tastingNotes: 'Mentega wangi, kulit renyah berlapis, lembut di dalam',
    description:
      'Pastry berlapis mentega yang dipanggang hangat setiap pagi, paling pas mendampingi cappuccino.',
    image: './images/food-croissant.jpg',
    bestSeller: true,
    milkOptions: [
      { label: 'Disajikan Hangat', extraPrice: 0 },
      { label: 'Bungkus Terpisah', extraPrice: 0 },
    ],
    sugarOptions: ['Tanpa Tambahan'],
    canExtraShot: false,
    profile: { body: 4, acidity: 1, sweetness: 3, intensity: 2 },
  },
  {
    id: 'grilled-sandwich',
    name: 'Toasted Cheese Sandwich',
    group: 'Makanan',
    subLabel: 'Savory Bite',
    price: 42000,
    sizeLabel: '1 porsi',
    roast: 'N/A',
    origin: 'Dapur Kedai',
    tastingNotes: 'Roti panggang garing, keju leleh, saus pendamping',
    description:
      'Roti panggang isi keju dan isian gurih, cocok jadi pengganjal perut saat kerja atau diskusi.',
    image: './images/food-sandwich.jpg',
    milkOptions: [
      { label: 'Saus Pedas & Mayo', extraPrice: 0 },
      { label: 'Tanpa Saus Pedas', extraPrice: 0 },
    ],
    sugarOptions: ['Tanpa Tambahan'],
    canExtraShot: false,
    profile: { body: 5, acidity: 2, sweetness: 2, intensity: 4 },
  },
  {
    id: 'artisan-sourdough',
    name: 'Multigrain Sourdough',
    group: 'Makanan',
    subLabel: 'Artisan Bread',
    price: 36000,
    sizeLabel: '2 potong tebal',
    roast: 'N/A',
    origin: 'Fermentasi 24 Jam',
    tastingNotes: 'Biji gandum panggang, asam fermentasi lembut, gurih',
    description:
      'Roti sourdough gandum berbiji disajikan panggang dengan mentega lembut untuk teman kopi hitam.',
    image: './images/food-sourdough.jpg',
    milkOptions: [
      { label: 'Mentega Asin', extraPrice: 0 },
      { label: 'Selai Kacang', extraPrice: 4000 },
    ],
    sugarOptions: ['Tanpa Tambahan'],
    canExtraShot: false,
    profile: { body: 4, acidity: 3, sweetness: 2, intensity: 3 },
  },
];

export const BEST_SELLER_ITEMS = MENU_ITEMS.filter((item) => item.bestSeller);

export const ROAST_NOTES: RoastNoteCard[] = [
  {
    id: 'note-gayo',
    title: 'Gayo Highlands',
    origin: 'Aceh, Sumatra',
    process: 'Wet-hulled',
    roast: 'Medium',
    elevation: '1,450 masl',
    note: 'Aroma kayu manis dan cedar bertransisi menjadi dark cocoa serta jeruk manis saat suhu cangkir menurun.',
    brewGuide: 'Rasio espresso 1:2 pada 93°C, 28 detik.',
    badgeText: 'GH',
    profile: { body: 5, acidity: 2, sweetness: 4, intensity: 4 },
  },
  {
    id: 'note-antigua',
    title: 'Antigua Classic',
    origin: 'Sacatepequez, Guatemala',
    process: 'Washed',
    roast: 'Medium',
    elevation: '1,600 masl',
    note: 'Tanah vulkanik menghadirkan manis hazelnut bersih dan keasaman apel lembut untuk Americano maupun pour-over.',
    brewGuide: 'Rasio filter 1:16 pada 94°C, 2 mnt 45 dtk.',
    badgeText: 'AC',
    profile: { body: 3, acidity: 3, sweetness: 4, intensity: 3 },
  },
  {
    id: 'note-yirgacheffe',
    title: 'Yirgacheffe Bloom',
    origin: 'Gedeb, Ethiopia',
    process: 'Natural',
    roast: 'Light',
    elevation: '1,950 masl',
    note: 'Harum melati bertemu kesegaran buah batu, tetap cerah dan manis saat diseduh dingin di atas es.',
    brewGuide: 'Double shot langsung di atas es dan oat milk dingin.',
    badgeText: 'YB',
    profile: { body: 2, acidity: 5, sweetness: 5, intensity: 2 },
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-bar',
    title: 'Coffee Bar & Area Kerja',
    area: 'Coffee Bar',
    caption: 'Suasana bar espresso terbuka lengkap dengan meja kerja dan pencahayaan hangat.',
    image: './images/ambience-bar.jpg',
  },
  {
    id: 'gal-indoor',
    title: 'Sudut Indoor Utama',
    area: 'Indoor',
    caption: 'Area duduk ber-AC non-smoking dengan lampu gantung hangat untuk fokus nugas.',
    image: './images/ambience-indoor.jpg',
  },
  {
    id: 'gal-outdoor',
    title: 'Teras Outdoor Sore',
    area: 'Outdoor',
    caption: 'Area santai luar ruangan (smoking friendly) dengan angin sore dan meja kayu.',
    image: './images/ambience-outdoor.jpg',
  },
  {
    id: 'gal-corner',
    title: 'Meja Komunal & Diskusi',
    area: 'Indoor',
    caption: 'Meja panjang dilengkapi stopkontak untuk rapat tim kecil atau kerja kelompok.',
    image: './images/ambience-corner.jpg',
  },
  {
    id: 'gal-warm',
    title: 'Jendela Taman & Brew Pagi',
    area: 'Outdoor',
    caption: 'Pencahayaan alami pagi hari untuk menikmati seduhan manual French Press.',
    image: './images/ambience-warm.jpg',
  },
];

export const BULK_PACKAGES: BulkPackage[] = [
  {
    id: 'literan-1l',
    label: 'Botol Literan 1L',
    unitLabel: 'botol',
    basePrice: 95000,
    minQty: 3,
    description: 'Sekitar 5 cup per botol. Cocok untuk rapat kantor atau kumpul keluarga.',
  },
  {
    id: 'box-2l',
    label: 'Party Box 2L',
    unitLabel: 'box',
    basePrice: 180000,
    minQty: 2,
    description: 'Setara 10 cup lengkap dengan cup kertas dan sedotan.',
  },
  {
    id: 'event-bar',
    label: 'Paket Event Barista',
    unitLabel: 'paket (50 cup)',
    basePrice: 1350000,
    minQty: 1,
    description: 'Layanan coffee bar untuk pernikahan, workshop, atau acara perusahaan.',
  },
];

export const MENU_COUNTS = {
  drinks: MENU_ITEMS.filter((i) => i.group !== 'Makanan').length,
  roasts: ROAST_NOTES.length,
  modes: 'Hot & Iced',
};
