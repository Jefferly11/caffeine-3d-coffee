import { useEffect, useState } from 'react';
import { CAFE_CONFIG } from '../data/cafeConfig';
import { CloseIcon, InstagramGlyph, TikTokGlyph, WhatsAppIcon } from './Icons';

export function FloatingWhatsApp({ onNotify }: { onNotify: (msg: string) => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const hasWa = Boolean(CAFE_CONFIG.whatsappNumber.trim());
  const waHref = hasWa
    ? `https://wa.me/${CAFE_CONFIG.whatsappNumber.trim()}?text=${encodeURIComponent(
        'Halo Caffeine, saya ingin tanya menu/reservasi meja.'
      )}`
    : '';

  const copyText = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    onNotify(`${label} disalin: ${text}`);
  };

  return (
    <div className="wa-fab-wrap">
      {open && (
        <div className="wa-popover" role="dialog" aria-label="Kontak cepat kedai">
          <div className="wa-popover-head">
            <strong>Kontak Cepat</strong>
            <button
              type="button"
              className="wa-close"
              aria-label="Tutup panel kontak"
              onClick={() => setOpen(false)}
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>
          <p className="wa-popover-desc">
            Tanya ketersediaan meja, pesanan literan, atau lokasi kedai.
          </p>

          {hasWa ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-espresso full-width"
            >
              Chat WhatsApp
            </a>
          ) : (
            <button
              type="button"
              className="btn-espresso full-width"
              onClick={() =>
                onNotify('Nomor WhatsApp belum diisi. Edit whatsappNumber di src/data/cafeConfig.ts.')
              }
            >
              WhatsApp · [ISI NOMOR]
            </button>
          )}

          <div className="wa-quick-links">
            <button
              type="button"
              onClick={() => copyText(CAFE_CONFIG.email, 'Email')}
            >
              Salin Email
            </button>
            <button
              type="button"
              onClick={() => copyText(CAFE_CONFIG.phoneDisplay, 'Telepon')}
            >
              Salin Telepon
            </button>
          </div>

          <div className="wa-social-row">
            <a
              href={CAFE_CONFIG.instagramUrl || '#kontak'}
              target={CAFE_CONFIG.instagramUrl ? '_blank' : undefined}
              rel={CAFE_CONFIG.instagramUrl ? 'noopener noreferrer' : undefined}
              onClick={() => {
                if (!CAFE_CONFIG.instagramUrl) {
                  setOpen(false);
                }
              }}
              aria-label="Instagram kedai"
            >
              <InstagramGlyph />
              <span>Instagram</span>
            </a>
            <a
              href={CAFE_CONFIG.tiktokUrl || '#kontak'}
              target={CAFE_CONFIG.tiktokUrl ? '_blank' : undefined}
              rel={CAFE_CONFIG.tiktokUrl ? 'noopener noreferrer' : undefined}
              onClick={() => {
                if (!CAFE_CONFIG.tiktokUrl) {
                  setOpen(false);
                }
              }}
              aria-label="TikTok kedai"
            >
              <TikTokGlyph />
              <span>TikTok</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        className="wa-fab"
        aria-label={open ? 'Tutup kontak cepat WhatsApp' : 'Buka kontak cepat WhatsApp'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <CloseIcon width={20} height={20} /> : <WhatsAppIcon width={22} height={22} />}
        <span>WhatsApp</span>
      </button>
    </div>
  );
}
