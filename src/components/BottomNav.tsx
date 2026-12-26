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
      height: 76,
      backgroundColor: 'var(--nav-bg)',
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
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
          className="flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer active:opacity-80"
          style={{ minWidth: 0 }}
        >
          <div
            className="flex items-center justify-center transition-colors"
            style={{
              width: 64,
              height: 32,
              borderRadius: 16,
              backgroundColor: isSelected ? 'var(--nav-indicator)' : 'transparent',
              color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <Icon name={item.icon} size={24} />
          </div>
          <span
            className="truncate max-w-full px-1"
            style={{
              fontSize: 12,
              fontWeight: isSelected ? 700 : 500,
              letterSpacing: '0.0417em',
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
