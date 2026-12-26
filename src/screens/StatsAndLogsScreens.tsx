import React, { useMemo, useState } from 'react';
import { useApp } from '../store/useAppState';
import { formatBytes, resolveReasonLabel } from '../store/scenarios';
import {
  AppTopBar,
  SettingsCard,
  GroupLabel,
  BottomSheet,
  SegmentedChip,
  AppAvatar,
} from '../components/Controls';
import { DonutChart } from '../components/HomeCharts';
import { Icon } from '../components/Icon';
import type { HistoryEvent } from '../types';

export const SummaryStatsScreen: React.FC = () => {
  const { state, pushRoute, openOverlay } = useApp();
  const [period, setPeriod] = useState<'1h' | '24h' | '7d'>('24h');

  const maxMinutes = period === '1h' ? 60 : period === '24h' ? 1440 : 10080;
  const filtered = useMemo(
    () => state.history.filter((h) => h.minutesAgo <= maxMinutes),
    [state.history, maxMinutes]
  );

  const allowed = filtered.filter((h) => h.decision === 'allowed').length;
  const blocked = filtered.filter((h) => h.decision === 'blocked').length;
  const totalBytes = filtered.reduce((s, h) => s + (h.bytes || 0), 0);
  const wifiBytes = filtered.filter((h) => h.network === 'wifi').reduce((s, h) => s + (h.bytes || 0), 0);
  const mobileBytes = filtered.filter((h) => h.network === 'mobile').reduce((s, h) => s + (h.bytes || 0), 0);

  const topApps = useMemo(() => {
    const map = new Map<number, { appId: number; name: string; count: number; blocked: number; bytes: number }>();
    for (const h of filtered) {
      const app = state.apps.find((a) => a.id === h.app);
      const entry = map.get(h.app) ?? {
        appId: h.app,
        name: app?.name ?? `App ${h.app}`,
        count: 0,
        blocked: 0,
        bytes: 0,
      };
      entry.count += 1;
      if (h.decision === 'blocked') entry.blocked += 1;
      entry.bytes += h.bytes || 0;
      map.set(h.app, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [filtered, state.apps]);

  const topDomains = useMemo(() => {
    const map = new Map<string, { host: string; count: number; blocked: boolean }>();
    for (const h of filtered) {
      const entry = map.get(h.host) ?? { host: h.host, count: 0, blocked: false };
      entry.count += 1;
      if (h.decision === 'blocked') entry.blocked = true;
      map.set(h.host, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [filtered]);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Stats"
        subtitle={`Summary · Last ${period}`}
        actions={
          <button
            type="button"
            aria-label="Filter statistics"
            onClick={() => openOverlay({ type: 'statsFilterSheet' })}
            className="p-2 rounded-full cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <Icon name="ic_filter" size={20} />
          </button>
        }
      />

      <div className="rethink-scroll pb-24 pt-3 space-y-4">
        {/* Period chips */}
        <div className="flex items-center gap-2 px-3">
          {(['1h', '24h', '7d'] as const).map((p) => (
            <SegmentedChip key={p} label={p.toUpperCase()} selected={period === p} onClick={() => setPeriod(p)} />
          ))}
          <button
            type="button"
            onClick={() => pushRoute({ name: 'networkLogs', tab: 'network' })}
            className="ml-auto text-xs font-medium cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Open logs →
          </button>
        </div>

        {/* Donut overview */}
        <SettingsCard>
          <div className="p-4 flex items-center gap-4">
            <DonutChart
              size={128}
              centerLabel={String(filtered.length)}
              centerSub="Events"
              segments={[
                { label: 'Allowed', value: allowed, color: 'var(--accent)' },
                { label: 'Blocked', value: blocked, color: 'var(--accent-bad)' },
              ]}
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  Allowed
                </span>
                <span className="font-mono-num font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {allowed}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-bad)' }} />
                  Blocked
                </span>
                <span className="font-mono-num font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {blocked}
                </span>
              </div>
              <div className="pt-1 border-t text-xs flex items-center justify-between" style={{ borderColor: 'var(--divider)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Total data</span>
                <span className="font-mono-num font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {formatBytes(totalBytes)}
                </span>
              </div>
              <div className="text-[11px] flex items-center justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>Wi-Fi {formatBytes(wifiBytes)}</span>
                <span>Mobile {formatBytes(mobileBytes)}</span>
              </div>
            </div>
          </div>
        </SettingsCard>

        {!state.logging && (
          <div
            className="mx-3 px-4 py-3 rounded-2xl text-xs"
            style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--text-primary)' }}
          >
            Logging is currently turned off. Existing sample entries are shown below.
          </div>
        )}

        <GroupLabel>Top Apps</GroupLabel>
        <SettingsCard>
          {topApps.length === 0 ? (
            <div className="p-4 text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
              No app activity in this period
            </div>
          ) : (
            topApps.map((entry, i) => (
              <React.Fragment key={entry.appId}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <button
                  type="button"
                  onClick={() => pushRoute({ name: 'detailedStats', metric: 'apps', period })}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left cursor-pointer"
                >
                  <AppAvatar name={entry.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {entry.name}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {entry.count} req · {entry.blocked} blocked
                    </div>
                  </div>
                  <div className="text-xs font-mono-num" style={{ color: 'var(--accent)' }}>
                    {formatBytes(entry.bytes)}
                  </div>
                </button>
              </React.Fragment>
            ))
          )}
        </SettingsCard>

        <GroupLabel>Top Domains</GroupLabel>
        <SettingsCard>
          {topDomains.length === 0 ? (
            <div className="p-4 text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
              No domains recorded in this period
            </div>
          ) : (
            topDomains.map((d, i) => (
              <React.Fragment key={d.host}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <button
                  type="button"
                  onClick={() => pushRoute({ name: 'detailedStats', metric: 'domains', period })}
                  className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-sm font-mono-num truncate pr-3" style={{ color: d.blocked ? 'var(--accent-bad)' : 'var(--text-primary)' }}>
                    {d.host}
                  </span>
                  <span className="text-xs font-mono-num shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    {d.count}x
                  </span>
                </button>
              </React.Fragment>
            ))
          )}
        </SettingsCard>

        <GroupLabel>Countries (Simulated)</GroupLabel>
        <SettingsCard>
          {[
            { code: 'US', label: 'United States', count: Math.max(1, Math.round(filtered.length * 0.5)) },
            { code: 'DE', label: 'Germany', count: Math.round(filtered.length * 0.3) },
            { code: 'MX', label: 'Mexico', count: Math.round(filtered.length * 0.2) },
          ].map((c, i) => (
            <React.Fragment key={c.code}>
              {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <button
                type="button"
                onClick={() => pushRoute({ name: 'detailedStats', metric: 'countries', period })}
                className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  {c.label} ({c.code})
                </span>
                <span className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                  {c.count}
                </span>
              </button>
            </React.Fragment>
          ))}
        </SettingsCard>
      </div>
    </div>
  );
};

export const SummaryStatsFilterSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { pushRoute, showToast } = useApp();
  return (
    <BottomSheet title="Stats Filter" onClose={onClose}>
      <div className="space-y-2 py-1">
        {[
          { label: 'All Apps & Traffic', metric: 'apps' },
          { label: 'Domains Overview', metric: 'domains' },
          { label: 'Countries Breakdown', metric: 'countries' },
        ].map((item) => (
          <button
            key={item.metric}
            type="button"
            onClick={() => {
              onClose();
              pushRoute({ name: 'detailedStats', metric: item.metric });
            }}
            className="w-full text-left px-4 py-3 rounded-xl text-sm cursor-pointer"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            showToast('Stats filter reset');
            onClose();
          }}
          className="w-full mt-2 py-2.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Apply
        </button>
      </div>
    </BottomSheet>
  );
};

export const DetailedStatsScreen: React.FC<{ metric?: string; period?: string }> = ({
  metric = 'apps',
  period = '24h',
}) => {
  const { state, popRoute, pushRoute } = useApp();
  const title =
    metric === 'domains' ? 'Domain Statistics' : metric === 'countries' ? 'Country Statistics' : 'App Statistics';

  const rows = useMemo(() => {
    if (metric === 'domains') {
      const m = new Map<string, { id: string; label: string; sub: string; value: string }>();
      for (const h of state.history) {
        const cur = m.get(h.host);
        if (!cur) {
          m.set(h.host, {
            id: h.host,
            label: h.host,
            sub: `${h.decision} · ${h.resolver ?? 'system'}`,
            value: formatBytes(h.bytes),
          });
        }
      }
      return Array.from(m.values());
    }
    if (metric === 'countries') {
      return [
        { id: 'us', label: 'United States', sub: 'AS15169 / Sample CDN', value: '62%' },
        { id: 'de', label: 'Germany', sub: 'Sample EU Relay', value: '24%' },
        { id: 'mx', label: 'Mexico', sub: 'Sample LatAm Relay', value: '14%' },
      ];
    }
    return state.apps.map((app) => {
      const events = state.history.filter((h) => h.app === app.id);
      const bytes = events.reduce((s, h) => s + (h.bytes || 0), 0);
      return {
        id: String(app.id),
        label: app.name,
        sub: `${events.length} events · ${events.filter((e) => e.decision === 'blocked').length} blocked`,
        value: formatBytes(bytes),
        appId: app.id,
      };
    });
  }, [metric, state.history, state.apps]);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={title} subtitle={`Period: ${period}`} onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          {rows.map((r, i) => (
            <React.Fragment key={r.id}>
              {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <button
                type="button"
                onClick={() => {
                  if ('appId' in r && typeof r.appId === 'number') {
                    pushRoute({ name: 'appInfo', appId: r.appId });
                  } else {
                    pushRoute({ name: 'networkLogs', tab: metric === 'domains' ? 'dns' : 'network' });
                  }
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {r.label}
                  </div>
                  <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                    {r.sub}
                  </div>
                </div>
                <div className="text-xs font-mono-num shrink-0" style={{ color: 'var(--accent)' }}>
                  {r.value}
                </div>
              </button>
            </React.Fragment>
          ))}
        </SettingsCard>
      </div>
    </div>
  );
};

export const NetworkLogsScreen: React.FC<{
  initialTab?: 'network' | 'dns' | 'rethink' | 'wireguard';
  appId?: number;
  filterDecision?: string;
}> = ({ initialTab = 'network', appId, filterDecision }) => {
  const { state, popRoute, openOverlay, updateState, showToast } = useApp();
  const [tab, setTab] = useState<'network' | 'dns' | 'rethink' | 'wireguard'>(initialTab);
  const [search, setSearch] = useState('');
  const [decisionFilter, setDecisionFilter] = useState<'all' | 'allowed' | 'blocked'>(
    filterDecision === 'blocked' ? 'blocked' : filterDecision === 'allowed' ? 'allowed' : 'all'
  );

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.history.filter((h) => {
      if (appId !== undefined && h.app !== appId) return false;
      if (tab === 'dns' && h.kind !== 'dns') return false;
      if (tab === 'rethink' && h.decision !== 'blocked') return false;
      if (tab === 'wireguard' && !state.profiles.some((p) => p.enabled && (p.assignedApps.length === 0 || p.assignedApps.includes(h.app)))) {
        return false;
      }
      if (decisionFilter !== 'all' && h.decision !== decisionFilter) return false;
      if (q) {
        const appName = state.apps.find((a) => a.id === h.app)?.name.toLowerCase() ?? '';
        const match = h.host.toLowerCase().includes(q) || h.reason.toLowerCase().includes(q) || appName.includes(q) || h.ip.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [state.history, state.apps, state.profiles, appId, tab, decisionFilter, search]);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Network Logs"
        subtitle={appId ? `Filtered by ${state.apps.find((a) => a.id === appId)?.name ?? 'App'}` : `${items.length} entries`}
        onBack={popRoute}
        actions={
          <button
            type="button"
            aria-label="Clear logs"
            onClick={() => {
              updateState((prev) => ({ ...prev, history: [] }));
              showToast('Logs cleared');
            }}
            className="p-2 rounded-full cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_delete" size={20} />
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex border-b px-2 shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
        {(
          [
            { id: 'network', label: 'Network' },
            { id: 'dns', label: 'DNS' },
            { id: 'rethink', label: 'Rethink' },
            { id: 'wireguard', label: 'WireGuard' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="flex-1 py-2.5 text-xs font-medium cursor-pointer relative"
            style={{ color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            {t.label}
            {tab === t.id && (
              <span
                className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Search + filter */}
      <div className="px-3 pt-2.5 pb-2 space-y-2 shrink-0">
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-full"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          <Icon name="ic_search" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search domain, app, IP, reason..."
            className="flex-1 bg-transparent text-xs outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} className="text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
              Clear
            </button>
          )}
        </div>
        <div className="flex gap-1.5">
          {(['all', 'allowed', 'blocked'] as const).map((d) => (
            <SegmentedChip
              key={d}
              label={d.charAt(0).toUpperCase() + d.slice(1)}
              selected={decisionFilter === d}
              onClick={() => setDecisionFilter(d)}
            />
          ))}
        </div>
      </div>

      <div className="rethink-scroll pb-8">
        {items.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
            {state.logging ? 'No matching log entries.' : 'Logging is paused in Settings.'}
          </div>
        ) : (
          <SettingsCard>
            {items.map((evt, i) => {
              const app = state.apps.find((a) => a.id === evt.app);
              const reasonLabel = resolveReasonLabel(state, evt.reasonId, evt.reason);
              return (
                <React.Fragment key={evt.id}>
                  {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                  <button
                    type="button"
                    onClick={() => openOverlay({ type: 'connTrackerSheet', eventId: evt.id })}
                    className="w-full px-4 py-3 flex items-center gap-3 text-left cursor-pointer active:opacity-80"
                  >
                    <AppAvatar name={app?.name ?? 'A'} size={34} muted={evt.decision === 'blocked'} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {evt.host}
                        </span>
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0"
                          style={{
                            backgroundColor:
                              evt.decision === 'blocked' ? 'var(--chip-negative-bg)' : 'var(--chip-positive-bg)',
                            color: evt.decision === 'blocked' ? 'var(--accent-bad)' : 'var(--accent-good)',
                          }}
                        >
                          {evt.decision.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                        {app?.name ?? `App ${evt.app}`} · {reasonLabel} · {evt.minutesAgo === 0 ? 'just now' : `${evt.minutesAgo}m ago`}
                      </div>
                    </div>
                  </button>
                </React.Fragment>
              );
            })}
          </SettingsCard>
        )}
      </div>
    </div>
  );
};

export const ConnTrackerBottomSheet: React.FC<{ eventId: string; onClose: () => void }> = ({
  eventId,
  onClose,
}) => {
  const { state, addOrUpdateRule, pushRoute, showToast } = useApp();
  const evt: HistoryEvent | undefined = state.history.find((h) => h.id === eventId);

  if (!evt) {
    return (
      <BottomSheet title="Connection Details" onClose={onClose}>
        <div className="text-xs py-4" style={{ color: 'var(--text-secondary)' }}>
          Log entry is no longer available.
        </div>
      </BottomSheet>
    );
  }

  const app = state.apps.find((a) => a.id === evt.app);
  const reasonLabel = resolveReasonLabel(state, evt.reasonId, evt.reason);

  return (
    <BottomSheet title={evt.host} onClose={onClose}>
      <div className="space-y-3 py-1">
        <div className="flex items-center gap-3">
          <AppAvatar name={app?.name ?? 'A'} size={40} />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
              {app?.name ?? `App ${evt.app}`}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {evt.kind.toUpperCase()} · {evt.network.toUpperCase()} · {evt.minutesAgo === 0 ? 'just now' : `${evt.minutesAgo}m ago`}
            </div>
          </div>
          <span
            className="px-2 py-1 rounded-full text-[11px] font-semibold"
            style={{
              backgroundColor: evt.decision === 'blocked' ? 'var(--chip-negative-bg)' : 'var(--chip-positive-bg)',
              color: evt.decision === 'blocked' ? 'var(--accent-bad)' : 'var(--accent-good)',
            }}
          >
            {evt.decision}
          </span>
        </div>

        <div className="rounded-2xl p-3.5 space-y-2 text-xs" style={{ backgroundColor: 'var(--surface-variant)' }}>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Decision reason</span>
            <span className="font-medium text-right" style={{ color: 'var(--text-primary)' }}>{reasonLabel}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>IP Address</span>
            <span className="font-mono-num" style={{ color: 'var(--text-primary)' }}>{evt.ip}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Resolver</span>
            <span style={{ color: 'var(--text-primary)' }}>{evt.resolver ?? 'system'}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Upload / Download</span>
            <span className="font-mono-num" style={{ color: 'var(--text-primary)' }}>
              ↑ {formatBytes(evt.upload)} · ↓ {formatBytes(evt.download)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Background</span>
            <span style={{ color: 'var(--text-primary)' }}>{evt.background ? 'Yes' : 'No'}</span>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              addOrUpdateRule({
                app: evt.app,
                scope: 'domain',
                match: evt.host,
                action: 'allow',
              });
              showToast(`Allowed ${evt.host} for ${app?.name ?? 'app'}`);
              onClose();
            }}
            className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Allow {evt.host} for {app?.name ?? 'this app'}
          </button>
          <button
            type="button"
            onClick={() => {
              addOrUpdateRule({
                app: evt.app,
                scope: 'domain',
                match: evt.host,
                action: 'block',
              });
              showToast(`Blocked ${evt.host} for ${app?.name ?? 'app'}`);
              onClose();
            }}
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
          >
            Block {evt.host} for {app?.name ?? 'this app'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              pushRoute({ name: 'appInfo', appId: evt.app });
            }}
            className="w-full py-2 rounded-full text-xs font-medium cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Open {app?.name ?? 'app'} details
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export const ConsoleLogsScreen: React.FC = () => {
  const { state, popRoute, updateState, showToast } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Console Logs"
        subtitle={`${state.consoleLogs.length} lines`}
        onBack={popRoute}
        actions={
          <button
            type="button"
            aria-label="Clear console logs"
            onClick={() => {
              updateState((prev) => ({ ...prev, consoleLogs: [] }));
              showToast('Console logs cleared');
            }}
            className="p-2 rounded-full cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_delete" size={20} />
          </button>
        }
      />
      <div className="rethink-scroll p-3 font-mono-num text-[11px] space-y-1.5">
        {state.consoleLogs.map((entry) => (
          <div
            key={entry.id}
            className="px-3 py-2 rounded-xl"
            style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-primary)' }}
          >
            <div className="flex items-center gap-2 mb-0.5">
              <span style={{ color: 'var(--text-secondary)' }}>{entry.ts}</span>
              <span
                className="font-semibold"
                style={{
                  color:
                    entry.level === 'ERROR'
                      ? 'var(--accent-bad)'
                      : entry.level === 'WARN'
                      ? 'var(--accent-warning)'
                      : 'var(--accent)',
                }}
              >
                {entry.level}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>[{entry.tag}]</span>
            </div>
            <div className="break-words">{entry.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EventsScreen: React.FC = () => {
  const { state, popRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Events" subtitle={`${state.events.length} system records`} onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          {state.events.map((ev, i) => (
            <React.Fragment key={ev.id}>
              {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <div className="px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {ev.message}
                  </span>
                  <span className="text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    {ev.time}
                  </span>
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {ev.type} · {ev.details}
                </div>
              </div>
            </React.Fragment>
          ))}
        </SettingsCard>
      </div>
    </div>
  );
};
