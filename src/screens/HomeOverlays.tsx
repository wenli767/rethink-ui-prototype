import React, { useMemo, useState } from 'react';
import { useApp } from '../store/useAppState';
import { BottomSheet, AppAvatar } from '../components/Controls';
import { Icon } from '../components/Icon';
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

  const modes: { id: ProtectionMode; title: string; desc: string; icon: string; color: string }[] = [
    {
      id: 'dns',
      title: 'DNS (battery saver)',
      desc: 'Monitor, block, and encrypt DNS requests.',
      icon: 'dns_home_screen',
      color: '#4ade80',
    },
    {
      id: 'firewall',
      title: 'Firewall',
      desc: 'Monitor network activity and firewall any app or IP address.',
      icon: 'firewall_home_screen',
      color: '#e0ad46',
    },
    {
      id: 'combined',
      title: 'DNS and Firewall (default)',
      desc: 'All of the above + bypass Internet censorship.',
      icon: 'ic_firewall_wifi_on',
      color: '#f57d92',
    },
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
    <BottomSheet onClose={onClose}>
      <div className="relative flex items-center justify-center mb-4 pt-1">
        <div
          className="font-medium text-center"
          style={{ fontSize: 18, color: 'var(--text-secondary)' }}
        >
          Choose mode
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh"
          className="absolute right-0 p-2 rounded-full cursor-pointer active:opacity-70"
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
          className="w-full flex items-start gap-3 text-left py-2 px-1 mb-4 text-sm leading-snug cursor-pointer active:opacity-80"
          style={{ color: 'var(--text-primary)' }}
        >
          <span
            className="shrink-0 mt-0.5 flex items-center justify-center rounded-full"
            style={{
              width: 22,
              height: 22,
              border: '2px solid var(--text-primary)',
            }}
          >
            <span
              className="block w-full h-[2px] -rotate-45"
              style={{ backgroundColor: 'var(--text-primary)' }}
            />
          </span>
          <span>
            {isLockdown ? (
              <>
                Cannot change modes when VPN is <i>lockdown</i>. Tap to <u>edit VPN settings</u>.
              </>
            ) : (
              <>
                Cannot change modes when proxies are in use. Tap to <u>edit proxy settings</u>.
              </>
            )}
          </span>
        </button>
      )}

      <div className="flex flex-col gap-1">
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
              className="flex items-center gap-4 px-2 py-3.5 rounded-xl text-left transition-opacity cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span className="shrink-0 flex items-center" style={{ color: m.color }}>
                <Icon name={m.icon} size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {m.title}
                </div>
                <div className="text-[13px] mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  {m.desc}
                </div>
              </div>
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                style={{
                  border: `2px solid ${selected ? 'var(--text-primary)' : 'var(--text-secondary)'}`,
                }}
              >
                {selected && (
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--text-primary)' }} />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
};

