import React from 'react';

export interface AppIconBadgeProps {
  name: string;
  appId?: number;
  size?: number;
  rounded?: 'squircle' | 'circle';
  appearance?: 'solid' | 'outline';
  muted?: boolean;
  className?: string;
}

export const AppIconBadge: React.FC<AppIconBadgeProps> = ({
  name,
  appId,
  size = 40,
  rounded = 'squircle',
  appearance = 'solid',
  muted = false,
  className = '',
}) => {
  const norm = name.toLowerCase();
  const radius = rounded === 'circle' ? '50%' : `${Math.round(size * 0.28)}px`;

  // Deterministic icon SVG and theme background
  let bg = '#334155';
  let iconSvg: React.ReactNode = null;

  if (norm.includes('reader') || appId === 1) {
    bg = '#2563eb';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
        <path d="M6 6h10M6 10h10M6 14h6" />
      </svg>
    );
  } else if (norm.includes('map') || appId === 2) {
    bg = '#059669';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
        <line x1="9" y1="3" x2="9" y2="18" />
        <line x1="15" y1="6" x2="15" y2="21" />
      </svg>
    );
  } else if (norm.includes('chat') || appId === 3) {
    bg = '#0284c7';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  } else if (norm.includes('music') || appId === 4) {
    bg = '#ea580c';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    );
  } else if (norm.includes('scan') || appId === 5) {
    bg = '#7c3aed';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
        <line x1="7" y1="12" x2="17" y2="12" strokeWidth="2.5" />
      </svg>
    );
  } else if (norm.includes('clock') || norm.includes('desk') || appId === 6) {
    bg = '#0d9488';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  } else if (norm.includes('note') || appId === 7) {
    bg = '#d97706';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    );
  } else if (norm.includes('weather') || appId === 8) {
    bg = '#0891b2';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      </svg>
    );
  } else if (norm.includes('journal') || appId === 9) {
    bg = '#4f46e5';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    );
  } else if (norm.includes('rethink') || appId === 100) {
    bg = '#059669';
    iconSvg = (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-[60%] h-[60%] text-white">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M12 8v8" />
        <path d="M8 12h8" />
      </svg>
    );
  } else {
    // Deterministic fallback
    const palette = ['#475569', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
    const idx = (name.charCodeAt(0) || 0) % palette.length;
    bg = palette[idx];
    const initial = name.trim().charAt(0).toUpperCase() || 'A';
    iconSvg = (
      <span className="font-semibold text-white leading-none" style={{ fontSize: `${Math.round(size * 0.45)}px` }}>
        {initial}
      </span>
    );
  }

  const outlined = appearance === 'outline';
  // Home uses subdued tiles with larger, theme-aware glyphs. Other screens keep their original app badges.
  const outlineTone = ({
    '#2563eb': 'var(--accent)',
    '#059669': 'var(--accent)',
    '#0284c7': 'var(--accent-warning)',
    '#ea580c': 'var(--accent-download)',
    '#7c3aed': 'var(--accent-download)',
    '#0891b2': 'var(--accent)',
    '#4f46e5': 'var(--accent-download)',
    '#d97706': 'var(--accent-warning)',
    '#0d9488': 'var(--accent-info)',
  } as Record<string, string>)[bg] ?? 'var(--text-secondary)';
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden transition-opacity ${outlined ? 'home-outline-badge' : 'shadow-sm'} ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: outlined ? 'var(--surface-variant)' : bg,
        color: outlined ? outlineTone : undefined,
        opacity: muted ? 0.45 : 1,
      }}
      aria-hidden="true"
    >
      {iconSvg}
    </span>
  );
};

export interface CountryFlagBadgeProps {
  code: string;
  size?: number;
  rounded?: 'circle' | 'rect';
  opacity?: number;
  className?: string;
}

