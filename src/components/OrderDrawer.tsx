import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { CartEntry } from '../data/coffeeData';
import { CheckIcon, CloseIcon } from './Icons';

interface OrderDrawerProps {
  open: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onBrowseMenu: () => void;
}

export function OrderDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseMenu,
}: OrderDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [pickupEmail, setPickupEmail] = useState('');
  const [pickupSlot, setPickupSlot] = useState('ASAP (~15 min)');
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanEmail = pickupEmail.trim();
    if (items.length === 0) {
      setFormError('Add at least one drink before placing your pickup order.');
      return;
    }
    if (cleanName.length < 2) {
      setFormError('Enter your name for the pickup cup label (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Enter a valid email address for the demo order summary.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      const code = `CF-${Math.floor(1000 + Math.random() * 9000)}`;
      setOrderRef(code);
      setSubmitting(false);
      onClearCart();
    }, 350);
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
            Your Order
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn drawer-close"
            aria-label="Close order drawer"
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
            <h3>Demo order recorded</h3>
            <p>
              Reference <strong>{orderRef}</strong> for {customerName.trim()} ({pickupSlot}). This
              is a frontend storefront prototype, so no charge was made and no email was sent to{' '}
              {pickupEmail.trim()}.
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
              Return to Menu
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-state">
            <h3>Your bag is empty</h3>
            <p>Choose a drink from Best Selling Item or customize a cup in the 3D hero first.</p>
            <button
              type="button"
              className="btn-espresso"
              onClick={() => {
                onClose();
                onBrowseMenu();
              }}
            >
              Browse House Menu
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
                    </p>
                    {entry.note && <p className="cart-item-note">Note: {entry.note}</p>}
                    <div className="cart-item-controls">
                      <div className="qty-stepper" aria-label={`Quantity for ${entry.name}`}>
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${entry.name}`}
                          onClick={() => onUpdateQty(entry.key, -1)}
                        >
                          -
                        </button>
                        <span>{entry.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${entry.name}`}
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
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-price">
                    ${(entry.unitPrice * entry.quantity).toFixed(2)}
                  </div>
                </li>
              ))}
            </ul>

            <form className="checkout-form" onSubmit={handleSubmit} noValidate>
              <div className="subtotal-row">
                <span>Estimated subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>

              <fieldset className="modal-fieldset">
                <legend>Pickup timing</legend>
                <div className="choice-row">
                  {['ASAP (~15 min)', 'In 30 min', 'In 1 hour'].map((slot) => (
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
                <label htmlFor="pickup-name">Pickup name</label>
                <input
                  id="pickup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="pickup-email">Email for receipt</label>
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
                {submitting ? 'Saving demo order...' : `Place Demo Order · $${subtotal.toFixed(2)}`}
              </button>
              <p className="drawer-disclaimer">Prototype checkout: no payment is processed.</p>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