export const FirewallAssistSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, pushRoute, openOverlay, closeTopOverlay, addOrUpdateRule, showToast } = useApp();
  const [tab, setTab] = useState<'apps' | 'domains'>('apps');
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const running = state.service === 'running';
  const blockedEvents = useMemo(
    () => state.history.filter((e) => e.decision === 'blocked'),
    [state.history]
  );

  const blockedApps = useMemo(() => {
    const map = new Map<number, { appId: number; name: string; reason: string; minutesAgo: number }>();
    for (const evt of blockedEvents) {
      if (!map.has(evt.app)) {
        const app = state.apps.find((a) => a.id === evt.app);
        map.set(evt.app, {
          appId: evt.app,
          name: app?.name ?? `App ${evt.app}`,
          reason: evt.reason,
          minutesAgo: evt.minutesAgo,
        });
      }
    }
    return Array.from(map.values());
  }, [blockedEvents, state.apps]);

  const blockedDomains = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map<string, { host: string; appId: number; appName: string; reason: string; minutesAgo: number }>();
    for (const evt of blockedEvents) {
      const appName = state.apps.find((a) => a.id === evt.app)?.name ?? `App ${evt.app}`;
      if (q && !evt.host.toLowerCase().includes(q) && !appName.toLowerCase().includes(q)) continue;
      if (!map.has(evt.host)) {
        map.set(evt.host, {
          host: evt.host,
          appId: evt.app,
          appName,
          reason: evt.reason,
          minutesAgo: evt.minutesAgo,
        });
      }
    }
    return Array.from(map.values());
  }, [blockedEvents, state.apps, search]);

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      showToast('Refreshed recent blocks');
    }, 600);
  };

  return (
    <BottomSheet onClose={onClose}>
      {/* Header matching blocked-apps.webp / blocked-domains.webp */}
      <div className="flex items-center gap-3 mb-4 pt-1">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          <Icon name="ic_firewall_bubble" size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[19px] font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
            Recently Blocked
          </div>
          <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            Last 24 hours
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh"
          className="p-2 rounded-full cursor-pointer active:opacity-70"
          style={{ color: 'var(--text-primary)' }}
        >
          <Icon name="ic_refresh_white" size={20} className={refreshing ? 'animate-rethink-spin' : ''} />
        </button>
      </div>

      {!running ? (
        <div className="py-8 text-center">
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
      ) : (
        <>
          {/* Joined pill toggle: Apps (N) | Domains (N) */}
          <div
            className="flex items-stretch overflow-hidden rounded-full mb-3"
            style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface-variant)' }}
          >
            <button
              type="button"
              onClick={() => setTab('apps')}
              className="flex-1 py-2.5 text-[14px] font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: tab === 'apps' ? 'var(--accent)' : 'transparent',
                color: tab === 'apps' ? 'var(--text-on-primary)' : 'var(--text-primary)',
              }}
            >
              Apps ({blockedApps.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('domains')}
              className="flex-1 py-2.5 text-[14px] font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: tab === 'domains' ? 'var(--accent)' : 'transparent',
                color: tab === 'domains' ? 'var(--text-on-primary)' : 'var(--text-primary)',
              }}
            >
              Domains ({blockedDomains.length})
            </button>
          </div>

          <div
            className="rounded-2xl p-2"
            style={{
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {tab === 'domains' && (
              <div
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl mb-2"
                style={{ backgroundColor: 'var(--surface-variant)' }}
              >
                <Icon name="ic_search" size={18} color="var(--text-secondary)" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter domains or apps"
                  className="flex-1 bg-transparent text-[14px] outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>
            )}

            {tab === 'apps' ? (
              blockedApps.length === 0 ? (
                <div className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                  No recently blocked apps
                </div>
              ) : (
                blockedApps.map((item, idx) => (
                  <div
                    key={item.appId}
                    className="flex items-center gap-3 px-2 py-3"
                    style={{ borderTop: idx > 0 ? '1px solid var(--divider)' : 'none' }}
                  >
                    <AppAvatar name={item.name} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.name}
                      </div>
                      <div className="text-[12px] truncate" style={{ color: 'var(--text-secondary)' }}>
                        {item.reason} · {item.minutesAgo}m ago
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openOverlay({
                          type: 'dialog',
                          title: 'Allow app temporarily?',
                          message: `Allow ${item.name} for 15 minutes?`,
                          actions: [
                            { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                            {
                              label: 'Allow',
                              variant: 'primary',
                              onClick: () => {
                                addOrUpdateRule({
                                  app: item.appId,
                                  scope: 'wifi',
                                  action: 'allow',
                                });
                                closeTopOverlay();
                                showToast(`Allowed ${item.name} for 15 min`);
                              },
                            },
                          ],
                        })
                      }
                      className="px-3.5 py-2 rounded-full text-[12px] font-medium cursor-pointer shrink-0 active:opacity-80"
                      style={{
                        backgroundColor: 'var(--chip-positive-bg)',
                        color: 'var(--chip-positive-text)',
                      }}
                    >
                      Allow (15 min)
                    </button>
                  </div>
                ))
              )
            ) : blockedDomains.length === 0 ? (
              <div className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                No matching blocked domains
              </div>
            ) : (
              blockedDomains.map((item, idx) => (
                <div
                  key={item.host}
                  className="flex items-center gap-3 px-2 py-3"
                  style={{ borderTop: idx > 0 ? '1px solid var(--divider)' : 'none' }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.host}
                    </div>
                    <div className="text-[12px] truncate">
                      <span style={{ color: 'var(--accent)' }}>{item.appName}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {' '}· {item.reason} · {item.minutesAgo}m ago
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openOverlay({
                        type: 'dialog',
                        title: 'Trust domain?',
                        message: `Create a scoped allow rule for ${item.appName} → ${item.host}?`,
                        actions: [
                          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                          {
                            label: 'Trust',
                            variant: 'primary',
                            onClick: () => {
                              addOrUpdateRule({
                                app: item.appId,
                                scope: 'domain',
                                match: item.host,
                                action: 'allow',
                              });
                              closeTopOverlay();
                              showToast(`Trusted ${item.host} for ${item.appName}`);
                            },
                          },
                        ],
                      })
                    }
                    className="px-4 py-2 rounded-full text-[12px] font-medium cursor-pointer shrink-0 active:opacity-80"
                    style={{
                      backgroundColor: 'var(--chip-positive-bg)',
                      color: 'var(--chip-positive-text)',
                    }}
                  >
                    Trust
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </BottomSheet>
  );
};

export const LogIntervalSheet: React.FC<{
  intervalIndex: number;
  blocked: boolean;
  onClose: () => void;
}> = ({ intervalIndex, blocked: _initialBlocked, onClose }) => {
  const { state, pushRoute } = useApp();
  const [windowMode, setWindowMode] = useState<'10m' | '1h' | '24h'>('10m');
  const [expandedApp, setExpandedApp] = useState<number | null>(null);

  const minAgoEnd = Math.max(0, (143 - intervalIndex) * 10);
  const windowSpan = windowMode === '10m' ? 10 : windowMode === '1h' ? 60 : 1440;
  const minAgoStart = minAgoEnd + windowSpan;

  const matching = useMemo(
    () => state.history.filter((e) => e.minutesAgo >= minAgoEnd && e.minutesAgo < minAgoStart),
    [state.history, minAgoEnd, minAgoStart]
  );

  const allowedTotal = matching.filter((e) => e.decision === 'allowed').length;
  const blockedTotal = matching.filter((e) => e.decision === 'blocked').length;

  const groupedByApp = useMemo(() => {
    const map = new Map<
      number,
      { appId: number; name: string; count: number; allowed: number; blocked: number; events: typeof matching }
    >();
    for (const evt of matching) {
      const app = state.apps.find((a) => a.id === evt.app);
      const cur = map.get(evt.app) ?? {
        appId: evt.app,
        name: app?.name ?? `App ${evt.app}`,
        count: 0,
        allowed: 0,
        blocked: 0,
        events: [],
      };
      cur.count += 1;
      if (evt.decision === 'blocked') cur.blocked += 1;
      else cur.allowed += 1;
      cur.events.push(evt);
      map.set(evt.app, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [matching, state.apps]);

  return (
    <BottomSheet onClose={onClose}>
      <div className="text-[13px] mb-3 px-1 font-medium" style={{ color: 'var(--text-secondary)' }}>
        {windowMode === '24h'
          ? 'Last 24 hours'
          : `${minAgoStart}m – ${minAgoEnd}m ago`}
      </div>

      {/* Joined pill-ended 3-segment bar matching home-interval.webp */}
      <div
        className="flex items-stretch overflow-hidden rounded-full mb-4"
        style={{
          border: '1px solid color-mix(in srgb, var(--accent) 45%, transparent)',
          backgroundColor: 'rgba(91, 192, 248, 0.08)',
        }}
      >
        {(
          [
            { id: '10m', label: '10 min' },
            { id: '1h', label: '1 hr' },
            { id: '24h', label: '24 hr' },
          ] as const
        ).map((seg, idx) => {
          const active = windowMode === seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              onClick={() => setWindowMode(seg.id)}
              className="flex-1 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
              style={{
                borderLeft: idx > 0 ? '1px solid color-mix(in srgb, var(--accent) 30%, transparent)' : 'none',
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--text-on-primary)' : 'var(--text-primary)',
              }}
            >
              {seg.label}
            </button>
          );
        })}
      </div>

      {/* Two equal summary boxes */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div
          className="rounded-2xl py-3 px-4 text-center"
          style={{
            backgroundColor: 'rgba(91, 192, 248, 0.08)',
            border: '1px solid color-mix(in srgb, var(--accent) 45%, transparent)',
          }}
        >
          <div className="font-mono-num text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {allowedTotal}
          </div>
          <div className="text-[11px] uppercase tracking-wider mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Allowed
          </div>
        </div>
        <div
          className="rounded-2xl py-3 px-4 text-center"
          style={{
            backgroundColor: 'rgba(91, 192, 248, 0.08)',
            border: '1px solid color-mix(in srgb, var(--accent) 45%, transparent)',
          }}
        >
          <div className="font-mono-num text-xl font-bold" style={{ color: 'var(--accent-bad)' }}>
            {blockedTotal}
          </div>
          <div className="text-[11px] uppercase tracking-wider mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Blocked
          </div>
        </div>
      </div>

      {groupedByApp.length === 0 ? (
        <div className="py-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          No activity recorded in this window.
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {groupedByApp.map((group) => {
            const expanded = expandedApp === group.appId;
            return (
              <div
                key={group.appId}
                className="rounded-xl overflow-hidden"
                style={{ backgroundColor: 'var(--surface-variant)' }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedApp(expanded ? null : group.appId)}
                  className="w-full flex items-center gap-3 p-3 text-left cursor-pointer"
                >
                  <AppAvatar name={group.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {group.name}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {group.count} connections
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono-num">
                    <span style={{ color: 'var(--accent)' }}>{group.allowed}</span>
                    <span style={{ color: 'var(--accent-bad)' }}>{group.blocked}</span>
                  </div>
                  <Icon name="ic_arrow_down_small" size={16} color="var(--text-secondary)" />
                </button>
                {expanded && (
                  <div className="px-3 pb-3 space-y-1.5" style={{ borderTop: '1px solid var(--divider)' }}>
                    {group.events.slice(0, 5).map((evt) => (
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
                        className="w-full flex items-center justify-between py-1.5 text-left text-xs cursor-pointer"
                      >
                        <span className="truncate font-mono-num pr-2" style={{ color: 'var(--text-primary)' }}>
                          {evt.host}
                        </span>
                        <span
                          className="shrink-0"
                          style={{ color: evt.decision === 'blocked' ? 'var(--accent-bad)' : 'var(--accent)' }}
                        >
                          {evt.decision}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
};
