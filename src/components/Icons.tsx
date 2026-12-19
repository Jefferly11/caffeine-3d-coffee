import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const baseProps: IconProps = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function SearchIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

export function CartBagIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 12h15" />
      <path d="M14 7l5 5-5 5" />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M20 12H5" />
      <path d="M10 7l-5 5 5 5" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h11" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 5.5l12 6.5-12 6.5V5.5z" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="6" y="5" width="4" height="14" />
      <rect x="14" y="5" width="4" height="14" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ResetIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5" />
      <path d="M4 4v4.5h4.5" />
    </svg>
  );
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg
      {...baseProps}
      fill={filled ? 'currentColor' : 'none'}
      {...props}
    >
      <path d="M12 20s-7-4.4-8.8-8.7C1.9 8.2 3.8 5 7 5c1.9 0 3.4 1 5 2.7C13.6 6 15.1 5 17 5c3.2 0 5.1 3.2 3.8 6.3C19 15.6 12 20 12 20z" />
    </svg>
  );
}

export function PinterestGlyph(props: IconProps) {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12.2 3C7.3 3 4.8 6.4 4.8 9.9c0 1.7.9 3.7 2.4 4.4.2.1.4 0 .4-.2l.3-1.2c0-.2 0-.3-.1-.5-.5-.6-.9-1.5-.9-2.5 0-2.4 1.8-4.7 4.9-4.7 2.7 0 4.6 1.8 4.6 4.4 0 3-1.5 5.1-3.4 5.1-1.1 0-1.9-.9-1.6-2 .3-1.3.9-2.7.9-3.6 0-.8-.4-1.5-1.4-1.5-1.1 0-2 1.1-2 2.6 0 1 .3 1.6.3 1.6s-1.1 4.6-1.3 5.4c-.3 1.4 0 3.3.1 3.5h.2c.2-.2 1.4-1.9 1.8-3.2l.6-2.3c.3.6 1.3 1.2 2.3 1.2 3 0 5.1-2.8 5.1-6.3C18.9 5.7 16 3 12.2 3z" />
    </svg>
  );
}

export function InstagramGlyph(props: IconProps) {
  return (
    <svg {...baseProps} width={16} height={16} strokeWidth={1.8} {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.2" cy="6.8" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function XGlyph(props: IconProps) {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.2 3h3.2l-7 8 8.2 10h-6.4l-5-6.2L5.5 21H2.3l7.5-8.6L2 3h6.6l4.5 5.7L18.2 3zm-1.1 16h1.8L7.4 4.9H5.5L17.1 19z" />
    </svg>
  );
}

export function FacebookGlyph(props: IconProps) {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13.6 21v-8.2h2.7l.4-3.2h-3.1V7.5c0-.9.3-1.6 1.6-1.6h1.7V3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.2h2.7V21h3.4z" />
    </svg>
  );
}

export function WifiIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 12.5a10 10 0 0 1 14 0" />
      <path d="M8.5 16a5.5 5.5 0 0 1 7 0" />
      <path d="M2 9a15 15 0 0 1 20 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function OutletIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <path d="M9.5 10v2.5M14.5 10v2.5" />
      <path d="M12 15.5a1 1 0 1 0 0-.01" />
    </svg>
  );
}

export function WindIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 10h11a2.5 2.5 0 1 0-2.5-2.5" />
      <path d="M3 14h15a2.5 2.5 0 1 1-2.5 2.5" />
      <path d="M3 18h7" />
    </svg>
  );
}

export function MusalaIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 20h16" />
      <path d="M6 20v-7a6 6 0 0 1 12 0v7" />
      <path d="M12 3v4" />
      <path d="M10 14h4v6h-4z" />
    </svg>
  );
}

export function ParkingIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M9.5 16V8h3.5a2.5 2.5 0 0 1 0 5H9.5" />
    </svg>
  );
}

export function MeetingIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3" y="10" width="18" height="4" />
      <path d="M6 14v5M18 14v5" />
      <circle cx="8" cy="6.5" r="1.8" />
      <circle cx="16" cy="6.5" r="1.8" />
    </svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg {...baseProps} width={22} height={22} strokeWidth={1.8} {...props}>
      <path d="M4.5 19.5l1.3-4.2A7.8 7.8 0 1 1 12 19.8a7.7 7.7 0 0 1-3.6-.9l-3.9.6z" />
      <path d="M9.2 9.5c.3 1.7 2.1 3.7 4 4.4l1.1-1c.3-.2.7-.2 1 0l1 .6" />
    </svg>
  );
}

export function TikTokGlyph(props: IconProps) {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14.5 3h2.8a4.6 4.6 0 0 0 3.7 3.7v2.8a7.2 7.2 0 0 1-3.7-1.1v6.9a5.8 5.8 0 1 1-5-5.7v2.9a2.9 2.9 0 1 0 2.2 2.8V3z" />
    </svg>
  );
}
