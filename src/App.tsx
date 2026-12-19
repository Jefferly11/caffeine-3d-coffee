import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  DRINK_CATEGORIES,
  MENU_COUNTS,
  MENU_ITEMS,
  ROAST_NOTES,
  type CartEntry,
  type CupDrinkId,
  type CupFinishId,
  type DrinkCategory,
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
  XGlyph,
} from './components/Icons';
import { DrinkModal } from './components/DrinkModal';
import { FlavorProfileBars } from './components/FlavorProfileBars';
import { OrderDrawer } from './components/OrderDrawer';
import { SearchModal } from './components/SearchModal';
import { RoastStoryModal } from './components/RoastStoryModal';

// Lazy-load Three.js / R3F bundle so initial paint is never blocked
const CoffeeHero3D = lazy(() =>
  import('./components/CoffeeHero3D').then((m) => ({ default: m.CoffeeHero3D }))
);

const ITEMS_PER_PAGE = 3;
const CART_STORAGE_KEY = 'caffeine_studio_cart_v1';
const FAV_STORAGE_KEY = 'caffeine_studio_favs_v1';

const ROAST_ORDER: Record<RoastLevel, number> = {
  Light: 1,
  Medium: 2,
  Dark: 3,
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
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function App() {
  const [cupDrink, setCupDrink] = useState<CupDrinkId>('cappuccino');
  const [cupFinish, setCupFinish] = useState<CupFinishId>('cream');
  const [activeCategory, setActiveCategory] = useState<DrinkCategory>('All');
  const [sortBy, setSortBy] = useState<MenuSortId>('featured');
  const [carouselPage, setCarouselPage] = useState(0);
  const [roastIndex, setRoastIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [selectedDrink, setSelectedDrink] = useState<MenuItem | null>(null);

  const [cart, setCart] = useState<CartEntry[]>(() => loadStoredCart());
  const [favorites, setFavorites] = useState<string[]>(() => loadStoredFavs());
  const [toast, setToast] = useState<string | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    kind: 'idle' | 'error' | 'success';
    message: string;
  }>({ kind: 'idle', message: '' });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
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
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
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
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredItems = useMemo(() => {
    let list = MENU_ITEMS;
    if (activeCategory === 'Saved') {
      list = MENU_ITEMS.filter((item) => favorites.includes(item.id));
    } else if (activeCategory !== 'All') {
      list = MENU_ITEMS.filter((item) => item.category === activeCategory);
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
  }, [activeCategory, favorites, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));

  useEffect(() => {
    setCarouselPage(0);
  }, [activeCategory, sortBy]);

  const visibleMenuItems = useMemo(() => {
    const start = carouselPage * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, carouselPage]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const activeRoast = ROAST_NOTES[roastIndex] ?? ROAST_NOTES[0];

  const handleToggleFavorite = (id: string) => {
    const item = MENU_ITEMS.find((m) => m.id === id);
    setFavorites((prev) => {
      const exists = prev.includes(id);
      if (item) {
        setToast(exists ? `Removed ${item.name} from Saved.` : `Saved ${item.name}.`);
      }
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleAddToCart = (
    item: MenuItem,
    size: 'Regular' | 'Large',
    milk: string,
    note = ''
  ) => {
    const unitPrice = size === 'Large' ? item.price + 0.8 : item.price;
    const key = `${item.id}::${size}::${milk}::${note}`;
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
          size,
          milk,
          note: note || undefined,
          unitPrice,
          quantity: 1,
        },
      ];
    });
    setToast(`Added ${item.name} (${size}) to your bag.`);
    setCartOpen(true);
  };

  const handleQuickAdd = (item: MenuItem) => {
    handleAddToCart(item, 'Regular', item.milkOptions[0] ?? 'Standard', '');
  };

  const handleOrderCup = (preset: CupDrinkId) => {
    const matched =
      MENU_ITEMS.find((item) => item.cupPreset === preset) ?? MENU_ITEMS[0];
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

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterStatus({
        kind: 'error',
        message: 'Enter a valid email address so we can record your demo signup.',
      });
      return;
    }
    setNewsletterStatus({
      kind: 'success',
      message: `Saved ${cleaned} locally for this demo session (no email service connected).`,
    });
    setNewsletterEmail('');
  };

  const prevRoast = () => {
    setRoastIndex((i) => (i - 1 + ROAST_NOTES.length) % ROAST_NOTES.length);
  };

  const nextRoast = () => {
    setRoastIndex((i) => (i + 1) % ROAST_NOTES.length);
  };

  return (
    <>
      <div
        className="scroll-progress-bar"
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <div className="band-espresso hero-section" id="home">
        <header className="site-header">
          <div className="container">
            <div className="nav-frame">
              <a href="#home" className="brand-mark">
                Caffeine
              </a>

              <nav aria-label="Primary">
                <ul className="nav-links">
                  <li>
                    <a href="#home">Home</a>
                  </li>
                  <li>
                    <a href="#menu">Menu</a>
                  </li>
                  <li>
                    <a href="#story">About Us</a>
                  </li>
                  <li>
                    <a href="#roast-notes">Roast Notes</a>
                  </li>
                </ul>
              </nav>

              <div className="nav-actions">
                <button
                  type="button"
                  className="nav-action-btn"
                  aria-label={`Open order bag (${cartCount} items)`}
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
                  aria-label="Search menu and origins"
                  onClick={() => setSearchOpen(true)}
                >
                  <SearchIcon width={19} height={19} />
                </button>
                <button
                  type="button"
                  className="nav-menu-trigger"
                  aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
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
                aria-label="Mobile navigation"
              >
                <ul>
                  <li>
                    <a href="#home" onClick={() => setMobileMenuOpen(false)}>
                      Home
                    </a>
                  </li>
                  <li>
                    <a href="#menu" onClick={() => setMobileMenuOpen(false)}>
                      Menu
                    </a>
                  </li>
                  <li>
                    <a href="#story" onClick={() => setMobileMenuOpen(false)}>
                      About Us
                    </a>
                  </li>
                  <li>
                    <a href="#roast-notes" onClick={() => setMobileMenuOpen(false)}>
                      Roast Notes
                    </a>
                  </li>
                </ul>
              </nav>
            )}
          </div>
        </header>

        <main id="main-content">
          {/* Hero: asymmetric text left + interactive 3D coffee cup studio right */}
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
                Rich small-batch espresso, silky milk pours, and chilled seasonal blends. Rotate
                the 3D cup, switch latte art, lighting, or kraft sleeves before ordering.
              </p>

              <div className="hero-cta-row">
                <a href="#menu" className="btn-milk">
                  <span>Order Coffee</span>
                  <ArrowRightIcon width={17} height={17} />
                </a>
                <button
                  type="button"
                  className="btn-outline-cream"
                  onClick={() => setStoryOpen(true)}
                >
                  Brew Calculator
                </button>
              </div>

              <dl className="hero-metrics">
                <div>
                  <dt className="metric-value">{MENU_COUNTS.drinks}</dt>
                  <dd className="metric-label">House Drinks</dd>
                </div>
                <div>
                  <dt className="metric-value">{MENU_COUNTS.roasts}</dt>
                  <dd className="metric-label">Single Origins</dd>
                </div>
                <div>
                  <dt className="metric-value">{MENU_COUNTS.modes}</dt>
                  <dd className="metric-label">3D Cup Views</dd>
                </div>
              </dl>
            </div>

            <Suspense
              fallback={
                <div className="hero-3d-shell">
                  <div className="hero-3d-fallback">
                    <img
                      src="./images/drink-cappuccino.jpg"
                      alt="Loading interactive 3D cappuccino cup"
                      width={480}
                      height={480}
                      fetchPriority="high"
                    />
                    <p className="hero-3d-fallback-note">Loading interactive 3D cup studio...</p>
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

          {/* Band 2: Editorial story sections on cream paper */}
          <section className="band-cream" id="story" aria-label="Our coffee craft">
            <span className="bean-motif bean-motif-a" aria-hidden="true" />
            <span className="bean-motif bean-motif-b" aria-hidden="true" />

            <div className="container story-stack">
              <article className="story-row">
                <div className="story-visual">
                  <div className="story-photo-frame">
                    <img
                      src="./images/story-pour.jpg"
                      alt="Hands holding two latte art cups and an iced black coffee over a wooden cafe table"
                      width={960}
                      height={720}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="story-copy">
                  <h2 className="section-heading">Coffee Heaven</h2>
                  <p className="section-body">
                    We pull every shot from freshly rested lots roasted in small drums each week.
                    Balanced extraction brings forward milk chocolate sweetness and toasted nut
                    aroma without harsh bitterness.
                  </p>
                  <a href="#menu" className="btn-espresso">
                    <span>See House Menu</span>
                    <ArrowRightIcon width={17} height={17} />
                  </a>
                </div>
              </article>

              <article className="story-row story-row-reverse">
                <div className="story-visual">
                  <div className="story-photo-frame">
                    <img
                      src="./images/story-table.jpg"
                      alt="Three ceramic cups with latte art resting beside green plants on a wooden table"
                      width={960}
                      height={720}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="story-copy">
                  <h2 className="section-heading">Barista&rsquo;s Pour</h2>
                  <p className="section-body">
                    Texture decides how a coffee feels on the palate. Steamed milk is stretched
                    silky around sixty degrees for warm cups, while chilled drinks pour espresso
                    straight over dense crystal ice.
                  </p>
                  <button
                    type="button"
                    className="btn-espresso"
                    onClick={() => setStoryOpen(true)}
                  >
                    <span>Open Brew Calculator</span>
                    <ArrowRightIcon width={17} height={17} />
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* Band 3: Best Selling Item on warm caramel */}
          <section className="band-caramel" id="menu" aria-labelledby="menu-heading">
            <div className="container">
              <div className="menu-header">
                <h2 id="menu-heading" className="section-heading">
                  Best Selling Item
                </h2>
                <p className="section-body">
                  Filter by style, save favorites to revisit later, sort by price or roast, and
                  inspect tasting profiles or 3D cup views.
                </p>
              </div>

              <div className="menu-toolbar">
                <div
                  className="category-tabs"
                  role="tablist"
                  aria-label="Filter menu by drink style"
                >
                  {DRINK_CATEGORIES.map((category) => {
                    const active = activeCategory === category;
                    const label =
                      category === 'Saved' && favorites.length > 0
                        ? `Saved (${favorites.length})`
                        : category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`category-tab ${active ? 'is-active' : ''}`}
                        onClick={() => setActiveCategory(category)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="sort-wrap">
                  <label htmlFor="menu-sort-select" className="sort-label">
                    Sort:
                  </label>
                  <select
                    id="menu-sort-select"
                    className="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as MenuSortId)}
                  >
                    <option value="featured">House Order</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="roast">Roast: Light to Dark</option>
                  </select>
                </div>
              </div>

              {visibleMenuItems.length === 0 ? (
                <div className="menu-empty">
                  <p>
                    {activeCategory === 'Saved'
                      ? 'You have no saved drinks yet. Tap the heart button on any drink card to bookmark it here.'
                      : 'No drinks found in this category right now.'}
                  </p>
                  <button
                    type="button"
                    className="btn-outline-dark"
                    onClick={() => setActiveCategory('All')}
                  >
                    Show All Drinks
                  </button>
                </div>
              ) : (
                <div className="menu-grid">
                  {visibleMenuItems.map((item) => {
                    const isSaved = favorites.includes(item.id);
                    return (
                      <article key={item.id} className="product-card">
                        <div className="product-card-top">
                          <button
                            type="button"
                            className={`card-fav-btn ${isSaved ? 'is-saved' : ''}`}
                            aria-label={
                              isSaved
                                ? `Remove ${item.name} from saved`
                                : `Save ${item.name} to favorites`
                            }
                            aria-pressed={isSaved}
                            onClick={() => handleToggleFavorite(item.id)}
                          >
                            <HeartIcon filled={isSaved} width={17} height={17} />
                          </button>

                          <button
                            type="button"
                            className="product-image-btn"
                            aria-label={`Customize ${item.name}`}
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
                            {item.roast} roast · {item.sizeMl} ml
                          </p>
                          <p className="product-price">${item.price.toFixed(2)}</p>
                        </div>

                        <div className="product-action-split">
                          <button
                            type="button"
                            className="product-order-bar"
                            onClick={() => setSelectedDrink(item)}
                          >
                            Customize
                          </button>
                          <button
                            type="button"
                            className="product-quick-add"
                            aria-label={`Quick add regular ${item.name} to bag`}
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

              <div className="carousel-controls">
                <button
                  type="button"
                  className="arrow-box"
                  aria-label="Previous menu page"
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
                  aria-label="Next menu page"
                  disabled={carouselPage >= totalPages - 1}
                  onClick={() => setCarouselPage((p) => Math.min(totalPages - 1, p + 1))}
                >
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </div>
          </section>

          {/* Band 4: Single-origin Roast Notes editorial card + Flavor Profile Bars */}
          <section className="band-cream" id="roast-notes" aria-labelledby="roast-heading">
            <span className="bean-motif bean-motif-c" aria-hidden="true" />
            <div className="container roast-notes-wrap">
              <h2 id="roast-heading" className="section-heading">
                Roast &amp; Origin Notes
              </h2>

              <div className="roast-stage">
                <button
                  type="button"
                  className="arrow-box"
                  aria-label="Previous origin note"
                  onClick={prevRoast}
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
                  aria-label="Next origin note"
                  onClick={nextRoast}
                >
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>

              <div className="roast-mobile-arrows">
                <button
                  type="button"
                  className="arrow-box"
                  aria-label="Previous origin note"
                  onClick={prevRoast}
                >
                  <ArrowLeftIcon width={18} height={18} />
                </button>
                <button
                  type="button"
                  className="arrow-box is-primary"
                  aria-label="Next origin note"
                  onClick={nextRoast}
                >
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </div>
          </section>

          {/* Band 5: Newsletter Signup */}
          <section className="newsletter-section" aria-labelledby="newsletter-heading">
            <div className="container newsletter-grid">
              <h2 id="newsletter-heading" className="newsletter-title">
                Stay Up To Date On
                <br />
                New Roasts And Releases.
              </h2>

              <div>
                <p className="newsletter-copy">
                  Join the seasonal release list for small-batch harvest drops and weekend cuppings.
                </p>
                <form className="newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter Your Email Address"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="newsletter-submit"
                    aria-label="Subscribe to newsletter"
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

        {/* Band 6: Editorial hairline 3-column footer */}
        <footer className="site-footer" id="contact">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-col">
                <div className="footer-brand-box">Caffeine</div>
                <p className="footer-tagline">
                  Small-batch coffee crafted with care, paired with an interactive 3D cup studio.
                </p>
              </div>

              <div className="footer-col">
                <h2 className="footer-heading">Contact Us</h2>
                <ul className="footer-contact-list">
                  <li>
                    <strong>Email:</strong> hello@caffeine-studio.example
                  </li>
                  <li>
                    <strong>Phone:</strong> [CAFE PHONE]
                  </li>
                  <li>
                    <strong>Bar Hours:</strong> [OPENING HOURS]
                  </li>
                  <li>
                    <strong>Address:</strong> [STREET ADDRESS, CITY]
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <button
                  type="button"
                  className="footer-video-trigger"
                  aria-label="Open interactive brew ratio calculator"
                  onClick={() => setStoryOpen(true)}
                >
                  <img
                    src="./images/roast-banner.jpg"
                    alt="Whole roasted coffee beans on dark table"
                    width={960}
                    height={540}
                    loading="lazy"
                  />
                  <span className="play-badge" aria-hidden="true">
                    <PlayIcon width={18} height={18} />
                  </span>
                </button>

                <h2 className="footer-heading footer-follow-heading">Follow Us</h2>
                <div className="social-row">
                  <a
                    href="#roast-notes"
                    className="social-link"
                    aria-label="Explore Pinterest roast notes (placeholder link)"
                  >
                    <PinterestGlyph />
                  </a>
                  <a
                    href="#menu"
                    className="social-link"
                    aria-label="Explore Instagram drink menu (placeholder link)"
                  >
                    <InstagramGlyph />
                  </a>
                  <a
                    href="#story"
                    className="social-link"
                    aria-label="Read cafe story (placeholder link)"
                  >
                    <XGlyph />
                  </a>
                  <a
                    href="#home"
                    className="social-link"
                    aria-label="Return to top (placeholder link)"
                  >
                    <FacebookGlyph />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>Caffeine Coffee Studio · Interactive 3D storefront prototype</p>
          </div>
        </footer>
      </div>

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toast}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss notification"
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
