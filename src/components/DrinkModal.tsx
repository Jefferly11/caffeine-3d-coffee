import { useEffect, useRef, useState } from 'react';
import type { CupDrinkId, MenuItem } from '../data/coffeeData';
import { FlavorProfileBars } from './FlavorProfileBars';
import { CloseIcon, HeartIcon } from './Icons';

interface DrinkModalProps {
  item: MenuItem | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onAddToCart: (item: MenuItem, size: 'Regular' | 'Large', milk: string, note: string) => void;
  onPreviewIn3D: (preset: CupDrinkId) => void;
}

export function DrinkModal({
  item,
  isFavorite,
  onToggleFavorite,
  onClose,
  onAddToCart,
  onPreviewIn3D,
}: DrinkModalProps) {
  const [size, setSize] = useState<'Regular' | 'Large'>('Regular');
  const [milk, setMilk] = useState('');
  const [note, setNote] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (item) {
      setSize('Regular');
      setMilk(item.milkOptions[0] ?? 'Standard');
      setNote('');
      closeBtnRef.current?.focus();
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const unitPrice = size === 'Large' ? item.price + 0.8 : item.price;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drink-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel drink-modal-panel">
        <button
          ref={closeBtnRef}
          type="button"
          className="modal-close-btn"
          aria-label="Close drink details"
          onClick={onClose}
        >
          <CloseIcon width={20} height={20} />
        </button>

        <div className="drink-modal-grid">
          <div className="drink-modal-media">
            <img src={item.image} alt={item.name} width={480} height={480} />
            <div className="drink-modal-media-actions">
              <button
                type="button"
                className="btn-outline-cream preview-3d-btn"
                onClick={() => {
                  onPreviewIn3D(item.cupPreset);
                  onClose();
                  document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Inspect in 3D Cup
              </button>
              <button
                type="button"
                className={`fav-modal-btn ${isFavorite ? 'is-saved' : ''}`}
                aria-label={isFavorite ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(item.id)}
              >
                <HeartIcon filled={isFavorite} width={18} height={18} />
              </button>
            </div>
          </div>

          <div className="drink-modal-body">
            <p className="editorial-meta">
              {item.origin} · {item.roast} roast · {item.sizeMl} ml
            </p>
            <h2 id="drink-modal-title" className="modal-title">
              {item.name}
            </h2>
            <p className="modal-desc">{item.description}</p>
            <p className="modal-notes">
              <strong>Tasting notes:</strong> {item.tastingNotes}
            </p>

            <FlavorProfileBars profile={item.profile} tone="light" />

            <fieldset className="modal-fieldset">
              <legend>Cup size</legend>
              <div className="choice-row">
                {(['Regular', 'Large'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`choice-btn ${size === opt ? 'is-selected' : ''}`}
                    aria-pressed={size === opt}
                    onClick={() => setSize(opt)}
                  >
                    <span>{opt}</span>
                    <span>{opt === 'Large' ? '+$0.80' : 'Base'}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="modal-fieldset">
              <legend>Preparation</legend>
              <div className="choice-row">
                {item.milkOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`choice-btn ${milk === opt ? 'is-selected' : ''}`}
                    aria-pressed={milk === opt}
                    onClick={() => setMilk(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="field-group">
              <label htmlFor="drink-bar-note">Bar note (optional)</label>
              <input
                id="drink-bar-note"
                type="text"
                maxLength={80}
                placeholder="e.g. extra hot, less ice, light foam"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="modal-footer-bar">
              <span className="modal-price">${unitPrice.toFixed(2)}</span>
              <button
                type="button"
                className="btn-espresso"
                onClick={() => {
                  onAddToCart(item, size, milk, note.trim());
                  onClose();
                }}
              >
                Add to Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
