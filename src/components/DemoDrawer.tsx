import React from 'react';
import { useApp } from '../store/useAppState';
import { SCENARIO_NAMES } from '../store/scenarios';
import { SettingsSwitch, SegmentedChip } from './Controls';
import { Icon } from './Icon';
import type { ConnectivityState, DnsHealthState, HandshakeState, PermissionState, ThemeMode } from '../types';

export const DemoDrawer: React.FC = () => {
  const {
    state,
    demoOpen,
    setDemoOpen,
    loadScenario,
    resetApp,
    updateState,
    simulateMatchingLookup,
    showToast,
  } = useApp();

  if (!demoOpen) return null;
  const displayMode = ['fullscreen', 'standalone', 'minimal-ui', 'browser'].find(mode =>
    window.matchMedia(`(display-mode: ${mode})`).matches) || 'unknown';

  const setField = <K extends keyof typeof state>(key: K, value: (typeof state)[K]) => {
    updateState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end animate-fade-in"
      style={{ backgroundColor: 'var(--scrim)' }}
      onClick={() => setDemoOpen(false)}
    >
      <aside
        className="w-full max-w-[360px] h-full flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--surface-container)',
          borderLeft: '1px solid var(--border-subtle)',
          boxShadow: '-8px 0 32px rgba(0,0,0,0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-4 py-3 shrink-0"
          style={{ borderBottom: '1px solid var(--divider)' }}
        >
          <div>
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Simulation Controls
            </div>
            <div className="text-[length:var(--type-caption-size)]" style={{ color: 'var(--text-secondary)' }}>
              Alt+D · Ctrl+Shift+D · Hold uptime 1s
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={resetApp}
              className="px-2.5 py-1 rounded-full text-[length:var(--type-caption-size)] font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              aria-label="Close simulation controls"
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Icon name="ic_cross" size={18} />
            </button>
          </div>
        </div>

        <div className="rethink-scroll p-4 space-y-5">
          <div className="text-xs" aria-label="Launch diagnostics" style={{ color: 'var(--text-secondary)' }}>
            Launch: {displayMode} · {window.innerWidth} × {window.innerHeight} CSS px · Text {Math.round((state.fontScale || 1) * 100)}%
          </div>
          {/* Active scenario + quick lookup simulator */}
          <div className="space-y-2">
            <div className="text-[length:var(--type-caption-size)] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
              Active: {state.scenarioName}
            </div>
            <button
              type="button"
              onClick={() => simulateMatchingLookup(1, 'ads.example')}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer text-left flex items-center justify-between"
              style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)', border: '1px solid var(--border-subtle)' }}
            >
              <span>Simulate lookup (Reader → ads.example)</span>
              <span className="font-mono-num">#{state.lastLookupCounter}</span>
            </button>
          </div>

          {/* Scenarios grid */}
          <div className="space-y-2">
            <div className="text-[length:var(--type-caption-size)] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Scenarios ({SCENARIO_NAMES.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SCENARIO_NAMES.map((name) => {
                const active = state.scenarioName === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      loadScenario(name);
                      setDemoOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-full text-[length:var(--type-caption-size)] font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--surface-variant)',
                      color: active ? 'var(--text-on-primary)' : 'var(--text-primary)',
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {Object.entries(state.rpnConnections).map(([id, status]) => (
            <label key={id} className="flex justify-between items-center">
              RPN {id}
              <select className="bg-[var(--surface-container)]" value={status}
                onChange={event => setField('rpnConnections', {
                  ...state.rpnConnections,
                  [id]: event.target.value as typeof status,
                })}>
                <option>active</option><option>idle</option><option>failing</option>
              </select>
            </label>
          ))}

          {/* Appearance */}
          <div className="space-y-2">
            <div className="text-[length:var(--type-caption-size)] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Appearance
            </div>
            <div className="flex gap-1.5">
              {(['dark', 'light', 'black'] as ThemeMode[]).map((t) => (
                <SegmentedChip
                  key={t}
                  label={t}
                  selected={state.theme === t}
                  onClick={() => setField('theme', t)}
                />
              ))}
            </div>
            <div className="flex gap-1.5 pt-1">
              {[0.9, 1, 1.15, 1.3].map((sc) => (
                <SegmentedChip
                  key={sc}
                  label={`${Math.round(sc * 100)}%`}
                  selected={Math.abs((state.fontScale || 1) - sc) < 0.02}
                  onClick={() => setField('fontScale', sc)}
                />
              ))}
            </div>
          </div>

          {/* Health & Network State */}
          <div className="space-y-2.5">
            <div className="text-[length:var(--type-caption-size)] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Network &amp; Health
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>Connectivity</span>
              <div className="flex gap-1">
                {(['online', 'offline'] as ConnectivityState[]).map((c) => (
                  <SegmentedChip key={c} label={c} selected={state.connectivity === c} onClick={() => setField('connectivity', c)} />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>DNS</span>
              <div className="flex flex-wrap gap-1 justify-end">
                {(['responding', 'timeout', 'unknown', 'off'] as DnsHealthState[]).map((d) => (
                  <SegmentedChip key={d} label={d} selected={state.dns === d} onClick={() => setField('dns', d)} />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>Handshake</span>
              <div className="flex flex-wrap gap-1 justify-end">
                {(['recent', 'stale', 'failed', 'none'] as HandshakeState[]).map((h) => (
                  <SegmentedChip key={h} label={h} selected={state.handshake === h} onClick={() => setField('handshake', h)} />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>VPN Permission</span>
              <div className="flex gap-1">
                {(['granted', 'denied', 'ask'] as PermissionState[]).map((p) => (
                  <SegmentedChip key={p} label={p} selected={state.permission === p} onClick={() => setField('permission', p)} />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>Local Net Perm</span>
              <div className="flex gap-1">
                {(['granted', 'denied', 'ask'] as PermissionState[]).map((p) => (
                  <SegmentedChip
                    key={p}
                    label={p}
                    selected={state.localNetworkPermission === p}
                    onClick={() => setField('localNetworkPermission', p)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Flags */}
          <div className="space-y-2.5">
            <div className="text-[length:var(--type-caption-size)] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              System Flags
            </div>
            {(
              [
                ['accessibilityEnabled', 'Accessibility service enabled'],
                ['batteryOptimized', 'Battery optimization active'],
                ['alwaysOn', 'Always-on for Rethink'],
                ['otherAlwaysOn', 'Other Always-on VPN conflict'],
                ['lockdown', 'Lockdown (block without VPN)'],
                ['privateDnsActive', 'System Private DNS active'],
                ['canRethinkBlockItself', 'Can Rethink block itself'],
                ['orbotInstalled', 'Orbot app installed'],
                ['orbotRunning', 'Orbot daemon running'],
                ['logging', 'Logging enabled'],
                ['debug', 'Debug mode (shows Advanced)'],
                ['alpha', 'Alpha channel (α / gates RPN)'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-2 text-xs">
                <span style={{ color: 'var(--text-primary)' }}>{label}</span>
                <SettingsSwitch
                  checked={Boolean(state[key])}
                  onChange={(next) => {
                    setField(key, next);
                    showToast(`${label}: ${next ? 'ON' : 'OFF'}`);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};

