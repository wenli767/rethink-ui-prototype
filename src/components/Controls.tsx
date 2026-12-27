import React from 'react';
import { Icon } from './Icon';

export const AppTopBar: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: React.ReactNode;
}> = ({ title, subtitle, onBack, actions }) => (
  <header
    className="flex items-center gap-2 px-3 shrink-0"
    style={{
      minHeight: 56,
      backgroundColor: 'var(--bg)',
      borderBottom: '1px solid var(--border-subtle)',
    }}
  >
    {onBack && (
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className="flex items-center justify-center rounded-full p-2 cursor-pointer active:opacity-70"
        style={{ color: 'var(--text-primary)' }}
      >
        <Icon name="ic_arrow_back" size={22} />
      </button>
    )}
    <div className="min-w-0 flex-1 px-1">
      <div
        className="truncate font-medium"
        style={{ fontSize: 18, color: 'var(--text-primary)' }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          className="truncate"
          style={{ fontSize: 12, color: 'var(--text-secondary)' }}
        >
          {subtitle}
        </div>
      )}
    </div>
    {actions && <div className="flex items-center gap-1">{actions}</div>}
  </header>
);

export const SettingsCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  radius?: number;
  paddingVertical?: number;
  marginHorizontal?: number;
  border?: string;
}> = ({
  children,
  className = '',
  radius = 11,
  paddingVertical = 4,
  marginHorizontal = 12,
  border,
}) => (
  <div
    className={`overflow-hidden ${className}`}
    style={{
      backgroundColor: 'var(--surface-container)',
      borderRadius: radius,
      marginLeft: marginHorizontal,
      marginRight: marginHorizontal,
      paddingTop: paddingVertical,
      paddingBottom: paddingVertical,
      border: border ?? undefined,
      boxShadow: 'var(--card-shadow)',
    }}
  >
    {children}
  </div>
);

export const GroupLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    className="font-medium"
    style={{
      paddingLeft: 68,
      paddingTop: 22,
      paddingBottom: 14,
      fontSize: 15,
      color: 'var(--accent)',
    }}
  >
    {children}
  </div>
);

export const SettingsSwitch: React.FC<{
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
}> = ({ checked, disabled, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={(e) => {
      e.stopPropagation();
      if (!disabled) onChange(!checked);
    }}
    className="relative inline-flex items-center shrink-0 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
    style={{
      width: 58,
      height: 36,
      borderRadius: 16,
      backgroundColor: checked ? 'var(--accent)' : 'var(--switch-track-off)',
      border: checked ? '2px solid var(--accent)' : '2px solid var(--switch-thumb-off)',
      padding: 2,
    }}
  >
    <span
      className="block rounded-full transition-transform"
      style={{
        width: checked ? 24 : 16,
        height: checked ? 24 : 16,
        backgroundColor: checked ? 'var(--text-on-primary)' : 'var(--switch-thumb-off)',
        transform: checked ? 'translateX(25px)' : 'translateX(4px)',
      }}
    />
  </button>
);

export const SettingsRow: React.FC<{
  icon?: string;
  title: string;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  badge?: string;
  rowClassName?: string;
  titleStyle?: React.CSSProperties;
  descriptionStyle?: React.CSSProperties;
  textContainerClassName?: string;
  chevronClassName?: string;
  badgeTop?: boolean;
}> = ({
  icon,
  title,
  description,
  trailing,
  chevron,
  disabled,
  onClick,
  badge,
  rowClassName,
  titleStyle,
  descriptionStyle,
  textContainerClassName,
  chevronClassName,
  badgeTop,
}) => {
  const interactive = Boolean(onClick) && !disabled;
  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={`flex items-center gap-4 ${rowClassName ?? 'px-4 py-[23px]'} transition-opacity ${
        interactive ? 'cursor-pointer active:opacity-75' : ''
      } ${disabled ? 'opacity-50' : ''}`}
      style={{ minHeight: 58 }}
    >
      {icon && (
        <span style={{ color: 'var(--text-secondary)' }} className="shrink-0 flex items-center">
          <Icon name={icon} size={24} />
        </span>
      )}
      <div className={`min-w-0 flex-1 ${textContainerClassName ?? 'pr-1'}`}>
        <div className={`flex ${badgeTop ? 'items-start' : 'items-center'} gap-2.5`}>
          <span
            className="font-semibold leading-snug min-w-0"
            style={{ fontSize: 17, color: 'var(--text-primary)', ...titleStyle }}
          >
            {title}
          </span>
          {badge && (
            <span
              className={`shrink-0 text-[10px] font-bold px-1.5 py-[2px] rounded-[4px] uppercase tracking-wide ${
                badgeTop ? 'mt-0.5' : ''
              }`}
              style={
                badge === 'NEW'
                  ? { backgroundColor: 'var(--accent-bad)', color: '#14080b' }
                  : { backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)' }
              }
            >
              {badge}
            </span>
          )}
        </div>
        {description && (
          <div
            className="mt-1 leading-snug"
            style={{ fontSize: 15, lineHeight: 1.42, color: 'var(--text-secondary)', ...descriptionStyle }}
          >
            {description}
          </div>
        )}
      </div>
      {trailing}
      {chevron && (
        <span style={{ color: 'var(--text-secondary)' }} className={`shrink-0 ${chevronClassName ?? ''}`}>
          <Icon name="ic_right_arrow_white" size={24} />
        </span>
      )}
    </div>
  );
};

