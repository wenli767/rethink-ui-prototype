import React, { useMemo, useState } from 'react';
import { useApp } from '../store/useAppState';
import { AppTopBar, BottomSheet } from '../components/Controls';
import { AppIconBadge } from '../components/AppBadge';
import { Icon } from '../components/Icon';
import { formatUptime } from '../store/scenarios';
import type { ProtectionMode, RuleRecord } from '../types';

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
      icon: 'ic_dns_firewall',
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
    <BottomSheet label="Choose mode" onClose={onClose}>
      <div className="relative flex items-center justify-center mb-4 pt-1">
        <div
          className="font-medium text-center"
          style={{ fontSize: 'var(--type-page-size)', color: 'var(--text-secondary)' }}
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
              disabled={disabled} aria-pressed={selected} style={{ opacity: disabled && !selected ? .45 : 1 }}
              onClick={() => {
                if (disabled) return;
                updateState((prev) => ({
                  ...prev,
                  mode: m.id,
                  dns: m.id === 'firewall' ? 'off' : prev.service === 'running' ? 'responding' : prev.dns,
                }));
                onClose();
              }}
              className="flex items-center gap-4 px-2 py-3.5 rounded-xl text-left transition-opacity cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="shrink-0 flex items-center" style={{ color: m.color }}>
                <Icon name={m.icon} size={22} />
              </span>
              <div className="min-w-0 flex-1 max-w-[245px]">
                <div className="text-[length:var(--type-primary-action-size)] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {m.title}
                </div>
                <div className="text-[length:var(--type-row-size)] mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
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
      {state.service === 'running' && <p className="mx-4 mt-3 mb-5 text-center text-sm text-[var(--text-secondary)]">
        (active {formatUptime(state.uptimeSeconds)} · {state.network.ip} · Wi-Fi · mtu: {state.profiles.find(p => p.enabled)?.mtu ?? 1280})
      </p>}
    </BottomSheet>
  );
};

