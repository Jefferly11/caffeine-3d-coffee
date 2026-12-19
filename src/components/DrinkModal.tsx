import { useEffect, useRef, useState } from 'react';
import { formatIDR } from '../data/cafeConfig';
import {
  EXTRA_SHOT_PRICE,
  LARGE_SIZE_EXTRA,
  type CupDrinkId,
  type MenuItem,
} from '../data/coffeeData';
import { FlavorProfileBars } from './FlavorProfileBars';
import { CloseIcon, HeartIcon } from './Icons';

interface DrinkModalProps {
  item: MenuItem | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    opts: {
      size: 'Regular' | 'Large';
      milk: string;
      milkExtra: number;
      sugar: string;
      extraShot: boolean;
      note: string;
    }
  ) => void;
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
  const [milkIdx, setMilkIdx] = useState(0);
  const [sugar, setSugar] = useState('');
  const [extraShot, setExtraShot] = useState(false);
  const [note, setNote] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (item) {
      setSize('Regular');
      setMilkIdx(0);
      setSugar(item.sugarOptions[0] ?? 'Normal');
      setExtraShot(false);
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

  const selectedMilk = item.milkOptions[milkIdx] ?? item.milkOptions[0];
  const isFood = item.group === 'Makanan';
  const unitPrice =
    item.price +
    (size === 'Large' && !isFood ? LARGE_SIZE_EXTRA : 0) +
    (selectedMilk?.extraPrice ?? 0) +
    (extraShot && item.canExtraShot ? EXTRA_SHOT_PRICE : 0);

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
          aria-label="Tutup detail menu"
          onClick={onClose}
        >
          <CloseIcon width={20} height={20} />
        </button>

        <div className="drink-modal-grid">
          <div className="drink-modal-media">
            <img src={item.image} alt={item.name} width={480} height={480} />
            <div className="drink-modal-media-actions">
              {item.cupPreset ? (
                <button
                  type="button"
                  className="btn-outline-cream preview-3d-btn"
                  onClick={() => {
                    onPreviewIn3D(item.cupPreset!);
                    onClose();
                    document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Lihat di Gelas 3D
                </button>
              ) : (
                <span className="modal-group-tag">
                  {item.group} · {item.sizeLabel}
                </span>
              )}
              <button
                type="button"
                className={`fav-modal-btn ${isFavorite ? 'is-saved' : ''}`}
                aria-label={isFavorite ? `Hapus ${item.name} dari favorit` : `Simpan ${item.name}`}
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(item.id)}
              >
                <HeartIcon filled={isFavorite} width={18} height={18} />
              </button>
            </div>
          </div>

          <div className="drink-modal-body">
            <p className="editorial-meta">
              {item.group} · {item.origin}
              {item.roast !== 'N/A' ? ` · ${item.roast} roast` : ''} · {item.sizeLabel}
            </p>
            <h2 id="drink-modal-title" className="modal-title">
              {item.name}
            </h2>
            <p className="modal-desc">{item.description}</p>
            <p className="modal-notes">
              <strong>Karakter rasa:</strong> {item.tastingNotes}
            </p>

            <FlavorProfileBars profile={item.profile} tone="light" />

            {!isFood && (
              <fieldset className="modal-fieldset">
                <legend>Ukuran cup</legend>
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
                      <span>{opt === 'Large' ? `+${formatIDR(LARGE_SIZE_EXTRA)}` : 'Standar'}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="modal-fieldset">
              <legend>{isFood ? 'Penyajian' : 'Pilihan susu / penyajian'}</legend>
              <div className="choice-row">
                {item.milkOptions.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`choice-btn ${milkIdx === idx ? 'is-selected' : ''}`}
                    aria-pressed={milkIdx === idx}
                    onClick={() => setMilkIdx(idx)}
                  >
                    <span>{opt.label}</span>
                    {opt.extraPrice > 0 && <span>+{formatIDR(opt.extraPrice)}</span>}
                  </button>
                ))}
              </div>
            </fieldset>

            {!isFood && item.sugarOptions.length > 0 && (
              <fieldset className="modal-fieldset">
                <legend>Level gula</legend>
                <div className="choice-row">
                  {item.sugarOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`choice-btn slot-btn ${sugar === opt ? 'is-selected' : ''}`}
                      aria-pressed={sugar === opt}
                      onClick={() => setSugar(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {item.canExtraShot && (
              <div className="extra-shot-row">
                <button
                  type="button"
                  className={`choice-btn full-width ${extraShot ? 'is-selected' : ''}`}
                  aria-pressed={extraShot}
                  onClick={() => setExtraShot((v) => !v)}
                >
                  <span>
                    {extraShot ? 'Extra Espresso Shot Ditambahkan' : '+ Tambah Extra Espresso Shot'}
                  </span>
                  <span>+{formatIDR(EXTRA_SHOT_PRICE)}</span>
                </button>
              </div>
            )}

            <div className="field-group">
              <label htmlFor="drink-bar-note">Catatan barista (opsional)</label>
              <input
                id="drink-bar-note"
                type="text"
                maxLength={80}
                placeholder="Misal: extra panas, sedikit es, tanpa sedotan"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="modal-footer-bar">
              <span className="modal-price">{formatIDR(unitPrice)}</span>
              <button
                type="button"
                className="btn-espresso"
                onClick={() => {
                  onAddToCart(item, {
                    size: isFood ? 'Regular' : size,
                    milk: selectedMilk?.label ?? 'Standar',
                    milkExtra: selectedMilk?.extraPrice ?? 0,
                    sugar: isFood ? '' : sugar,
                    extraShot: item.canExtraShot ? extraShot : false,
                    note: note.trim(),
                  });
                  onClose();
                }}
              >
                Tambah ke Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
