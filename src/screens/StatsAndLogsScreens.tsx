import { TemporaryAction } from '../components/TemporaryAction';
import { universalRules } from '../store/universalRules';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, useEntryId, useIsActiveEntry } from '../store/useAppState';
import { formatBytes, resolveReasonLabel } from '../store/scenarios';
import {
  AppTopBar,
  SettingsCard,
  BottomSheet,
  ModalDialog,
  SegmentedChip,
  AppAvatar,
} from '../components/Controls';
import { Icon } from '../components/Icon';
import { AppIconBadge, CountryFlagBadge } from '../components/AppBadge';
import { CountryMap } from '../components/CountryMap';
import type { HistoryEvent, SimulationState } from '../types';

function inferLogCountry(evt: HistoryEvent): string {
  if (evt.rpnServer) return evt.rpnServer;
  const host = evt.host.toLowerCase();
  if (host.includes('tracker')) return evt.app % 2 === 0 ? 'us' : '';
  if (evt.ip.startsWith('198.51.100')) return 'us';
  if (evt.ip.startsWith('203.0.113')) return evt.app % 3 === 0 ? 'us' : '';
  return 'us';
}

function formatLogClock(anchorMs: number, minutesAgo: number, index: number): string {
  const secOffset = (index * 7 + 4) % 55;
  const d = new Date(anchorMs - minutesAgo * 60000 - secOffset * 1000);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

type StatsSectionFilter = 'apps' | 'countries' | 'providers' | 'blocklists' | 'domains' | 'ips';
type StatsMode = 'list' | 'insights';
type StatsPeriod = '1h' | '24h' | '7d';

const ALL_SECTION_FILTERS: StatsSectionFilter[] = [
  'apps',
  'countries',
  'providers',
  'blocklists',
  'domains',
  'ips',
];

const SECTION_FILTER_LABELS: Record<StatsSectionFilter, string> = {
  apps: 'Apps',
  countries: 'Countries',
  providers: 'Providers',
  blocklists: 'Blocklists',
  domains: 'Domains',
  ips: 'IPs',
};

function useStatsFilters() {
  const {state, updateState} = useApp();
  const selected = new Set(ALL_SECTION_FILTERS.filter(key => !state.statsFilters || state.statsFilters.includes(key)));
  const apply = (next: Set<StatsSectionFilter>) =>
    updateState(prev => ({...prev, statsFilters: [...next]}));
  return {selected, apply};
}

type StatsSectionId =
  | 'top_active_conns'
  | 'most_allowed_apps'
  | 'most_blocked_apps'
  | 'most_contacted_countries'
  | 'most_connected_asn'
  | 'most_blocked_asn'
  | 'most_blocked_blocklists'
  | 'most_contacted_domains'
  | 'most_blocked_domains'
  | 'most_contacted_ips'
  | 'most_blocked_ips';

interface StatsRowItem {
  id: string;
  label: string;
  metricValue: number;
  metricText: string;
  blocked: boolean;
  appId?: number;
}

const SECTION_TITLES: Record<StatsSectionId, string> = {
  top_active_conns: 'Top Active Connections',
  most_allowed_apps: 'Most Allowed Apps',
  most_blocked_apps: 'Most Blocked Apps',
  most_contacted_countries: 'Most Contacted Countries',
  most_connected_asn: 'Most Contacted Providers',
  most_blocked_asn: 'Most Blocked Providers',
  most_blocked_blocklists: 'Most Blocked by Blocklists',
  most_contacted_domains: 'Most Contacted Domains',
  most_blocked_domains: 'Most Blocked Domains',
  most_contacted_ips: 'Most Contacted IPs',
  most_blocked_ips: 'Most Blocked IPs',
};

const SUMMARY_SECTION_ORDER: StatsSectionId[] = [
  'top_active_conns',
  'most_allowed_apps',
  'most_blocked_apps',
  'most_contacted_countries',
  'most_contacted_domains',
  'most_blocked_domains',
  'most_contacted_ips',
  'most_blocked_ips',
];

const COUNTRY_BUCKETS: ReadonlyArray<{ code: string; name: string }> = [
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'US', name: 'US · United States' },
  { code: 'CA', name: 'CA · Canada' },
  { code: 'CA', name: 'CA · Canada' },
  { code: 'CA', name: 'CA · Canada' },
  { code: 'CA', name: 'CA · Canada' },
  { code: 'CA', name: 'CA · Canada' },
  { code: 'AU', name: 'AU · Australia' },
  { code: 'AU', name: 'AU · Australia' },
  { code: 'AU', name: 'AU · Australia' },
  { code: 'MX', name: 'MX · Mexico' },
  { code: 'MX', name: 'MX · Mexico' },
  { code: 'DE', name: 'DE · Germany' },
  { code: 'CH', name: 'CH · Switzerland' },
];

function inferCountry(ip: string): { code: string; name: string } {
  const parts = ip.split('.');
  const last = Number(parts[parts.length - 1]);
  if (Number.isFinite(last)) {
    return COUNTRY_BUCKETS[Math.abs(last) % COUNTRY_BUCKETS.length];
  }
  return { code: 'US', name: 'US · United States' };
}

function inferProvider(evt: HistoryEvent): string {
  const host = evt.host.toLowerCase();
  if (host.includes('google') || host.includes('gstatic') || host.includes('youtube')) {
    return 'Google LLC';
  }
  if (host.includes('cloudflare') || evt.ip.startsWith('1.1.')) return 'Cloudflare Inc.';
  if (host.includes('apple') || host.includes('icloud')) return 'Apple Inc.';
  if (host.includes('amazon') || host.includes('aws')) return 'Amazon AWS';
  if (host.includes('meta') || host.includes('facebook') || host.includes('instagram')) {
    return 'Meta Platforms';
  }
  if (host.includes('microsoft') || host.includes('azure')) return 'Microsoft Corp.';
  return evt.resolver ? `${evt.resolver} Transit` : 'Regional ISP';
}

