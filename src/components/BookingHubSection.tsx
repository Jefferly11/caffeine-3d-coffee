import { useEffect, useState, type FormEvent } from 'react';
import { formatIDR } from '../data/cafeConfig';
import { BULK_PACKAGES } from '../data/coffeeData';
import { CheckIcon } from './Icons';

const BOOKINGS_STORAGE_KEY = 'caffeine_demo_bookings_v1';

interface SavedBooking {
  id: string;
  kind: 'Reservasi' | 'Bulk Order';
  summary: string;
  date: string;
  contactName: string;
}

function loadBookings(): SavedBooking[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedBooking[]) : [];
  } catch {
    return [];
  }
}

export function BookingHubSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const [tab, setTab] = useState<'reservasi' | 'bulk'>('reservasi');
  const [bookings, setBookings] = useState<SavedBooking[]>(() => loadBookings());

  // Reservasi state
  const [resArea, setResArea] = useState<'Indoor AC' | 'Outdoor' | 'Ruang Meeting'>('Indoor AC');
  const [resDate, setResDate] = useState('');
  const [resTime, setResTime] = useState('14:00');
  const [resGuests, setResGuests] = useState(4);
  const [resName, setResName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resNotes, setResNotes] = useState('');
  const [resError, setResError] = useState<string | null>(null);
  const [resConfirm, setResConfirm] = useState<SavedBooking | null>(null);

  // Bulk Order state
  const [pkgId, setPkgId] = useState(BULK_PACKAGES[0].id);
  const [bulkQty, setBulkQty] = useState(BULK_PACKAGES[0].minQty);
  const [bulkFlavor, setBulkFlavor] = useState('Kopi Susu Gula Aren');
  const [bulkMilk, setBulkMilk] = useState('Fresh Milk');
  const [bulkDate, setBulkDate] = useState('');
  const [bulkName, setBulkName] = useState('');
  const [bulkPhone, setBulkPhone] = useState('');
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState<SavedBooking | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  const activePkg = BULK_PACKAGES.find((p) => p.id === pkgId) ?? BULK_PACKAGES[0];
  const milkSurcharge = bulkMilk === 'Fresh Milk' ? 0 : 12000;
  const bulkEstimate = (activePkg.basePrice + milkSurcharge) * Math.max(activePkg.minQty, bulkQty);

  const handleSelectPackage = (nextId: string) => {
    setPkgId(nextId);
    const next = BULK_PACKAGES.find((p) => p.id === nextId);
    if (next) setBulkQty(next.minQty);
  };

  const handleReservationSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!resDate) {
      setResError('Pilih tanggal reservasi terlebih dahulu.');
      return;
    }
    if (resName.trim().length < 2) {
      setResError('Masukkan nama lengkap untuk daftar reservasi.');
      return;
    }
    if (resPhone.trim().replace(/\D/g, '').length < 9) {
      setResError('Masukkan nomor WhatsApp/telepon yang valid.');
      return;
    }

    const entry: SavedBooking = {
      id: `RSV-${Math.floor(1000 + Math.random() * 9000)}`,
      kind: 'Reservasi',
      summary: `${resArea} · ${resGuests} orang · ${resTime} WIB`,
      date: resDate,
      contactName: resName.trim(),
    };
    setResError(null);
    setResConfirm(entry);
    setBookings((prev) => [entry, ...prev].slice(0, 5));
    onNotify(`Permintaan reservasi ${entry.id} tersimpan (mode demo).`);
    setResNotes('');
  };

  const handleBulkSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bulkDate) {
      setBulkError('Pilih tanggal acara atau pengiriman bulk order.');
      return;
    }
    if (bulkQty < activePkg.minQty) {
      setBulkError(`Minimal pemesanan paket ini adalah ${activePkg.minQty} ${activePkg.unitLabel}.`);
      return;
    }
    if (bulkName.trim().length < 2) {
      setBulkError('Masukkan nama pemesan atau nama instansi.');
      return;
    }
    if (bulkPhone.trim().replace(/\D/g, '').length < 9) {
      setBulkError('Masukkan nomor WhatsApp yang bisa dihubungi.');
      return;
    }

    const entry: SavedBooking = {
      id: `BLK-${Math.floor(1000 + Math.random() * 9000)}`,
      kind: 'Bulk Order',
      summary: `${bulkQty} ${activePkg.unitLabel} ${activePkg.label} (${bulkFlavor}) · Estimasi ${formatIDR(bulkEstimate)}`,
      date: bulkDate,
      contactName: bulkName.trim(),
    };
    setBulkError(null);
    setBulkConfirm(entry);
    setBookings((prev) => [entry, ...prev].slice(0, 5));
    onNotify(`Draft bulk order ${entry.id} tersimpan (mode demo).`);
  };

  return (
    <section className="band-cream booking-section" id="reservasi" aria-labelledby="booking-heading">
      <div className="container">
        <div className="menu-header">
          <h2 id="booking-heading" className="section-heading">
            Reservasi &amp; Bulk Order
          </h2>
          <p className="section-body">
            Booking meja untuk WFC/meeting akhir pekan, atau hitung estimasi kopi literan untuk
            kebutuhan kantor, workshop, dan acara.
          </p>
        </div>

        <div className="booking-tabs" role="tablist" aria-label="Pilih jenis pemesanan">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reservasi'}
            className={`category-tab ${tab === 'reservasi' ? 'is-active' : ''}`}
            onClick={() => setTab('reservasi')}
          >
            Reservasi Meja / Meeting
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bulk'}
            className={`category-tab ${tab === 'bulk' ? 'is-active' : ''}`}
            onClick={() => setTab('bulk')}
          >
            Bulk Order &amp; Katering
          </button>
        </div>

        <div className="booking-card">
          {tab === 'reservasi' ? (
            resConfirm ? (
              <div className="booking-confirm">
                <span className="state-check-circle">
                  <CheckIcon width={24} height={24} />
                </span>
                <h3>Draft Reservasi Dicatat</h3>
                <p>
                  Kode <strong>{resConfirm.id}</strong> atas nama {resConfirm.contactName} (
                  {resConfirm.date}, {resConfirm.summary}). Data ini disimpan secara lokal di
                  browser sebagai simulasi frontend.
                </p>
                <button
                  type="button"
                  className="btn-espresso"
                  onClick={() => setResConfirm(null)}
                >
                  Buat Reservasi Lain
                </button>
              </div>
            ) : (
              <form className="booking-form" onSubmit={handleReservationSubmit} noValidate>
                <fieldset className="modal-fieldset booking-span-2">
                  <legend>Pilih area tempat duduk</legend>
                  <div className="choice-row">
                    {(['Indoor AC', 'Outdoor', 'Ruang Meeting'] as const).map((area) => (
                      <button
                        key={area}
                        type="button"
                        className={`choice-btn ${resArea === area ? 'is-selected' : ''}`}
                        aria-pressed={resArea === area}
                        onClick={() => setResArea(area)}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="field-group">
                  <label htmlFor="res-date">Tanggal kunjungan</label>
                  <input
                    id="res-date"
                    type="date"
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="res-time">Jam tiba (WIB)</label>
                  <input
                    id="res-time"
                    type="time"
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="res-guests">Jumlah tamu</label>
                  <input
                    id="res-guests"
                    type="number"
                    min={1}
                    max={24}
                    value={resGuests}
                    onChange={(e) => setResGuests(Number(e.target.value))}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="res-name">Nama pemesan</label>
                  <input
                    id="res-name"
                    type="text"
                    placeholder="Nama lengkap"
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="res-phone">No. WhatsApp</label>
                  <input
                    id="res-phone"
                    type="tel"
                    placeholder="08xxxxxxxxxx"
                    value={resPhone}
                    onChange={(e) => setResPhone(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="res-notes">Kebutuhan tambahan (opsional)</label>
                  <input
                    id="res-notes"
                    type="text"
                    placeholder="Dekat colokan, proyektor, meja panjang..."
                    value={resNotes}
                    onChange={(e) => setResNotes(e.target.value)}
                  />
                </div>

                {resError && (
                  <p className="form-error booking-span-2" role="alert">
                    {resError}
                  </p>
                )}

                <div className="booking-actions booking-span-2">
                  <p className="booking-note">
                    Mode demo: permintaan disimpan lokal (hubungkan ke WhatsApp/backend saat rilis).
                  </p>
                  <button type="submit" className="btn-espresso">
                    Ajukan Reservasi
                  </button>
                </div>
              </form>
            )
          ) : bulkConfirm ? (
            <div className="booking-confirm">
              <span className="state-check-circle">
                <CheckIcon width={24} height={24} />
              </span>
              <h3>Permintaan Bulk Order Dicatat</h3>
              <p>
                Kode <strong>{bulkConfirm.id}</strong> untuk {bulkConfirm.contactName} (
                {bulkConfirm.date}): {bulkConfirm.summary}. Tersimpan lokal sebagai simulasi.
              </p>
              <button
                type="button"
                className="btn-espresso"
                onClick={() => setBulkConfirm(null)}
              >
                Hitung Paket Lain
              </button>
            </div>
          ) : (
            <form className="booking-form" onSubmit={handleBulkSubmit} noValidate>
              <fieldset className="modal-fieldset booking-span-2">
                <legend>Pilih paket katering / literan</legend>
                <div className="bulk-pkg-grid">
                  {BULK_PACKAGES.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      className={`bulk-pkg-btn ${pkgId === pkg.id ? 'is-selected' : ''}`}
                      aria-pressed={pkgId === pkg.id}
                      onClick={() => handleSelectPackage(pkg.id)}
                    >
                      <strong>{pkg.label}</strong>
                      <span>
                        {formatIDR(pkg.basePrice)} / {pkg.unitLabel}
                      </span>
                      <small>
                        Min. {pkg.minQty} {pkg.unitLabel}
                      </small>
                    </button>
                  ))}
                </div>
                <p className="bulk-pkg-desc">{activePkg.description}</p>
              </fieldset>

              <div className="field-group">
                <label htmlFor="bulk-qty">Jumlah ({activePkg.unitLabel})</label>
                <input
                  id="bulk-qty"
                  type="number"
                  min={activePkg.minQty}
                  max={100}
                  value={bulkQty}
                  onChange={(e) => setBulkQty(Number(e.target.value))}
                />
              </div>

              <div className="field-group">
                <label htmlFor="bulk-flavor">Varian utama</label>
                <select
                  id="bulk-flavor"
                  value={bulkFlavor}
                  onChange={(e) => setBulkFlavor(e.target.value)}
                >
                  <option>Kopi Susu Gula Aren</option>
                  <option>Caffe Latte</option>
                  <option>Americano Dingin</option>
                  <option>Ceremonial Matcha</option>
                  <option>Dark Chocolate</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="bulk-milk">Pilihan susu</label>
                <select
                  id="bulk-milk"
                  value={bulkMilk}
                  onChange={(e) => setBulkMilk(e.target.value)}
                >
                  <option value="Fresh Milk">Fresh Milk (Harga dasar)</option>
                  <option value="Oat Milk">Oat Milk (+Rp12.000/unit)</option>
                  <option value="Soy Milk">Soy Milk (+Rp12.000/unit)</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="bulk-date">Tanggal acara</label>
                <input
                  id="bulk-date"
                  type="date"
                  value={bulkDate}
                  onChange={(e) => setBulkDate(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="bulk-name">Nama pemesan / perusahaan</label>
                <input
                  id="bulk-name"
                  type="text"
                  placeholder="Nama Anda atau nama acara"
                  value={bulkName}
                  onChange={(e) => setBulkName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="bulk-phone">No. WhatsApp PIC</label>
                <input
                  id="bulk-phone"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={bulkPhone}
                  onChange={(e) => setBulkPhone(e.target.value)}
                />
              </div>

              {bulkError && (
                <p className="form-error booking-span-2" role="alert">
                  {bulkError}
                </p>
              )}

              <div className="booking-actions booking-span-2 bulk-footer">
                <div className="bulk-estimate">
                  <span>Estimasi total (indikatif)</span>
                  <strong>{formatIDR(bulkEstimate)}</strong>
                </div>
                <button type="submit" className="btn-espresso">
                  Ajukan Bulk Order
                </button>
              </div>
            </form>
          )}
        </div>

        {bookings.length > 0 && (
          <div className="saved-bookings-strip">
            <div className="saved-bookings-head">
              <h3>Riwayat Draft Lokal Anda ({bookings.length})</h3>
              <button
                type="button"
                className="remove-item-btn"
                onClick={() => setBookings([])}
              >
                Bersihkan
              </button>
            </div>
            <ul>
              {bookings.map((b) => (
                <li key={b.id}>
                  <strong>{b.id}</strong> ({b.kind}) · {b.date} · {b.summary}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
