import React, { useState } from 'react';
import { useApp } from '../store/useAppState';
import { BottomSheet, AppAvatar } from '../components/Controls';
import { Icon } from '../components/Icon';
import { formatUptime } from '../store/scenarios';
import type { ProtectionMode } from '../types';

export const HomeModeSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, updateState, pushRoute, showToast } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const isLockdown = state.lockdown;
  const anyProxyEnabled =
    state.rpnActive ||
    state.profiles.some((p) => p.enabled) ||
    state.proxies.some((p) => p.enabled);
  const disabled = isLockdown || anyProxyEnabled;

  const modes: { id: ProtectionMode; title: string; desc: string }[] = [
    { id: 'dns', title: 'DNS', desc: 'Monitor, block, and encrypt DNS requests.' },
    { id: 'firewall', title: 'Firewall', desc: 'Monitor network activity and firewall any app or IP address.' },
    { id: 'combined', title: 'DNS + Firewall', desc: 'Run encrypted DNS and per-app firewall together.' },
  ];

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      showToast('Refresh complete');
    }, 900);
  };

  const handleWarningTap = () => {
    onClose();
    if (isLockdown) {
      showToast('Simulated Android VPN settings');
      return;
    }
    const onlyWg =
      !state.rpnActive &&
      state.profiles.some((p) => p.enabled) &&
      !state.proxies.some((p) => p.enabled);
    if (onlyWg) pushRoute({ name: 'wireguard' });
    else pushRoute({ name: 'proxySettings' });
  };

  return (
    <BottomSheet title="Protection modes" onClose={onClose}>
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {state.service === 'running'
            ? `Active · ${formatUptime(state.uptimeSeconds)}`
            : state.service === 'paused'
            ? 'Paused'
            : 'Inactive'}
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh"
          className="p-2 rounded-full cursor-pointer"
          style={{ color: 'var(--text-primary)' }}
        >
          <Icon
            name="ic_refresh_white"
            size={20}
            className={refreshing ? 'animate-rethink-spin' : ''}
          />
        </button>
      </div>

      {disabled && (
        <button
          type="button"
          onClick={handleWarningTap}
          className="w-full text-left rounded-xl p-3 mb-3 text-xs leading-relaxed cursor-pointer"
          style={{
            backgroundColor: 'var(--chip-neutral-bg)',
            color: 'var(--chip-neutral-text)',
          }}
        >
          {isLockdown ? (
            <>
              Cannot change modes when VPN is <i>lockdown</i>. Tap to <u>edit VPN settings</u>.
            </>
          ) : (
            <>
              Cannot change modes when proxies are in use. Tap to <u>edit proxy settings</u>.
            </>
          )}
        </button>
      )}

      <div className="flex flex-col gap-2">
        {modes.map((m) => {
          const selected = state.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                if (disabled) return;
                updateState((prev) => ({
                  ...prev,
                  mode: m.id,
                  dns: m.id === 'firewall' ? 'off' : prev.service === 'running' ? 'responding' : prev.dns,
                }));
                onClose();
              }}
              className="flex items-start gap-3 p-3.5 rounded-2xl text-left transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: selected ? 'var(--chip-bg-highlight)' : 'var(--surface-variant)',
                border: `1px solid ${selected ? 'var(--accent)' : 'transparent'}`,
              }}
            >
              <span
                className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                style={{
                  border: `2px solid ${selected ? 'var(--accent)' : 'var(--text-secondary)'}`,
                }}
              >
                {selected && (
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                  {m.title}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {m.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
};

export const FirewallAssistSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, pushRoute, openOverlay, closeTopOverlay, addOrUpdateRule, showToast } = useApp();

  const running = state.service === 'running';
  const blockedEvents = state.history.filter((e) => e.decision === 'blocked').slice(0, 12);

  return (
    <BottomSheet title="Firewall Assist" onClose={onClose}>
      {!running ? (
        <div className="py-8 text-center">
          <div className="flex justify-center mb-2" style={{ color: 'var(--text-secondary)' }}>
            <Icon name="ic_firewall_bubble" size={32} />
          </div>
          <div className="text-sm font-medium">Protection is inactive</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Start Rethink to inspect recent blocked attempts and quick fixes.
          </div>
        </div>
      ) : !state.logging ? (
        <div className="py-8 text-center">
          <div className="text-sm font-medium">Logging is disabled</div>
          <div className="text-xs mt-1 mb-4" style={{ color: 'var(--text-secondary)' }}>
            Enable logs in Settings to see recently blocked apps and domains.
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              pushRoute({ name: 'miscSettings' });
            }}
            className="px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Open Settings
          </button>
        </div>
      ) : blockedEvents.length === 0 ? (
        <div className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          No recent blocks recorded
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
            Recent blocked requests. Add a scoped exception only for the specific app and domain.
          </div>
          {blockedEvents.map((evt) => {
            const app = state.apps.find((a) => a.id === evt.app);
            return (
              <div
                key={evt.id}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ backgroundColor: 'var(--surface-variant)' }}
              >
                <AppAvatar name={app?.name ?? '?'} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{evt.host}</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {app?.name ?? `App ${evt.app}`} · {evt.reason}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openOverlay({
                      type: 'dialog',
                      title: 'Allow exception?',
                      message: `Create a scoped allow rule for ${app?.name ?? `App ${evt.app}`} → ${evt.host}? Other apps will remain blocked.`,
                      actions: [
                        { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                        {
                          label: 'Allow',
                          variant: 'primary',
                          onClick: () => {
                            addOrUpdateRule({
                              app: evt.app,
                              scope: 'domain',
                              match: evt.host,
                              action: 'allow',
                            });
                            closeTopOverlay();
                            showToast(`Allowed ${evt.host} for ${app?.name ?? 'app'}`);
                          },
                        },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--chip-positive-bg)',
                    color: 'var(--chip-positive-text)',
                  }}
                >
                  Allow
                </button>
              </div>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
};

export const LogIntervalSheet: React.FC<{
  intervalIndex: number;
  blocked: boolean;
  onClose: () => void;
}> = ({ intervalIndex, blocked, onClose }) => {
  const { state, pushRoute } = useApp();
  const minAgoEnd = Math.max(0, (143 - intervalIndex) * 10);
  const minAgoStart = minAgoEnd + 10;
  const matching = state.history.filter(
    (e) => e.minutesAgo >= minAgoEnd && e.minutesAgo < minAgoStart && (blocked ? e.decision === 'blocked' : e.decision === 'allowed')
  );

  return (
    <BottomSheet
      title={`${minAgoStart}–${minAgoEnd} min ago · ${blocked ? 'Blocked' : 'Allowed'}`}
      onClose={onClose}
    >
      {matching.length === 0 ? (
        <div className="py-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          No {blocked ? 'blocked' : 'allowed'} events in this 10-minute window.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {matching.map((evt) => {
            const app = state.apps.find((a) => a.id === evt.app);
            return (
              <button
                key={evt.id}
                type="button"
                onClick={() => {
                  onClose();
                  pushRoute({
                    name: 'networkLogs',
                    tab: evt.kind === 'dns' ? 'dns' : 'network',
                    appId: evt.app,
                  });
                }}
                className="flex items-center gap-3 p-3 rounded-xl text-left cursor-pointer"
                style={{ backgroundColor: 'var(--surface-variant)' }}
              >
                <AppAvatar name={app?.name ?? '?'} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{evt.host}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {app?.name ?? `App ${evt.app}`} · {evt.kind.toUpperCase()} · {evt.network}
                  </div>
                </div>
                <span className="text-[11px]" style={{ color: blocked ? 'var(--accent-bad)' : 'var(--accent)' }}>
                  {evt.decision}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
};
