import type { FlavorProfile } from '../data/coffeeData';

interface FlavorProfileBarsProps {
  profile: FlavorProfile;
  tone?: 'light' | 'dark';
}

const AXES: Array<{ key: keyof FlavorProfile; label: string }> = [
  { key: 'body', label: 'Body' },
  { key: 'acidity', label: 'Acidity' },
  { key: 'sweetness', label: 'Sweetness' },
  { key: 'intensity', label: 'Intensity' },
];

export function FlavorProfileBars({ profile, tone = 'light' }: FlavorProfileBarsProps) {
  return (
    <div
      className={`flavor-profile flavor-tone-${tone}`}
      aria-label="House tasting profile out of 5"
    >
      {AXES.map(({ key, label }) => {
        const value = profile[key];
        return (
          <div key={key} className="flavor-row">
            <span className="flavor-label">{label}</span>
            <div
              className="flavor-segments"
              role="meter"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={5}
              aria-valuenow={value}
            >
              {[1, 2, 3, 4, 5].map((step) => (
                <span
                  key={step}
                  className={`flavor-seg ${step <= value ? 'is-filled' : ''}`}
                />
              ))}
            </div>
            <span className="flavor-val">{value}/5</span>
          </div>
        );
      })}
    </div>
  );
}
