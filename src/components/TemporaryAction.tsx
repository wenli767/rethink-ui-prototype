import { useEffect, useState } from 'react';
import { useApp } from '../store/useAppState';

export function TemporaryAction({ app, allow, compact = false }: {
  app: number; allow: boolean; compact?: boolean;
}) {
  const { state, updateState, openOverlay, closeTopOverlay } = useApp();
  const name = state.apps.find(a => a.id === app)?.name;
  const allowUntil = state.temporaryAllows?.[app] ?? 0;
  const blockUntil = state.temporaryBlocks?.[app] ?? 0;
  const until = Math.max(allowUntil, blockUntil);
  const [, refresh] = useState(0);
  useEffect(() => {
    const delay = until - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => refresh(n => n + 1), delay);
    return () => window.clearTimeout(timer);
  }, [until]);
  if (!name) return null;
  const active = until > Date.now();
  const verb = allow ? 'Allow' : 'Block';
  const label = active ? (allowUntil > blockUntil ? 'Revoke' : 'Undo block') : verb + ' (15 min)';
  const expiry = new Date(until).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12:false});

  function apply(expires: number) {
    updateState(prev => ({
      ...prev,
      temporaryAllows: { ...prev.temporaryAllows, [app]: allow ? expires : 0 },
      temporaryBlocks: { ...prev.temporaryBlocks, [app]: allow ? 0 : expires },
    }));
  }

  function toggle() {
    if (active) return apply(0);
    openOverlay({
      type: 'dialog', title: verb + ' ' + name + ' for 15 minutes?',
      message: 'This affects all future simulated lookups for ' + name +
        ' across all domains. Past decisions stay unchanged. You can undo this at any time.',
      actions: [
        { label: 'Cancel', variant: 'neutral', onClick: closeTopOverlay },
        { label: 'Confirm ' + verb.toLowerCase(), variant: 'primary', onClick: () => {
          closeTopOverlay();
          apply(Date.now() + 15 * 60000);
        } },
      ],
    });
  }
  return (
    <button type="button" onClick={toggle} title={label + ' · ' + name}
      aria-label={label + ' · ' + name + (active ? ' · expires ' + expiry : '')}
      className={compact ? 'activity-action ' + (active ? 'undo' : allow ? 'allowed' : 'blocked')
        : 'min-h-12 px-3 rounded-full text-sm font-medium bg-[var(--surface-variant)] text-[var(--accent)]'}>
      <span className={compact ? 'activity-action-pill' : ''}>{label}</span>
      {active && <small className="block text-xs">Until {expiry}</small>}
    </button>
  );
}
