import { CAFE_CONFIG } from '../data/cafeConfig';
import { CheckIcon } from './Icons';

interface PromoLoyaltySectionProps {
  stamps: number;
  onCopyCode: (code: string) => void;
  onResetStamps: () => void;
  onGoMenu: () => void;
}

const MAX_STAMPS = 8;

export function PromoLoyaltySection({
  stamps,
  onCopyCode,
  onResetStamps,
  onGoMenu,
}: PromoLoyaltySectionProps) {
  const filled = Math.min(MAX_STAMPS, stamps);
  const rewardReady = filled >= MAX_STAMPS;

  return (
    <section className="band-espresso promo-section" id="promo" aria-labelledby="promo-heading">
      <div className="container promo-grid">
        <div className="promo-column">
          <h2 id="promo-heading" className="section-heading light-text">
            Promo &amp; Pesan Antar
          </h2>
          <p className="section-body light-muted">
            Ambil pesanan langsung tanpa antre lewat bag website, atau pilih layanan pesan antar
            favoritmu.
          </p>

          <div className="promo-list">
            {CAFE_CONFIG.promos.map((promo) => (
              <article key={promo.id} className="promo-card">
                <div className="promo-card-head">
                  <span className="promo-tag">{promo.tag}</span>
                  <h3>{promo.title}</h3>
                </div>
                <p>{promo.description}</p>
                <div className="promo-card-foot">
                  <small>{promo.scheduleNote}</small>
                  <button
                    type="button"
                    className="promo-code-btn"
                    onClick={() => onCopyCode(promo.code)}
                  >
                    Salin Kode: {promo.code}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="delivery-row" aria-label="Tautan pesan antar">
            {CAFE_CONFIG.deliveryPartners.map((partner) =>
              partner.configured && partner.url ? (
                <a
                  key={partner.id}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-cream"
                >
                  {partner.label}
                </a>
              ) : (
                <button
                  key={partner.id}
                  type="button"
                  className="btn-outline-cream"
                  onClick={() =>
                    onCopyCode(`${partner.label} (isi URL toko asli di cafeConfig.ts)`)
                  }
                >
                  {partner.label} · Segera
                </button>
              )
            )}
          </div>
        </div>

        {/* Digital Loyalty Stamp Card */}
        <div className="loyalty-card">
          <div className="loyalty-top">
            <div>
              <h3>Kartu Stamp Digital</h3>
              <p>Otomatis bertambah setiap selesai demo checkout pick-up di browser ini.</p>
            </div>
            <span className="loyalty-counter">
              {filled}/{MAX_STAMPS}
            </span>
          </div>

          <div className="stamp-grid" aria-label={`${filled} dari ${MAX_STAMPS} stempel terkumpul`}>
            {Array.from({ length: MAX_STAMPS }).map((_, idx) => {
              const isFilled = idx < filled;
              return (
                <span key={idx} className={`stamp-cell ${isFilled ? 'is-filled' : ''}`}>
                  {isFilled ? <CheckIcon width={18} height={18} /> : idx + 1}
                </span>
              );
            })}
          </div>

          <p className="loyalty-status">
            {rewardReady
              ? 'Kartu penuh! Tukarkan 1 cup gratis di kasir (simulasi program loyalty).'
              : `Kumpulkan ${MAX_STAMPS - filled} stamp lagi untuk hadiah 1 minuman reguler gratis.`}
          </p>

          <div className="loyalty-actions">
            <button type="button" className="btn-milk" onClick={onGoMenu}>
              Pesan Pick-Up
            </button>
            {filled > 0 && (
              <button type="button" className="btn-outline-cream" onClick={onResetStamps}>
                Reset Demo
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