export const FirewallAssistScreen: React.FC<{ initialTab?: 'apps' | 'domains' }> = ({ initialTab = 'apps' }) => {
  const { state, pushRoute, handleBack, updateState, showToast } = useApp();
  const [tab, setTab] = useState<'apps' | 'domains'>(initialTab);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const running = state.service === 'running';
  const [undo, setUndo] = useState<Record<string, RuleRecord | null>>({});
  const [now, setNow] = useState(Date.now);
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const elapsed = Math.max(0, Math.floor((now - (state.scenarioStartedAt ?? now)) / 60000));
  const blockedEvents = useMemo(
    () => state.history.filter(e => e.decision === 'blocked' && e.minutesAgo + elapsed < 15)
      .sort((a,b) => a.minutesAgo - b.minutesAgo),
    [state.history, elapsed]
  );
  const temporary = (app: number) => (state.temporaryAllows?.[app] ?? 0) > now;
  const toggleAllow = (app: number) => {
    const expires = temporary(app) ? 0 : Date.now() + 15 * 60000;
    updateState(prev => ({ ...prev, temporaryAllows: { ...prev.temporaryAllows, [app]: expires }, temporaryBlocks: { ...prev.temporaryBlocks, [app]: 0 } }));
  };
  const trust = (app: number | null, host: string) => {
    const key = JSON.stringify([app, host]);
    const matches = (rule: RuleRecord) => rule.app === app && rule.scope === 'domain' && rule.match === host;
    const existing = state.rules.find(matches);
    const nextUndo = { ...undo };
    let replacement: RuleRecord | null;
    if (key in undo) {
      replacement = undo[key];
      delete nextUndo[key];
    } else {
      nextUndo[key] = existing ?? null;
      replacement = { id: existing?.id ?? 'assist-' + key, app, scope: 'domain', match: host, action: 'allow' };
    }
    setUndo(nextUndo);
    updateState(prev => ({
      ...prev, rules: [...(replacement ? [replacement] : []), ...prev.rules.filter(rule => !matches(rule))],
    }));
  };

  const formatBlockSource = (hasDns: boolean, hasFirewall: boolean, reason: string) => {
    if (hasDns && hasFirewall) return 'Firewall · DNS';
    if (hasDns) return 'DNS';
    if (hasFirewall) return 'Firewall';
    return reason || 'Firewall';
  };

  const formatRelTime = (minutesAgo: number) => {
    const mins = Math.max(0, Math.floor(minutesAgo));
    if (mins < 1) return 'Just now';
    return `${mins} min ago`;
  };

  const blockedApps = useMemo(() => {
    const map = new Map<
      number,
      {
        appId: number;
        name: string;
        count: number;
        hasDns: boolean;
        hasFirewall: boolean;
        reason: string;
        minutesAgo: number;
      }
    >();
    for (const evt of blockedEvents) {
      const existing = map.get(evt.app);
      const isDns = evt.kind === 'dns';
      if (!existing) {
        const app = state.apps.find((a) => a.id === evt.app);
        map.set(evt.app, {
          appId: evt.app,
          name: app?.name ?? `App ${evt.app}`,
          count: 1,
          hasDns: isDns,
          hasFirewall: !isDns,
          reason: evt.reason,
          minutesAgo: evt.minutesAgo,
        });
      } else {
        existing.count += 1;
        if (isDns) existing.hasDns = true;
        else existing.hasFirewall = true;
        if (evt.minutesAgo < existing.minutesAgo) existing.minutesAgo = evt.minutesAgo;
      }
    }
    for (const app of state.apps) {
      if ((state.temporaryAllows?.[app.id] ?? 0) > now && !map.has(app.id)) {
        map.set(app.id, {
          appId: app.id,
          name: app.name,
          count: 1,
          hasDns: false,
          hasFirewall: true,
          reason: 'Temporary allow',
          minutesAgo: 0,
        });
      }
    }
    return Array.from(map.values());
  }, [blockedEvents, state.apps, state.temporaryAllows, now]);

  const allBlockedDomains = useMemo(() => {
    const map = new Map<
      string,
      {
        host: string;
        appId: number | null;
        appName: string;
        otherAppIds: Set<number>;
        count: number;
        hasDns: boolean;
        hasFirewall: boolean;
        reason: string;
        minutesAgo: number;
      }
    >();
    for (const evt of blockedEvents) {
      const appName = state.apps.find((a) => a.id === evt.app)?.name ?? `App ${evt.app}`;
      const rule = state.rules.find((r) => r.id === evt.reasonId && r.scope === 'domain');
      const appId = rule?.app === null ? null : evt.app;
      const key = appId === null ? JSON.stringify([null, evt.host]) : evt.host;
      const isDns = evt.kind === 'dns';
      const existing = map.get(key);
      if (!existing) {
        if (map.size < 25) {
          map.set(key, {
            host: evt.host,
            appId,
            appName,
            otherAppIds: new Set<number>(),
            count: 1,
            hasDns: isDns,
            hasFirewall: !isDns,
            reason: evt.reason,
            minutesAgo: evt.minutesAgo,
          });
        }
      } else {
        existing.count += 1;
        if (evt.app !== existing.appId && appId !== null) {
          existing.otherAppIds.add(evt.app);
        }
        if (isDns) existing.hasDns = true;
        else existing.hasFirewall = true;
        if (evt.minutesAgo < existing.minutesAgo) existing.minutesAgo = evt.minutesAgo;
      }
    }
    return Array.from(map.values()).map((entry) => ({
      ...entry,
      otherAppsCount: entry.otherAppIds.size,
    }));
  }, [blockedEvents, state.apps, state.rules]);

  const blockedDomains = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allBlockedDomains;
    return allBlockedDomains.filter(
      (item) =>
        item.host.toLowerCase().includes(q) ||
        item.appName.toLowerCase().includes(q)
    );
  }, [allBlockedDomains, search]);

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      showToast('Refreshed recent blocks');
    }, 600);
  };

  return (
    <div className="flex flex-col h-full min-h-0" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Recently Blocked"
        subtitle={`${blockedApps.length} apps · ${allBlockedDomains.length} domains`}
        onBack={handleBack}
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh"
            className="flex items-center justify-center size-11 rounded-full cursor-pointer active:opacity-70"
            style={{ color: 'var(--text-primary)' }}
          >
            <Icon name="ic_refresh_white" size={20} className={refreshing ? 'animate-rethink-spin' : ''} />
          </button>
        }
      />
      <div className="rethink-scroll flex-1 px-4 pt-3 pb-8">
      {!running ? (
        <div className="py-10 text-center">
          <div className="text-sm font-medium">Protection is inactive</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Start Rethink to inspect recent blocked attempts and quick fixes.
          </div>
        </div>
      ) : !state.logging ? (
        <div className="py-10 text-center">
          <div className="text-sm font-medium">Logging is disabled</div>
          <div className="text-xs mt-1 mb-4" style={{ color: 'var(--text-secondary)' }}>
            Enable logs in Settings to see recently blocked apps and domains.
          </div>
          <button
            type="button"
            onClick={() => pushRoute({ name: 'miscSettings' })}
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
            className="flex items-stretch overflow-hidden rounded-full mb-3 p-1 h-[52px]"
            style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface-variant)' }}
          >
            <button
              type="button"
              onClick={() => setTab('apps')}
              className="flex-1 rounded-full py-2 text-[length:var(--type-title-size)] font-medium cursor-pointer transition-colors"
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
              className="flex-1 rounded-full py-2 text-[length:var(--type-title-size)] font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: tab === 'domains' ? 'var(--accent)' : 'transparent',
                color: tab === 'domains' ? 'var(--text-on-primary)' : 'var(--text-primary)',
              }}
            >
              Domains ({allBlockedDomains.length})
            </button>
          </div>

          <div
            className="rounded-2xl p-2"
            style={{
              backgroundColor: 'var(--surface-variant)',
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
                  className="flex-1 bg-transparent text-[length:var(--type-title-size)] outline-none"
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
                    <AppIconBadge name={item.name} appId={item.appId} size={36} rounded="circle" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[length:var(--type-title-size)] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.name}
                      </div>
                      <div className="text-[length:var(--type-detail-size)] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {item.count} blocked · {formatBlockSource(item.hasDns, item.hasFirewall, item.reason)} · {formatRelTime(item.minutesAgo)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAllow(item.appId)}
                      className="px-3.5 py-2 rounded-full text-[length:var(--type-detail-size)] font-medium cursor-pointer shrink-0 active:opacity-80"
                      style={{
                        backgroundColor: 'var(--chip-positive-bg)',
                        color: 'var(--chip-positive-text)',
                      }}
                    >
                      {temporary(item.appId) ? 'Revoke' : 'Allow (15 min)'}
                    </button>
                  </div>
                ))
              )
            ) : blockedDomains.length === 0 ? (
              <div className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                No matching blocked domains
              </div>
            ) : (
              blockedDomains.map((item, idx) => {
                const domainKey = JSON.stringify([item.appId, item.host]);
                const trusted = domainKey in undo;
                const appAttribution =
                  item.appId === null
                    ? 'Unknown · Universal'
                    : item.otherAppsCount > 0
                    ? `${item.appName} + ${item.otherAppsCount} other...`
                    : item.appName;
                return (
                  <div
                    key={domainKey}
                    className="flex items-center gap-3 px-2 py-3"
                    style={{ borderTop: idx > 0 ? '1px solid var(--divider)' : 'none' }}
                  >
                    {item.appId === null ? (
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-secondary)' }}
                      >
                        <Icon name="ic_firewall_bubble" size={18} />
                      </div>
                    ) : (
                      <AppIconBadge name={item.appName} appId={item.appId} size={36} rounded="circle" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[length:var(--type-title-size)] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.host}
                      </div>
                      <div className="text-[length:var(--type-detail-size)] truncate mt-0.5" style={{ color: 'var(--accent)' }}>
                        {appAttribution}
                      </div>
                      <div
                        className="text-[length:var(--type-detail-size)] truncate mt-0.5"
                        style={{ color: trusted ? 'var(--accent-good)' : 'var(--text-secondary)' }}
                      >
                        {trusted
                          ? 'Trusted'
                          : `${item.count} blocked · ${formatBlockSource(item.hasDns, item.hasFirewall, item.reason)} · ${formatRelTime(item.minutesAgo)}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => trust(item.appId, item.host)}
                      className="px-4 py-2 rounded-full text-[length:var(--type-detail-size)] font-medium cursor-pointer shrink-0 active:opacity-80"
                      style={{
                        backgroundColor: 'var(--chip-positive-bg)',
                        color: 'var(--chip-positive-text)',
                      }}
                    >
                      {trusted ? 'Undo' : 'Trust'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
      </div>
    </div>
  );
};

export const LogIntervalScreen: React.FC<{
  intervalIndex: number;
  blocked: boolean;
}> = ({ intervalIndex, blocked: initialBlocked }) => {
  const { state, pushRoute, handleBack } = useApp();
  const [windowMode, setWindowMode] = useState<'10m' | '1h' | '24h'>('10m');
  const [decisionFilter, setDecisionFilter] = useState<'allowed' | 'blocked'>(
    initialBlocked ? 'blocked' : 'allowed'
  );
  const [expandedApp, setExpandedApp] = useState<number | null>(null);

  const minAgoEnd = windowMode === '10m' ? Math.max(0, (143 - intervalIndex) * 10) : 0;
  const windowSpan = windowMode === '10m' ? 10 : windowMode === '1h' ? 60 : 1440;
  const minAgoStart = minAgoEnd + windowSpan;

  const [openedAt] = useState(Date.now);
  const time = (minutes: number) => new Date(openedAt - minutes * 60000)
    .toLocaleString('en-US', { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
  const windowEvents = useMemo(
    () => state.history.filter((e) => e.minutesAgo >= minAgoEnd && e.minutesAgo < minAgoStart),
    [state.history, minAgoEnd, minAgoStart]
  );

  const allowedTotal = windowEvents.filter((e) => e.decision === 'allowed').length;
  const blockedTotal = windowEvents.filter((e) => e.decision === 'blocked').length;

  const matching = useMemo(
    () => windowEvents.filter((e) => e.decision === decisionFilter),
    [windowEvents, decisionFilter]
  );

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
    <div className="flex flex-col h-full min-h-0" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Activity interval"
        subtitle={`${time(minAgoStart)} – ${time(minAgoEnd)}`}
        onBack={handleBack}
      />
      <div className="rethink-scroll flex-1 px-4 pt-3 pb-8">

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
              aria-pressed={active} onClick={() => { setWindowMode(seg.id); setExpandedApp(null); }}
              className="flex-1 py-2 text-[length:var(--type-row-size)] font-semibold cursor-pointer transition-colors"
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

      {/* Two equal summary boxes (toggle active decision series) */}
      <div className="grid grid-cols-2 gap-7 mx-3 my-7" role="group" aria-label="Decision filter">
        <button
          type="button"
          aria-pressed={decisionFilter === 'allowed'}
          onClick={() => { setDecisionFilter('allowed'); setExpandedApp(null); }}
          className="rounded-2xl py-3 px-4 text-center cursor-pointer transition-opacity"
          style={{
            backgroundColor: decisionFilter === 'allowed' ? 'rgba(91, 192, 248, 0.16)' : 'rgba(91, 192, 248, 0.06)',
            border: decisionFilter === 'allowed'
              ? '1.5px solid var(--accent)'
              : '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
            opacity: decisionFilter === 'allowed' ? 1 : 0.65,
          }}
        >
          <div className="font-mono-num text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {allowedTotal}
          </div>
          <div className="text-[length:var(--type-caption-size)] uppercase tracking-wider mt-0.5" style={{ color: decisionFilter === 'allowed' ? 'var(--accent)' : 'var(--text-secondary)' }}>
            Allowed
          </div>
        </button>
        <button
          type="button"
          aria-pressed={decisionFilter === 'blocked'}
          onClick={() => { setDecisionFilter('blocked'); setExpandedApp(null); }}
          className="rounded-2xl py-3 px-4 text-center cursor-pointer transition-opacity"
          style={{
            backgroundColor: decisionFilter === 'blocked' ? 'rgba(245, 125, 146, 0.16)' : 'rgba(91, 192, 248, 0.06)',
            border: decisionFilter === 'blocked'
              ? '1.5px solid var(--accent-bad)'
              : '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
            opacity: decisionFilter === 'blocked' ? 1 : 0.65,
          }}
        >
          <div className="font-mono-num text-xl font-bold" style={{ color: 'var(--accent-bad)' }}>
            {blockedTotal}
          </div>
          <div className="text-[length:var(--type-caption-size)] uppercase tracking-wider mt-0.5" style={{ color: decisionFilter === 'blocked' ? 'var(--accent-bad)' : 'var(--text-secondary)' }}>
            Blocked
          </div>
        </button>
      </div>

      {groupedByApp.length === 0 ? (
        <div className="py-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          No {decisionFilter} activity recorded in this window.
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {groupedByApp.map((group) => {
            const expanded = expandedApp === group.appId;
            return (
              <div key={group.appId}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedApp(expanded ? null : group.appId)}
                  className="w-full flex items-center gap-3.5 px-1 py-3.5 min-h-[68px] text-left cursor-pointer active:opacity-75"
                >
                  <AppIconBadge name={group.name} appId={group.appId} size={36} rounded="squircle" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[length:var(--type-title-size)] font-normal truncate" style={{ color: 'var(--text-primary)' }}>
                      {group.name}
                    </div>
                    <div className="text-[length:var(--type-detail-size)] leading-tight mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {group.count} connections
                    </div>
                  </div>
                  <span
                    className="text-[length:var(--type-row-size)] font-bold font-mono-num shrink-0"
                    style={{ color: group.blocked > group.allowed ? 'var(--accent-bad)' : 'var(--accent)' }}
                  >
                    {group.count}
                  </span>
                  <Icon
                    name="ic_arrow_down_small"
                    size={13}
                    color="var(--text-secondary)"
                    className={`shrink-0 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
                  />
                </button>
                {expanded && (
                  <div className="pl-12 pr-2 pb-2 space-y-1">
                    {group.events.slice(0, 5).map((evt) => (
                      <div key={evt.id} className="flex items-center gap-2 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            pushRoute({
                              name: 'networkLogs',
                              tab: evt.kind === 'dns' ? 'dns' : 'network',
                              appId: evt.app,
                              host: evt.host,
                              filterDecision: decisionFilter,
                              minAgoStart: minAgoEnd,
                              minAgoEnd: minAgoStart,
                              windowLabel: windowMode === '10m' ? '10 min' : windowMode === '1h' ? '1 hr' : '24 hr',
                              eventId: evt.id,
                            })
                          }
                          className="flex-1 min-w-0 flex items-center justify-between py-1 text-left text-xs cursor-pointer"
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
                        <button
                          type="button"
                          aria-label={`Inspect ${evt.host}`}
                          onClick={() => pushRoute({ name: 'connTracker', eventId: evt.id })}
                          className="shrink-0 px-2 py-1 rounded-full text-[length:var(--type-caption-size)] font-medium cursor-pointer"
                          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--accent)' }}
                        >
                          Details
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
};

