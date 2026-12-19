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
