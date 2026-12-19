import { useEffect, useRef, useState } from 'react';
import { BREW_METHODS, ROAST_NOTES } from '../data/coffeeData';
import { CloseIcon } from './Icons';

interface RoastStoryModalProps {
  open: boolean;
  onClose: () => void;
}

export function RoastStoryModal({ open, onClose }: RoastStoryModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [methodId, setMethodId] = useState(BREW_METHODS[1].id);
  const [doseG, setDoseG] = useState(BREW_METHODS[1].defaultDoseG);

  useEffect(() => {
    if (open) closeRef.current?.focus();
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

  const activeMethod = BREW_METHODS.find((m) => m.id === methodId) ?? BREW_METHODS[0];
  const totalLiquid = Math.round(doseG * activeMethod.ratio);
  const isIced = activeMethod.id === 'iced-flash';
  const iceG = isIced ? Math.round(totalLiquid * 0.4) : 0;
  const hotWaterMl = isIced ? totalLiquid - iceG : totalLiquid;

  const handleSwitchMethod = (nextId: string) => {
    setMethodId(nextId);
    const next = BREW_METHODS.find((m) => m.id === nextId);
    if (next) setDoseG(next.defaultDoseG);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roast-story-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel story-modal-panel">
        <button
          ref={closeRef}
          type="button"
          className="modal-close-btn"
          aria-label="Close brew guide"
          onClick={onClose}
        >
          <CloseIcon width={20} height={20} />
        </button>

        <img
          src="./images/roast-banner.jpg"
          alt="Roasted coffee beans arranged on a dark wooden counter"
          width={960}
          height={540}
          className="story-modal-hero"
        />

        <div className="story-modal-body">
          <h2 id="roast-story-title" className="modal-title">
            Interactive Brew Ratio Calculator
          </h2>
          <p className="modal-desc">
            Pick a brewing method and dial in your coffee dose to calculate target water, ice
            weight, and extraction temperature.
          </p>

          <div className="brew-method-tabs" role="group" aria-label="Select brew method">
            {BREW_METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`choice-btn ${methodId === m.id ? 'is-selected' : ''}`}
                aria-pressed={methodId === m.id}
                onClick={() => handleSwitchMethod(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="calc-box">
            <div className="calc-slider-header">
              <label htmlFor="coffee-dose-range">Coffee dose</label>
              <strong>{doseG} g</strong>
            </div>
            <input
              id="coffee-dose-range"
              type="range"
              min={activeMethod.id === 'espresso' ? 14 : 10}
              max={activeMethod.id === 'espresso' ? 24 : 60}
              step={1}
              value={doseG}
              onChange={(e) => setDoseG(Number(e.target.value))}
              className="calc-slider"
            />
            <p className="calc-summary">{activeMethod.summary}</p>

            <dl className="calc-readout-grid">
              <div>
                <dt>{isIced ? 'Hot Water' : 'Target Yield'}</dt>
                <dd>{hotWaterMl} ml</dd>
              </div>
              {isIced ? (
                <div>
                  <dt>Ice in Carafe</dt>
                  <dd>{iceG} g</dd>
                </div>
              ) : (
                <div>
                  <dt>Ratio</dt>
                  <dd>1:{activeMethod.ratio}</dd>
                </div>
              )}
              <div>
                <dt>Water Temp</dt>
                <dd>{activeMethod.tempC}°C</dd>
              </div>
              <div>
                <dt>Grind &amp; Time</dt>
                <dd>
                  {activeMethod.grind} · {activeMethod.time}
                </dd>
              </div>
            </dl>
          </div>

          <h3 className="brew-subhead">House Origin Baselines</h3>
          <div className="brew-guide-list">
            {ROAST_NOTES.map((lot) => (
              <div key={lot.id} className="brew-guide-row">
                <div>
                  <h4>{lot.title}</h4>
                  <p>
                    {lot.origin} · {lot.process} · {lot.elevation}
                  </p>
                </div>
                <p className="brew-recipe">{lot.brewGuide}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
