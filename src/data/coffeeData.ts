export type DrinkCategory = 'All' | 'Black' | 'Espresso' | 'Latte' | 'Iced' | 'Saved';
export type CupDrinkId = 'cappuccino' | 'espresso' | 'americano' | 'iced-latte';
export type CupFinishId = 'cream' | 'espresso' | 'sandstone';
export type LatteArtId = 'tulip' | 'rosetta' | 'heart';
export type LightingMoodId = 'bar' | 'morning';
export type CameraPresetId = 'hero' | 'top' | 'side';
export type RoastLevel = 'Light' | 'Medium' | 'Dark';
export type MenuSortId = 'featured' | 'price-asc' | 'price-desc' | 'roast';

export interface FlavorProfile {
  body: number;
  acidity: number;
  sweetness: number;
  intensity: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<DrinkCategory, 'All' | 'Saved'>;
  price: number;
  sizeMl: number;
  roast: RoastLevel;
  origin: string;
  tastingNotes: string;
  description: string;
  image: string;
  cupPreset: CupDrinkId;
  milkOptions: string[];
  profile: FlavorProfile;
}

export interface BrewMethodSpec {
  id: string;
  label: string;
  ratio: number; // water ml per 1g coffee
  defaultDoseG: number;
  tempC: number;
  grind: string;
  time: string;
  summary: string;
}

export interface RoastNoteCard {
  id: string;
  title: string;
  origin: string;
  process: string;
  roast: RoastLevel;
  elevation: string;
  note: string;
  brewGuide: string;
  badgeText: string;
  profile: FlavorProfile;
}

export interface CartEntry {
  key: string;
  itemId: string;
  name: string;
  image: string;
  size: 'Regular' | 'Large';
  milk: string;
  note?: string;
  unitPrice: number;
  quantity: number;
}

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

export const BREW_METHODS: BrewMethodSpec[] = [
  {
    id: 'espresso',
    label: 'Espresso',
    ratio: 2,
    defaultDoseG: 18,
    tempC: 93,
    grind: 'Fine',
    time: '26 to 30 sec',
    summary: 'Concentrated double extraction with syrupy texture and hazelnut crema.',
  },
  {
    id: 'v60',
    label: 'V60 Pour-Over',
    ratio: 16,
    defaultDoseG: 15,
    tempC: 94,
    grind: 'Medium-fine',
    time: '2 min 45 sec',
    summary: 'Clean, aromatic filter cup that highlights citrus and floral origin notes.',
  },
  {
    id: 'french-press',
    label: 'French Press',
    ratio: 15,
    defaultDoseG: 20,
    tempC: 95,
    grind: 'Coarse',
    time: '4 min steep',
    summary: 'Full immersion brew producing rounded body and rich chocolate sweetness.',
  },
  {
    id: 'iced-flash',
    label: 'Iced Flash Brew',
    ratio: 14,
    defaultDoseG: 18,
    tempC: 93,
    grind: 'Medium-fine',
    time: '2 min 30 sec',
    summary: 'Hot brew poured straight over ice (use 40% of water weight as ice) to lock aroma.',
  },
];

