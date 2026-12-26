import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type {
  SimulationState,
  RootTab,
  ScreenRoute,
  OverlaySpec,
  ToastMessage,
  RuleScope,
  RuleAction,
  AppPolicy,
  WireGuardProfile,
  ProxyRecord,
  HistoryEvent,
} from '../types';
import { buildScenarioState } from './scenarios';

const STORAGE_KEY = 'rethink_ui_proto_v1';

interface PersistedData {
  state: SimulationState;
  rootTab: RootTab;
}

function loadInitialState(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedData;
      if (parsed?.state?.version === 1 && Array.isArray(parsed.state.apps)) {
        return {
          state: { ...parsed.state, sessionExited: false },
          rootTab: parsed.rootTab ?? 'home',
        };
      }
    }
  } catch {
    // ignore storage parse failures
  }
  return { state: buildScenarioState('running'), rootTab: 'home' };
}

interface AppContextValue {
  state: SimulationState;
  rootTab: RootTab;
  routeStack: ScreenRoute[];
  currentRoute: ScreenRoute | null;
  overlays: OverlaySpec[];
  toasts: ToastMessage[];
  demoOpen: boolean;
  tourActive: boolean;
  tourStep: number;
  setDemoOpen: (open: boolean) => void;
  setTourActive: (active: boolean) => void;
  setTourStep: (step: number) => void;
  showToast: (text: string) => void;
  selectRootTab: (tab: RootTab) => void;
  pushRoute: (route: ScreenRoute) => void;
  replaceRoute: (route: ScreenRoute) => void;
  popRoute: () => void;
  clearRoutes: () => void;
  openOverlay: (overlay: OverlaySpec) => void;
  closeTopOverlay: () => void;
  closeAllOverlays: () => void;
  handleBack: () => void;
  loadScenario: (name: string) => void;
  resetApp: () => void;
  updateState: (updater: (prev: SimulationState) => SimulationState) => void;
  startVpnFlow: () => void;
  confirmStopVpn: () => void;
  pauseVpn: () => void;
  resumeVpn: () => void;
  updateAppPolicy: (appId: number, patch: Partial<{ wifi: boolean; mobile: boolean; background: boolean; policy: AppPolicy }>) => void;
  addOrUpdateRule: (rule: { id?: string; app: number | null; scope: RuleScope; match?: string; port?: number; action: RuleAction }) => void;
  deleteRule: (ruleId: string) => void;
  deleteBlocklist: (listId: string) => void;
  upsertWgProfile: (profile: WireGuardProfile) => void;
  deleteWgProfile: (id: string) => void;
  upsertProxy: (proxy: ProxyRecord) => void;
  deleteProxy: (id: string) => void;
  simulateMatchingLookup: (appId: number, host: string) => void;
  addLogEvent: (type: string, message: string, details: string, severity?: 'LOW' | 'MEDIUM' | 'HIGH') => void;
  addConsoleLog: (level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG', tag: string, message: string) => void;
  restoreDefaultSettings: () => void;
  openHomeProxyRoute: () => void;
  openHomeRpnTab: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useRef<PersistedData | null>(null);
  if (initial.current === null) {
    initial.current = loadInitialState();
  }

  const [state, setState] = useState<SimulationState>(initial.current.state);
  const [rootTab, setRootTab] = useState<RootTab>(initial.current.rootTab);
  const [routeStack, setRouteStack] = useState<ScreenRoute[]>(() =>
    initial.current?.state.screen === 'Welcome' ? [{ name: 'welcome' }] : []
  );
  const [overlays, setOverlays] = useState<OverlaySpec[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [demoOpen, setDemoOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const toastIdRef = useRef(1);
  const startTapLockRef = useRef(false);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, rootTab }));
    } catch {
      // ignore quota errors
    }
  }, [state, rootTab]);

  // Apply theme & font scale on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.style.setProperty('--font-scale', String(state.fontScale || 1));
    document.documentElement.style.fontSize = `${16 * (state.fontScale || 1)}px`;
  }, [state.theme, state.fontScale]);

  // Live uptime & pause countdown timer
  useEffect(() => {
    if (state.service === 'running' && !state.sessionExited) {
      const id = window.setInterval(() => {
        setState((prev) =>
          prev.service === 'running' ? { ...prev, uptimeSeconds: prev.uptimeSeconds + 1 } : prev
        );
      }, 1000);
      return () => window.clearInterval(id);
    }
    if (state.service === 'paused' && !state.sessionExited) {
      const id = window.setInterval(() => {
        setState((prev) => {
          if (prev.service !== 'paused') return prev;
          const next = (prev.secondsRemaining ?? 900) - 1;
          if (next <= 0) {
            return {
              ...prev,
              service: 'running',
              hasTunnel: true,
              handshake: prev.profiles.some((p) => p.enabled) ? 'recent' : 'none',
              dns: 'responding',
              secondsRemaining: 900,
            };
          }
          return { ...prev, secondsRemaining: next };
        });
      }, 1000);
      return () => window.clearInterval(id);
    }
  }, [state.service, state.sessionExited]);

  // Keyboard shortcut Alt+D (and Ctrl+Shift+D fallback for browsers that reserve Alt+D)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && (e.key === 'd' || e.key === 'D')) || (e.ctrlKey && e.shiftKey && (e.key === 'd' || e.key === 'D'))) {
        e.preventDefault();
        setDemoOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (demoOpen) {
          setDemoOpen(false);
        } else if (overlays.length > 0) {
          const top = overlays[overlays.length - 1];
          if (top.type === 'dialog' && top.dismissible === false) return;
          setOverlays((prev) => prev.slice(0, -1));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demoOpen, overlays]);

  const showToast = useCallback((text: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const updateState = useCallback((updater: (prev: SimulationState) => SimulationState) => {
    setState((prev) => updater(prev));
  }, []);

  const addLogEvent = useCallback(
    (type: string, message: string, details: string, severity: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW') => {
      setState((prev) => ({
        ...prev,
        events: [
          {
            id: `ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            time: 'just now',
            type,
            severity,
            message,
            details,
          },
          ...prev.events.slice(0, 49),
        ],
      }));
    },
    []
  );

  const addConsoleLog = useCallback((level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG', tag: string, message: string) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      consoleLogs: [
        ...prev.consoleLogs.slice(-99),
        { id: `cl-${Date.now()}-${Math.floor(Math.random() * 1000)}`, ts, level, tag, message },
      ],
    }));
  }, []);

  const openOverlay = useCallback((overlay: OverlaySpec) => {
    setOverlays((prev) => [...prev, overlay]);
  }, []);

  const closeTopOverlay = useCallback(() => {
    setOverlays((prev) => prev.slice(0, -1));
  }, []);

  const closeAllOverlays = useCallback(() => {
    setOverlays([]);
  }, []);

  const pushRoute = useCallback((route: ScreenRoute) => {
    setRouteStack((prev) => [...prev, route]);
  }, []);

  const replaceRoute = useCallback((route: ScreenRoute) => {
    setRouteStack((prev) => (prev.length === 0 ? [route] : [...prev.slice(0, -1), route]));
  }, []);

  const popRoute = useCallback(() => {
    setRouteStack((prev) => prev.slice(0, -1));
  }, []);

  const clearRoutes = useCallback(() => {
    setRouteStack([]);
  }, []);

  const loadScenario = useCallback(
    (name: string) => {
      const next = buildScenarioState(name);
      setOverlays([]);
      setTourActive(false);
      setState(next);
      setRootTab('home');
      if (next.screen === 'Welcome') {
        setRouteStack([{ name: 'welcome' }]);
      } else if (next.service === 'paused') {
        setRouteStack([{ name: 'pause' }]);
      } else {
        setRouteStack([]);
      }
      showToast(`Scenario: ${name}`);
    },
    [showToast]
  );

  const resetApp = useCallback(() => {
    loadScenario('running');
  }, [loadScenario]);

  const selectRootTab = useCallback(
    (tab: RootTab) => {
      if (tab === 'rpn') {
        if (state.alpha) {
          showToast('coming soon');
          return;
        }
      }
      setRouteStack([]);
      setRootTab(tab);
    },
    [state.alpha, showToast]
  );

  const openHomeRpnTab = useCallback(() => {
    selectRootTab('rpn');
  }, [selectRootTab]);

  // Exact proxy card routing per HomeScreenFragment.kt.txt lines 581-589
  const openHomeProxyRoute = useCallback(() => {
    const isRpnOwned = state.rpnActive || state.subscription === 'valid';
    const wgEnabled = state.profiles.some((p) => p.enabled);
    const socks5Enabled = state.proxies.some((p) => p.type === 'SOCKS5' && p.enabled);

    if (isRpnOwned && wgEnabled) {
      pushRoute({ name: 'proxySettings' });
    } else if (isRpnOwned) {
      pushRoute({ name: 'rpnServerSelection' });
    } else if (wgEnabled && !socks5Enabled) {
      pushRoute({ name: 'wireguard' });
    } else {
      pushRoute({ name: 'proxySettings' });
    }
  }, [state.rpnActive, state.subscription, state.profiles, state.proxies, pushRoute]);

  const handleBack = useCallback(() => {
    // 1. Dismiss topmost dismissible overlay first
    if (overlays.length > 0) {
      const top = overlays[overlays.length - 1];
      if (top.type === 'dialog' && top.dismissible === false) return;
      setOverlays((prev) => prev.slice(0, -1));
      return;
    }
    // 2. Tour overlay
    if (tourActive) {
      setTourActive(false);
      return;
    }
    // 3. Pop nested screen
    if (routeStack.length > 0) {
      setRouteStack((prev) => prev.slice(0, -1));
      return;
    }
    // 4. From any non-Home root tab, return to Home (no tab history accumulation)
    if (rootTab !== 'home') {
      setRootTab('home');
      return;
    }
    // 5. From Home, simulate leaving the app without navigating host browser away
    setState((prev) => ({ ...prev, sessionExited: true }));
  }, [overlays, tourActive, routeStack.length, rootTab]);

  const completeStartVpn = useCallback(() => {
    setState((prev) => {
      const hasWg = prev.profiles.some((p) => p.enabled);
      return {
        ...prev,
        service: 'running',
        hasTunnel: true,
        permission: 'granted',
        localNetworkPermission: 'granted',
        dns: prev.mode === 'firewall' ? 'off' : prev.connectivity === 'offline' ? 'unknown' : 'responding',
        handshake: hasWg ? (prev.connectivity === 'offline' ? 'stale' : 'recent') : 'none',
        uptimeSeconds: 1,
      };
    });
    addLogEvent('VPN_START', 'Protection started', 'Local tunnel established in preview');
    addConsoleLog('INFO', 'VPN', 'Tunnel started successfully');
  }, [addLogEvent, addConsoleLog]);

  const startVpnFlow = useCallback(() => {
    if (startTapLockRef.current) return;
    startTapLockRef.current = true;
    window.setTimeout(() => {
      startTapLockRef.current = false;
    }, 350);

    if (state.service === 'running') {
      openOverlay({
        type: 'dialog',
        title: 'Stop Rethink?',
        message: 'Stopping Rethink disables DNS encryption, firewall rules, and proxy routing until started again.',
        actions: [
          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
          {
            label: 'Stop',
            variant: 'danger',
            onClick: () => {
              closeTopOverlay();
              setState((prev) => ({
                ...prev,
                service: 'stopped',
                hasTunnel: false,
                handshake: 'none',
                dns: 'unknown',
                uptimeSeconds: 0,
              }));
              addLogEvent('VPN_STOP', 'Protection stopped', 'Tunnel stopped by user');
              addConsoleLog('INFO', 'VPN', 'Tunnel stopped');
            },
          },
        ],
      });
      return;
    }

    // Lockdown check (another app set as Always-on VPN with lockdown)
    if (state.lockdown) {
      openOverlay({
        type: 'dialog',
        title: 'Local VPN Permission',
        message:
          'Rethink cannot start while another app is set as Always-on VPN with "Block connections without VPN" (lockdown). Edit VPN settings to proceed.',
        actions: [
          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
          {
            label: 'Clear lockdown (sim)',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              setState((prev) => ({ ...prev, lockdown: false, alwaysOn: false }));
              showToast('Simulated lockdown cleared');
            },
          },
        ],
      });
      return;
    }

    // Always-on VPN conflict check
    if (state.alwaysOn) {
      openOverlay({
        type: 'dialog',
        title: 'Local VPN Permission',
        message: 'Either VPN permission missing, or another app is in Always-on VPN mode.',
        actions: [
          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
          {
            label: 'Disable other Always-on',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              setState((prev) => ({ ...prev, alwaysOn: false }));
              showToast('Other Always-on VPN disabled (simulated)');
            },
          },
        ],
      });
      return;
    }

    // Local network permission check
    if (state.localNetworkPermission !== 'granted') {
      openOverlay({
        type: 'dialog',
        title: 'Local Network Permission',
        message: 'Rethink requires the Local Network permission for some features to function. Grant the permission and try again.',
        actions: [
          { label: 'Deny', variant: 'neutral', onClick: () => { closeTopOverlay(); showToast('Local network permission denied'); } },
          {
            label: 'Grant',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              setState((prev) => ({ ...prev, localNetworkPermission: 'granted' }));
              showToast('Permission granted');
            },
          },
        ],
      });
      return;
    }

    // Denied VPN permission
    if (state.permission === 'denied') {
      openOverlay({
        type: 'dialog',
        title: 'Local VPN Permission',
        message:
          'Rethink uses a local on-device VPN tunnel to encrypt DNS, monitor connections, and enforce firewall rules. VPN permission was previously denied.',
        actions: [
          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
          {
            label: 'Grant & Start',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              completeStartVpn();
            },
          },
        ],
      });
      return;
    }

    // First-time consent prompt
    if (state.permission === 'ask') {
      openOverlay({
        type: 'dialog',
        title: 'Start Rethink',
        message:
          'Rethink uses a local on-device VPN tunnel to encrypt DNS, monitor connections, and enforce firewall rules. Your traffic is not sent to a remote VPN server unless you enable RPN or configure a proxy.',
        actions: [
          {
            label: 'Cancel',
            variant: 'neutral',
            onClick: () => {
              closeTopOverlay();
              setState((prev) => ({ ...prev, permission: 'denied' }));
              showToast('VPN permission denied');
            },
          },
          {
            label: 'Allow',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              if (state.batteryOptimized) {
                openOverlay({
                  type: 'dialog',
                  title: 'Battery Optimization',
                  message: 'Disable battery optimization so the firewall tunnel stays active in the background.',
                  actions: [
                    { label: 'Skip', variant: 'neutral', onClick: () => { closeTopOverlay(); completeStartVpn(); } },
                    {
                      label: 'Allow',
                      variant: 'primary',
                      onClick: () => {
                        closeTopOverlay();
                        setState((prev) => ({ ...prev, batteryOptimized: false }));
                        completeStartVpn();
                      },
                    },
                  ],
                });
              } else {
                completeStartVpn();
              }
            },
          },
        ],
      });
      return;
    }

    // Granted -> start directly (unless battery prompt is active)
    if (state.batteryOptimized) {
      openOverlay({
        type: 'dialog',
        title: 'Battery Optimization',
        message: 'Disable battery optimization so the firewall tunnel stays active in the background.',
        actions: [
          { label: 'Skip', variant: 'neutral', onClick: () => { closeTopOverlay(); completeStartVpn(); } },
          {
            label: 'Allow',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              setState((prev) => ({ ...prev, batteryOptimized: false }));
              completeStartVpn();
            },
          },
        ],
      });
      return;
    }

    completeStartVpn();
  }, [state, openOverlay, closeTopOverlay, completeStartVpn, showToast, addLogEvent, addConsoleLog]);

  const confirmStopVpn = useCallback(() => {
    setState((prev) => ({
      ...prev,
      service: 'stopped',
      hasTunnel: false,
      handshake: 'none',
      dns: 'unknown',
      uptimeSeconds: 0,
    }));
    setRouteStack((prev) => prev.filter((r) => r.name !== 'pause'));
    addLogEvent('VPN_STOP', 'Protection stopped', 'Tunnel stopped');
  }, [addLogEvent]);

  const pauseVpn = useCallback(() => {
    if (!state.hasTunnel) {
      showToast('Cannot pause: Rethink not active');
      return;
    }
    setState((prev) => ({
      ...prev,
      service: 'paused',
      secondsRemaining: 900,
      handshake: 'unknown',
    }));
    setRouteStack([{ name: 'pause' }]);
    addLogEvent('VPN_PAUSE', 'Protection paused', 'Paused for 15 minutes');
  }, [state.hasTunnel, showToast, addLogEvent]);

  const resumeVpn = useCallback(() => {
    setState((prev) => ({
      ...prev,
      service: 'running',
      hasTunnel: true,
      handshake: prev.profiles.some((p) => p.enabled) ? 'recent' : 'none',
      dns: prev.mode === 'firewall' ? 'off' : 'responding',
      secondsRemaining: 900,
    }));
    setRouteStack([]);
    setRootTab('home');
    addLogEvent('VPN_RESUME', 'Protection resumed', 'Resumed from pause');
  }, [addLogEvent]);

  // Synchronize app flags and matching rule records in the same edit per simulation.md
  const updateAppPolicy = useCallback(
    (appId: number, patch: Partial<{ wifi: boolean; mobile: boolean; background: boolean; policy: AppPolicy }>) => {
      setState((prev) => {
        const apps = prev.apps.map((a) => (a.id === appId ? { ...a, ...patch } : a));
        let rules = [...prev.rules];
        const syncScopeRule = (scope: 'wifi' | 'mobile' | 'background', allowed: boolean) => {
          const id = `${scope}${appId}`;
          const existingIdx = rules.findIndex((r) => r.app === appId && r.scope === scope);
          if (!allowed) {
            if (existingIdx >= 0) {
              rules[existingIdx] = { ...rules[existingIdx], action: 'block' };
            } else {
              rules.push({ id, app: appId, scope, action: 'block' });
            }
          } else if (existingIdx >= 0) {
            rules.splice(existingIdx, 1);
          }
        };
        if (typeof patch.wifi === 'boolean') syncScopeRule('wifi', patch.wifi);
        if (typeof patch.mobile === 'boolean') syncScopeRule('mobile', patch.mobile);
        if (typeof patch.background === 'boolean') syncScopeRule('background', patch.background);
        return { ...prev, apps, rules };
      });
    },
    []
  );

  const addOrUpdateRule = useCallback(
    (rule: { id?: string; app: number | null; scope: RuleScope; match?: string; port?: number; action: RuleAction }) => {
      setState((prev) => {
        const rules = [...prev.rules];
        if (rule.id) {
          const idx = rules.findIndex((r) => r.id === rule.id);
          if (idx >= 0) {
            rules[idx] = { ...rules[idx], ...rule, id: rule.id };
            return { ...prev, rules };
          }
        }
        // Check duplicate match + app + scope
        const dupIdx = rules.findIndex(
          (r) => r.app === rule.app && r.scope === rule.scope && (r.match ?? '').toLowerCase() === (rule.match ?? '').toLowerCase() && r.port === rule.port
        );
        if (dupIdx >= 0) {
          rules[dupIdx] = { ...rules[dupIdx], action: rule.action };
          return { ...prev, rules };
        }
        const id = `${rule.scope}-${Date.now()}-${Math.floor(Math.random() * 100)}`;
        rules.unshift({ id, app: rule.app, scope: rule.scope, match: rule.match, port: rule.port, action: rule.action });
        return { ...prev, rules };
      });
    },
    []
  );

  const deleteRule = useCallback((ruleId: string) => {
    setState((prev) => {
      const target = prev.rules.find((r) => r.id === ruleId);
      // Clone decision label into historical records when deleting its source
      const history = prev.history.map((h) =>
        h.reasonId === ruleId && target ? { ...h, reason: `${target.scope} policy (deleted)`, reasonId: null } : h
      );
      return { ...prev, rules: prev.rules.filter((r) => r.id !== ruleId), history };
    });
  }, []);

  const deleteBlocklist = useCallback((listId: string) => {
    setState((prev) => {
      const target = prev.blocklists.find((b) => b.id === listId);
      const history = prev.history.map((h) =>
        h.reasonId === listId && target ? { ...h, reason: `${target.name} (removed)`, reasonId: null } : h
      );
      return { ...prev, blocklists: prev.blocklists.filter((b) => b.id !== listId), history };
    });
  }, []);

  const upsertWgProfile = useCallback((profile: WireGuardProfile) => {
    setState((prev) => {
      const idx = prev.profiles.findIndex((p) => p.id === profile.id);
      const profiles = [...prev.profiles];
      if (idx >= 0) profiles[idx] = profile;
      else profiles.push(profile);
      return { ...prev, profiles };
    });
  }, []);

  const deleteWgProfile = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.filter((p) => p.id !== id),
    }));
  }, []);

  const upsertProxy = useCallback((proxy: ProxyRecord) => {
    setState((prev) => {
      const idx = prev.proxies.findIndex((p) => p.id === proxy.id);
      const proxies = [...prev.proxies];
      if (idx >= 0) proxies[idx] = proxy;
      else proxies.push(proxy);
      return { ...prev, proxies };
    });
  }, []);

  const deleteProxy = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      proxies: prev.proxies.filter((p) => p.id !== id),
    }));
  }, []);

  // Scripted repeatable lookup simulation for listBlock -> evt4 test
  const simulateMatchingLookup = useCallback(
    (appId: number, host: string) => {
      setState((prev) => {
        const lowerHost = host.toLowerCase();
        // Scoped allow rule for exact app + domain takes precedence over blocklist
        const appAllowRule = prev.rules.find(
          (r) => r.app === appId && r.scope === 'domain' && r.action === 'allow' && (r.match ?? '').toLowerCase() === lowerHost
        );
        const globalAllowRule = prev.rules.find(
          (r) => r.app === null && r.scope === 'domain' && r.action === 'allow' && (r.match ?? '').toLowerCase() === lowerHost
        );
        const appBlockRule = prev.rules.find(
          (r) => r.app === appId && r.scope === 'domain' && r.action === 'block' && (r.match ?? '').toLowerCase() === lowerHost
        );
        const matchingList = prev.blocklists.find(
          (b) => b.enabled && b.domains.some((d) => d.toLowerCase() === lowerHost)
        );

        let decision: 'allowed' | 'blocked' = 'allowed';
        let reason = 'allowed';
        let reasonId: string | null = null;

        if (appBlockRule) {
          decision = 'blocked';
          reason = 'domain rule';
          reasonId = appBlockRule.id;
        } else if (appAllowRule) {
          decision = 'allowed';
          reason = 'app allow rule';
          reasonId = appAllowRule.id;
        } else if (globalAllowRule) {
          decision = 'allowed';
          reason = 'global allow rule';
          reasonId = globalAllowRule.id;
        } else if (matchingList) {
          decision = 'blocked';
          reason = 'DNS blocklist';
          reasonId = matchingList.id;
        }

        const newEvt: HistoryEvent = {
          id: `sim-${Date.now()}-${prev.lastLookupCounter}`,
          minutesAgo: 0,
          app: appId,
          host,
          network: 'wifi',
          decision,
          reason,
          reasonId,
          bytes: 0,
          kind: 'dns',
          resolver: prev.resolver,
          background: false,
          ip: '203.0.113.99',
          upload: 0,
          download: 0,
        };

        return {
          ...prev,
          lastLookupCounter: prev.lastLookupCounter + 1,
          history: [newEvt, ...prev.history],
        };
      });
      showToast(`Simulated lookup: ${host}`);
    },
    [showToast]
  );

  const restoreDefaultSettings = useCallback(() => {
    setState((prev) => ({
      ...prev,
      network: {
        allNetworks: true,
        excludeProxyApps: false,
        excludeLAN: false,
        excludeCarrierIPs: false,
        allowBypass: false,
        ip: 'dual',
        metered: false,
        connectivityChecks: true,
        stallWhenOffline: false,
        protocolTranslation: true,
        defaultDns: 'dns.quad9.net',
        endpointIndependent: false,
        loopback: false,
      },
      preferences: {
        logRetentionDays: 7,
        notifications: true,
        activitySummary: false,
        autoStart: false,
        automation: false,
        biometrics: false,
        language: 'English',
        dnsCache: true,
        preventDnsLeaks: true,
        proxyDns: true,
        splitDns: false,
        blockUnknownDns: false,
        pcapEnabled: false,
        logLevel: 'INFO',
        antiCensorshipMode: 'none',
        antiCensorshipValue: 40,
        remoteServiceEnabled: false,
      },
    }));
    showToast('Default settings restored');
  }, [showToast]);

  const currentRoute = routeStack.length > 0 ? routeStack[routeStack.length - 1] : null;

  return (
    <AppContext.Provider
      value={{
        state,
        rootTab,
        routeStack,
        currentRoute,
        overlays,
        toasts,
        demoOpen,
        tourActive,
        tourStep,
        setDemoOpen,
        setTourActive,
        setTourStep,
        showToast,
        selectRootTab,
        pushRoute,
        replaceRoute,
        popRoute,
        clearRoutes,
        openOverlay,
        closeTopOverlay,
        closeAllOverlays,
        handleBack,
        loadScenario,
        resetApp,
        updateState,
        startVpnFlow,
        confirmStopVpn,
        pauseVpn,
        resumeVpn,
        updateAppPolicy,
        addOrUpdateRule,
        deleteRule,
        deleteBlocklist,
        upsertWgProfile,
        deleteWgProfile,
        upsertProxy,
        deleteProxy,
        simulateMatchingLookup,
        addLogEvent,
        addConsoleLog,
        restoreDefaultSettings,
        openHomeProxyRoute,
        openHomeRpnTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