export const CountryFlagBadge: React.FC<CountryFlagBadgeProps> = ({
  code,
  size = 20,
  rounded = 'circle',
  opacity = 1,
  className = '',
}) => {
  const norm = (code || '').toLowerCase().trim();
  const isCircle = rounded === 'circle';
  const width = size;
  const height = isCircle ? size : Math.round((size * 14) / 20);
  const borderRadius = isCircle ? '50%' : '3px';

  let flag: React.ReactNode = null;

  if (norm === 'mx') {
    // Mexico flag: green, white, red vertical stripes with centered emblem
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="10" height="20" fill="#006847" />
        <rect x="10" width="10" height="20" fill="#ffffff" />
        <rect x="20" width="10" height="20" fill="#ce1126" />
        <circle cx="15" cy="10" r="2.2" fill="#8b5a2b" />
      </svg>
    );
  } else if (norm === 'us') {
    // US flag: stripes and blue canton
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="20" fill="#b22234" />
        <rect y="1.54" width="30" height="1.54" fill="#ffffff" />
        <rect y="4.62" width="30" height="1.54" fill="#ffffff" />
        <rect y="7.7" width="30" height="1.54" fill="#ffffff" />
        <rect y="10.78" width="30" height="1.54" fill="#ffffff" />
        <rect y="13.86" width="30" height="1.54" fill="#ffffff" />
        <rect y="16.92" width="30" height="1.54" fill="#ffffff" />
        <rect width="12" height="10.77" fill="#3c3b6e" />
        <circle cx="6" cy="5.38" r="1.5" fill="#ffffff" />
      </svg>
    );
  } else if (norm === 'ca') {
    // Canada flag: red, white, red with maple leaf
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="7.5" height="20" fill="#ff0000" />
        <rect x="7.5" width="15" height="20" fill="#ffffff" />
        <rect x="22.5" width="7.5" height="20" fill="#ff0000" />
        <path d="M15 5 L16 8 L18 7 L17 9 L19 10 L17 11 L18 13 L15 12 L12 13 L13 11 L11 10 L13 9 L12 7 L14 8 Z" fill="#ff0000" />
      </svg>
    );
  } else if (norm === 'de') {
    // Germany: black, red, gold horizontal
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="6.67" fill="#000000" />
        <rect y="6.67" width="30" height="6.67" fill="#dd0000" />
        <rect y="13.34" width="30" height="6.66" fill="#ffce00" />
      </svg>
    );
  } else if (norm === 'fr') {
    // France: blue, white, red vertical
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="10" height="20" fill="#002395" />
        <rect x="10" width="10" height="20" fill="#ffffff" />
        <rect x="20" width="10" height="20" fill="#ed2939" />
      </svg>
    );
  } else if (norm === 'jp') {
    // Japan: white with red disc
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="20" fill="#ffffff" />
        <circle cx="15" cy="10" r="5" fill="#bc002d" />
      </svg>
    );
  } else if (norm === 'nl') {
    // Netherlands: red, white, blue horizontal
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="6.67" fill="#ae1c28" />
        <rect y="6.67" width="30" height="6.67" fill="#ffffff" />
        <rect y="13.34" width="30" height="6.66" fill="#21468b" />
      </svg>
    );
  } else if (norm === 'gb' || norm === 'uk') {
    // UK flag
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="20" fill="#012169" />
        <path d="M0 0 L30 20 M30 0 L0 20" stroke="#ffffff" strokeWidth="3.5" />
        <path d="M0 0 L30 20 M30 0 L0 20" stroke="#c8102e" strokeWidth="2" />
        <path d="M15 0 V20 M0 10 H30" stroke="#ffffff" strokeWidth="6" />
        <path d="M15 0 V20 M0 10 H30" stroke="#c8102e" strokeWidth="3.5" />
      </svg>
    );
  } else if (norm === 'au') {
    // Australia flag
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="20" fill="#00008b" />
        <rect width="15" height="10" fill="#012169" />
        <path d="M7.5 0 V10 M0 5 H15" stroke="#ffffff" strokeWidth="2" />
        <path d="M7.5 0 V10 M0 5 H15" stroke="#c8102e" strokeWidth="1" />
        <circle cx="7.5" cy="15" r="1.5" fill="#ffffff" />
        <circle cx="22" cy="6" r="0.8" fill="#ffffff" />
        <circle cx="24" cy="10" r="0.8" fill="#ffffff" />
        <circle cx="20" cy="12" r="0.8" fill="#ffffff" />
      </svg>
    );
  } else if (norm === 'sg') {
    // Singapore: red top, white bottom with crescent
    flag = (
      <svg viewBox="0 0 30 20" width={width} height={height} className="block">
        <rect width="30" height="10" fill="#ed2939" />
        <rect y="10" width="30" height="10" fill="#ffffff" />
        <circle cx="6" cy="5" r="3" fill="#ffffff" />
        <circle cx="7.2" cy="5" r="2.8" fill="#ed2939" />
      </svg>
    );
  } else {
    // Fallback globe badge
    flag = (
      <svg viewBox="0 0 24 24" width={width} height={height} fill="none" stroke="currentColor" strokeWidth="2" className="block text-slate-300">
        <circle cx="12" cy="12" r="10" fill="#1e293b" />
        <line x1="2" y1="12" x2="22" y2="12" stroke="#64748b" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="#64748b" />
      </svg>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden shadow-xs ${className}`}
      style={{
        width,
        height,
        borderRadius,
        opacity,
      }}
      aria-hidden="true"
    >
      {flag}
    </span>
  );
};