const StatsInsightDonut: React.FC<{
  fractions: number[];
  blocked: boolean;
  totalLabel: string;
}> = ({ fractions, blocked, totalLabel }) => {
  const size = 96;
  const ring = size * 0.14;
  const radius = (size - ring) / 2;
  const circumference = 2 * Math.PI * radius;
  const alphas = [1, 190 / 255, 140 / 255, 100 / 255, 70 / 255];
  const color = blocked ? 'var(--accent-bad)' : 'var(--accent)';

  const sum = fractions.slice(0, 5).reduce((a, b) => a + b, 0);
  let cumulative = 0;

  return (
    <div
      className="stats-insight-donut relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-variant)"
          strokeWidth={ring}
        />
        {sum > 0 &&
          fractions.slice(0, 5).map((f, idx) => {
            const share = f / sum;
            const dash = Math.max(0, share * circumference - 1.5);
            const offset = -(cumulative * circumference);
            cumulative += share;
            if (share * 360 <= 2) return null;
            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={color}
                strokeOpacity={alphas[idx] ?? 0.27}
                strokeWidth={ring}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
      </svg>
      <span
        className="absolute font-mono-num text-center truncate px-2"
        style={{ fontSize: 'var(--type-caption-size)', fontWeight: 500, color: 'var(--text-primary)', maxWidth: size - ring * 2 }}
      >
        {totalLabel}
      </span>
    </div>
  );
};

function aggregateStats(filtered: HistoryEvent[], state: SimulationState, limit?: number): Record<StatsSectionId, StatsRowItem[]> {
    const appName = (id: number) => state.apps.find((a) => a.id === id)?.name ?? `App ${id}`;

    const activeConnsMap = new Map<number, { count: number }>();
    const allowedAppsMap = new Map<number, { bytes: number }>();
    const blockedAppsMap = new Map<number, { count: number }>();
    const countriesMap = new Map<string, { label: string; count: number }>();
    const allowedAsnMap = new Map<string, number>();
    const blockedAsnMap = new Map<string, number>();
    const blocklistMap = new Map<string, number>();
    const allowedDomainsMap = new Map<string, number>();
    const blockedDomainsMap = new Map<string, number>();
    const allowedIpsMap = new Map<string, number>();
    const blockedIpsMap = new Map<string, number>();

    for (const h of filtered) {
      if (h.kind === 'connection' && h.decision === 'allowed' && h.active) {
        const cur = activeConnsMap.get(h.app) ?? { count: 0 };
        cur.count += 1;
        activeConnsMap.set(h.app, cur);
      }
      if (h.decision === 'allowed') {
        const cur = allowedAppsMap.get(h.app) ?? { bytes: 0 };
        cur.bytes += h.bytes || 0;
        allowedAppsMap.set(h.app, cur);
      } else {
        const cur = blockedAppsMap.get(h.app) ?? { count: 0 };
        cur.count += 1;
        blockedAppsMap.set(h.app, cur);
      }

      const country = inferCountry(h.ip);
      const cEntry = countriesMap.get(country.code) ?? { label: country.name, count: 0 };
      cEntry.count += 1;
      countriesMap.set(country.code, cEntry);

      const provider = inferProvider(h);
      if (h.decision === 'allowed') {
        allowedAsnMap.set(provider, (allowedAsnMap.get(provider) ?? 0) + 1);
      } else {
        blockedAsnMap.set(provider, (blockedAsnMap.get(provider) ?? 0) + 1);
      }

      if (h.decision === 'blocked') {
        const blLabel = resolveReasonLabel(state, h.reasonId, h.reason);
        blocklistMap.set(blLabel, (blocklistMap.get(blLabel) ?? 0) + 1);
      }

      if (h.decision === 'allowed') {
        allowedDomainsMap.set(h.host, (allowedDomainsMap.get(h.host) ?? 0) + 1);
        allowedIpsMap.set(h.ip, (allowedIpsMap.get(h.ip) ?? 0) + 1);
      } else {
        blockedDomainsMap.set(h.host, (blockedDomainsMap.get(h.host) ?? 0) + 1);
        blockedIpsMap.set(h.ip, (blockedIpsMap.get(h.ip) ?? 0) + 1);
      }
    }

    const ranked = (items: StatsRowItem[]) =>
      items.sort((a, b) => b.metricValue - a.metricValue).slice(0, limit);

    return {
      top_active_conns: ranked(
        Array.from(activeConnsMap.entries()).map(([id, v]) => ({
          id: `ac-${id}`,
          label: appName(id),
          metricValue: v.count,
          metricText: String(v.count),
          blocked: false,
          appId: id,
        }))
      ),
      most_allowed_apps: ranked(
        Array.from(allowedAppsMap.entries()).map(([id, v]) => ({
          id: `aa-${id}`,
          label: appName(id),
          metricValue: v.bytes,
          metricText: formatBytes(v.bytes),
          blocked: false,
          appId: id,
        }))
      ),
      most_blocked_apps: ranked(
        Array.from(blockedAppsMap.entries()).map(([id, v]) => ({
          id: `ba-${id}`,
          label: appName(id),
          metricValue: v.count,
          metricText: String(v.count),
          blocked: true,
          appId: id,
        }))
      ),
      most_contacted_countries: Array.from(countriesMap.entries())
        .map(([code, v]) => ({
          id: `co-${code}`,
          label: v.label,
          metricValue: v.count,
          metricText: String(v.count),
          blocked: false,
        }))
        .sort((a, b) => b.metricValue - a.metricValue)
        .slice(0, limit === undefined ? undefined : Math.max(limit, 6)),
      most_connected_asn: ranked(
        Array.from(allowedAsnMap.entries()).map(([name, count]) => ({
          id: `asn-a-${name}`,
          label: name,
          metricValue: count,
          metricText: String(count),
          blocked: false,
        }))
      ),
      most_blocked_asn: ranked(
        Array.from(blockedAsnMap.entries()).map(([name, count]) => ({
          id: `asn-b-${name}`,
          label: name,
          metricValue: count,
          metricText: String(count),
          blocked: true,
        }))
      ),
      most_blocked_blocklists: ranked(
        Array.from(blocklistMap.entries()).map(([name, count]) => ({
          id: `bl-${name}`,
          label: name,
          metricValue: count,
          metricText: String(count),
          blocked: true,
        }))
      ),
      most_contacted_domains: ranked(
        Array.from(allowedDomainsMap.entries()).map(([host, count]) => ({
          id: `da-${host}`,
          label: host,
          metricValue: count,
          metricText: String(count),
          blocked: false,
        }))
      ),
      most_blocked_domains: ranked(
        Array.from(blockedDomainsMap.entries()).map(([host, count]) => ({
          id: `db-${host}`,
          label: host,
          metricValue: count,
          metricText: String(count),
          blocked: true,
        }))
      ),
      most_contacted_ips: ranked(
        Array.from(allowedIpsMap.entries()).map(([ip, count]) => ({
          id: `ia-${ip}`,
          label: ip,
          metricValue: count,
          metricText: String(count),
          blocked: false,
        }))
      ),
      most_blocked_ips: ranked(
        Array.from(blockedIpsMap.entries()).map(([ip, count]) => ({
          id: `ib-${ip}`,
          label: ip,
          metricValue: count,
          metricText: String(count),
          blocked: true,
        }))
      ),
    };
}

export const SummaryStatsScreen: React.FC = () => {
  const { state, updateState, pushRoute, openOverlay, showToast } = useApp();
  const [period, setPeriod] = useState<StatsPeriod>('1h');
  const [mode, setMode] = useState<StatsMode>('insights');
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const { selected: activeFilters } = useStatsFilters();

  const maxMinutes = period === '1h' ? 60 : period === '24h' ? 1440 : 10080;
  const filtered = useMemo(
    () => state.history.filter((h) => h.minutesAgo < maxMinutes),
    [state.history, maxMinutes]
  );

  const dnsActive = state.mode !== 'firewall' && state.dns !== 'off';
  const firewallActive = state.mode !== 'dns';

  const totalBytes = filtered.reduce((s, h) => s + (h.bytes || 0), 0);
  const meteredBytes = filtered
    .filter((h) => h.network === 'mobile')
    .reduce((s, h) => s + (h.bytes || 0), 0);
  const unmeteredBytes = Math.max(0, totalBytes - meteredBytes);
  const unmeteredRatio = totalBytes > 0 ? unmeteredBytes / totalBytes : 0;

  const badgeCount = useMemo(() => {
    if (activeFilters.size === 0 || activeFilters.size === ALL_SECTION_FILTERS.length) return null;
    return activeFilters.size;
  }, [activeFilters]);

  const sections = useMemo(() => aggregateStats(filtered, state, 5), [filtered,state]);

  const sectionAvailable = (id: StatsSectionId): boolean => {
    const filterMap: Record<StatsSectionId, StatsSectionFilter> = {
      top_active_conns: 'apps',
      most_allowed_apps: 'apps',
      most_blocked_apps: 'apps',
      most_contacted_countries: 'countries',
      most_connected_asn: 'providers',
      most_blocked_asn: 'providers',
      most_blocked_blocklists: 'blocklists',
      most_contacted_domains: 'domains',
      most_blocked_domains: 'domains',
      most_contacted_ips: 'ips',
      most_blocked_ips: 'ips',
    };
    if (!activeFilters.has(filterMap[id])) return false;
    if (
      id === 'most_blocked_blocklists' ||
      id === 'most_contacted_domains' ||
      id === 'most_blocked_domains'
    ) {
      return dnsActive;
    }
    return firewallActive;
  };

  const heading = state.alpha ? 'RETHINK α' : 'RETHINK';

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <div
        className="flex-1 rethink-scroll"
        style={{ paddingTop: 15, paddingBottom: 24 }}
      >
        {/* Header matching SummaryStatisticsScreen.kt.txt lines 55-83 */}
        <div
          className="flex items-center"
          style={{ paddingLeft: 16, paddingRight: 12, paddingBottom: 10 }}
        >
          <div className="flex-1 min-w-0" style={{ opacity: 0.62 }}>
            <div
              className={state.alpha ? '' : 'small-caps'}
              style={{
                fontSize: 28,
                fontWeight: 500,
                letterSpacing: 7,
                color: 'var(--text-primary)',
                lineHeight: 1.12,
              }}
            >
              {heading}
            </div>
            <div
              className="truncate"
              style={{
                fontSize: 'var(--type-detail-size)',
                marginTop: 2,
                color: 'var(--text-secondary)',
              }}
            >
              Detect and block network security threats
            </div>
          </div>

          {/* Joined pill List / Insights mode toggle buttons */}
          <div
            className="flex items-center shrink-0 overflow-hidden rounded-full"
            role="group"
            aria-label="Stats view mode"
            style={{ marginLeft: 8, border: '1px solid var(--border-subtle)' }}
          >
            <button
              type="button"
              aria-label="List view"
              aria-pressed={mode === 'list'}
              onClick={() => setMode('list')}
              className="flex items-center justify-center cursor-pointer active:opacity-80"
              style={{
                width: 34,
                height: 30,
                backgroundColor: mode === 'list' ? 'var(--accent)' : 'var(--bg)',
                color: mode === 'list' ? 'var(--text-on-primary)' : 'var(--text-primary)',
              }}
            >
              <Icon name="ic_view_list" size={16} />
            </button>
            <button
              type="button"
              aria-label="Insights view"
              aria-pressed={mode === 'insights'}
              onClick={() => setMode('insights')}
              className="flex items-center justify-center cursor-pointer active:opacity-80"
              style={{
                width: 34,
                height: 30,
                borderLeft: '1px solid var(--border-subtle)',
                backgroundColor: mode === 'insights' ? 'var(--accent)' : 'var(--bg)',
                color: mode === 'insights' ? 'var(--text-on-primary)' : 'var(--text-primary)',
              }}
            >
              <Icon name="ic_view_chart" size={16} />
            </button>
          </div>

          {/* Filter button with optional red oval badge */}
          <div className="relative shrink-0" style={{ marginLeft: 8 }}>
            <button
              type="button"
              aria-label="Filter sections"
              onClick={() => openOverlay({ type: 'statsFilterSheet' })}
              className="flex items-center justify-center cursor-pointer active:opacity-75"
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Icon name="ic_filter" size={17} />
            </button>
            {badgeCount !== null && (
              <span
                className="pointer-events-none flex items-center justify-center rounded-full font-bold text-white"
                style={{
                  position: 'absolute',
                  right: -2,
                  bottom: -2,
                  minWidth: 16,
                  height: 16,
                  paddingLeft: 4,
                  paddingRight: 4,
                  fontSize: 9,
                  backgroundColor: 'var(--accent-bad)',
                }}
              >
                {badgeCount}
              </span>
            )}
          </div>
        </div>

        {/* Centered 3-segment joined pill time bar (1 hr | 24 hr | 7 day) */}
        <div
          className="flex justify-center overflow-x-auto no-scrollbar"
          role="group"
          aria-label="Time window"
          style={{ paddingLeft: 16, paddingRight: 16 }}
        >
          <div
            className="inline-flex items-stretch overflow-hidden rounded-full"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            {(
              [
                { id: '1h', label: '1 hr' },
                { id: '24h', label: '24 hr' },
                { id: '7d', label: '7 day' },
              ] as const
            ).map((seg, idx) => {
              const active = period === seg.id;
              return (
                <button
                  key={seg.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPeriod(seg.id)}
                  className="cursor-pointer whitespace-nowrap active:opacity-80"
                  style={{
                    minWidth: 100,
                    height: 36,
                    borderLeft: idx > 0 ? '1px solid var(--border-subtle)' : 'none',
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg)',
                    color: active ? 'var(--text-on-primary)' : 'var(--text-primary)',
                    fontSize: 'var(--type-row-size)',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {seg.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TrafficUsage card: 16dp radius, 1dp secondaryTextColor border */}
        <div
          style={{
            marginLeft: 16,
            marginRight: 16,
            marginTop: 12,
            borderRadius: 16,
            border: '1px solid var(--text-secondary)',
            backgroundColor: 'var(--surface-container)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          {mode === 'insights' ? (
            <div className="flex items-stretch" style={{ padding: 14 }}>
              {[
                { label: 'Unmetered', value: formatBytes(unmeteredBytes) },
                { label: 'Metered', value: formatBytes(meteredBytes) },
                { label: 'Overall', value: formatBytes(totalBytes) },
              ].map((col, idx) => (
                <React.Fragment key={col.label}>
                  {idx > 0 && (
                    <div
                      style={{
                        width: 1,
                        marginLeft: 6,
                        marginRight: 6,
                        marginTop: 4,
                        marginBottom: 4,
                        backgroundColor: 'var(--text-secondary)',
                      }}
                    />
                  )}
                  <div className="flex-1 min-w-0 flex flex-col items-center justify-center">
                    <div
                      className="font-mono-num font-bold truncate"
                      style={{ fontSize: 'var(--type-primary-action-size)', color: 'var(--text-primary)' }}
                    >
                      {col.value}
                    </div>
                    <div
                      className="truncate"
                      style={{ marginTop: 2, fontSize: 'var(--type-caption-size)', color: 'var(--text-secondary)' }}
                    >
                      {col.label}
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div style={{ padding: 14 }}>
              <div
                className="w-full overflow-hidden rounded-sm"
                style={{
                  height: 4,
                  backgroundColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.round(unmeteredRatio * 100)}%`,
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>
              {[
                { label: 'Unmetered', value: formatBytes(unmeteredBytes), opacity: 1 },
                { label: 'Metered', value: formatBytes(meteredBytes), opacity: 0.5 },
                { label: 'Overall', value: formatBytes(totalBytes), opacity: 1 },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center"
                  style={{ marginTop: 8, gap: 8 }}
                >
                  <span
                    className="rounded-full shrink-0"
                    style={{
                      width: 18,
                      height: 18,
                      backgroundColor: 'var(--accent)',
                      opacity: row.opacity,
                    }}
                  />
                  <span style={{ fontSize: 'var(--type-row-size)', color: 'var(--text-primary)' }}>
                    {row.label}: {row.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Seven Android-evidenced Stats sections (plus conditional Top Active Connections) */}
        {SUMMARY_SECTION_ORDER.map((sectionId) => {
          if (!sectionAvailable(sectionId)) return null;
          const items = sections[sectionId];
          if (items.length === 0) return null;
          const isBlocked =
            sectionId === 'most_blocked_apps' ||
            sectionId === 'most_blocked_asn' ||
            sectionId === 'most_blocked_blocklists' ||
            sectionId === 'most_blocked_domains' ||
            sectionId === 'most_blocked_ips';
          const isBytes = sectionId === 'most_allowed_apps';
          const totalSum = items.reduce((s, item) => s + item.metricValue, 0);
          const totalLabel = isBytes ? formatBytes(totalSum) : String(totalSum);
          const maxVal = Math.max(1, ...items.map((x) => x.metricValue));

          return (
            <div key={sectionId}>
              <div
                className="stats-section-header flex items-center"
                style={{ paddingLeft: 16, paddingRight: 16, paddingTop: 20 }}
              >
                <div
                  className="flex-1 min-w-0 font-medium truncate"
                  style={{ fontSize: 'var(--type-primary-action-size)', color: 'var(--text-primary)' }}
                >
                  {SECTION_TITLES[sectionId]}
                </div>
                {sectionId === 'top_active_conns' && (
                  <button
                    type="button"
                    onClick={() => setCloseDialogOpen(true)}
                    className="px-3 py-1 rounded-full text-xs font-medium cursor-pointer shrink-0 active:opacity-75"
                    style={{
                      marginRight: 6,
                      backgroundColor: 'var(--surface-variant)',
                      color: 'var(--accent-bad)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    Close All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    pushRoute({
                      name: 'detailedStats',
                      metric: sectionId,
                      period,
                    })
                  }
                  className="px-3.5 py-1 rounded-full text-xs font-medium cursor-pointer shrink-0 active:opacity-75"
                  style={{
                    backgroundColor: 'var(--chip-positive-bg)',
                    color: 'var(--chip-positive-text)',
                  }}
                >
                  Show All
                </button>
              </div>

              {mode === 'insights' ? (
                <div style={{ paddingLeft: 16, paddingRight: 16 }}>
                  {sectionId === 'most_contacted_countries' ? (
                    <div className="flex flex-col">
                      <CountryMap items={items} />
                      <div className="flex flex-col" style={{ gap: 8 }}>
                        {items.map((item) => (
                          <div key={item.id}>
                            <div className="flex items-center text-xs">
                              <span
                                className="flex-1 truncate"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {item.label}
                              </span>
                              <span
                                className="font-mono-num shrink-0"
                                style={{ marginLeft: 8, color: 'var(--text-primary)' }}
                              >
                                {item.metricText}
                              </span>
                            </div>
                            <div
                              className="w-full overflow-hidden rounded-full"
                              style={{
                                height: 3,
                                marginTop: 5,
                                backgroundColor: 'var(--surface-variant)',
                              }}
                            >
                              <div
                                style={{
                                  height: '100%',
                                  width: `${Math.round((item.metricValue / maxVal) * 100)}%`,
                                  backgroundColor: 'var(--accent)',
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <StatsInsightDonut
                        fractions={items.map((x) => x.metricValue)}
                        blocked={isBlocked}
                        totalLabel={totalLabel}
                      />
                      <div className="flex-1 min-w-0 flex flex-col" style={{ marginLeft: 14, gap: 8 }}>
                        {items.map((item) => (
                          <div key={item.id}>
                            <div className="flex items-center text-xs">
                              <span
                                className="flex-1 truncate"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {item.label}
                              </span>
                              <span
                                className="font-mono-num shrink-0"
                                style={{ marginLeft: 8, color: 'var(--text-primary)' }}
                              >
                                {item.metricText}
                              </span>
                            </div>
                            <div
                              className="w-full overflow-hidden rounded-full"
                              style={{
                                height: 3,
                                marginTop: 5,
                                backgroundColor: 'var(--surface-variant)',
                              }}
                            >
                              <div
                                style={{
                                  height: '100%',
                                  width: `${Math.round((item.metricValue / maxVal) * 100)}%`,
                                  backgroundColor: item.blocked ? 'var(--accent-bad)' : 'var(--accent)',
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ paddingLeft: 16, paddingRight: 16 }}>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.appId !== undefined) {
                          pushRoute({ name: 'appInfo', appId: item.appId });
                        } else {
                          pushRoute({
                            name: 'detailedStats',
                            metric: sectionId,
                            period,
                          });
                        }
                      }}
                      className="w-full flex items-center text-left cursor-pointer active:opacity-75"
                      style={{ paddingTop: 8, paddingBottom: 8, gap: 10 }}
                    >
                      {item.appId !== undefined && <AppAvatar name={item.label} size={28} />}
                      <span
                        className="flex-1 min-w-0 truncate"
                        style={{
                          fontSize: 'var(--type-row-size)',
                          color: item.blocked ? 'var(--accent-bad)' : 'var(--text-primary)',
                        }}
                      >
                        {item.label}
                      </span>
                      <span
                        className="font-mono-num shrink-0"
                        style={{ fontSize: 'var(--type-detail-size)', color: 'var(--text-secondary)' }}
                      >
                        {item.metricText}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {closeDialogOpen && (
        <ModalDialog
          title="Close Connections"
          message="Close all connections for all apps?"
          onDismiss={() => setCloseDialogOpen(false)}
          actions={[
            { label: 'Cancel', variant: 'neutral', onClick: () => setCloseDialogOpen(false) },
            {
              label: 'Proceed',
              variant: 'primary',
              onClick: () => {
                setCloseDialogOpen(false);
                updateState(prev => ({...prev, history:prev.history.map(h=>h.active ? {...h,active:false} : h)}));
                showToast('Active connections closed (simulated)');
              },
            },
          ]}
        />
      )}
    </div>
  );
};

export const SummaryStatsFilterSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { dataEpoch, openOverlay, closeTopOverlay } = useApp();
  const { selected, apply } = useStatsFilters();
  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    sig: [...selected].sort().join(','),
  }));
  const [draft, setDraft] = useState<Set<StatsSectionFilter>>(() => new Set(selected));

  const toggle = (f: StatsSectionFilter) => {
    setDraft((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });
  };

  const commit = () => {
    apply(draft.size === 0 ? new Set(ALL_SECTION_FILTERS) : draft);
    onClose();
  };

  const handleApply = () => {
    const currentSig = [...selected].sort().join(',');
    if (dataEpoch !== baseSnapshot.epoch || currentSig !== baseSnapshot.sig) {
      openOverlay({
        type: 'dialog',
        title: 'Filters changed',
        message: 'Summary stats filters changed while this sheet was open.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Reload latest',
            variant: 'neutral',
            onClick: () => {
              closeTopOverlay();
              setBaseSnapshot({ epoch: dataEpoch, sig: currentSig });
              setDraft(new Set(selected));
            },
          },
          {
            label: 'Overwrite',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              commit();
            },
          },
        ],
      });
      return;
    }
    commit();
  };

  return (
    <BottomSheet label="Filter sections" onClose={onClose}>
      <div className="pt-1">
        <div className="flex items-center">
          <span style={{ color: 'var(--text-primary)' }} className="shrink-0 flex items-center">
            <Icon name="ic_filter" size={22} />
          </span>
          <span
            className="flex-1 font-medium"
            style={{ paddingLeft: 8, fontSize: 'var(--type-primary-action-size)', color: 'var(--text-primary)' }}
          >
            Filter sections
          </span>
          <button
            type="button"
            onClick={() => setDraft(new Set(ALL_SECTION_FILTERS))}
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer active:opacity-75"
            style={{ color: 'var(--accent)' }}
          >
            select all
          </button>
        </div>

        <div className="flex flex-wrap" style={{ marginTop: 10, gap: 8 }}>
          {ALL_SECTION_FILTERS.map((filter) => (
            <SegmentedChip
              key={filter}
              label={SECTION_FILTER_LABELS[filter]}
              selected={draft.has(filter)}
              onClick={() => toggle(filter)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer active:opacity-85"
          style={{
            marginTop: 16,
            backgroundColor: 'var(--accent)',
            color: 'var(--text-on-primary)',
          }}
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
  const entryId = useEntryId();
  const isActive = useIsActiveEntry('stats', entryId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const savedScrollTop = useRef(0);

  // Keep the report's scroll position while a selected row's log page is on top.
  useEffect(() => {
    if (isActive && scrollRef.current) {
      scrollRef.current.scrollTop = savedScrollTop.current;
    }
  }, [isActive]);

  const section = (Object.keys(SECTION_TITLES) as StatsSectionId[]).find((key) => key === metric) ??
    (metric === 'countries' ? 'most_contacted_countries' : metric === 'domains' ? 'most_contacted_domains' : 'most_allowed_apps');
  const title = SECTION_TITLES[section];
  const maxMinutes = period === '1h' ? 60 : period === '24h' ? 1440 : 10080;
  const rows = useMemo(() => {
    return aggregateStats(state.history.filter((h) => h.minutesAgo < maxMinutes), state)[section];
  }, [section, state, maxMinutes]);

  const isDomainSection = section === 'most_contacted_domains' || section === 'most_blocked_domains';
  const isIpSection = section === 'most_contacted_ips' || section === 'most_blocked_ips';

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={title} subtitle={`Period: ${period}`} onBack={popRoute} />
      <div
        ref={scrollRef}
        onScroll={(event) => {
          if (isActive) savedScrollTop.current = event.currentTarget.scrollTop;
        }}
        className="flex-1 rethink-scroll pb-8 pt-3"
      >
        <SettingsCard>
          {rows.length === 0 ? (
            <div className="px-4 py-6 text-sm text-center" style={{ color: 'var(--text-secondary)' }}>
              No matching activity in this period.
            </div>
          ) : rows.map((r, i) => {
            const hasAppTarget = 'appId' in r && typeof r.appId === 'number';
            const canDrill = hasAppTarget || isDomainSection || isIpSection;
            const handleOpen = () => {
              if (hasAppTarget) {
                pushRoute({ name: 'appInfo', appId: r.appId! });
              } else if (isDomainSection) {
                pushRoute({
                  name: 'networkLogs',
                  tab: 'all',
                  host: r.label,
                  filterDecision: r.blocked ? 'blocked' : 'allowed',
                  minAgoEnd: maxMinutes,
                  windowLabel: period,
                });
              } else if (isIpSection) {
                pushRoute({
                  name: 'networkLogs',
                  tab: 'all',
                  ip: r.label,
                  filterDecision: r.blocked ? 'blocked' : 'allowed',
                  minAgoEnd: maxMinutes,
                  windowLabel: period,
                });
              }
            };
            return (
              <React.Fragment key={r.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                {canDrill ? (
                  <button
                    type="button"
                    onClick={handleOpen}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {r.label}
                      </div>
                    </div>
                    <div className="text-xs font-mono-num shrink-0" style={{ color: 'var(--accent)' }}>
                      {r.metricText}
                    </div>
                  </button>
                ) : (
                  <div className="w-full px-4 py-3.5 flex items-center justify-between text-left">
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {r.label}
                      </div>
                    </div>
                    <div className="text-xs font-mono-num shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {r.metricText}
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </SettingsCard>
      </div>
    </div>
  );
};

export const NetworkLogsScreen: React.FC<{
  rpnServer?: string;
  rule?: keyof import('../types').GlobalPolicies;
  initialTab?: 'all' | 'network' | 'dns' | 'rethink' | 'wireguard';
  appId?: number;
  filterDecision?: string;
  host?: string;
  ip?: string;
  minAgoStart?: number;
  minAgoEnd?: number;
  windowLabel?: string;
  eventId?: string;
}> = ({
  initialTab = 'network',
  appId,
  filterDecision,
  rule,
  rpnServer,
  host,
  ip,
  minAgoStart,
  minAgoEnd,
  windowLabel,
  eventId,
}) => {
  const { state, popRoute, pushRoute, openOverlay, closeTopOverlay, updateState, showToast } = useApp();
  const [tab, setTab] = useState<'all' | 'network' | 'dns' | 'rethink' | 'wireguard'>(initialTab);
  const [search, setSearch] = useState(rule ? 'rule:' + rule : rpnServer ? 'rpn:' + rpnServer : '');
  const [showFilters, setShowFilters] = useState(false);
  const [decisionFilter, setDecisionFilter] = useState<'all' | 'allowed' | 'blocked'>(
    filterDecision === 'blocked' ? 'blocked' : filterDecision === 'allowed' ? 'allowed' : 'all'
  );
  const [scopeAppId, setScopeAppId] = useState<number | undefined>(appId);
  const [scopeHost, setScopeHost] = useState<string | undefined>(host);
  const [scopeIp, setScopeIp] = useState<string | undefined>(ip);
  const [scopeWindow, setScopeWindow] = useState<{ start?: number; end?: number; label?: string } | null>(
    minAgoStart !== undefined || minAgoEnd !== undefined
      ? { start: minAgoStart, end: minAgoEnd, label: windowLabel }
      : null
  );
  const [focusedEventId, setFocusedEventId] = useState<string | undefined>(eventId);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.history.filter((h) => {
      if (scopeAppId !== undefined && h.app !== scopeAppId) return false;
      if (scopeHost && h.host.toLowerCase() !== scopeHost.toLowerCase()) return false;
      if (scopeIp && h.ip !== scopeIp) return false;
      if (scopeWindow) {
        if (scopeWindow.start !== undefined && h.minutesAgo < scopeWindow.start) return false;
        if (scopeWindow.end !== undefined && h.minutesAgo >= scopeWindow.end) return false;
      }
      if (tab === 'network' && h.kind !== 'connection') return false;
      if (tab === 'dns' && h.kind !== 'dns') return false;
      if (tab === 'rethink' && h.decision !== 'blocked') return false;
      if (tab === 'wireguard' && !state.profiles.some((p) => p.enabled && (p.assignedApps.length === 0 || p.assignedApps.includes(h.app)))) {
        return false;
      }
      if (decisionFilter !== 'all' && h.decision !== decisionFilter) return false;
      if (q.startsWith('rpn:')) return !!h.rpnServer && (q === 'rpn:*' || h.rpnServer.toLowerCase() === q.slice(4));
      if (q.startsWith('rule:')) return h.universalRule?.toLowerCase() === q.slice(5);
      if (q) {
        const appName = state.apps.find((a) => a.id === h.app)?.name.toLowerCase() ?? '';
        const match = h.host.toLowerCase().includes(q) || h.reason.toLowerCase().includes(q) || appName.includes(q) || h.ip.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [state.history, state.apps, state.profiles, scopeAppId, scopeHost, scopeIp, scopeWindow, tab, decisionFilter, search]);

  const scopedAppName = scopeAppId !== undefined ? state.apps.find((a) => a.id === scopeAppId)?.name ?? `App ${scopeAppId}` : null;
  const hasScopeChips = Boolean(scopedAppName || scopeHost || scopeIp || scopeWindow);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Primary tab bar matching logs-network.webp: visible Back + Network | DNS + Android icon right */}
      <div
        className="flex items-center px-1 shrink-0"
        style={{ backgroundColor: 'var(--bg)', borderBottom: '1px solid var(--divider)' }}
      >
        <button
          type="button"
          onClick={popRoute}
          aria-label="Back"
          className="flex items-center justify-center size-12 shrink-0 rounded-full cursor-pointer active:opacity-70 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{ color: 'var(--text-primary)' }}
        >
          <span className="inline-flex rtl:-scale-x-100">
            <Icon name="ic_arrow_back" size={22} />
          </span>
        </button>
        <div className="flex flex-1 items-center">
          {(
            initialTab === 'all' || tab === 'all'
              ? ([
                  { id: 'all', label: 'All' },
                  { id: 'network', label: 'Network' },
                  { id: 'dns', label: 'DNS' },
                ] as const)
              : ([
                  { id: 'network', label: 'Network' },
                  { id: 'dns', label: 'DNS' },
                ] as const)
          ).map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.id)}
                className="flex-1 py-3.5 text-[length:var(--type-title-size)] font-medium cursor-pointer relative"
                style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
              >
                {t.label}
                {active && (
                  <span
                    className="absolute bottom-0 left-8 right-8 h-[2.5px] rounded-t-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label="Console logs"
          onClick={() => pushRoute({ name: 'consoleLogs' })}
          className="flex items-center justify-center rounded-full mr-2 mb-0.5 cursor-pointer opacity-90 active:opacity-100"
          style={{
            width: 36,
            height: 36,
            color: 'var(--accent)',
          }}
        >
          <Icon name="ic_android_icon" size={26} />
        </button>
      </div>

      {/* Rounded pill search bar with filter & trash icons inside */}
      <div className="px-3 pt-3 pb-2 shrink-0 space-y-2">
        <div
          className="flex items-center gap-3 px-4 rounded-full"
          style={{
            height: 52,
            backgroundColor: 'var(--surface-container)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Icon name="ic_search" size={22} color="var(--text-secondary)" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search apps, IPs, domains"
            className="flex-1 min-w-0 bg-transparent text-[length:var(--type-title-size)] outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="p-0.5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Clear search"
            >
              <Icon name="ic_cross" size={18} />
            </button>
          )}
          <button
            type="button"
            aria-label="Filter logs"
            onClick={() => setShowFilters((v) => !v)}
            className="p-1 cursor-pointer"
            style={{ color: decisionFilter !== 'all' || showFilters ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            <Icon name="ic_filter" size={22} />
          </button>
          <button
            type="button"
            aria-label="Clear logs"
            onClick={() => {
              const ids = new Set(items.map(item => item.id));
              openOverlay({type:'dialog',title:'Clear logs?',message:'Delete ' + ids.size + ' matching entries?',
                actions:[{label:'Cancel',onClick:closeTopOverlay},{label:'Delete',variant:'danger',onClick:()=>{
                  updateState(prev => ({...prev, history:prev.history.filter(entry => !ids.has(entry.id))}));
                  closeTopOverlay();
                  showToast('Logs cleared');
                }}]});
            }}
            className="p-1 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_delete" size={22} />
          </button>
        </div>

        {(showFilters || decisionFilter !== 'all' || tab === 'rethink' || tab === 'wireguard') && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {(['all', 'allowed', 'blocked'] as const).map((d) => (
              <SegmentedChip
                key={d}
                label={d.charAt(0).toUpperCase() + d.slice(1)}
                selected={decisionFilter === d}
                onClick={() => setDecisionFilter(d)}
              />
            ))}
            <span aria-hidden="true" className="mx-1 text-[length:var(--type-caption-size)]" style={{ color: 'var(--border)' }}>|</span>
            <SegmentedChip
              label="Rethink"
              selected={tab === 'rethink'}
              onClick={() => setTab(tab === 'rethink' ? (initialTab === 'all' ? 'all' : 'network') : 'rethink')}
            />
            <SegmentedChip
              label="WireGuard"
              selected={tab === 'wireguard'}
              onClick={() => setTab(tab === 'wireguard' ? (initialTab === 'all' ? 'all' : 'network') : 'wireguard')}
            />
          </div>
        )}
        {hasScopeChips && (
          <div className="flex flex-wrap items-center gap-1.5">
            {scopedAppName && (
              <SegmentedChip
                label={`${scopedAppName} ×`}
                selected
                onClick={() => { setScopeAppId(undefined); setFocusedEventId(undefined); }}
              />
            )}
            {scopeHost && (
              <SegmentedChip
                label={`${scopeHost} ×`}
                selected
                onClick={() => { setScopeHost(undefined); setFocusedEventId(undefined); }}
              />
            )}
            {scopeIp && (
              <SegmentedChip
                label={`${scopeIp} ×`}
                selected
                onClick={() => { setScopeIp(undefined); setFocusedEventId(undefined); }}
              />
            )}
            {scopeWindow && (
              <SegmentedChip
                label={`${scopeWindow.label ?? `${scopeWindow.start ?? 0}–${scopeWindow.end ?? '∞'}m`} ×`}
                selected
                onClick={() => setScopeWindow(null)}
              />
            )}
          </div>
        )}
      </div>

      {/* Full-width stacked rows separated by thin dividers */}
      <div className="flex-1 rethink-scroll pb-8 relative">
        {items.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
            {state.logging ? 'No matching log entries.' : 'Logging is paused in Settings.'}
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="sticky top-1.5 z-10 h-0 flex justify-center pointer-events-none">
              <span
                className="px-3.5 py-1 rounded-full text-[length:var(--type-detail-size)] font-medium h-fit"
                style={{
                  backgroundColor: 'var(--surface-container)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                }}
              >
                Today
              </span>
            </div>
            {items.map((evt, idx) => {
              const app = state.apps.find((a) => a.id === evt.app);
              const isBlocked = evt.decision === 'blocked';
              const protocol = evt.kind === 'dns' || evt.universalRule === 'blockUDP' ? 'UDP' : 'TCP';
              const countryCode = inferLogCountry(evt);
              const clock = formatLogClock(state.scenarioStartedAt ?? Date.now(), evt.minutesAgo, idx);
              const isFocused = focusedEventId === evt.id;
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => pushRoute({ name: 'connTracker', eventId: evt.id })}
                  className="w-full min-h-[104px] px-3.5 py-3.5 flex items-center gap-3 text-left cursor-pointer active:opacity-80"
                  style={{
                    backgroundColor: isFocused ? 'var(--chip-bg-highlight)' : undefined,
                    borderLeft: isBlocked ? '2px solid var(--accent-bad)' : isFocused ? '2px solid var(--accent)' : '2px solid transparent',
                    borderBottom: '1px solid var(--divider)',
                  }}
                >
                  <AppIconBadge
                    name={app?.name ?? 'A'}
                    appId={evt.app}
                    size={34}
                    rounded="squircle"
                    muted={isBlocked && evt.app === 6}
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[length:var(--type-row-size)] font-light truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {app?.name ?? `App ${evt.app}`}
                    </div>
                    <div
                      className="text-[length:var(--type-title-size)] font-mono-num font-normal truncate mt-0.5"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {evt.ip}
                    </div>
                    <div
                      className="text-[length:var(--type-detail-size)] truncate"
                      style={{ color: 'var(--text-secondary)', opacity: 0.72 }}
                    >
                      {evt.host}
                    </div>
                    <div
                      className="text-[length:var(--type-detail-size)] truncate mt-1 font-mono-num"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatBytes(evt.upload)}{' '}
                      <span style={{ color: 'var(--accent-bad)', fontSize: 'var(--type-caption-size)' }}>▲</span> /{' '}
                      {formatBytes(evt.download)}{' '}
                      <span style={{ color: 'var(--accent-bad)', fontSize: 'var(--type-caption-size)' }}>▼</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-[60px_34px] gap-x-1 gap-y-1.5 items-center shrink-0">
                    <span
                      className="text-[length:var(--type-caption-size)] font-bold text-center"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {protocol}
                    </span>
                    <span className="flex justify-center">
                      <CountryFlagBadge code={countryCode} size={20} rounded="rect" />
                    </span>
                    <span
                      className="text-[length:var(--type-caption-size)] font-mono-num text-center"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {clock}
                    </span>
                    <span className="flex justify-center" style={{ color: 'var(--text-secondary)' }}>
                      <Icon name="ic_arrow_down_small" size={16} />
                    </span>
                    <span className="flex justify-center">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          background: isBlocked
                            ? 'radial-gradient(circle at 35% 30%, #ff7b82 0%, #d92626 68%, #8f1414 100%)'
                            : 'var(--accent)',
                          opacity: isBlocked ? 1 : 0.75,
                        }}
                      />
                    </span>
                    <span />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const ConnTrackerScreen: React.FC<{ eventId: string }> = ({ eventId }) => {
  const { state, popRoute, addOrUpdateRule, pushRoute, showToast } = useApp();
  const evt: HistoryEvent | undefined = state.history.find((h) => h.id === eventId);

  if (!evt) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="Connection Details" onBack={popRoute} />
        <div className="p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Log entry is no longer available.
        </div>
      </div>
    );
  }

  const app = state.apps.find((a) => a.id === evt.app);
  const rule = state.rules.find(r => r.id === evt.reasonId);
  const list = state.blocklists.find(b => b.id === evt.reasonId);
  const policy = universalRules.find(([key]) => key === evt.universalRule);
  // A live rule can be edited or removed after the event was recorded.
  const reasonLabel = evt.reason || 'Reason unavailable';
  const current = list ? list.name + ' · ' + list.source + ' DNS blocklist · ' + (list.enabled ? 'enabled' : 'disabled')
    : policy ? policy[1] + ' · ' + (state.globalPolicies[policy[0]] ? 'enabled' : 'disabled')
    : rule ? [rule.app === null ? 'All apps' : state.apps.find(a => a.id === rule.app)?.name ?? 'Unknown app',
        rule.scope, rule.match, rule.action].filter(Boolean).join(' · ')
    : evt.reasonId || evt.universalRule ? 'The linked setting is no longer available.'
    : 'No setting was linked to this event.';

  function inspectSource() {
    if (list) pushRoute({ name: 'blocklists', source: list.source });
    else if (policy) pushRoute({ name: 'universalFirewall' });
    else if (rule && (rule.scope === 'ip' || rule.scope === 'domain')) {
      pushRoute({ name: 'customRules', tab: rule.scope, appId: rule.app,
        scope: rule.app === null ? 'ALL_RULES' : 'APP_SPECIFIC_RULES' });
    } else if (rule?.app != null) pushRoute({ name:'appInfo', appId: rule.app });
    else pushRoute({ name:'firewall' });
  }

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={evt.host}
        subtitle={`${app?.name ?? `App ${evt.app}`} · ${evt.ip}`}
        onBack={popRoute}
      />
      <div className="flex-1 rethink-scroll px-4 pt-3 pb-8 space-y-4">
        <div className="flex items-center gap-3">
          <AppIconBadge name={app?.name ?? 'A'} appId={evt.app} size={40} rounded="squircle" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
              {app?.name ?? `App ${evt.app}`}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {evt.kind.toUpperCase()} · {evt.network.toUpperCase()} · {evt.minutesAgo === 0 ? 'just now' : `${evt.minutesAgo}m ago`}
            </div>
          </div>
          <span
            className="px-2 py-1 rounded-full text-[length:var(--type-caption-size)] font-semibold"
            style={{
              backgroundColor: evt.decision === 'blocked' ? 'var(--chip-negative-bg)' : 'var(--chip-positive-bg)',
              color: evt.decision === 'blocked' ? 'var(--accent-bad)' : 'var(--accent-good)',
            }}
          >
            {evt.decision}
          </span>
        </div>

        <div className="rounded-2xl p-3.5 space-y-2 text-xs" style={{ backgroundColor: 'var(--surface-container)' }}>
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

        <div className="text-sm [overflow-wrap:anywhere]">
          <p className="font-medium">Current settings</p>
          <p>{current}</p>
          {(list || rule || policy) && (
            <button className="min-h-12 text-[var(--accent)]" onClick={inspectSource}>Review current settings</button>
          )}
        </div>
        {app && <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Temporary · all of {app.name}</span>
          <TemporaryAction app={app.id} allow={evt.decision === 'blocked'} />
        </div>}
        <p className="text-sm">Persistent domain rules</p>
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
              popRoute();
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
              popRoute();
            }}
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
          >
            Block {evt.host} for {app?.name ?? 'this app'}
          </button>
          <button
            type="button"
            onClick={() => pushRoute({ name: 'appInfo', appId: evt.app })}
            className="w-full py-2 rounded-full text-xs font-medium cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Open {app?.name ?? 'app'} details
          </button>
        </div>
      </div>
    </div>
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
      <div className="rethink-scroll p-3 font-mono-num text-[length:var(--type-caption-size)] space-y-1.5">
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
                  <span className="text-[length:var(--type-caption-size)] shrink-0" style={{ color: 'var(--text-secondary)' }}>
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

