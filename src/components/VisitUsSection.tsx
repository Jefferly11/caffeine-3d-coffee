import { useEffect, useState } from 'react';
import {
  CAFE_CONFIG,
  formatScheduleTime,
  getStoreOpenStatus,
  type FacilityItem,
} from '../data/cafeConfig';
import {
  ArrowRightIcon,
  ClockIcon,
  MapPinIcon,
  MeetingIcon,
  MusalaIcon,
  OutletIcon,
  ParkingIcon,
  WifiIcon,
  WindIcon,
} from './Icons';

function renderFacilityIcon(icon: FacilityItem['icon']) {
  switch (icon) {
    case 'wifi':
      return <WifiIcon width={20} height={20} />;
    case 'outlet':
      return <OutletIcon width={20} height={20} />;
    case 'smoking':
      return <WindIcon width={20} height={20} />;
    case 'musala':
      return <MusalaIcon width={20} height={20} />;
    case 'parking':
      return <ParkingIcon width={20} height={20} />;
    case 'meeting':
      return <MeetingIcon width={20} height={20} />;
  }
}

export function VisitUsSection() {
  const [status, setStatus] = useState(() => getStoreOpenStatus());

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatus(getStoreOpenStatus());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    CAFE_CONFIG.mapsQuery
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const mapsOpenUrl =
    CAFE_CONFIG.mapsShareUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      CAFE_CONFIG.mapsQuery
    )}`;

  return (
    <section className="band-cream visit-section" id="lokasi" aria-labelledby="visit-heading">
      <div className="container">
        <div className="section-intro-row">
          <div>
            <h2 id="visit-heading" className="section-heading">
              Kunjungi Kedai &amp; Fasilitas
            </h2>
            <p className="section-body">
              Cek status jam buka secara langsung, lihat rute Google Maps, dan pastikan fasilitas
              WFC sesuai kebutuhanmu sebelum berangkat.
            </p>
          </div>

          <div
            className={`open-status-box ${status.isOpen ? 'is-open' : 'is-closed'}`}
            role="status"
            aria-live="polite"
          >
            <ClockIcon width={18} height={18} />
            <div>
              <strong>{status.label}</strong>
              <span>{status.detail}</span>
            </div>
          </div>
        </div>

        {/* Facilities row (architectural hairline grid, zero nested box soup) */}
        <ul className="facility-grid" aria-label="Fasilitas tempat">
          {CAFE_CONFIG.facilities.map((fac) => (
            <li key={fac.id} className="facility-cell">
              <span className="facility-icon" aria-hidden="true">
                {renderFacilityIcon(fac.icon)}
              </span>
              <h3>{fac.label}</h3>
              <p>{fac.detail}</p>
            </li>
          ))}
        </ul>

        {/* Google Maps Embed + Daily Schedule */}
        <div className="location-split">
          <div className="map-card">
            <div className="map-frame-wrap">
              <iframe
                title="Peta lokasi kedai Caffeine"
                src={mapsEmbedUrl}
                width={640}
                height={380}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <div className="map-footer">
              <div className="map-address">
                <MapPinIcon width={18} height={18} />
                <span>{CAFE_CONFIG.addressLabel}</span>
              </div>
              <a
                href={mapsOpenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-espresso"
              >
                <span>Buka di Google Maps</span>
                <ArrowRightIcon width={16} height={16} />
              </a>
            </div>
          </div>

          <div className="hours-panel">
            <h3 className="hours-title">Jam Operasional Harian</h3>
            <ul className="hours-list">
              {CAFE_CONFIG.schedule.map((day) => {
                const isToday = day.dayIndex === status.todayDayIndex;
                return (
                  <li key={day.dayIndex} className={isToday ? 'is-today' : ''}>
                    <span>
                      {day.label}
                      {isToday && <em> (Hari ini)</em>}
                    </span>
                    <strong>
                      {formatScheduleTime(day)} {day.closed ? '' : CAFE_CONFIG.timezoneLabel}
                    </strong>
                  </li>
                );
              })}
            </ul>

            {CAFE_CONFIG.specialNotice && (
              <p className="hours-notice">
                <strong>Info:</strong> {CAFE_CONFIG.specialNotice}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
