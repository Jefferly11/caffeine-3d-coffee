import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatIDR } from '../data/cafeConfig';
import type { CartEntry } from '../data/coffeeData';
import { CheckIcon, CloseIcon } from './Icons';

interface OrderDrawerProps {
  open: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderCompleted: (count: number) => void;
  onBrowseMenu: () => void;
}

export function OrderDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCompleted,
  onBrowseMenu,
}: OrderDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [pickupEmail, setPickupEmail] = useState('');
  const [pickupSlot, setPickupSlot] = useState('Secepatnya (~15 mnt)');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    } else {
      setFormError(null);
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

  if (!open) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const totalQty = items.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanEmail = pickupEmail.trim();
    if (items.length === 0) {
      setFormError('Tambahkan minimal satu menu sebelum memesan pick-up.');
      return;
    }
    if (cleanName.length < 2) {
      setFormError('Masukkan nama untuk label cup pick-up (minimal 2 huruf).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Masukkan alamat email yang valid untuk ringkasan demo.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      const code = `CF-${Math.floor(1000 + Math.random() * 9000)}`;
      setOrderRef(code);
      setSubmitting(false);
      onOrderCompleted(totalQty);
      onClearCart();
    }, 320);
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <h2 id="order-drawer-title" className="drawer-title">
            Order Pick-Up
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn drawer-close"
            aria-label="Tutup bag pesanan"
            onClick={onClose}
          >
            <CloseIcon width={20} height={20} />
          </button>
        </div>

        {orderRef ? (
          <div className="drawer-state">
            <span className="state-check-circle">
              <CheckIcon width={24} height={24} />
            </span>
            <h3>Pesanan Demo Dicatat</h3>
            <p>
              Kode <strong>{orderRef}</strong> untuk {customerName.trim()} ({pickupSlot}). Stamp
              loyalty digital sudah bertambah di browser ini. Tidak ada pembayaran yang diproses.
            </p>
            <button
              type="button"
              className="btn-espresso"
              onClick={() => {
                setOrderRef(null);
                setCustomerName('');
                setPickupEmail('');
                onClose();
              }}
            >
              Kembali ke Menu
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-state">
            <h3>Bag pesanan kosong</h3>
            <p>
              Pilih kopi, non-kopi, atau makanan dari menu digital untuk pesan pick-up tanpa antre.
            </p>
            <button
              type="button"
              className="btn-espresso"
              onClick={() => {
                onClose();
                onBrowseMenu();
              }}
            >
              Lihat Menu Digital
            </button>
          </div>
        ) : (
          <div className="drawer-content">
            <ul className="cart-list">
              {items.map((entry) => (
                <li key={entry.key} className="cart-item">
                  <img src={entry.image} alt={entry.name} width={72} height={72} />
                  <div className="cart-item-info">
                    <h3>{entry.name}</h3>
                    <p>
                      {entry.size} · {entry.milk}
                      {entry.sugar ? ` · ${entry.sugar}` : ''}
                      {entry.extraShot ? ' · +Extra Shot' : ''}
                    </p>
                    {entry.note && <p className="cart-item-note">Catatan: {entry.note}</p>}
                    <div className="cart-item-controls">
                      <div className="qty-stepper" aria-label={`Jumlah ${entry.name}`}>
                        <button
                          type="button"
                          aria-label={`Kurangi ${entry.name}`}
                          onClick={() => onUpdateQty(entry.key, -1)}
                        >
                          -
                        </button>
                        <span>{entry.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Tambah ${entry.name}`}
                          onClick={() => onUpdateQty(entry.key, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="remove-item-btn"
                        onClick={() => onRemoveItem(entry.key)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-price">
                    {formatIDR(entry.unitPrice * entry.quantity)}
                  </div>
                </li>
              ))}
            </ul>

            <form className="checkout-form" onSubmit={handleSubmit} noValidate>
              <div className="subtotal-row">
                <span>Estimasi subtotal</span>
                <strong>{formatIDR(subtotal)}</strong>
              </div>

              <fieldset className="modal-fieldset">
                <legend>Waktu pengambilan</legend>
                <div className="choice-row">
                  {['Secepatnya (~15 mnt)', '30 menit lagi', '1 jam lagi'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`choice-btn slot-btn ${pickupSlot === slot ? 'is-selected' : ''}`}
                      aria-pressed={pickupSlot === slot}
                      onClick={() => setPickupSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="field-group">
                <label htmlFor="pickup-name">Nama pemesan</label>
                <input
                  id="pickup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Nama untuk label cup"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="pickup-email">Email ringkasan</label>
                <input
                  id="pickup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="email@example.com"
                  value={pickupEmail}
                  onChange={(e) => setPickupEmail(e.target.value)}
                />
              </div>

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <button type="submit" className="btn-espresso full-width" disabled={submitting}>
                {submitting ? 'Menyimpan pesanan demo...' : `Pesan Demo · ${formatIDR(subtotal)}`}
              </button>
              <p className="drawer-disclaimer">
                Simulasi pick-up lokal: tidak ada pembayaran diproses.
              </p>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
