import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../store/useAppState';
import {
  computeAppSummary,
  computeProxyHealth,
  computeRuleCounts,
  formatBytes,
  formatUptime,
} from '../store/scenarios';
import { Icon } from '../components/Icon';
import { SegmentedChip } from '../components/Controls';
import {
  ActivityHeatmap,
  TopAppsHistogram,
  TrafficSplineChart,
  buildHeatmapIntervals,
  buildTopAppsEntries,
} from '../components/HomeCharts';

function useIsWide(): boolean {
  const [wide, setWide] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 600 : false));
  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 600);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return wide;
}

const AnimatedStartBorder: React.FC<{ active: boolean }> = ({ active }) => {
  const [angle, setAngle] = useState(0);
  useEffect(() => {
    if (!active) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      setAngle(-((elapsed % 4000) / 4000) * 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  if (!active) return null;
  const hue = Math.round(((Math.abs(angle) * 1.33) + 180) % 360);
  const color = `hsl(${hue}, 85%, 66%)`;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[28px]"
      style={{
        padding: 2.5,
        background: `conic-gradient(from ${angle}deg, transparent 0deg, ${color} 90deg, transparent 180deg, ${color} 270deg, transparent 360deg)`,
        WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    />
  );
};

export const HomeScreen: React.FC = () => {
  const {
    state,
    pushRoute,
    openOverlay,
    startVpnFlow,
    pauseVpn,
    openHomeProxyRoute,
    setDemoOpen,
    showToast,
  } = useApp();

  const wide = useIsWide();
  const running = state.service === 'running';
  const firewallActive = running && state.mode !== 'dns';
  const dnsActive = running && state.mode !== 'firewall';

  const [rulesPage, setRulesPage] = useState(0);
  const [logsPage, setLogsPage] = useState(0);
  const [logsDotsVisible, setLogsDotsVisible] = useState(false);
  const [activityBlocked, setActivityBlocked] = useState(false);
  const [topAppsBlocked, setTopAppsBlocked] = useState(false);
  const [selectedBarIdx, setSelectedBarIdx] = useState(-1);
  const dotsTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);

  const logsPageCount = firewallActive ? 3 : 2;

  // Clamp logsPage when mode changes
  useEffect(() => {
    setLogsPage((prev) => Math.min(prev, logsPageCount - 1));
  }, [logsPageCount]);

  // Transient 3s page dots whenever page changes or becomes multi-page
  const revealLogsDotsTemporarily = () => {
    if (!running || !state.logging || logsPageCount <= 1) {
      setLogsDotsVisible(false);
      return;
    }
    setLogsDotsVisible(true);
    if (dotsTimerRef.current) window.clearTimeout(dotsTimerRef.current);
    dotsTimerRef.current = window.setTimeout(() => setLogsDotsVisible(false), 3000);
  };

  useEffect(() => {
    revealLogsDotsTemporarily();
    return () => {
      if (dotsTimerRef.current) window.clearTimeout(dotsTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logsPage, logsPageCount, running, state.logging]);

  const resolverObj = useMemo(
    () => state.resolvers.find((r) => r.id === state.resolver) ?? state.resolvers[0],
    [state.resolvers, state.resolver]
  );

  const proxyHealth = useMemo(() => computeProxyHealth(state), [state]);
  const appSummary = useMemo(() => computeAppSummary(state.apps), [state.apps]);
  const ruleCounts = useMemo(() => computeRuleCounts(state), [state.rules, state.globalPolicies]);
  const heatmapIntervals = useMemo(() => buildHeatmapIntervals(state.history), [state.history]);

  const allowedCount = useMemo(
    () => state.history.filter((e) => e.decision === 'allowed').length,
    [state.history]
  );
  const blockedCount = useMemo(
    () => state.history.filter((e) => e.decision === 'blocked').length,
    [state.history]
  );

  const topAppsEntries = useMemo(
    () => buildTopAppsEntries(state.history, state.apps, topAppsBlocked),
    [state.history, state.apps, topAppsBlocked]
  );

  const totalUpload = useMemo(
    () => state.history.reduce((s, e) => s + (e.decision === 'allowed' ? e.upload || 0 : 0), 0),
    [state.history]
  );
  const totalDownload = useMemo(
    () => state.history.reduce((s, e) => s + (e.decision === 'allowed' ? e.download || 0 : 0), 0),
    [state.history]
  );
  const selectedAppEntry = selectedBarIdx >= 0 ? topAppsEntries[selectedBarIdx] : null;

  const recentBlockedApps = useMemo(() => {
    const ids = Array.from(new Set(state.history.filter((e) => e.decision === 'blocked').map((e) => e.app)));
    return ids.map((id) => state.apps.find((a) => a.id === id)).filter(Boolean);
  }, [state.history, state.apps]);

  const protectionText = useMemo(() => {
    if (state.service === 'paused') return 'PAUSED';
    if (!running) return 'UNPROTECTED';
    if (state.mode === 'dns') return 'DNS ONLY';
    if (state.mode === 'firewall') return 'FIREWALL ONLY';
    return 'PROTECTED';
  }, [running, state.service, state.mode]);

  const handleDnsCardClick = () => {
    if (state.privateDnsActive) {
      openOverlay({
        type: 'dialog',
        title: 'Turn off Private DNS',
        message:
          'Rethink\'s DNS settings are overridden by Android\'s Private DNS.\n\nTo use Rethink\'s DNS go to Android Settings and turn off "Private DNS".',
        dismissible: false,
        actions: [
          { label: 'Dismiss', variant: 'neutral', onClick: () => {} },
          {
            label: 'Go to Settings',
            variant: 'primary',
            onClick: () => showToast('Simulated Android Private DNS settings'),
          },
        ],
      });
      return;
    }
    pushRoute({ name: 'dnsDetail', tab: 'configure' });
  };

  // Uptime long-hold (1s) opens simulation controls (hidden demo gesture)
  const startUptimeHold = () => {
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      setDemoOpen(true);
    }, 1000);
  };
  const endUptimeHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const rulePages = [
    {
      count: ruleCounts.universalCount,
      label: 'universal firewall rules',
      onClick: () => pushRoute({ name: 'universalFirewall' }),
    },
    {
      count: ruleCounts.ipCount,
      label: 'universal IP rules',
      onClick: () =>
        pushRoute({ name: 'customRules', tab: 'ip', scope: 'APP_SPECIFIC_RULES', appId: null }),
    },
    {
      count: ruleCounts.domainCount,
      label: 'universal domain rules',
      onClick: () =>
        pushRoute({ name: 'customRules', tab: 'domain', scope: 'APP_SPECIFIC_RULES', appId: null }),
    },
  ];

  const cardSurfaceStyle = (radius: number, noShadow = false): React.CSSProperties => ({
    backgroundColor: 'var(--surface-container)',
    borderRadius: radius,
    boxShadow: noShadow ? 'none' : 'var(--card-shadow)',
  });

  const dnsCard = (
    <button
      type="button"
      onClick={handleDnsCardClick}
      className="w-full text-left cursor-pointer active:opacity-90 flex flex-col justify-center"
      style={{
        ...cardSurfaceStyle(24),
        padding: '12px 24px',
        minHeight: wide ? 80 : 68,
        height: '100%',
      }}
    >
      <div
        className="truncate font-medium"
        style={{ fontSize: 14, color: 'var(--text-primary)' }}
      >
        {dnsActive ? resolverObj?.name ?? 'DNS' : 'DNS · off'}
      </div>
      <div
        className="truncate mt-0.5"
        style={{
          fontSize: 10,
          color:
            dnsActive && state.dns === 'timeout'
              ? 'var(--accent-bad)'
              : dnsActive && state.connectivity === 'offline'
              ? 'var(--accent-warning)'
              : 'var(--text-secondary)',
        }}
      >
        {!dnsActive
          ? 'Tap to configure DNS'
          : state.connectivity === 'offline'
          ? 'Offline'
          : state.dns === 'timeout'
          ? 'Timeout'
          : state.dns === 'unknown'
          ? 'Unknown'
          : `Connected · ${resolverObj?.latencyMs ?? 0}ms`}
      </div>
    </button>
  );

  const assistCard = (
    <button
      type="button"
      onClick={() => openOverlay({ type: 'firewallAssistSheet' })}
      className="w-full h-full flex flex-col items-center justify-center gap-1 p-1 cursor-pointer active:opacity-90"
      style={{
        ...cardSurfaceStyle(16, true),
        opacity: running ? 1 : 0.65,
        minHeight: wide ? 80 : 68,
      }}
    >
      <div className="flex items-center justify-center">
        {!running || !state.logging || recentBlockedApps.length === 0 ? (
          <Icon name="ic_firewall_bubble" size={20} color="var(--text-secondary)" />
        ) : (
          <div className="flex items-center -space-x-1.5">
            {recentBlockedApps.slice(0, 3).map((app) => (
              <span
                key={app!.id}
                className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-bold border"
                style={{
                  backgroundColor: 'var(--chip-negative-bg)',
                  color: 'var(--accent-bad)',
                  borderColor: 'var(--surface-container)',
                }}
              >
                {app!.name.charAt(0)}
              </span>
            ))}
            {recentBlockedApps.length > 3 && (
              <span className="pl-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                +{recentBlockedApps.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
      <div
        className="text-center leading-tight line-clamp-2"
        style={{ fontSize: 12, color: 'var(--text-secondary)' }}
      >
        {!running
          ? 'Firewall'
          : !state.logging
          ? 'Logs off'
          : recentBlockedApps.length > 0
          ? `${recentBlockedApps.length} blocked`
          : 'Assist'}
      </div>
    </button>
  );

  const rulesCard = (
    <div
      className="w-full flex flex-col justify-between"
      style={{
        ...cardSurfaceStyle(18, true),
        height: wide ? 80 : 84,
        padding: '10px 14px 8px 14px',
        opacity: firewallActive ? 1 : 0.55,
      }}
    >
      <button
        type="button"
        onClick={rulePages[rulesPage].onClick}
        className="flex items-center w-full text-left pl-2.5 py-1 cursor-pointer active:opacity-80 min-w-0"
      >
        <span
          className="font-mono-num font-bold shrink-0"
          style={{ fontSize: 16, color: 'var(--text-primary)' }}
        >
          {rulePages[rulesPage].count}
        </span>
        <span
          className="truncate ml-1.5"
          style={{ fontSize: 12, letterSpacing: '0.02em', color: 'var(--text-primary)' }}
        >
          {rulePages[rulesPage].label.charAt(0).toUpperCase() + rulePages[rulesPage].label.slice(1)}
        </span>
      </button>
      <div className="flex items-center justify-center gap-1.5">
        {rulePages.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Rules page ${i + 1} of 3`}
            onClick={() => setRulesPage(i)}
            className="p-1.5 cursor-pointer flex items-center justify-center"
          >
            <span
              className="rounded-full block"
              style={{
                width: wide ? 6 : 4,
                height: wide ? 6 : 4,
                backgroundColor: 'var(--text-secondary)',
                opacity: rulesPage === i ? 1 : 0.35,
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const proxyCard = (
    <button
      type="button"
      onClick={openHomeProxyRoute}
      className="w-full text-left cursor-pointer active:opacity-90 flex flex-col justify-center"
      style={{
        ...cardSurfaceStyle(18),
        minHeight: 120,
        padding: 12,
      }}
    >
      {proxyHealth.showInactive ? (
        <div
          className="w-full text-center font-medium"
          style={{
            fontSize: wide ? 20 : 12,
            color: 'var(--text-primary)',
            opacity: 0.5,
          }}
        >
          Proxy Inactive
        </div>
      ) : (
        <div className="w-full">
          <div
            className="truncate font-medium"
            style={{ fontSize: 14, color: 'var(--text-primary)' }}
          >
            {proxyHealth.summaryLabel}
          </div>
          <div className="h-[18px]" />
          <div className="flex items-start gap-0.5 w-full">
            {[
              { label: 'ACTIVE', count: proxyHealth.active, color: 'var(--accent)' },
              { label: 'IDLE', count: proxyHealth.idle, color: 'var(--accent-warning)' },
              { label: 'FAILING', count: proxyHealth.failing, color: 'var(--accent-bad)' },
              ...(proxyHealth.isStoppedSlotVisible
                ? [{ label: 'STOPPED', count: proxyHealth.stopped, color: 'var(--text-secondary)' }]
                : []),
            ].map((col) => (
              <div key={col.label} className="flex-1 flex flex-col items-center min-w-0">
                <div className="w-full h-[4px] rounded-[1px]" style={{ backgroundColor: col.color }} />
                <div className="flex items-center gap-0.5 mt-[3px]">
                  <span
                    className="w-[5px] h-[5px] rounded-full shrink-0"
                    style={{ backgroundColor: col.color }}
                  />
                  <span
                    className="font-mono-num"
                    style={{ fontSize: 12, color: col.color }}
                  >
                    {col.count}
                  </span>
                </div>
                <span
                  className="truncate w-full text-center"
                  style={{
                    fontSize: 8,
                    letterSpacing: '0.05em',
                    color: 'var(--text-secondary)',
                    opacity: 0.85,
                  }}
                >
                  {col.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </button>
  );

  const appsCard = (
    <button
      type="button"
      onClick={() => pushRoute({ name: 'apps' })}
      className="w-full text-left cursor-pointer active:opacity-90"
      style={{
        ...cardSurfaceStyle(18),
        padding: '12px 16px',
      }}
    >
      {wide ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline">
            <span className="font-mono-num font-normal" style={{ fontSize: 22, color: 'var(--text-primary)' }}>
              {appSummary.allowed}
            </span>
            <span className="font-mono-num" style={{ fontSize: 14, color: 'var(--text-secondary)', opacity: 0.8 }}>
              /{appSummary.total}
            </span>
            <span
              className="uppercase ml-2"
              style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.8 }}
            >
              Apps
            </span>
          </div>
          <div className="flex items-center">
            <div className="flex-1 grid grid-cols-2 gap-x-2 gap-y-1.5 text-right uppercase" style={{ fontSize: 10, color: 'var(--text-secondary)', opacity: 0.8 }}>
              <span className="truncate">{appSummary.blocked} blocked</span>
              <span className="truncate">{appSummary.isolated} isolated</span>
              <span className="truncate">{appSummary.bypassed} bypassed</span>
              <span className="truncate">{appSummary.excluded} excluded</span>
            </div>
            <span className="pl-2.5 text-xl" style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>›</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center">
          <div className="flex items-baseline shrink-0">
            <span className="font-mono-num font-normal" style={{ fontSize: 22, color: 'var(--text-primary)' }}>
              {appSummary.allowed}
            </span>
            <span className="font-mono-num" style={{ fontSize: 14, color: 'var(--text-secondary)', opacity: 0.8 }}>
              /{appSummary.total}
            </span>
            <span
              className="uppercase ml-2"
              style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.8 }}
            >
              Apps
            </span>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-x-1 gap-y-1 pl-3 pr-2 text-right uppercase min-w-0" style={{ fontSize: 10, color: 'var(--text-secondary)', opacity: 0.8 }}>
            <span className="truncate">{appSummary.blocked} blocked</span>
            <span className="truncate">{appSummary.isolated} isolated</span>
            <span className="truncate">{appSummary.bypassed} bypassed</span>
            <span className="truncate">{appSummary.excluded} excluded</span>
          </div>
          <span className="pl-1 text-xl shrink-0" style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>›</span>
        </div>
      )}
    </button>
  );

  // Per screens.md: disableLogsCard hides the parent card and pager when logging is false
  const logsCard = state.logging ? (
    <div
      className="w-full relative"
      style={{
        ...cardSurfaceStyle(18),
        padding: wide ? 20 : 16,
        minHeight: wide ? 208 : 222,
      }}
    >
      {!running ? (
        <div
          className="flex flex-col items-center justify-center text-center"
          style={{ minHeight: wide ? 168 : 190, color: 'var(--text-secondary)' }}
        >
          <div className="text-xs opacity-80">Start Rethink to view live activity</div>
        </div>
      ) : (
        <div
          className="relative flex flex-col justify-between cursor-pointer"
          style={{ minHeight: wide ? 168 : 190 }}
          onClick={() => pushRoute({ name: 'networkLogs', tab: 'network' })}
        >
          {logsPage === 0 && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="flex items-start gap-2">
                <div className="flex-1 flex items-end gap-6 min-w-0">
                  <div style={{ opacity: activityBlocked ? 0.45 : 1 }}>
                    <div className="font-mono-num leading-none" style={{ fontSize: 28, color: 'var(--text-primary)' }}>
                      {allowedCount}
                    </div>
                    <div className="uppercase mt-1" style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}>
                      Allowed
                    </div>
                  </div>
                  <div style={{ opacity: activityBlocked ? 1 : 0.45 }}>
                    <div className="font-mono-num leading-none" style={{ fontSize: 24, color: 'var(--text-secondary)' }}>
                      {blockedCount}
                    </div>
                    <div className="uppercase mt-1" style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}>
                      Blocked
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <SegmentedChip label="Allowed" selected={!activityBlocked} onClick={() => setActivityBlocked(false)} />
                  <SegmentedChip label="Blocked" selected={activityBlocked} onClick={() => setActivityBlocked(true)} />
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center font-mono-num" style={{ fontSize: 8, letterSpacing: '0.05em', color: 'var(--text-secondary)', opacity: 0.55 }}>
                  <span className="flex-1">24</span>
                  <span className="flex-1">18</span>
                  <span className="flex-1">12</span>
                  <span className="flex-1">6</span>
                  <span style={{ fontSize: 10 }}>now</span>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <ActivityHeatmap
                    intervals={heatmapIntervals}
                    blocked={activityBlocked}
                    light={state.theme === 'light'}
                    onCellClick={(idx) =>
                      openOverlay({
                        type: 'logIntervalSheet',
                        intervalIndex: idx,
                        blocked: activityBlocked,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-3">
                <span className="uppercase" style={{ fontSize: 10, letterSpacing: '0.08em', color: 'var(--text-secondary)', opacity: 0.8 }}>
                  Last 24 hours
                </span>
                <div className="flex items-center gap-0.5 text-[11px]" style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>
                  <span className="mr-0.5">less</span>
                  {[
                    { s: 2, a: 0.2 },
                    { s: 4, a: 0.4 },
                    { s: 5, a: 0.7 },
                    { s: 5.5, a: 0.9 },
                  ].map((d, i) => (
                    <span
                      key={i}
                      className="rounded-full inline-block"
                      style={{
                        width: d.s,
                        height: d.s,
                        backgroundColor: 'var(--text-secondary)',
                        opacity: d.a,
                      }}
                    />
                  ))}
                  <span className="ml-0.5">more</span>
                </div>
              </div>
            </div>
          )}

          {firewallActive && logsPage === 1 && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-start gap-4">
                  <div>
                    <div className="font-mono-num" style={{ fontSize: 18, color: 'var(--text-primary)' }}>
                      {topAppsBlocked
                        ? selectedAppEntry
                          ? selectedAppEntry.blockedCount
                          : blockedCount
                        : formatBytes(
                            selectedAppEntry
                              ? selectedAppEntry.wifiUpload + selectedAppEntry.mobileUpload
                              : totalUpload
                          )}
                    </div>
                    <div className="uppercase" style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}>
                      {topAppsBlocked ? (selectedAppEntry ? selectedAppEntry.name : 'Blocked') : 'Upload'}
                    </div>
                  </div>
                  {!topAppsBlocked && (
                    <div>
                      <div className="font-mono-num" style={{ fontSize: 18, color: 'var(--text-primary)' }}>
                        {formatBytes(
                          selectedAppEntry
                            ? selectedAppEntry.wifiDownload + selectedAppEntry.mobileDownload
                            : totalDownload
                        )}
                      </div>
                      <div className="uppercase" style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}>
                        {selectedAppEntry ? selectedAppEntry.name : 'Download'}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <SegmentedChip
                    label="Allowed"
                    selected={!topAppsBlocked}
                    onClick={() => {
                      setTopAppsBlocked(false);
                      setSelectedBarIdx(-1);
                    }}
                  />
                  <SegmentedChip
                    label="Blocked"
                    selected={topAppsBlocked}
                    onClick={() => {
                      setTopAppsBlocked(true);
                      setSelectedBarIdx(-1);
                    }}
                  />
                </div>
              </div>

              <div className="my-2">
                <TopAppsHistogram
                  entries={topAppsEntries}
                  blocked={topAppsBlocked}
                  selectedIndex={selectedBarIdx}
                  onSelect={setSelectedBarIdx}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="uppercase truncate" style={{ fontSize: 10, letterSpacing: '0.08em', color: 'var(--text-secondary)', opacity: 0.8 }}>
                  {selectedAppEntry ? `${selectedAppEntry.name} · Last 24 hours` : 'Last 24 hours'}
                </span>
                <div className="flex items-center gap-2 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  <Icon name="ic_firewall_wifi_on" size={12} />
                  <Icon name="ic_firewall_data_on" size={12} />
                </div>
              </div>
            </div>
          )}

          {logsPage === logsPageCount - 1 && (
            <div className="flex-1 flex flex-col">
              <TrafficSplineChart history={state.history} />
            </div>
          )}

          {/* Swipe / click page switcher + transient dots */}
          <div
            className={`absolute left-0 right-0 bottom-0 flex justify-center items-center gap-1 transition-opacity duration-200 ${
              logsDotsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            style={{ transform: 'translateY(8px)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {Array.from({ length: logsPageCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Logs page ${idx + 1} of ${logsPageCount}`}
                onClick={() => {
                  setLogsPage(idx);
                  revealLogsDotsTemporarily();
                }}
                className="p-2 cursor-pointer"
              >
                <span
                  className="block rounded-full"
                  style={{
                    width: wide ? 6 : 4,
                    height: wide ? 6 : 4,
                    backgroundColor: 'var(--text-secondary)',
                    opacity: logsPage === idx ? 1 : 0.35,
                  }}
                />
              </button>
            ))}
          </div>

          {/* Invisible edge arrows to allow mouse paging on desktop alongside dots */}
          {logsPageCount > 1 && (
            <div className="flex items-center justify-end gap-1 absolute right-0 -bottom-2 opacity-60 hover:opacity-100" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Previous logs view"
                onClick={() => {
                  setLogsPage((p) => (p - 1 + logsPageCount) % logsPageCount);
                  revealLogsDotsTemporarily();
                }}
                className="px-1.5 text-xs cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next logs view"
                onClick={() => {
                  setLogsPage((p) => (p + 1) % logsPageCount);
                  revealLogsDotsTemporarily();
                }}
                className="px-1.5 text-xs cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                ›
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  ) : null;

  return (
    <div className="flex flex-col h-full w-full" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="flex-1 rethink-scroll pb-8">
        {/* Protection Row */}
        <div
          className="flex items-center gap-2"
          style={{ paddingTop: 16, paddingLeft: 26, paddingRight: 26, minHeight: 40 }}
        >
          <button
            type="button"
            onClick={() => {
              if (state.canRethinkBlockItself) {
                pushRoute({ name: 'appInfo', appId: state.apps[0]?.id ?? 1 });
              }
            }}
            className="flex-1 text-left truncate uppercase font-medium cursor-pointer"
            style={{
              fontSize: 12,
              letterSpacing: '0.04em',
              color:
                state.service === 'running'
                  ? 'var(--text-primary)'
                  : state.service === 'paused'
                  ? 'var(--accent-warning)'
                  : 'var(--text-secondary)',
            }}
          >
            {protectionText}
          </button>
          <span
            onPointerDown={startUptimeHold}
            onPointerUp={endUptimeHold}
            onPointerLeave={endUptimeHold}
            onPointerCancel={endUptimeHold}
            className="truncate text-right font-mono-num select-none"
            style={{
              maxWidth: 120,
              fontSize: 10,
              color: 'var(--text-secondary)',
              opacity: 0.7,
            }}
          >
            {running ? formatUptime(state.uptimeSeconds) : state.service === 'paused' ? 'paused' : ''}
          </span>
        </div>

        {/* Cards Grid */}
        {wide ? (
          <div className="px-3 pt-3 flex flex-col gap-3">
            <div className="grid gap-3" style={{ gridTemplateColumns: '38% 1fr 42%' }}>
              <div>{dnsCard}</div>
              <div>{assistCard}</div>
              <div>{rulesCard}</div>
            </div>
            <div className="grid gap-3" style={{ gridTemplateColumns: '58% 1fr' }}>
              <div>{logsCard}</div>
              <div className="flex flex-col gap-3">
                {proxyCard}
                {appsCard}
              </div>
            </div>
          </div>
        ) : (
          <div className="px-3 pt-2 flex flex-col gap-3">
            <div className="grid gap-2.5 items-stretch" style={{ gridTemplateColumns: '62% 1fr' }}>
              <div>{dnsCard}</div>
              <div>{assistCard}</div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 items-stretch">
              <div className="flex items-center">{rulesCard}</div>
              <div>{proxyCard}</div>
            </div>
            {logsCard && <div>{logsCard}</div>}
            <div>{appsCard}</div>
          </div>
        )}
      </div>

      {/* Bottom Action Controls */}
      <div className="flex justify-center w-full shrink-0">
        <div
          className="flex items-center w-full"
          style={{
            maxWidth: 720,
            paddingLeft: 20,
            paddingRight: 20,
            paddingBottom: 20,
            paddingTop: 8,
            gap: 12,
            minHeight: 64,
          }}
        >
          <button
            type="button"
            aria-label="Pause"
            onClick={pauseVpn}
            className="flex items-center justify-center rounded-[16px] shrink-0 cursor-pointer active:opacity-80"
            style={{
              width: 50,
              height: 56,
              backgroundColor: 'var(--surface-container)',
              color: 'var(--text-primary)',
            }}
          >
            <Icon name="ic_pause" size={20} />
          </button>

          <button
            type="button"
            onClick={startVpnFlow}
            className="relative flex-1 flex items-center justify-center rounded-[28px] uppercase font-mono-num font-semibold cursor-pointer active:opacity-90 overflow-hidden"
            style={{
              minHeight: 56,
              fontSize: 16,
              backgroundColor: running ? 'var(--surface-container)' : 'var(--accent)',
              color: running ? 'var(--text-primary)' : 'var(--text-on-primary)',
              border: running ? '1px solid var(--border)' : 'none',
            }}
          >
            <span>{running ? 'STOP' : 'START'}</span>
            <AnimatedStartBorder active={!running} />
          </button>

          <button
            type="button"
            aria-label="Protection modes"
            onClick={() => openOverlay({ type: 'homeModeSheet' })}
            className="flex items-center justify-center rounded-[16px] shrink-0 cursor-pointer active:opacity-80"
            style={{
              width: 50,
              height: 56,
              backgroundColor: 'var(--surface-container)',
              color: 'var(--text-primary)',
            }}
          >
            <Icon name="ic_arrow_down" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
