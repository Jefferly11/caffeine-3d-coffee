import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import { CAFE_CONFIG, formatIDR, getStoreOpenStatus } from './data/cafeConfig';
import {
  BEST_SELLER_ITEMS,
  LARGE_SIZE_EXTRA,
  EXTRA_SHOT_PRICE,
  MENU_COUNTS,
  MENU_GROUPS,
  MENU_ITEMS,
  ROAST_NOTES,
  type CartEntry,
  type CupDrinkId,
  type CupFinishId,
  type MenuGroup,
  type MenuItem,
  type MenuSortId,
  type RoastLevel,
} from './data/coffeeData';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CartBagIcon,
  FacebookGlyph,
  HeartIcon,
  InstagramGlyph,
  MenuIcon,
  PinterestGlyph,
  PlayIcon,
  SearchIcon,
  TikTokGlyph,
} from './components/Icons';
import { BookingHubSection } from './components/BookingHubSection';
import { DrinkModal } from './components/DrinkModal';
import { FlavorProfileBars } from './components/FlavorProfileBars';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { GallerySection } from './components/GallerySection';
import { OrderDrawer } from './components/OrderDrawer';
import { PromoLoyaltySection } from './components/PromoLoyaltySection';
import { RoastStoryModal } from './components/RoastStoryModal';
import { SearchModal } from './components/SearchModal';
import { VisitUsSection } from './components/VisitUsSection';

// Lazy-load Three.js / R3F bundle so initial paint is never blocked
const CoffeeHero3D = lazy(() =>
  import('./components/CoffeeHero3D').then((m) => ({ default: m.CoffeeHero3D }))
);

const ITEMS_PER_PAGE = 6;
const CART_STORAGE_KEY = 'caffeine_studio_cart_v2';
const FAV_STORAGE_KEY = 'caffeine_studio_favs_v2';
const STAMPS_STORAGE_KEY = 'caffeine_loyalty_stamps_v1';

const ROAST_ORDER: Record<RoastLevel, number> = {
  Light: 1,
  Medium: 2,
  Dark: 3,
  'N/A': 4,
};

function loadStoredCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as CartEntry).key === 'string' &&
        typeof (entry as CartEntry).itemId === 'string' &&
        typeof (entry as CartEntry).name === 'string' &&
        typeof (entry as CartEntry).quantity === 'number' &&
        (entry as CartEntry).quantity > 0 &&
        typeof (entry as CartEntry).unitPrice === 'number'
    );
  } catch {
    return [];
  }
}

