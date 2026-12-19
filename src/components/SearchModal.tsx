import { useEffect, useMemo, useRef, useState } from 'react';
import { formatIDR } from '../data/cafeConfig';
import { MENU_ITEMS, ROAST_NOTES, type MenuItem } from '../data/coffeeData';
import { CloseIcon, SearchIcon } from './Icons';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectDrink: (item: MenuItem) => void;
}

export function SearchModal({ open, onClose, onSelectDrink }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const normalized = query.trim().toLowerCase();

  const matchingDrinks = useMemo(() => {
    if (!normalized) return MENU_ITEMS;
    return MENU_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(normalized) ||
        item.group.toLowerCase().includes(normalized) ||
        item.subLabel.toLowerCase().includes(normalized) ||
        item.origin.toLowerCase().includes(normalized) ||
        item.tastingNotes.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const matchingOrigins = useMemo(() => {
    if (!normalized) return [];
    return ROAST_NOTES.filter(
      (note) =>
        note.title.toLowerCase().includes(normalized) ||
        note.origin.toLowerCase().includes(normalized) ||
        note.note.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel search-modal-panel">
        <div className="search-modal-header">
          <h2 id="search-modal-title" className="modal-title-sm">
            Cari Menu &amp; Asal Kopi
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Tutup pencarian"
            onClick={onClose}
          >
            <CloseIcon width={20} height={20} />
          </button>
        </div>

        <label htmlFor="menu-search-input" className="sr-only">
          Cari kopi, non-kopi, makanan, atau origin
        </label>
        <div className="search-input-wrap">
          <SearchIcon width={18} height={18} />
          <input
            ref={inputRef}
            id="menu-search-input"
            type="search"
            placeholder="Coba matcha, croissant, oat, Gayo, espresso..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="search-results">
          {matchingDrinks.length === 0 && matchingOrigins.length === 0 ? (
            <div className="search-empty">
              <p>
                Tidak ada menu yang cocok dengan &ldquo;{query.trim()}&rdquo;. Coba kata kunci
                seperti kopi, matcha, atau croissant.
              </p>
              <button type="button" className="btn-outline-dark" onClick={() => setQuery('')}>
                Reset Pencarian
              </button>
            </div>
          ) : (
            <>
              {matchingDrinks.length > 0 && (
                <ul className="search-list">
                  {matchingDrinks.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="search-result-btn"
                        onClick={() => {
                          onSelectDrink(item);
                          onClose();
                        }}
                      >
                        <img src={item.image} alt={item.name} width={56} height={56} />
                        <span className="search-result-text">
                          <strong>{item.name}</strong>
                          <small>
                            {item.group} · {item.tastingNotes}
                          </small>
                        </span>
                        <span className="search-result-price">{formatIDR(item.price)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {matchingOrigins.length > 0 && (
                <div className="search-origins">
                  <p className="search-subhead">Asal biji kopi</p>
                  {matchingOrigins.map((origin) => (
                    <a
                      key={origin.id}
                      href="#ulasan"
                      className="origin-hit"
                      onClick={onClose}
                    >
                      <strong>{origin.title}</strong> ({origin.origin})
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
