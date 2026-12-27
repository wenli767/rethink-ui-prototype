import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../store/useAppState';
import {
  computeAppSummary,
  computeProxyHealth,
  computeRuleCounts,
  formatUptime,
} from '../store/scenarios';
import { Icon } from '../components/Icon';
import { HomeActivity } from '../components/HomeActivity';
import './home.css';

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
    resumeVpn,
    openHomeProxyRoute,
    setDemoOpen,
    closeTopOverlay,
    showToast,
  } = useApp();

  const formatCountdown = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const running = state.service === 'running';
  const firewallActive = running && state.mode !== 'dns';
  const dnsActive = running && state.mode !== 'firewall';

  const [rulesPage, setRulesPage] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const rulesSwipeStartX = useRef<number | null>(null);
  const rulesSwiped = useRef(false);
  const resolverObj = useMemo(
    () => state.resolvers.find((r) => r.id === state.resolver) ?? state.resolvers[0],
    [state.resolvers, state.resolver]
  );

  const proxyHealth = useMemo(() => computeProxyHealth(state), [state]);
  const appSummary = useMemo(() => computeAppSummary(state.apps), [state.apps]);
  const ruleCounts = useMemo(() => computeRuleCounts(state), [state.rules, state.globalPolicies]);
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

  const dnsCard = (
    <button className="home-dns" onClick={handleDnsCardClick}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
      </svg>
      <span>
        <strong>{dnsActive ? resolverObj?.name ?? 'DNS' : 'DNS · off'}</strong>
        {dnsActive && <small style={{color: state.connectivity === 'offline' ? 'var(--accent-warning)' :
          state.dns === 'timeout' ? 'var(--accent-bad)' : undefined}}>
          {state.connectivity === 'offline' ? 'Offline' : state.dns === 'timeout' ? 'Timeout' :
            state.dns === 'unknown' ? 'Unknown' : `Connected · ${resolverObj?.latencyMs ?? 0}ms`}
        </small>}
      </span>
    </button>
  );

  // Rules Card with real horizontal swipe gesture — matches proxyCard height exactly
  const rulesCard = (
    <div
      className="w-full h-full flex flex-col justify-between select-none touch-pan-y"
      style={{
        ...cardSurfaceStyle(20, true),
        minHeight: 86,
        padding: '12px 6px 4px',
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
          style={{ fontSize: 26, color: 'var(--text-primary)' }}
        >
          {rulePages[rulesPage].count}
        </span>
        <span
          className="ml-2 leading-snug max-w-[92px]"
          style={{ fontSize: 'clamp(11px,3vw,14px)', letterSpacing: '0.01em', color: 'var(--text-primary)' }}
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
            className="w-8 h-6 cursor-pointer flex items-center justify-center"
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
        minHeight: 86,
        padding: '7px 9px',
      }}
    >
      {proxyHealth.showInactive ? (
        <div
          className="w-full text-center font-medium"
          style={{
            fontSize: 15,
            letterSpacing: '0.02em',
            fontWeight: 500,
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
          <div className="h-[5px]" />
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
                    fontSize: 'min(2.3vw, 10px)',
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

  const appsCard = (
    <button className="home-apps" onClick={() => pushRoute({ name: 'apps' })}>
      <span className="home-total">
        {firewallActive ? <>{appSummary.allowed}<small>/{appSummary.total}</small></> : 'Off'}
        <span>Apps</span>
      </span>
      <span className="home-breakdown" style={{opacity: firewallActive ? 1 : 0.55}}>
        <span><b>{appSummary.blocked}</b> blocked</span>
        <span><b>{appSummary.isolated}</b> isolated</span>
        <span><b>{appSummary.bypassed}</b> bypassed</span>
        <span><b>{appSummary.excluded}</b> excluded</span>
      </span>
      <span aria-hidden="true">›</span>
    </button>
  );

  return (
    <div className="home-v15">
      <div className="home-body rethink-scroll">
        <header className="home-header">
          <span>RETHINK{state.alpha ? ' α' : ''}</span>
          <button style={{color: state.service === 'paused' ? 'var(--accent-warning)' : undefined}}
            disabled={!state.canRethinkBlockItself}
            onClick={() => {
              const self = state.apps.find(app => app.packageName === 'com.celzero.bravedns');
              if (self) pushRoute({ name: 'appInfo', appId: self.id });
            }}>{protectionText}</button>
          <span className="font-mono-num select-none" onPointerDown={startUptimeHold}
            onPointerUp={endUptimeHold} onPointerLeave={endUptimeHold} onPointerCancel={endUptimeHold}>
            {running ? formatUptime(state.uptimeSeconds) : state.service === 'paused' ? 'paused' : ''}
          </span>
        </header>
        <div className="home-pair">{dnsCard}{appsCard}</div>
        <div className="home-pair home-protection">{rulesCard}{proxyCard}</div>
        {state.service === 'paused' && (
          <div
            className="mx-3 mt-1 mb-2 rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--surface-container)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="min-w-0">
              <div className="text-[13px] font-semibold" style={{ color: 'var(--accent-warning)' }}>
                Paused · <span className="font-mono-num">{formatCountdown(state.secondsRemaining ?? 900)}</span>
              </div>
              <div className="text-[12px] truncate" style={{ color: 'var(--text-secondary)' }}>
                Protection resumes automatically
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => pushRoute({ name: 'pause' })}
                className="px-3 py-2 rounded-full text-[12px] font-medium cursor-pointer active:opacity-80"
                style={{
                  backgroundColor: 'var(--surface-variant)',
                  color: 'var(--text-primary)',
                }}
              >
                Reopen
              </button>
              <button
                type="button"
                onClick={resumeVpn}
                className="px-3 py-2 rounded-full text-[12px] font-semibold cursor-pointer active:opacity-80"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--text-on-primary)',
                }}
              >
                Resume
              </button>
            </div>
          </div>
        )}
        {running && state.logging ? <HomeActivity /> :
          <button className="home-inactive" onClick={() => pushRoute({ name: 'firewallAssist' })}>
            <Icon name="ic_firewall_bubble" size={22} />
            {running ? 'Logging is disabled' : state.service === 'paused' ? 'Protection is paused' : 'Protection is inactive'} ›
          </button>}
      </div>

      {/* Bottom Action Controls */}
      <div className="flex justify-center w-full shrink-0">
        <div
          className="flex items-center w-full"
          style={{
            maxWidth: 720,
            paddingLeft: 14,
            paddingRight: 14,
            paddingBottom: 6,
            paddingTop: 12,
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
              height: 58,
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
              minHeight: 58,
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
              height: 58,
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