function loadStoredFavs(): string[] {
  try {
    const raw = window.localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function loadStoredStamps(): number {
  try {
    const raw = Number(window.localStorage.getItem(STAMPS_STORAGE_KEY) ?? '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.min(8, Math.floor(raw)) : 0;
  } catch {
    return 0;
  }
}

export function App() {
  const [cupDrink, setCupDrink] = useState<CupDrinkId>('cappuccino');
  const [cupFinish, setCupFinish] = useState<CupFinishId>('cream');
  const [activeGroup, setActiveGroup] = useState<MenuGroup>('All');
  const [sortBy, setSortBy] = useState<MenuSortId>('featured');
  const [carouselPage, setCarouselPage] = useState(0);
  const [trustTab, setTrustTab] = useState<'reviews' | 'origins'>('reviews');
  const [reviewIndex, setReviewIndex] = useState(0);
  const [roastIndex, setRoastIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [activeNavId, setActiveNavId] = useState('home');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [selectedDrink, setSelectedDrink] = useState<MenuItem | null>(null);

  const [cart, setCart] = useState<CartEntry[]>(() => loadStoredCart());
  const [favorites, setFavorites] = useState<string[]>(() => loadStoredFavs());
  const [stamps, setStamps] = useState<number>(() => loadStoredStamps());
  const [toast, setToast] = useState<string | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    kind: 'idle' | 'error' | 'success';
    message: string;
  }>({ kind: 'idle', message: '' });

  const openStatus = useMemo(() => getStoreOpenStatus(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STAMPS_STORAGE_KEY, String(stamps));
    } catch {
      // Ignore storage quota errors
    }
  }, [stamps]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setHeaderScrolled(window.scrollY > 36);
      if (max <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['home', 'menu', 'lokasi', 'galeri', 'reservasi', 'promo'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveNavId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hasModal = Boolean(selectedDrink || cartOpen || searchOpen || storyOpen);
    document.body.style.overflow = hasModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedDrink, cartOpen, searchOpen, storyOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredItems = useMemo(() => {
    let list = MENU_ITEMS;
    if (activeGroup === 'Saved') {
      list = MENU_ITEMS.filter((item) => favorites.includes(item.id));
    } else if (activeGroup !== 'All') {
      list = MENU_ITEMS.filter((item) => item.group === activeGroup);
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'roast') {
      sorted.sort((a, b) => ROAST_ORDER[a.roast] - ROAST_ORDER[b.roast]);
    }
    return sorted;
  }, [activeGroup, favorites, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));

  useEffect(() => {
    setCarouselPage(0);
  }, [activeGroup, sortBy]);

  const visibleMenuItems = useMemo(() => {
    const start = carouselPage * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, carouselPage]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const activeRoast = ROAST_NOTES[roastIndex] ?? ROAST_NOTES[0];
  const activeReview = CAFE_CONFIG.reviewSlots[reviewIndex] ?? CAFE_CONFIG.reviewSlots[0];

  const handleToggleFavorite = (id: string) => {
    const item = MENU_ITEMS.find((m) => m.id === id);
    setFavorites((prev) => {
      const exists = prev.includes(id);
      if (item) {
        setToast(exists ? `${item.name} dihapus dari favorit.` : `${item.name} disimpan ke favorit.`);
      }
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleAddToCart = (
    item: MenuItem,
    opts: {
      size: 'Regular' | 'Large';
      milk: string;
      milkExtra: number;
      sugar: string;
      extraShot: boolean;
      note: string;
    }
  ) => {
    const unitPrice =
      item.price +
      (opts.size === 'Large' && item.group !== 'Makanan' ? LARGE_SIZE_EXTRA : 0) +
      opts.milkExtra +
      (opts.extraShot ? EXTRA_SHOT_PRICE : 0);

    const key = `${item.id}::${opts.size}::${opts.milk}::${opts.sugar}::${opts.extraShot ? 'x' : '0'}::${opts.note}`;
    setCart((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) =>
          e.key === key ? { ...e, quantity: e.quantity + 1 } : e
        );
      }
      return [
        ...prev,
        {
          key,
          itemId: item.id,
          name: item.name,
          image: item.image,
          size: opts.size,
          milk: opts.milk,
          sugar: opts.sugar || undefined,
          extraShot: opts.extraShot,
          note: opts.note || undefined,
          unitPrice,
          quantity: 1,
        },
      ];
    });
    setToast(`${item.name} ditambahkan ke bag pick-up.`);
    setCartOpen(true);
  };

  const handleQuickAdd = (item: MenuItem) => {
    const defaultMilk = item.milkOptions[0] ?? { label: 'Standar', extraPrice: 0 };
    handleAddToCart(item, {
      size: 'Regular',
      milk: defaultMilk.label,
      milkExtra: defaultMilk.extraPrice,
      sugar: item.group === 'Makanan' ? '' : item.sugarOptions[1] ?? item.sugarOptions[0] ?? '',
      extraShot: false,
      note: '',
    });
  };

  const handleOrderCup = (preset: CupDrinkId) => {
    const matched = MENU_ITEMS.find((item) => item.cupPreset === preset) ?? MENU_ITEMS[0];
    setSelectedDrink(matched);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleCopyText = (value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => undefined);
    }
    setToast(`Disalin: ${value}`);
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterStatus({
        kind: 'error',
        message: 'Masukkan alamat email yang valid untuk berlangganan info promo.',
      });
      return;
    }
    setNewsletterStatus({
      kind: 'success',
      message: `Email ${cleaned} tersimpan lokal untuk sesi demo ini (belum terhubung ke layanan email).`,
    });
    setNewsletterEmail('');
  };

  return (
    <>
      <div
        className="scroll-progress-bar"
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      <a className="skip-link" href="#main-content">
        Langsung ke konten utama
      </a>

      <div className="band-espresso hero-section" id="home">
        <header className={`site-header ${headerScrolled ? 'is-scrolled' : ''}`}>
          <div className="container">
            <div className="nav-frame">
              <a href="#home" className="brand-mark">
                {CAFE_CONFIG.brandName}
              </a>

              <nav aria-label="Navigasi utama">
                <ul className="nav-links">
                  <li>
                    <a
                      href="#menu"
                      className={activeNavId === 'menu' ? 'is-current' : ''}
                      aria-current={activeNavId === 'menu' ? 'location' : undefined}
                    >
                      Menu
                    </a>
                  </li>
                  <li>
                    <a
                      href="#lokasi"
                      className={activeNavId === 'lokasi' ? 'is-current' : ''}
                      aria-current={activeNavId === 'lokasi' ? 'location' : undefined}
                    >
                      Lokasi &amp; Fasilitas
                    </a>
                  </li>
                  <li>
                    <a
                      href="#galeri"
                      className={activeNavId === 'galeri' ? 'is-current' : ''}
                      aria-current={activeNavId === 'galeri' ? 'location' : undefined}
                    >
                      Galeri
                    </a>
                  </li>
                  <li>
                    <a
                      href="#reservasi"
                      className={activeNavId === 'reservasi' ? 'is-current' : ''}
                      aria-current={activeNavId === 'reservasi' ? 'location' : undefined}
                    >
                      Reservasi
                    </a>
                  </li>
                  <li>
                    <a
                      href="#promo"
                      className={activeNavId === 'promo' ? 'is-current' : ''}
                      aria-current={activeNavId === 'promo' ? 'location' : undefined}
                    >
                      Promo
                    </a>
                  </li>
                </ul>
              </nav>

              <div className="nav-actions">
                <button
                  type="button"
                  className="nav-action-btn"
                  aria-label={`Buka bag pesanan (${cartCount} item)`}
                  onClick={() => setCartOpen(true)}
                >
                  <CartBagIcon width={18} height={18} />
                  <span className="nav-bag-label">Bag</span>
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </button>
                <span className="nav-divider" aria-hidden="true" />
                <button
                  type="button"
                  className="nav-icon-btn"
                  aria-label="Cari menu dan asal kopi"
                  onClick={() => setSearchOpen(true)}
                >
                  <SearchIcon width={19} height={19} />
                </button>
                <button
                  type="button"
                  className="nav-menu-trigger"
                  aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-nav-drawer"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                >
                  <MenuIcon width={20} height={20} />
                </button>
              </div>
            </div>

            {mobileMenuOpen && (
              <nav
                id="mobile-nav-drawer"
                className="mobile-menu-panel"
                aria-label="Navigasi mobile"
              >
                <ul>
                  <li>
                    <a href="#menu" onClick={() => setMobileMenuOpen(false)}>
                      Menu Digital
                    </a>
                  </li>
                  <li>
                    <a href="#lokasi" onClick={() => setMobileMenuOpen(false)}>
                      Lokasi, Jam &amp; Fasilitas
                    </a>
                  </li>
                  <li>
                    <a href="#galeri" onClick={() => setMobileMenuOpen(false)}>
                      Galeri Ambience
                    </a>
                  </li>
                  <li>
                    <a href="#reservasi" onClick={() => setMobileMenuOpen(false)}>
                      Reservasi &amp; Bulk Order
                    </a>
                  </li>
                  <li>
                    <a href="#promo" onClick={() => setMobileMenuOpen(false)}>
                      Promo &amp; Loyalty
                    </a>
                  </li>
                </ul>
              </nav>
            )}
          </div>
        </header>

        <main id="main-content">
          {/* BAND 1: HERO + INTERACTIVE 3D COFFEE CUP STUDIO */}
          <section className="container hero-grid" aria-label="Hero showcase">
            <div className="hero-copy">
              <h1 className="hero-title">
                Discover The
                <br />
                Art Of Perfect
                <br />
                Coffee
              </h1>
              <p className="hero-subtitle">
                Kopi small-batch, non-kopi, pastry hangat, dan ruang nyaman untuk WFC. Putar gelas
                3D di samping, cek fasilitas &amp; peta lokasi, lalu pesan pick-up tanpa antre.
              </p>

              <div className="hero-cta-row">
                <a href="#menu" className="btn-milk">
                  <span>Lihat Menu Digital</span>
                  <ArrowRightIcon width={17} height={17} />
                </a>
                <a href="#reservasi" className="btn-outline-cream">
                  Reservasi Meja
                </a>
              </div>

              <a href="#lokasi" className="hero-status-link">
                <span>
                  {openStatus.label} · {openStatus.detail}
                </span>
              </a>

              <dl className="hero-metrics">
                <div>
                  <dt className="metric-value">{MENU_COUNTS.drinks}</dt>
                  <dd className="metric-label">Minuman</dd>
                </div>
                <div>
                  <dt className="metric-value">{MENU_ITEMS.filter((i) => i.group === 'Makanan').length}</dt>
                  <dd className="metric-label">Makanan</dd>
                </div>
                <div>
                  <dt className="metric-value">{MENU_COUNTS.modes}</dt>
                  <dd className="metric-label">Gelas 3D</dd>
                </div>
              </dl>
            </div>

            <Suspense
              fallback={
                <div className="hero-3d-shell">
                  <div className="hero-3d-fallback">
                    <img
                      src="./images/drink-cappuccino.jpg"
                      alt="Memuat model gelas kopi 3D"
                      width={480}
                      height={480}
                      fetchPriority="high"
                    />
                    <p className="hero-3d-fallback-note">Memuat studio gelas kopi 3D...</p>
                  </div>
                </div>
              }
            >
              <CoffeeHero3D
                drinkId={cupDrink}
                finishId={cupFinish}
                onSelectDrink={setCupDrink}
                onSelectFinish={setCupFinish}
                onOrderCup={handleOrderCup}
              />
            </Suspense>
          </section>

          {/* BAND 2: HIGHLIGHT BEST SELLER (4 Menu Andalan) */}
          <section className="band-caramel bestseller-strip" id="favorit" aria-labelledby="best-heading">
            <div className="container">
              <div className="section-intro-row">
                <div>
                  <h2 id="best-heading" className="section-heading">
                    Highlight Best Seller
                  </h2>
                  <p className="section-body">
                    Empat menu andalan pilihan untuk kamu yang baru pertama kali mampir.
                  </p>
                </div>
                <a href="#menu" className="btn-espresso">
                  <span>Semua Menu</span>
                  <ArrowRightIcon width={16} height={16} />
                </a>
              </div>

              <div className="best-grid">
                {BEST_SELLER_ITEMS.map((item, idx) => (
                  <article key={item.id} className="best-card">
                    <button
                      type="button"
                      className="best-card-img"
                      aria-label={`Kustomisasi ${item.name}`}
                      onClick={() => setSelectedDrink(item)}
                    >
                      <span className="best-rank" aria-hidden="true">
                        0{idx + 1}
                      </span>
                      <img src={item.image} alt={item.name} width={480} height={480} loading="lazy" />
                    </button>
                    <div className="best-card-info">
                      <small>{item.group}</small>
                      <h3>{item.name}</h3>
                      <p>{formatIDR(item.price)}</p>
                    </div>
                    <div className="product-action-split">
                      <button
                        type="button"
                        className="product-order-bar"
                        onClick={() => setSelectedDrink(item)}
                      >
                        Kustomisasi
                      </button>
                      <button
                        type="button"
                        className="product-quick-add"
                        aria-label={`Tambah cepat ${item.name} ke bag`}
                        onClick={() => handleQuickAdd(item)}
                      >
                        + Bag
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* BAND 3: CERITA BRAND (About Us & Roastery) */}
          <section className="band-cream" id="tentang" aria-label="Cerita brand dan roastery">
            <span className="bean-motif bean-motif-a" aria-hidden="true" />
            <span className="bean-motif bean-motif-b" aria-hidden="true" />

            <div className="container story-stack">
              <article className="story-row">
                <div className="story-visual">
                  <div className="story-photo-frame">
                    <img
                      src="./images/story-pour.jpg"
                      alt="Dua cangkir latte art dan es kopi hitam di atas meja kayu"
                      width={960}
                      height={720}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="story-copy">
                  <h2 className="section-heading">Cerita Caffeine</h2>
                  <p className="section-body">
                    Kami meracik biji pilihan dari Gayo, Toraja, hingga Guatemala dalam batch kecil
                    agar aroma kacang panggang dan cokelat manis tetap terasa tanpa rasa pahit yang
                    tajam.
                  </p>
                  <a href="#galeri" className="btn-espresso">
                    <span>Lihat Suasana Kedai</span>
                    <ArrowRightIcon width={17} height={17} />
                  </a>
                </div>
              </article>

              <article className="story-row story-row-reverse">
                <div className="story-visual">
                  <div className="story-photo-frame">
                    <img
                      src="./images/story-table.jpg"
                      alt="Tiga cangkir latte art di meja kayu dengan tanaman hijau"
                      width={960}
                      height={720}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="story-copy">
                  <h2 className="section-heading">Roasting &amp; Seduhan</h2>
                  <p className="section-body">
                    Setiap cangkir bisa disesuaikan: susu fresh, oat, soy, atau almond, level gula
                    sesuai selera, hingga extra espresso shot. Coba hitung rasio seduh rumahan di
                    kalkulator interaktif kami.
                  </p>
                  <button
                    type="button"
                    className="btn-espresso"
                    onClick={() => setStoryOpen(true)}
                  >
                    <span>Buka Kalkulator Seduh</span>
                    <ArrowRightIcon width={17} height={17} />
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* BAND 4: MENU DIGITAL INTERAKTIF */}
          <section className="band-caramel" id="menu" aria-labelledby="menu-heading">
            <div className="container">
              <div className="menu-header">
                <h2 id="menu-heading" className="section-heading">
                  Menu Digital Interaktif
                </h2>
                <p className="section-body">
                  Dikelompokkan per kategori Kopi, Non-Kopi, dan Makanan. Klik Kustomisasi untuk
                  pilihan susu (oat/soy/almond), level gula, dan extra shot.
                </p>
              </div>

              <div className="menu-toolbar">
                <div className="category-tabs" role="tablist" aria-label="Kategori menu">
                  {MENU_GROUPS.map((group) => {
                    const active = activeGroup === group;
                    const label =
                      group === 'Saved' && favorites.length > 0
                        ? `Saved (${favorites.length})`
                        : group === 'All'
                        ? 'Semua'
                        : group;
                    return (
                      <button
                        key={group}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`category-tab ${active ? 'is-active' : ''}`}
                        onClick={() => setActiveGroup(group)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="sort-wrap">
                  <label htmlFor="menu-sort-select" className="sort-label">
                    Urutkan:
                  </label>
                  <select
                    id="menu-sort-select"
                    className="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as MenuSortId)}
                  >
                    <option value="featured">Pilihan Kedai</option>
                    <option value="price-asc">Harga Terendah</option>
                    <option value="price-desc">Harga Tertinggi</option>
                    <option value="roast">Roast: Light ke Dark</option>
                  </select>
                </div>
              </div>

              {visibleMenuItems.length === 0 ? (
                <div className="menu-empty">
                  <p>
                    {activeGroup === 'Saved'
                      ? 'Belum ada menu favorit tersimpan. Tekan ikon hati pada menu pilihanmu.'
                      : 'Menu di kategori ini belum tersedia.'}
                  </p>
                  <button
                    type="button"
                    className="btn-outline-dark"
                    onClick={() => setActiveGroup('All')}
                  >
                    Tampilkan Semua Menu
                  </button>
                </div>
              ) : (
                <div className="menu-grid">
                  {visibleMenuItems.map((item) => {
                    const isSaved = favorites.includes(item.id);
                    return (
                      <article key={item.id} className="product-card">
                        <div className="product-card-top">
                          {item.bestSeller && (
                            <span className="card-best-tag">Best Seller</span>
                          )}
                          <button
                            type="button"
                            className={`card-fav-btn ${isSaved ? 'is-saved' : ''}`}
                            aria-label={
                              isSaved
                                ? `Hapus ${item.name} dari favorit`
                                : `Simpan ${item.name} ke favorit`
                            }
                            aria-pressed={isSaved}
                            onClick={() => handleToggleFavorite(item.id)}
                          >
                            <HeartIcon filled={isSaved} width={17} height={17} />
                          </button>

                          <button
                            type="button"
                            className="product-image-btn"
                            aria-label={`Kustomisasi ${item.name}`}
                            onClick={() => setSelectedDrink(item)}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              width={720}
                              height={720}
                              loading="lazy"
                            />
                          </button>
                        </div>

                        <div className="product-card-body">
                          <h3 className="product-title">{item.name}</h3>
                          <p className="product-meta">
                            {item.group} · {item.sizeLabel}
                            {item.roast !== 'N/A' ? ` · ${item.roast}` : ''}
                          </p>
                          <p className="product-options-hint">
                            {item.group === 'Makanan'
                              ? 'Tersedia hangat / bungkus terpisah'
                              : 'Oat / soy · atur gula · extra shot'}
                          </p>
                          <p className="product-price">{formatIDR(item.price)}</p>
                        </div>

                        <div className="product-action-split">
                          <button
                            type="button"
                            className="product-order-bar"
                            onClick={() => setSelectedDrink(item)}
                          >
                            Kustomisasi
                          </button>
                          <button
                            type="button"
                            className="product-quick-add"
                            aria-label={`Tambah cepat ${item.name} ke bag`}
                            onClick={() => handleQuickAdd(item)}
                          >
                            + Bag
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {totalPages > 1 && (
                <div className="carousel-controls">
                  <button
                    type="button"
                    className="arrow-box"
                    aria-label="Halaman menu sebelumnya"
                    disabled={carouselPage === 0}
                    onClick={() => setCarouselPage((p) => Math.max(0, p - 1))}
                  >
                    <ArrowLeftIcon width={18} height={18} />
                  </button>
                  <span className="carousel-status">
                    {carouselPage + 1} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="arrow-box is-primary"
                    aria-label="Halaman menu berikutnya"
                    disabled={carouselPage >= totalPages - 1}
                    onClick={() => setCarouselPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    <ArrowRightIcon width={18} height={18} />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* BAND 5: LOKASI (MAPS), JAM OPERASIONAL & FASILITAS WFC */}
          <VisitUsSection />

          {/* BAND 6: GALERI AMBIENCE */}
          <GallerySection />

          {/* BAND 7: RESERVASI MEJA / RUANG MEETING & BULK ORDER */}
          <BookingHubSection onNotify={setToast} />

          {/* BAND 8: PROMO, DELIVERY LINKS (GOFOOD/GRAB/SHOPEE) & LOYALTY STAMP */}
          <PromoLoyaltySection
            stamps={stamps}
            onCopyCode={handleCopyText}
            onResetStamps={() => {
              setStamps(0);
              setToast('Kartu stamp demo direset.');
            }}
            onGoMenu={() => {
              document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* BAND 9: ULASAN PELANGGAN (SLOT ASLI GOOGLE) & CATATAN ORIGIN */}
          <section className="band-cream" id="ulasan" aria-labelledby="trust-heading">
            <span className="bean-motif bean-motif-c" aria-hidden="true" />
            <div className="container roast-notes-wrap">
              <h2 id="trust-heading" className="section-heading">
                Ulasan Pelanggan &amp; Asal Kopi
              </h2>

              <div className="trust-tabs" role="tablist" aria-label="Pilih ulasan atau asal kopi">
                <button
                  type="button"
                  role="tab"
                  aria-selected={trustTab === 'reviews'}
                  className={`category-tab ${trustTab === 'reviews' ? 'is-active' : ''}`}
                  onClick={() => setTrustTab('reviews')}
                >
                  Google Reviews (Slot)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={trustTab === 'origins'}
                  className={`category-tab ${trustTab === 'origins' ? 'is-active' : ''}`}
                  onClick={() => setTrustTab('origins')}
                >
                  Roast &amp; Origin Notes
                </button>
              </div>

              {trustTab === 'reviews' ? (
                <div className="roast-stage">
                  <button
                    type="button"
                    className="arrow-box"
                    aria-label="Slot ulasan sebelumnya"
                    onClick={() =>
                      setReviewIndex(
                        (i) =>
                          (i - 1 + CAFE_CONFIG.reviewSlots.length) %
                          CAFE_CONFIG.reviewSlots.length
                      )
                    }
                  >
                    <ArrowLeftIcon width={18} height={18} />
                  </button>

                  <article className="roast-card" aria-live="polite">
                    <div className="roast-emblem" aria-hidden="true">
                      GR
                    </div>
                    <p className="review-slot-badge">
                      {CAFE_CONFIG.googleRatingDisplay} · {CAFE_CONFIG.googleReviewCountDisplay}
                    </p>
                    <p className="roast-quote">&ldquo;{activeReview.quote}&rdquo;</p>
                    <h3 className="roast-origin-name">{activeReview.reviewerName}</h3>
                    <p className="roast-origin-meta">{activeReview.source}</p>
                    {CAFE_CONFIG.googleReviewsUrl ? (
                      <a
                        href={CAFE_CONFIG.googleReviewsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline-cream review-ext-btn"
                      >
                        Lihat di Google Reviews
                      </a>
                    ) : (
                      <p className="review-honest-note">
                        Placeholder jujur: isi kutipan &amp; link ulasan asli Google di{' '}
                        <code>src/data/cafeConfig.ts</code>.
                      </p>
                    )}
                  </article>

                  <button
                    type="button"
                    className="arrow-box is-primary"
                    aria-label="Slot ulasan berikutnya"
                    onClick={() =>
                      setReviewIndex((i) => (i + 1) % CAFE_CONFIG.reviewSlots.length)
                    }
                  >
                    <ArrowRightIcon width={18} height={18} />
                  </button>
                </div>
              ) : (
                <div className="roast-stage">
                  <button
                    type="button"
                    className="arrow-box"
                    aria-label="Origin sebelumnya"
                    onClick={() =>
                      setRoastIndex((i) => (i - 1 + ROAST_NOTES.length) % ROAST_NOTES.length)
                    }
                  >
                    <ArrowLeftIcon width={18} height={18} />
                  </button>

                  <article className="roast-card" aria-live="polite">
                    <div className="roast-emblem" aria-hidden="true">
                      {activeRoast.badgeText}
                    </div>
                    <p className="roast-quote">&ldquo;{activeRoast.note}&rdquo;</p>
                    <div className="roast-spec-row">
                      <span>{activeRoast.process}</span>
                      <span>{activeRoast.roast} roast</span>
                      <span>{activeRoast.elevation}</span>
                    </div>
                    <div className="roast-profile-box">
                      <FlavorProfileBars profile={activeRoast.profile} tone="dark" />
                    </div>
                    <h3 className="roast-origin-name">{activeRoast.title}</h3>
                    <p className="roast-origin-meta">{activeRoast.origin}</p>
                  </article>

                  <button
                    type="button"
                    className="arrow-box is-primary"
                    aria-label="Origin berikutnya"
                    onClick={() => setRoastIndex((i) => (i + 1) % ROAST_NOTES.length)}
                  >
                    <ArrowRightIcon width={18} height={18} />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* BAND 10: NEWSLETTER */}
          <section className="newsletter-section" aria-labelledby="newsletter-heading">
            <div className="container newsletter-grid">
              <h2 id="newsletter-heading" className="newsletter-title">
                Info Rilis Biji Kopi
                <br />
                Dan Promo Bulanan.
              </h2>

              <div>
                <p className="newsletter-copy">
                  Daftar untuk menerima kabar menu musiman, jadwal cupping, dan penawaran paket
                  literan.
                </p>
                <form className="newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
                  <label htmlFor="newsletter-email" className="sr-only">
                    Alamat email
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Masukkan alamat email kamu"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="newsletter-submit"
                    aria-label="Daftar info promo"
                  >
                    <ArrowRightIcon width={19} height={19} />
                  </button>
                </form>

                {newsletterStatus.kind !== 'idle' && (
                  <p
                    className={`newsletter-feedback ${
                      newsletterStatus.kind === 'error' ? 'is-error' : ''
                    }`}
                    role={newsletterStatus.kind === 'error' ? 'alert' : 'status'}
                  >
                    {newsletterStatus.message}
                  </p>
                )}
              </div>
            </div>
          </section>
        </main>

        {/* BAND 11: FOOTER 3-KOLOM HAIRLINE */}
        <footer className="site-footer" id="kontak">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-col">
                <div className="footer-brand-box">{CAFE_CONFIG.brandName}</div>
                <p className="footer-tagline">{CAFE_CONFIG.tagline}</p>
              </div>

              <div className="footer-col">
                <h2 className="footer-heading">Kontak Cepat</h2>
                <ul className="footer-contact-list">
                  <li>
                    <strong>Email:</strong> {CAFE_CONFIG.email}
                  </li>
                  <li>
                    <strong>Telepon:</strong> {CAFE_CONFIG.phoneDisplay}
                  </li>
                  <li>
                    <strong>Status:</strong> {openStatus.label}
                  </li>
                  <li>
                    <strong>Alamat:</strong> {CAFE_CONFIG.addressLabel}
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <button
                  type="button"
                  className="footer-video-trigger"
                  aria-label="Buka kalkulator rasio seduh kopi"
                  onClick={() => setStoryOpen(true)}
                >
                  <img
                    src="./images/roast-banner.jpg"
                    alt="Biji kopi sangrai di atas meja kayu gelap"
                    width={960}
                    height={540}
                    loading="lazy"
                  />
                  <span className="play-badge" aria-hidden="true">
                    <PlayIcon width={18} height={18} />
                  </span>
                </button>

                <h2 className="footer-heading footer-follow-heading">Ikuti Kami</h2>
                <div className="social-row">
                  <a
                    href={CAFE_CONFIG.instagramUrl || '#kontak'}
                    className="social-link"
                    aria-label="Instagram kedai (placeholder jika URL kosong)"
                  >
                    <InstagramGlyph />
                  </a>
                  <a
                    href={CAFE_CONFIG.tiktokUrl || '#kontak'}
                    className="social-link"
                    aria-label="TikTok kedai (placeholder jika URL kosong)"
                  >
                    <TikTokGlyph />
                  </a>
                  <a
                    href="#galeri"
                    className="social-link"
                    aria-label="Lihat galeri ambience"
                  >
                    <PinterestGlyph />
                  </a>
                  <a
                    href="#home"
                    className="social-link"
                    aria-label="Kembali ke atas"
                  >
                    <FacebookGlyph />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>Caffeine Coffee Studio · Prototype website kedai kopi &amp; studio 3D interaktif</p>
          </div>
        </footer>
      </div>

      <FloatingWhatsApp onNotify={setToast} />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toast}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="Tutup notifikasi"
            onClick={() => setToast(null)}
          >
            ×
          </button>
        </div>
      )}

      <DrinkModal
        item={selectedDrink}
        isFavorite={selectedDrink ? favorites.includes(selectedDrink.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setSelectedDrink(null)}
        onAddToCart={handleAddToCart}
        onPreviewIn3D={(preset) => setCupDrink(preset)}
      />

      <OrderDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onOrderCompleted={(count) => {
          setStamps((prev) => Math.min(8, prev + count));
        }}
        onBrowseMenu={() => {
          document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDrink={(item) => setSelectedDrink(item)}
      />

      <RoastStoryModal open={storyOpen} onClose={() => setStoryOpen(false)} />
    </>
  );
}
export default App;
