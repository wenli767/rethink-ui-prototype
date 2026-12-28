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
      className="pointer-events-none absolute inset-0 rounded-full"
      style={{
        padding: 2,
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

  const holdTimerRef = useRef<number | null>(null);
  const resolverObj = useMemo(
    () => state.resolvers.find((r) => r.id === state.resolver) ?? state.resolvers[0],
    [state.resolvers, state.resolver]
  );

  const proxyHealth = useMemo(() => computeProxyHealth(state), [state]);
  const activeProxyTypes = useMemo(() => {
    const types = new Set<string>();
    if (state.rpnActive) types.add('RPN');
    if (proxyHealth.wgEnabled.length) types.add('WireGuard');
    for (const proxy of proxyHealth.otherEnabled) {
      const type = proxy.type.toUpperCase();
      types.add(type === 'ORBOT' ? 'Orbot' : type);
    }
    return [...types];
  }, [state.rpnActive, proxyHealth.wgEnabled, proxyHealth.otherEnabled]);
  const appSummary = useMemo(() => computeAppSummary(state.apps), [state.apps]);
  const ruleCounts = useMemo(() => computeRuleCounts(state), [state.rules, state.globalPolicies]);

  // Use enabled proxy types, not the subscription or arbitrary profile names.
  // Failed/idle connection health remains visible in the proxy summary below.
  const protectionStatus = useMemo(() => {
    if (state.service === 'paused') return { text: 'PAUSED', detail: 'Paused' };
    if (!running) return { text: 'NOT PROTECTED', detail: 'Not protected' };
    if (state.mode === 'dns') return { text: 'DNS ONLY', detail: 'DNS only' };
    const types = [
      ...(state.rpnActive ? ['RPN'] : []),
      ...(proxyHealth.wgEnabled.length ? ['WIREGUARD'] : []),
      ...new Set(proxyHealth.otherEnabled.map(p => p.type.toUpperCase())),
    ];
    const base = state.mode === 'firewall' ? 'FIREWALL' : 'PROTECTED';
    if (!types.length) return { text: state.mode === 'firewall' ? 'FIREWALL ONLY' : 'PROTECTED', detail: base };
    const suffix = types.length === 1 ? types[0] : types.length === 2
      ? types.map(type => type === 'WIREGUARD' ? 'WG' : type).join(' + ')
      : 'PROXIES';
    return { text: `${base} ${base === 'PROTECTED' ? 'BY' : 'WITH'} ${suffix}`, detail: `${base} WITH ${types.join(', ')}` };
  }, [running, state.service, state.mode, state.rpnActive, proxyHealth]);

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
            onClick: () => {
              closeTopOverlay();
              showToast('Simulated Android Private DNS settings');
            },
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

  const ruleItems = [
    {
      label: 'Firewall',
      aria: `${firewallActive ? ruleCounts.universalCount : 0} universal firewall rules`,
      count: firewallActive ? ruleCounts.universalCount : 0,
      onClick: () => pushRoute({ name: 'universalFirewall' }),
    },
    {
      label: 'IP',
      aria: `${firewallActive ? ruleCounts.ipCount : 0} universal IP rules`,
      count: firewallActive ? ruleCounts.ipCount : 0,
      onClick: () => pushRoute({ name: 'customRules', tab: 'ip', scope: 'APP_SPECIFIC_RULES', appId: null }),
    },
    {
      label: 'Domain',
      aria: `${firewallActive ? ruleCounts.domainCount : 0} universal domain rules`,
      count: firewallActive ? ruleCounts.domainCount : 0,
      onClick: () => pushRoute({ name: 'customRules', tab: 'domain', scope: 'APP_SPECIFIC_RULES', appId: null }),
    },
  ];

  // Colored health bars/dots ONLY when RPN is active; monochrome stepped opacity on bars/dots otherwise.
  // Keep count text at opacity 1 using semantic tokens so contrast remains >= 4.5:1 across themes.
  const coloredProxyHealth = state.rpnActive;
  const proxyColumns = [
    {
      label: 'Active',
      count: proxyHealth.active,
      color: coloredProxyHealth ? 'var(--accent)' : 'var(--text-secondary)',
      barOpacity: 1,
    },
    {
      label: 'Idle',
      count: proxyHealth.idle,
      color: coloredProxyHealth ? 'var(--accent-warning)' : 'var(--text-secondary)',
      barOpacity: coloredProxyHealth ? 1 : 0.6,
    },
    {
      label: 'Failing',
      count: proxyHealth.failing,
      color: coloredProxyHealth ? 'var(--accent-bad)' : 'var(--text-secondary)',
      barOpacity: coloredProxyHealth ? 1 : 0.38,
    },
    ...(proxyHealth.isStoppedSlotVisible
      ? [
          {
            label: 'Stopped',
            count: proxyHealth.stopped,
            color: 'var(--text-secondary)',
            barOpacity: coloredProxyHealth ? 1 : 0.55,
          },
        ]
      : []),
  ];

  const dnsStatusText =
    state.connectivity === 'offline'
      ? 'Offline'
      : state.dns === 'timeout'
      ? 'Timeout'
      : state.dns === 'unknown'
      ? 'Unknown'
      : <>Connected · <span className="home-dns-latency">{resolverObj?.latencyMs ?? 0} ms</span></>;



  const uptime = running ? formatUptime(state.uptimeSeconds) : state.service === 'paused' ? 'paused' : '';

  const dnsCard = (
    <button type="button" className="home-dns" onClick={handleDnsCardClick}>
      <span className="home-dns-content">
        <span className="home-dns-name">{dnsActive ? resolverObj?.name ?? 'DNS' : 'DNS · off'}</span>
        {dnsActive && <span className="home-dns-status">{dnsStatusText}</span>}
      </span>
    </button>
  );

  const appsCard = (
    <button type="button" className="home-apps" onClick={() => pushRoute({ name: 'apps' })}>
      <span className="home-apps-col">
        <span className="home-apps-fraction">
          {firewallActive ? (
            <>
              <span className="home-apps-allowed">{appSummary.allowed}</span>
              <span className="home-apps-total">/{appSummary.total}</span>
            </>
          ) : (
            <span className="home-apps-total">Off</span>
          )}
        </span>
        <span className="home-apps-label">Apps allowed</span>
      </span>
      <span className="home-apps-col">
        <span className="home-apps-stat">
          <b className={firewallActive ? 'home-apps-blocked' : 'home-apps-muted'}>{appSummary.blocked}</b>
          <span>Blocked</span>
        </span>
        <span className="home-apps-stat">
          <b className={firewallActive ? undefined : 'home-apps-muted'}>{appSummary.bypassed}</b>
          <span>Bypassed</span>
        </span>
      </span>
      <span className="home-apps-col">
        <span className="home-apps-stat">
          <b className={firewallActive ? undefined : 'home-apps-muted'}>{appSummary.isolated}</b>
          <span>Isolated</span>
        </span>
        <span className="home-apps-stat">
          <b className={firewallActive ? undefined : 'home-apps-muted'}>{appSummary.excluded}</b>
          <span>Excluded</span>
        </span>
      </span>
    </button>
  );

  const rulesCard = (
    <section className="home-rules" aria-label="Universal rules">
      <div
        className="home-card-heading"
        style={{ color: firewallActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}
      >
        Universal rules
      </div>
      <div className="home-rules-grid">
        {ruleItems.map((item) => (
          <button
            key={item.label}
            type="button"
            className="home-rule-link"
            aria-label={item.aria}
            onClick={item.onClick}
          >
            <span
              className="home-rule-count"
              style={{ color: firewallActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}
            >
              {item.count}
            </span>
            <span className="home-rule-label">{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  );

  const proxyHeading = activeProxyTypes.join(' + ') || 'No active proxies';

  const proxyCard = (
    <button type="button" className="home-proxy" onClick={openHomeProxyRoute}>
      {proxyHealth.showInactive ? (
        <span className="home-proxy-inactive">Proxy Inactive</span>
      ) : (
        <span className="home-proxy-inner">
          <span className="home-card-heading truncate">{proxyHeading}</span>
          <span className="home-proxy-grid">
            {proxyColumns.map((col) => (
              <span key={col.label} className="home-proxy-slot">
                <span
                  aria-hidden="true"
                  className="home-proxy-bar"
                  style={{ backgroundColor: col.color, opacity: col.barOpacity }}
                />
                <span className="home-proxy-count" style={{ color: col.color }}>
                  {col.count}
                </span>
                <span className="home-proxy-label">{col.label}</span>
              </span>
            ))}
          </span>
        </span>
      )}
    </button>
  );

  return (
    <div className="home-v15" data-large-text={(state.fontScale || 1) > 1.1 ? "true" : undefined}>
      <div className="home-body rethink-scroll">
        <header className="home-header">
          <span className="home-wordmark">RETHINK{state.alpha ? ' α' : ''}</span>
          <button
            type="button"
            className="home-status-btn"
            title={protectionStatus.detail}
            aria-label={protectionStatus.detail}
            disabled={!state.canRethinkBlockItself}
            onClick={() => {
              const self = state.apps.find((app) => app.packageName === 'com.celzero.bravedns');
              if (self) pushRoute({ name: 'appInfo', appId: self.id });
            }}
          >
            <span className="home-status-text">{protectionStatus.text}</span>
          </button>
          <span
            className="home-uptime select-none"
            aria-label={uptime || undefined}
            onPointerDown={startUptimeHold}
            onPointerUp={endUptimeHold}
            onPointerLeave={endUptimeHold}
            onPointerCancel={endUptimeHold}
          >
            {uptime.split(' ').filter(Boolean).map((part, index) => <span key={index}>{part}</span>)}
          </span>
        </header>

        <div className="home-row-summary">
          {dnsCard}
          {appsCard}
        </div>

        <div className="home-row-protection">
          {rulesCard}
          {proxyCard}
        </div>

        {state.service === 'paused' && (
          <div className="home-pause-banner">
            <div className="min-w-0">
              <div className="home-pause-title" style={{ color: 'var(--accent-warning)' }}>
                Paused · <span className="tabular-nums">{formatCountdown(state.secondsRemaining ?? 900)}</span>
              </div>
              <div className="home-pause-sub">Protection resumes automatically</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={() => pushRoute({ name: 'pause' })} className="home-pause-btn">
                Reopen
              </button>
              <button
                type="button"
                onClick={resumeVpn}
                className="home-pause-btn home-pause-btn-primary"
              >
                Resume
              </button>
            </div>
          </div>
        )}

        {running && state.logging ? (
          <HomeActivity />
        ) : (
          <button
            type="button"
            className="home-inactive"
            onClick={() => pushRoute({ name: 'firewallAssist' })}
          >
            <Icon name="ic_firewall_bubble" size={22} />
            <span>
              {running
                ? 'Logging is disabled'
                : state.service === 'paused'
                ? 'Protection is paused'
                : 'Protection is inactive'}{' '}
              ›
            </span>
          </button>
        )}
      </div>

      {/* Bottom Action Controls */}
      <div className="home-actions-wrap">
        <div className="home-actions">
          <button
            type="button"
            aria-label="Pause"
            onClick={pauseVpn}
            className="home-action-icon"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
              <path d="M8 4v16M16 4v16" />
            </svg>
          </button>

          <button
            type="button"
            onClick={startVpnFlow}
            className="home-action-primary"
          >
            <span
              className="home-action-primary-face"
              style={{
                backgroundColor: running ? 'transparent' : 'var(--accent)',
                color: running ? 'var(--text-primary)' : 'var(--text-on-primary)',
                border: running
                  ? state.theme === 'light'
                    ? '1.5px solid rgba(15, 23, 42, 0.45)'
                    : '1.5px solid var(--border)'
                  : 'none',
              }}
            >
              <span>{running ? 'Stop' : 'Start'}</span>
              <AnimatedStartBorder active={!running} />
            </span>
          </button>

          <button
            type="button"
            aria-label="Protection modes"
            onClick={() => openOverlay({ type: 'homeModeSheet' })}
            className="home-action-icon"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="rotate-180" aria-hidden="true">
              <path d="m2 8 10 10L22 8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