export const CUP_DRINKS: Array<{
  id: CupDrinkId;
  label: string;
  roastNote: string;
  isIced: boolean;
}> = [
  { id: 'cappuccino', label: 'Cappuccino', roastNote: 'Velvet microfoam & tulip pour', isIced: false },
  { id: 'espresso', label: 'Espresso', roastNote: 'Double shot with hazelnut crema', isIced: false },
  { id: 'americano', label: 'Americano', roastNote: 'Long black with clean cocoa edge', isIced: false },
  { id: 'iced-latte', label: 'Iced Latte', roastNote: 'Layered cold milk & chilled espresso', isIced: true },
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

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    category: 'Latte',
    price: 4.75,
    sizeMl: 210,
    roast: 'Medium',
    origin: 'Gayo Highlands, Aceh',
    tastingNotes: 'Toasted almond, milk chocolate, orange zest',
    description:
      'Equal parts syrupy double espresso, warm milk, and dense microfoam poured to a clean tulip finish.',
    image: './images/drink-cappuccino.jpg',
    cupPreset: 'cappuccino',
    milkOptions: ['Whole Milk', 'Oat Milk', 'Almond Milk'],
    profile: { body: 4, acidity: 2, sweetness: 4, intensity: 3 },
  },
  {
    id: 'americano',
    name: 'Americano',
    category: 'Black',
    price: 3.9,
    sizeMl: 280,
    roast: 'Medium',
    origin: 'Antigua, Guatemala',
    tastingNotes: 'Dark cocoa, roasted pecan, crisp finish',
    description:
      'Freshly pulled espresso floated over filtered hot water to keep the golden crema ring intact.',
    image: './images/drink-americano.jpg',
    cupPreset: 'americano',
    milkOptions: ['Black (No Milk)', 'Splash of Whole Milk', 'Splash of Oat Milk'],
    profile: { body: 3, acidity: 3, sweetness: 3, intensity: 4 },
  },
  {
    id: 'espresso',
    name: 'Espresso',
    category: 'Espresso',
    price: 3.5,
    sizeMl: 60,
    roast: 'Dark',
    origin: 'Toraja, Sulawesi',
    tastingNotes: 'Brown sugar, bittersweet cocoa, cedar',
    description:
      'Eighteen grams dosed fine and extracted under nine bars for thick tiger-striped crema.',
    image: './images/drink-espresso.jpg',
    cupPreset: 'espresso',
    milkOptions: ['Served Straight', 'Side Sparkling Water'],
    profile: { body: 5, acidity: 2, sweetness: 2, intensity: 5 },
  },
  {
    id: 'doppio',
    name: 'House Latte',
    category: 'Latte',
    price: 4.85,
    sizeMl: 240,
    roast: 'Medium',
    origin: 'Huila, Colombia',
    tastingNotes: 'Caramelized fig, toasted biscuit, walnut',
    description:
      'Double espresso softened with velvety steamed milk, served alongside whole-bean roast warmth.',
    image: './images/drink-doppio.jpg',
    cupPreset: 'cappuccino',
    milkOptions: ['Whole Milk', 'Oat Milk', 'Almond Milk'],
    profile: { body: 4, acidity: 2, sweetness: 5, intensity: 2 },
  },
  {
    id: 'flat-white',
    name: 'Flat White',
    category: 'Latte',
    price: 4.95,
    sizeMl: 190,
    roast: 'Medium',
    origin: 'Kintamani, Bali',
    tastingNotes: 'Honeycomb, hazelnut, silky citrus',
    description:
      'Ristretto double shot folded into glossy steamed milk with minimal foam for bright balance.',
    image: './images/drink-flatwhite.jpg',
    cupPreset: 'cappuccino',
    milkOptions: ['Whole Milk', 'Oat Milk', 'Soy Milk'],
    profile: { body: 4, acidity: 3, sweetness: 4, intensity: 4 },
  },
  {
    id: 'iced-caramel-latte',
    name: 'Iced Latte',
    category: 'Iced',
    price: 5.25,
    sizeMl: 350,
    roast: 'Light',
    origin: 'Yirgacheffe, Ethiopia',
    tastingNotes: 'Sweet cream, jasmine honey, toasted caramel',
    description:
      'Chilled milk poured over clear ice and topped slowly with warm espresso for a layered cascade.',
    image: './images/drink-icedlatte.jpg',
    cupPreset: 'iced-latte',
    milkOptions: ['Oat Milk', 'Whole Milk', 'Almond Milk'],
    profile: { body: 2, acidity: 4, sweetness: 5, intensity: 2 },
  },
];

export const ROAST_NOTES: RoastNoteCard[] = [
  {
    id: 'note-gayo',
    title: 'Gayo Highlands',
    origin: 'Aceh, Sumatra',
    process: 'Wet-hulled',
    roast: 'Medium',
    elevation: '1,450 masl',
    note: 'Sweet cedar aroma settles into dark cocoa and candied orange peel as the cup cools from first sip to finish.',
    brewGuide: '1:2 espresso ratio at 93°C, 28 seconds.',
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
    note: 'Volcanic soil brings clean hazelnut sweetness and gentle apple acidity suited to both Americano and pour-over.',
    brewGuide: '1:16 filter brew at 94°C, 2 min 45 sec.',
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
    note: 'Floral jasmine lift meets stone-fruit brightness, holding crisp character when chilled over clear ice.',
    brewGuide: 'Double shot pulled directly over ice and cold oat milk.',
    badgeText: 'YB',
    profile: { body: 2, acidity: 5, sweetness: 5, intensity: 2 },
  },
];

export const DRINK_CATEGORIES: DrinkCategory[] = ['All', 'Black', 'Espresso', 'Latte', 'Iced', 'Saved'];

export const MENU_COUNTS = {
  drinks: MENU_ITEMS.length,
  roasts: 3,
  modes: 'Hot & Iced',
};
