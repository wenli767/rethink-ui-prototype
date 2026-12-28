import React from 'react';
import type { RootTab } from '../types';

const ITEMS: { id: RootTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'stats', label: 'Stats' },
  { id: 'rpn', label: 'RPN' },
  { id: 'configure', label: 'Configure' },
  { id: 'about', label: 'About' },
];

// Outlined navigation glyphs from the owner-approved Home design.
const NavGlyph = ({ tab }: { tab: RootTab }) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
    {tab === 'home' && <path d="M3 10.5 12 2.5l9 8V21h-6v-6H9v6H3z" />}
    {tab === 'stats' && <path d="M3 20v-8m9 8V4m9 16V9" />}
    {tab === 'rpn' && <path d="m12 1.5 3 7.5 7.5 3-7.5 3-3 7.5-3-7.5-7.5-3L9 9z" />}
    {tab === 'configure' && <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2.6" /></>}
    {tab === 'about' && <><circle cx="12" cy="12" r="9" /><path d="M12 10.5v6M12 7.5h.01" /></>}
  </svg>
);

export const BottomNav: React.FC<{
  selected: RootTab;
  onSelect: (tab: RootTab) => void;
}> = ({ selected, onSelect }) => (
  <nav
    aria-label="Root navigation"
    className="flex items-stretch shrink-0 select-none"
    style={{
      minHeight: 64,
      height: 'auto',
      backgroundColor: 'var(--nav-bg)',
      paddingTop: 6,
      paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6px)',
      borderTop: '1px solid var(--border-subtle)',
    }}
  >
    {ITEMS.map((item) => {
      const isSelected = selected === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
          aria-current={isSelected ? 'page' : undefined}
          className="flex-1 flex flex-col items-center justify-center gap-[3px] cursor-pointer active:opacity-80 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[-2px] rounded-lg"
          style={{ minWidth: 0, minHeight: 48 }}
        >
          <div
            className="flex items-center justify-center transition-colors"
            style={{
              width: 58,
              height: 32,
              borderRadius: 16,
              backgroundColor: isSelected ? 'var(--nav-indicator)' : 'transparent',
              color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <NavGlyph tab={item.id} />
          </div>
          <span
            className="truncate max-w-full px-0.5"
            style={{
              fontSize: 12,
              fontWeight: 400,
              letterSpacing: '0',
              lineHeight: '14px',
              color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {item.label}
          </span>
        </button>
      );
    })}
  </nav>
);

