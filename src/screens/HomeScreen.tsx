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
import { AppIconBadge } from '../components/AppBadge';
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

const SeparateSeriesPills: React.FC<{
  rightSelected: boolean;
  onSelectLeft: () => void;
  onSelectRight: () => void;
}> = ({ rightSelected, onSelectLeft, onSelectRight }) => (
  <div
    className="inline-flex items-center gap-1.5 shrink-0"
    onClick={(e) => e.stopPropagation()}
  >
    <button
      type="button"
      onClick={onSelectLeft}
      className="px-3 h-[28px] rounded-full text-[12px] font-medium cursor-pointer transition-colors"
      style={{
        backgroundColor: !rightSelected ? 'rgba(91, 192, 248, 0.14)' : 'var(--surface-variant)',
        color: !rightSelected ? 'var(--accent)' : 'var(--text-primary)',
        border: !rightSelected ? '1.5px solid var(--accent)' : '1px solid transparent',
      }}
    >
      Allowed
    </button>
    <button
      type="button"
      onClick={onSelectRight}
      className="px-3 h-[28px] rounded-full text-[12px] font-medium cursor-pointer transition-colors"
      style={{
        backgroundColor: rightSelected ? 'rgba(245, 125, 146, 0.14)' : 'var(--surface-variant)',
        color: rightSelected ? 'var(--accent-bad)' : 'var(--text-primary)',
        border: rightSelected ? '1.5px solid var(--accent-bad)' : '1px solid transparent',
      }}
    >
      Blocked
    </button>
  </div>
);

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
  const hue = Math.round((Math.abs(angle) * 1.33 + 180) % 360);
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
    closeTopOverlay,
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
  const rulesSwipeStartX = useRef<number | null>(null);
  const rulesSwiped = useRef(false);
  const logsSwipeStartX = useRef<number | null>(null);
  const logsSwiped = useRef(false);

  const logsPageCount = firewallActive ? 3 : 2;

  useEffect(() => {
    setLogsPage((prev) => Math.min(prev, logsPageCount - 1));
  }, [logsPageCount]);

  // Transient 3s page dots whenever page changes or becomes multi-page (per HomeScreenFragment.kt.txt)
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
    if (!running) return 'NOT PROTECTED';
    if (state.rpnActive) return 'PROTECTED WITH RPN';
    if (state.mode === 'dns') return 'DNS ONLY';
    if (state.mode === 'firewall') return 'FIREWALL ONLY';
    return 'PROTECTED';
  }, [running, state.service, state.mode, state.rpnActive]);

  const handleDnsCardClick = () => {
    if (state.privateDnsActive) {
      openOverlay({
        type: 'dialog',
        title: 'Turn off Private DNS',
        message:
          "Rethink's DNS settings are overridden by Android's Private DNS.\n\nTo use Rethink's DNS go to Android Settings and turn off \"Private DNS\".",
        dismissible: false,
        actions: [
          { label: 'Dismiss', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Go to Settings',
            variant: 'primary',
            onClick: () => { closeTopOverlay(); showToast('Simulated Android Private DNS settings'); },
          },
        ],
      });
      return;
    }
    pushRoute({ name: 'dnsDetail', tab: 'configure' });
  };

  // Uptime long-hold (1s) opens hidden simulation controls
  const startUptimeHold = () => {
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => setDemoOpen(true), 1000);
  };
  const endUptimeHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  // Exact rules pager pages per HomeScreenFragment.kt.txt
  const rulePages = [
    {
      count: firewallActive ? ruleCounts.universalCount : 0,
      label: 'universal firewall rules',
      onClick: () => pushRoute({ name: 'universalFirewall' }),
    },
    {
      count: firewallActive ? ruleCounts.ipCount : 0,
      label: 'universal IP rules',
      onClick: () => pushRoute({ name: 'customRules', tab: 'ip', scope: 'APP_SPECIFIC_RULES', appId: null }),
    },
    {
      count: firewallActive ? ruleCounts.domainCount : 0,
      label: 'universal domain rules',
      onClick: () => pushRoute({ name: 'customRules', tab: 'domain', scope: 'APP_SPECIFIC_RULES', appId: null }),
    },
  ];

  // Exact applyProxyHealthColorScheme(colored) from HomeScreenFragment.kt.txt lines 1449-1493
  // Colored ONLY when RPN is active; monochrome stepped alpha otherwise!
  const coloredProxyHealth = state.rpnActive;
  const proxyColumns = [
    {
      label: 'ACTIVE',
      count: proxyHealth.active,
      color: coloredProxyHealth ? 'var(--accent)' : 'var(--text-secondary)',
      opacity: 1,
    },
    {
      label: 'IDLE',
      count: proxyHealth.idle,
      color: coloredProxyHealth ? 'var(--accent-warning)' : 'var(--text-secondary)',
      opacity: coloredProxyHealth ? 1 : 0.6,
    },
    {
      label: 'FAILING',
      count: proxyHealth.failing,
      color: coloredProxyHealth ? 'var(--accent-bad)' : 'var(--text-secondary)',
      opacity: coloredProxyHealth ? 1 : 0.35,
    },
    ...(proxyHealth.isStoppedSlotVisible
      ? [
          {
            label: 'STOPPED',
            count: proxyHealth.stopped,
            color: 'var(--text-secondary)',
            opacity: 0.55,
          },
        ]
      : []),
  ];

  const cardSurfaceStyle = (radius: number, noShadow = false): React.CSSProperties => ({
    backgroundColor: 'var(--surface-container)',
    borderRadius: radius,
    boxShadow: noShadow ? 'none' : 'var(--card-shadow)',
  });

  // DNS Card (HomeContent.kt.txt line 173 & HomeScreenFragment.kt.txt disabledDnsCard line 2436)
  const dnsCard = (
    <button
      type="button"
      onClick={handleDnsCardClick}
      className="w-full text-left cursor-pointer active:opacity-90 flex flex-col justify-center"
      style={{
        ...cardSurfaceStyle(20),
        padding: '8px 14px 8px 27px',
        minHeight: wide ? 80 : running ? 65 : 49,
        height: '100%',
      }}
    >
      <div
        className="truncate font-semibold"
        style={{
          fontSize: 16,
          color: 'var(--text-primary)',
          opacity: dnsActive ? 1 : 0.75,
        }}
      >
        {dnsActive ? resolverObj?.name ?? 'DNS' : 'DNS · off'}
      </div>
      {dnsActive && (
        <div
          className="truncate mt-0.5"
          style={{
            fontSize: 12,
            color:
              state.dns === 'timeout'
                ? 'var(--accent-bad)'
                : state.connectivity === 'offline'
                ? 'var(--accent-warning)'
                : 'var(--text-secondary)',
          }}
        >
          {state.connectivity === 'offline'
            ? 'Offline'
            : state.dns === 'timeout'
            ? 'Timeout'
            : state.dns === 'unknown'
            ? 'Unknown'
            : `Connected · ${resolverObj?.latencyMs ?? 0}ms`}
        </div>
      )}
    </button>
  );

  // Assist Card (HomeContent.kt.txt line 183)
  const assistCard = (
    <button
      type="button"
      onClick={() => openOverlay({ type: 'firewallAssistSheet' })}
      className="w-full h-full flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer active:opacity-90"
      style={{
        ...cardSurfaceStyle(20, true),
        opacity: running ? 1 : 0.45,
        minHeight: wide ? 80 : running ? 65 : 49,
      }}
    >
      <div className="flex items-center justify-center">
        {!running || !state.logging || recentBlockedApps.length === 0 ? (
          <Icon name="ic_firewall_bubble" size={22} color="var(--text-secondary)" />
        ) : (
          <div className="flex items-center justify-center">
            <div className="flex items-center -space-x-1.5">
              {recentBlockedApps.slice(0, 3).map((app) => (
                <span
                  key={app!.id}
                  className="inline-flex rounded-full"
                  style={{ boxShadow: '0 0 0 1.5px var(--surface-container)' }}
                >
                  <AppIconBadge name={app!.name} appId={app!.id} size={23} rounded="circle" />
                </span>
              ))}
            </div>
            {recentBlockedApps.length > 3 && (
              <span className="pl-1.5 text-[12px] font-medium" style={{ color: 'var(--text-primary)' }}>
                +{recentBlockedApps.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
      <div
        className="text-center leading-tight line-clamp-2"
        style={{
          fontSize: 13,
          fontWeight: running && state.logging && recentBlockedApps.length > 0 ? 600 : 400,
          color:
            running && state.logging && recentBlockedApps.length > 0
              ? 'var(--accent-bad)'
              : 'var(--text-secondary)',
        }}
      >
        {!running
          ? ''
          : !state.logging
          ? 'Logs off'
          : recentBlockedApps.length > 0
          ? 'Blocked'
          : 'Firewall'}
      </div>
    </button>
  );

  // Rules Card with real horizontal swipe gesture — matches proxyCard height exactly
  const rulesCard = (
    <div
      className="w-full h-full flex flex-col justify-between select-none touch-pan-y"
      style={{
        ...cardSurfaceStyle(20, true),
        minHeight: wide ? 116 : running ? 108 : 92,
        padding: '16px 6px 6px',
        opacity: firewallActive ? 1 : 0.45,
      }}
      onPointerDown={(e) => {
        rulesSwipeStartX.current = e.clientX;
        rulesSwiped.current = false;
      }}
      onPointerUp={(e) => {
        if (rulesSwipeStartX.current === null) return;
        const dx = e.clientX - rulesSwipeStartX.current;
        rulesSwipeStartX.current = null;
        if (Math.abs(dx) >= 32) {
          rulesSwiped.current = true;
          setRulesPage((p) => (dx < 0 ? (p + 1) % 3 : (p + 2) % 3));
        }
      }}
      onPointerCancel={() => {
        rulesSwipeStartX.current = null;
      }}
    >
      <button
        type="button"
        onClick={() => {
          if (rulesSwiped.current) {
            rulesSwiped.current = false;
            return;
          }
          rulePages[rulesPage].onClick();
        }}
        className="flex-1 flex items-center w-full text-left justify-center py-1 cursor-pointer active:opacity-80 min-w-0"
      >
        <span
          className="font-mono-num font-bold shrink-0"
          style={{ fontSize: 20, color: 'var(--text-primary)' }}
        >
          {rulePages[rulesPage].count}
        </span>
        <span
          className="ml-2 leading-snug line-clamp-2"
          style={{ fontSize: 10.5, letterSpacing: '0.01em', color: 'var(--text-primary)' }}
        >
          {rulePages[rulesPage].label.charAt(0).toUpperCase() + rulePages[rulesPage].label.slice(1)}
        </span>
      </button>
      <div className="flex items-center justify-center pt-1">
        {rulePages.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Rules page ${i + 1} of 3`}
            onClick={() => setRulesPage(i)}
            className="w-6 h-4 cursor-pointer flex items-center justify-center"
          >
            <span
              className="rounded-full block"
              style={{
                width: 5,
                height: 5,
                backgroundColor: 'var(--text-secondary)',
                opacity: rulesPage === i ? 1 : 0.35,
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );

  // Proxy Card (HomeContent.kt.txt line 235 + applyProxyHealthColorScheme) — matches rulesCard height exactly
  const proxyCard = (
    <button
      type="button"
      onClick={openHomeProxyRoute}
      className="w-full h-full text-left cursor-pointer active:opacity-90 flex flex-col justify-center"
      style={{
        ...cardSurfaceStyle(20),
        minHeight: wide ? 116 : running ? 108 : 92,
        padding: '10px 10px',
      }}
    >
      {proxyHealth.showInactive ? (
        <div
          className="w-full text-center font-medium"
          style={{
            fontSize: wide ? 24 : 14,
            letterSpacing: wide ? 0 : '0.02em',
            fontFamily: wide ? 'monospace' : undefined,
            fontWeight: wide ? 700 : 500,
            color: 'var(--text-primary)',
            opacity: 0.5,
          }}
        >
          Proxy Inactive
        </div>
      ) : (
        <div className="w-full">
          <div
            className="truncate font-semibold px-1"
            style={{ fontSize: 16.5, color: 'var(--text-primary)' }}
          >
            {proxyHealth.summaryLabel}
          </div>
          <div className="h-[9px]" />
          <div className="flex items-start gap-[2px] w-full">
            {proxyColumns.map((col) => (
              <div key={col.label} className="flex-1 flex flex-col items-center min-w-0">
                <div
                  className="w-full h-[5px] rounded-[1px]"
                  style={{ backgroundColor: col.color, opacity: col.opacity }}
                />
                <div className="flex items-center gap-[3px] mt-[4px]">
                  <span
                    className="w-[5.5px] h-[5.5px] rounded-full shrink-0"
                    style={{ backgroundColor: col.color, opacity: col.opacity }}
                  />
                  <span
                    className="font-mono-num font-medium"
                    style={{ fontSize: 13, color: col.color, opacity: col.opacity }}
                  >
                    {col.count}
                  </span>
                </div>
                <span
                  className="whitespace-nowrap w-full text-center mt-[1px]"
                  style={{
                    fontSize: 'min(2.25vw, 9.5px)',
                    letterSpacing: '0.02em',
                    color: 'var(--text-secondary)',
                    opacity: 0.9,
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

  // Apps Card (HomeContent.kt.txt line 273 + disableAppsCard line 2445)
  const appsCard = (
    <button
      type="button"
      onClick={() => pushRoute({ name: 'apps' })}
      className="w-full text-left cursor-pointer active:opacity-90"
      style={{
        ...cardSurfaceStyle(20),
        padding: '10px 18px',
        minHeight: 63,
      }}
    >
      {wide ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline">
            {firewallActive ? (
              <>
                <span className="font-mono-num font-normal" style={{ fontSize: 24, color: 'var(--text-primary)' }}>
                  {appSummary.allowed}
                </span>
                <span className="font-mono-num" style={{ fontSize: 15, color: 'var(--text-secondary)', opacity: 0.8 }}>
                  /{appSummary.total}
                </span>
                <span className="uppercase ml-2" style={{ fontSize: 12.5, color: 'var(--text-secondary)', opacity: 0.82 }}>
                  Apps
                </span>
              </>
            ) : (
              <span style={{ fontSize: 15, color: 'var(--text-primary)', opacity: 0.55 }}>
                Firewall · off
              </span>
            )}
          </div>
          <div className="flex items-center">
            <div
              className="flex-1 grid grid-cols-2 gap-x-3 gap-y-1.5 text-right uppercase"
              style={{
                fontSize: 11,
                color: 'var(--text-secondary)',
                opacity: firewallActive ? 0.85 : 0.35,
              }}
            >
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
            {firewallActive ? (
              <>
                <span className="font-mono-num font-normal" style={{ fontSize: 24, color: 'var(--text-primary)' }}>
                  {appSummary.allowed}
                </span>
                <span className="font-mono-num" style={{ fontSize: 15, color: 'var(--text-secondary)', opacity: 0.8 }}>
                  /{appSummary.total}
                </span>
                <span className="uppercase ml-2" style={{ fontSize: 12.5, color: 'var(--text-secondary)', opacity: 0.82 }}>
                  Apps
                </span>
              </>
            ) : (
              <span style={{ fontSize: 15, color: 'var(--text-primary)', opacity: 0.55 }}>
                Firewall · off
              </span>
            )}
          </div>
          <div
            className="flex-1 grid grid-cols-2 gap-x-2 gap-y-1 pl-3 pr-2 text-right uppercase min-w-0"
            style={{
              fontSize: 10.5,
              color: 'var(--text-secondary)',
              opacity: firewallActive ? 0.85 : 0.35,
            }}
          >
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

  // Per HomeScreenFragment.kt.txt disableLogsCard() line 1398:
  // hides the entire parent card when service is stopped OR logging is disabled.
  const logsCard =
    running && state.logging ? (
      <div
        className="w-full relative select-none touch-pan-y"
        style={{
          ...cardSurfaceStyle(20),
          padding: wide ? 20 : 16,
          minHeight: wide ? 216 : 222,
        }}
        onPointerDown={(e) => {
          logsSwipeStartX.current = e.clientX;
          logsSwiped.current = false;
        }}
        onPointerUp={(e) => {
          if (logsSwipeStartX.current === null) return;
          const dx = e.clientX - logsSwipeStartX.current;
          logsSwipeStartX.current = null;
          if (Math.abs(dx) >= 36) {
            logsSwiped.current = true;
            setLogsPage((p) =>
              dx < 0 ? (p + 1) % logsPageCount : (p - 1 + logsPageCount) % logsPageCount
            );
            revealLogsDotsTemporarily();
          }
        }}
        onPointerCancel={() => {
          logsSwipeStartX.current = null;
        }}
      >
        <div
          className="relative flex flex-col justify-between cursor-pointer"
          style={{ minHeight: wide ? 176 : 190 }}
          onClick={() => {
            if (logsSwiped.current) {
              logsSwiped.current = false;
              return;
            }
            pushRoute({ name: 'networkLogs', tab: 'network' });
          }}
        >
          {logsPage === 0 && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 grid grid-cols-2 gap-3 pr-1">
                  <div
                    className="min-w-0 transition-opacity"
                    style={{ opacity: activityBlocked ? 0.42 : 1 }}
                  >
                    <div
                      className="leading-none font-medium tabular-nums truncate"
                      style={{ fontSize: 30, color: 'var(--text-primary)' }}
                    >
                      {allowedCount}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 max-w-full uppercase text-[11px] tracking-[0.07em]">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--accent)' }}
                      />
                      <span
                        className="truncate"
                        style={{ color: !activityBlocked ? 'var(--accent)' : 'var(--text-secondary)' }}
                      >
                        Allowed
                      </span>
                    </div>
                  </div>
                  <div
                    className="min-w-0 transition-opacity"
                    style={{ opacity: activityBlocked ? 1 : 0.42 }}
                  >
                    <div
                      className="leading-none font-medium tabular-nums truncate"
                      style={{ fontSize: 30, color: 'var(--text-primary)' }}
                    >
                      {blockedCount}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 max-w-full uppercase text-[11px] tracking-[0.07em]">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--accent-bad)' }}
                      />
                      <span
                        className="truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Blocked
                      </span>
                    </div>
                  </div>
                </div>
                <SeparateSeriesPills
                  rightSelected={activityBlocked}
                  onSelectLeft={() => setActivityBlocked(false)}
                  onSelectRight={() => setActivityBlocked(true)}
                />
              </div>

              <div className="mt-1">
                <ActivityHeatmap
                  intervals={heatmapIntervals}
                  blocked={activityBlocked}
                  light={state.theme === 'light'}
                  onCellClick={(idx) =>
                    !logsSwiped.current && openOverlay({
                      type: 'logIntervalSheet',
                      intervalIndex: idx,
                      blocked: activityBlocked,
                    })
                  }
                />
                <div
                  className="flex items-center justify-between mt-5"
                  style={{ fontSize: 11, color: 'var(--text-secondary)', opacity: 0.75 }}
                >
                  <span>24h</span>
                  <span>18h</span>
                  <span>12h</span>
                  <span>6h</span>
                  <span>now</span>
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
                    <div
                      className="uppercase"
                      style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}
                    >
                      {topAppsBlocked ? 'blocked' : 'Upload'}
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
                      <div
                        className="uppercase"
                        style={{ fontSize: 10, letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}
                      >
                        Download
                      </div>
                    </div>
                  )}
                </div>
                <SeparateSeriesPills
                  rightSelected={topAppsBlocked}
                  onSelectLeft={() => {
                    setTopAppsBlocked(false);
                    setSelectedBarIdx(-1);
                  }}
                  onSelectRight={() => {
                    setTopAppsBlocked(true);
                    setSelectedBarIdx(-1);
                  }}
                />
              </div>

              <div className="mt-3 mb-4">
                <TopAppsHistogram
                  entries={topAppsEntries}
                  blocked={topAppsBlocked}
                  selectedIndex={selectedBarIdx}
                  onSelect={setSelectedBarIdx}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span
                  className="uppercase truncate"
                  style={{ fontSize: 10, letterSpacing: '0.08em', color: 'var(--text-secondary)', opacity: 0.8 }}
                >
                  {selectedAppEntry ? selectedAppEntry.name : 'Last 24 hours'}
                </span>
                <div className="flex items-center gap-2 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  <Icon name="ic_firewall_wifi_on" size={12} />
                  <Icon name="ic_firewall_data_on" size={12} />
                </div>
              </div>
            </div>
          )}

          {logsPage === logsPageCount - 1 && (
            <div className="flex-1 flex flex-col justify-between" style={{ minHeight: wide ? 176 : 190 }}>
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <div className="flex items-baseline gap-4">
                  <div>
                    <div className="font-mono-num font-medium" style={{ fontSize: 20, color: 'var(--accent-warning)' }}>
                      ↑ {formatBytes(totalUpload)}
                    </div>
                    <div className="uppercase" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>
                      Upload
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-num font-medium" style={{ fontSize: 20, color: 'var(--accent)' }}>
                      ↓ {formatBytes(totalDownload)}
                    </div>
                    <div className="uppercase" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>
                      Download
                    </div>
                  </div>
                </div>
                <span className="uppercase" style={{ fontSize: 10, letterSpacing: '0.08em', color: 'var(--text-secondary)', opacity: 0.75 }}>
                  Last 24h
                </span>
              </div>
              <TrafficSplineChart history={state.history} />
            </div>
          )}

          {/* Transient 3s overlay page dots (never change measured card height) */}
          <div
            className={`absolute left-0 right-0 bottom-0 flex justify-center items-center transition-opacity duration-200 ${
              logsDotsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            style={{ transform: 'translateY(20px)' }}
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
                className="w-8 h-6 flex items-center justify-center cursor-pointer"
              >
                <span
                  className="block rounded-full"
                  style={{
                    width: wide ? 6 : 5,
                    height: wide ? 6 : 5,
                    backgroundColor: 'var(--text-secondary)',
                    opacity: logsPage === idx ? 1 : 0.35,
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    ) : null;

  return (
    <div className="flex flex-col h-full w-full" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="flex-1 rethink-scroll pb-1">
        {/* Spaced RETHINK wordmark matching home-allowed.webp and home-stopped.webp */}
        <div
          className={state.alpha ? '' : 'small-caps'}
          style={{
            paddingLeft: 20,
            paddingRight: 20,
            paddingTop: 22,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: 6,
            lineHeight: 1.1,
            opacity: 0.55,
            color: 'var(--text-primary)',
          }}
        >
          {state.alpha ? 'RETHINK α' : 'RETHINK'}
        </div>

        {/* Protection Row */}
        <div
          className="flex items-center gap-2"
          style={{ paddingTop: 8, paddingLeft: 20, paddingRight: 20, minHeight: 30 }}
        >
          <button
            type="button"
            onClick={() => {
              if (state.canRethinkBlockItself) {
                const self = state.apps.find(app => app.packageName === 'com.celzero.bravedns');
                if (self) pushRoute({ name: 'appInfo', appId: self.id });
              }
            }}
            className="flex-1 text-left truncate uppercase font-medium cursor-pointer"
            style={{
              fontSize: 13.5,
              letterSpacing: '0.04em',
              color:
                state.service === 'paused'
                  ? 'var(--accent-warning)'
                  : 'var(--text-primary)',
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
              fontSize: 12,
              color: 'var(--text-secondary)',
              opacity: 0.78,
            }}
          >
            {running ? formatUptime(state.uptimeSeconds) : state.service === 'paused' ? 'paused' : ''}
          </span>
        </div>

        {/* Cards Grid matching HomeContent.kt.txt compact & w600dp */}
        {wide ? (
          <div className="px-4 pt-3 flex flex-col gap-3">
            <div className="grid gap-3 items-stretch" style={{ gridTemplateColumns: '38% 1fr 42%' }}>
              <div>{dnsCard}</div>
              <div>{assistCard}</div>
              <div>{rulesCard}</div>
            </div>
            <div className="grid gap-3 items-stretch" style={{ gridTemplateColumns: '58% 1fr' }}>
              <div>{logsCard}</div>
              <div className="flex flex-col gap-3">
                {proxyCard}
                {appsCard}
              </div>
            </div>
          </div>
        ) : (
          <div className="px-[18px] pt-3 flex flex-col gap-[9px]">
            <div className="grid gap-[9px] items-stretch" style={{ gridTemplateColumns: '1.63fr 1fr' }}>
              <div>{dnsCard}</div>
              <div>{assistCard}</div>
            </div>
            <div className="grid grid-cols-2 gap-[9px] items-stretch">
              <div className="h-full">{rulesCard}</div>
              <div className="h-full">{proxyCard}</div>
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
            paddingLeft: 18,
            paddingRight: 18,
            paddingBottom: 32,
            paddingTop: 8,
            gap: 14,
            minHeight: 72,
          }}
        >
          <button
            type="button"
            aria-label="Pause"
            onClick={pauseVpn}
            className="flex items-center justify-center rounded-[20px] shrink-0 cursor-pointer active:opacity-80"
            style={{
              width: 57,
              height: 64,
              backgroundColor: 'var(--surface-container)',
              color: 'var(--text-primary)',
            }}
          >
            <Icon name="ic_pause" size={22} />
          </button>

          <button
            type="button"
            onClick={startVpnFlow}
            className="relative flex-1 flex items-center justify-center rounded-full uppercase font-mono-num font-semibold cursor-pointer active:opacity-90 overflow-hidden"
            style={{
              minHeight: 64,
              fontSize: 19,
              letterSpacing: '0.12em',
              backgroundColor: running ? 'transparent' : 'var(--accent)',
              color: running ? 'var(--text-primary)' : 'var(--text-on-primary)',
              border: running
                ? state.theme === 'light'
                  ? '1.5px solid rgba(15, 23, 42, 0.45)'
                  : '1.5px solid var(--border)'
                : 'none',
            }}
          >
            <span>{running ? 'STOP' : 'START'}</span>
            <AnimatedStartBorder active={!running} />
          </button>

          <button
            type="button"
            aria-label="Protection modes"
            onClick={() => openOverlay({ type: 'homeModeSheet' })}
            className="flex items-center justify-center rounded-[20px] shrink-0 cursor-pointer active:opacity-80"
            style={{
              width: 57,
              height: 64,
              backgroundColor: 'var(--surface-container)',
              color: 'var(--text-primary)',
            }}
          >
            <Icon name="ic_arrow_down" size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};

