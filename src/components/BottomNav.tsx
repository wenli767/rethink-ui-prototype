import React from 'react';
import { Icon } from './Icon';
import type { RootTab } from '../types';

const ITEMS: { id: RootTab; icon: string; label: string }[] = [
  { id: 'home', icon: 'ic_home_black_24dp', label: 'Home' },
  { id: 'stats', icon: 'ic_statistics', label: 'Stats' },
  { id: 'rpn', icon: 'ic_rethink_plus_sparkle', label: 'RPN' },
  { id: 'configure', icon: 'ic_settings', label: 'Configure' },
  { id: 'about', icon: 'ic_about', label: 'About' },
];

export const BottomNav: React.FC<{
  selected: RootTab;
  onSelect: (tab: RootTab) => void;
}> = ({ selected, onSelect }) => (
  <nav
    aria-label="Root navigation"
    className="flex items-stretch shrink-0 select-none"
    style={{
      minHeight: 76,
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
          className="flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer active:opacity-80 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[-2px] rounded-lg"
          style={{ minWidth: 0, minHeight: 48 }}
        >
          <div
            className="flex items-center justify-center transition-colors"
            style={{
              width: 68,
              height: 36,
              borderRadius: 18,
              backgroundColor: isSelected ? 'var(--nav-indicator)' : 'transparent',
              color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <Icon name={item.icon} size={26} />
          </div>
          <span
            className="truncate max-w-full px-0.5"
            style={{
              fontSize: 12,
              fontWeight: isSelected ? 700 : 500,
              letterSpacing: '0.02em',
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