export const BottomSheet: React.FC<{
  fullHeight?: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, onClose, children, fullHeight }) => (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center animate-fade-in"
    style={{ backgroundColor: 'var(--scrim)' }}
    data-dismiss-layer
    onClick={onClose}
  >
    <div
      role="dialog" aria-modal="true"
      className={`w-full max-w-[600px] flex flex-col overflow-hidden animate-sheet-up ${fullHeight ? 'h-full' : 'max-h-[94vh]'}`}
      style={{
        backgroundColor: 'var(--surface-container)',
        borderTopLeftRadius: fullHeight ? 0 : 20,
        borderTopRightRadius: fullHeight ? 0 : 20,
        borderTop: '1px solid var(--border-subtle)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex justify-center pt-2.5 pb-1 shrink-0">
        <div
          className="rounded-full"
          style={{ width: 36, height: 4, backgroundColor: 'var(--border)' }}
        />
      </div>
      {title && (
        <div
          className="px-5 pt-2 pb-3 font-medium shrink-0"
          style={{ fontSize: 18, color: 'var(--text-primary)' }}
        >
          {title}
        </div>
      )}
      <div className="rethink-scroll px-4 pb-6">{children}</div>
    </div>
  </div>
);

export const ModalDialog: React.FC<{
  title: string;
  message: string;
  dismissible?: boolean;
  onDismiss: () => void;
  actions: { label: string; variant?: 'primary' | 'danger' | 'neutral'; onClick: () => void }[];
}> = ({ title, message, dismissible = true, onDismiss, actions }) => (
  <div
    className="fixed inset-0 z-[60] flex items-center justify-center p-6 animate-fade-in"
    style={{ backgroundColor: 'var(--scrim)' }}
    data-dismiss-layer
    onClick={() => dismissible && onDismiss()}
  >
    <div
      role="dialog"
      aria-modal="true"
      className="w-full max-w-[340px] rounded-[24px] p-5"
      style={{
        backgroundColor: 'var(--surface-variant)',
        color: 'var(--text-primary)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="font-medium mb-2" style={{ fontSize: 18 }}>
        {title}
      </div>
      <div
        className="whitespace-pre-line mb-5 leading-relaxed"
        style={{ fontSize: 14, color: 'var(--text-secondary)' }}
      >
        {message}
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {actions.map((a, idx) => (
          <button
            key={idx}
            type="button"
            onClick={a.onClick}
            className="px-4 py-2 rounded-full text-sm font-medium cursor-pointer active:opacity-80"
            style={{
              backgroundColor:
                a.variant === 'primary'
                  ? 'var(--accent)'
                  : a.variant === 'danger'
                  ? 'var(--chip-negative-bg)'
                  : 'transparent',
              color:
                a.variant === 'primary'
                  ? 'var(--text-on-primary)'
                  : a.variant === 'danger'
                  ? 'var(--accent-bad)'
                  : 'var(--accent)',
            }}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  </div>
);

export const SegmentedChip: React.FC<{
  label: string;
  selected: boolean;
  onClick: () => void;
}> = ({ label, selected, onClick }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors"
    style={{
      backgroundColor: selected ? 'var(--chip-bg-highlight)' : 'transparent',
      color: selected ? 'var(--accent)' : 'var(--text-secondary)',
      border: `1px solid ${selected ? 'var(--accent)' : 'var(--border-subtle)'}`,
    }}
  >
    {label}
  </button>
);

export const ToastOverlay: React.FC<{ messages: { id: number; text: string }[] }> = ({ messages }) => {
  if (messages.length === 0) return null;
  const latest = messages[messages.length - 1];
  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 z-[80] pointer-events-none px-4 py-2.5 rounded-full text-xs font-medium shadow-lg animate-fade-in"
      style={{
        bottom: 92,
        backgroundColor: 'var(--text-primary)',
        color: 'var(--bg)',
        maxWidth: '88vw',
      }}
    >
      {latest.text}
    </div>
  );
};

export const AppAvatar: React.FC<{ name: string; size?: number; muted?: boolean }> = ({
  name,
  size = 36,
  muted,
}) => {
  const palette = ['#42C8DA', '#63ADF0', '#A994DC', '#5DD49B', '#E0AD46', '#F57D92', '#6FA6D8', '#ECC062'];
  const code = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const bg = muted ? 'var(--surface-variant)' : palette[code % palette.length];
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-semibold select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: muted ? bg : `${bg}28`,
        color: muted ? 'var(--text-secondary)' : bg,
        fontSize: Math.max(11, Math.round(size * 0.42)),
        border: `1px solid ${muted ? 'var(--border-subtle)' : `${bg}55`}`,
      }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

