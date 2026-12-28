import React from 'react';
import type { RootTab } from '../types';
import { Icon } from './Icon';

const ITEMS: { id: RootTab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'ic_home_black_24dp' },
  { id: 'stats', label: 'Stats', icon: 'ic_statistics' },
  { id: 'rpn', label: 'RPN', icon: 'ic_rethink_plus_sparkle' },
  { id: 'configure', label: 'Configure', icon: 'ic_settings' },
  { id: 'about', label: 'About', icon: 'ic_about' },
];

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
            <Icon name={item.icon} size={26} />
          </div>
          <span
            className="type-label truncate max-w-full px-0.5"
            style={{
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

