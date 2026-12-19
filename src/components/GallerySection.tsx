import { useEffect, useState } from 'react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/coffeeData';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from './Icons';

const AREA_FILTERS: Array<'Semua' | GalleryItem['area']> = [
  'Semua',
  'Indoor',
  'Outdoor',
  'Coffee Bar',
];

export function GallerySection() {
  const [area, setArea] = useState<'Semua' | GalleryItem['area']>('Semua');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visible =
    area === 'Semua' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((g) => g.area === area);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % visible.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + visible.length) % visible.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, visible.length]);

  const activePhoto = lightboxIndex !== null ? visible[lightboxIndex] : null;

  return (
    <section className="band-espresso gallery-section" id="galeri" aria-labelledby="gallery-heading">
      <div className="container">
        <div className="section-intro-row">
          <div>
            <h2 id="gallery-heading" className="section-heading light-text">
              Galeri Ambience
            </h2>
            <p className="section-body light-muted">
              Foto referensi suasana indoor, teras outdoor, dan area coffee bar. Klik foto untuk
              memperbesar.
            </p>
          </div>

          <div className="gallery-filter-row" role="tablist" aria-label="Filter area galeri">
            {AREA_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={area === f}
                className={`studio-chip ${area === f ? 'is-on' : ''}`}
                onClick={() => {
                  setArea(f);
                  setLightboxIndex(null);
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="gallery-mosaic">
          {visible.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`gallery-tile ${idx === 0 && visible.length >= 4 ? 'is-featured' : ''}`}
              aria-label={`Perbesar foto ${item.title}`}
              onClick={() => setLightboxIndex(idx)}
            >
              <img src={item.image} alt={item.caption} width={960} height={720} loading="lazy" />
              <span className="gallery-tile-caption">
                <small>{item.area}</small>
                <strong>{item.title}</strong>
              </span>
            </button>
          ))}
        </div>
      </div>

      {activePhoto && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="modal-panel lightbox-panel">
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Tutup galeri"
              onClick={() => setLightboxIndex(null)}
            >
              <CloseIcon width={20} height={20} />
            </button>
            <img
              src={activePhoto.image}
              alt={activePhoto.caption}
              width={960}
              height={720}
              className="lightbox-img"
            />
            <div className="lightbox-bar">
              <div>
                <p className="lightbox-area">{activePhoto.area}</p>
                <h3>{activePhoto.title}</h3>
                <p className="lightbox-cap">{activePhoto.caption}</p>
              </div>
              <div className="lightbox-nav">
                <button
                  type="button"
                  className="arrow-box"
                  aria-label="Foto sebelumnya"
                  onClick={() =>
                    setLightboxIndex(
                      (i) => (i === null ? 0 : (i - 1 + visible.length) % visible.length)
                    )
                  }
                >
                  <ArrowLeftIcon width={18} height={18} />
                </button>
                <button
                  type="button"
                  className="arrow-box is-primary"
                  aria-label="Foto berikutnya"
                  onClick={() =>
                    setLightboxIndex((i) => (i === null ? 0 : (i + 1) % visible.length))
                  }
                >
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
