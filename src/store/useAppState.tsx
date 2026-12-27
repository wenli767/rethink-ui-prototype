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
import { withTagCatalog } from './blocklists';
import { buildScenarioState } from './scenarios';

const STORAGE_KEY = 'rethink_ui_proto_v1';

// RPN is a live tab, never a startup destination. Also recover previously saved RPN sessions.
const startupTab = (tab?: RootTab): RootTab => tab === 'rpn' ? 'home' : tab ?? 'home';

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
          state: { ...parsed.state, sessionExited: false, blocklists:withTagCatalog(parsed.state.blocklists),
            rpnConnections: parsed.state.rpnConnections ?? {},
            apps: parsed.state.apps.some(a => a.packageName === 'com.celzero.bravedns') ? parsed.state.apps :
              [...parsed.state.apps, ...buildScenarioState('running').apps.filter(a => a.packageName === 'com.celzero.bravedns')],
          },
          rootTab: startupTab(parsed.rootTab),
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
  scenarioEpoch: number;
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
  const [scenarioEpoch, setScenarioEpoch] = useState(0);
  const [routeStack, setRouteStack] = useState<ScreenRoute[]>(() =>
    initial.current?.state.service === 'paused' ? [{ name: 'pause' }] : initial.current?.state.screen === 'Welcome' ? [{ name: 'welcome' }] : []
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, rootTab: startupTab(rootTab) }));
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
    if (state.service === 'paused') {
      let lastTick = performance.now();
      const id = window.setInterval(() => {
        const elapsed = Math.floor((performance.now() - lastTick) / 1000);
        lastTick += elapsed * 1000;
        setState((prev) => {
          if (prev.service !== 'paused') return prev;
          return { ...prev, secondsRemaining: Math.max(0, (prev.secondsRemaining ?? 900) - elapsed) };
        });
      }, 1000);
      return () => window.clearInterval(id);
    }
  }, [state.service, state.sessionExited, scenarioEpoch]);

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
      setScenarioEpoch(n => n + 1);
      startTapLockRef.current = false;
      setToasts([]);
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
    // A local sheet can be nested inside a route or a global overlay.
    const scrim = Array.from(document.querySelectorAll<HTMLElement>('[data-dismiss-layer]'))
      .filter(node => node.getClientRects().length).at(-1);
    if (scrim) {
      scrim.click();
      return;
    }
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
    const backHandler = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-back-handler]'))
      .find(node => node.getClientRects().length);
    if (backHandler) { backHandler.click(); return; }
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

  // Keyboard shortcut Alt+D (and Ctrl+Shift+D fallback for browsers that reserve Alt+D)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && (e.key === 'd' || e.key === 'D')) || (e.ctrlKey && e.shiftKey && (e.key === 'd' || e.key === 'D'))) {
        e.preventDefault();
        setDemoOpen((prev) => !prev);
      } else if (e.key === 'Escape' || (e.altKey && e.key === 'ArrowLeft')) {
        if (demoOpen) {
          setDemoOpen(false);
        } else if (!e.defaultPrevented) {
          e.preventDefault();
          handleBack();
        }
      }
    };
    let start: Touch | undefined;
    const begin = (e: TouchEvent) => {
      const point = e.touches[0];
      start = e.touches.length === 1 && point.clientX < 18 ? point : undefined;
    };
    const end = (e: TouchEvent) => {
      const origin = start;
      start = undefined;
      const point = e.changedTouches[0];
      if (!origin || point.identifier !== origin.identifier || point.clientX - origin.clientX < 64 ||
          Math.abs(point.clientY - origin.clientY) > 40) return;
      if (demoOpen) setDemoOpen(false);
      else handleBack();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', begin, {passive:true});
    window.addEventListener('touchend', end, {passive:true});
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', begin);
      window.removeEventListener('touchend', end);
    };
  }, [demoOpen, handleBack]);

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

  const startVpnFlow = useCallback(() => {
    if (startTapLockRef.current) return;
    startTapLockRef.current = true;
    window.setTimeout(() => { startTapLockRef.current = false; }, 350);
    const settings = () => { closeTopOverlay(); showToast('Simulated Android VPN settings'); };
    const cancel = { label: 'Cancel', variant: 'neutral' as const, onClick: closeTopOverlay };
    if (state.otherAlwaysOn) {
      openOverlay({
        type: 'dialog', dismissible: false, title: 'Disable Always-on VPN',
        message: '"Always-On VPN" is enabled on this device. To start Rethink, please go to Settings app and disable "Always-on VPN".',
        actions: [cancel, { label: 'Go to Settings', variant: 'primary', onClick: settings }],
      });
      return;
    }
    if (state.service === 'running') {
      if (!state.alwaysOn && !state.lockdown) return confirmStopVpn();
      openOverlay({
        type: 'dialog', dismissible: false, title: 'Always-on VPN',
        message: state.lockdown
          ? 'Rethink is running VPN in Lockdown mode. Stopping it would result in loss of Internet connectivity on this user profile. Do you want to continue anyway?'
          : 'Always-on VPN is enabled for Rethink. Are you sure you want to stop Rethink anyway?',
        actions: [cancel, { label: 'Settings', variant: 'neutral', onClick: settings },
          { label: 'Stop', variant: 'danger', onClick: () => { closeTopOverlay(); confirmStopVpn(); } }],
      });
      return;
    }

    // The local permission result resumes the pending VPN consent flow.
    const consent = () => {
      if (state.permission === 'granted') return completeStartVpn();
      openOverlay({
        type: 'dialog', title: state.permission === 'ask' ? 'Start Rethink' : 'Local VPN Permission',
        message: 'Allow Rethink to set up a local VPN connection?',
        actions: [
          { ...cancel, onClick: () => {
            closeTopOverlay();
            setState(prev => ({ ...prev, permission: 'denied' }));
            showToast('VPN permission denied');
          } },
          { label: 'Allow', variant: 'primary', onClick: () => { closeTopOverlay(); completeStartVpn(); } },
        ],
      });
    };
    const prepare = () => {
      if (state.localNetworkPermission === 'granted') return consent();
      openOverlay({
        type: 'dialog', title: 'Local Network Permission',
        message: 'Allow Rethink to access the local network?',
        actions: [
          { label: 'Deny', variant: 'neutral', onClick: () => {
            closeTopOverlay();
            setState(prev => ({ ...prev, localNetworkPermission: 'denied' }));
            showToast('Local network permission denied');
          } },
          { label: 'Grant', variant: 'primary', onClick: () => {
            closeTopOverlay();
            setState(prev => ({ ...prev, localNetworkPermission: 'granted' }));
            consent();
          } },
        ],
      });
    };
    if (state.batteryOptimized) {
      openOverlay({
        type: 'dialog', title: 'Battery Optimization',
        message: 'Disable battery optimization so the firewall tunnel stays active in the background.',
        actions: [
          { label: 'Skip', variant: 'neutral', onClick: () => { closeTopOverlay(); prepare(); } },
          { label: 'Allow', variant: 'primary', onClick: () => {
            closeTopOverlay();
            setState(prev => ({ ...prev, batteryOptimized: false }));
            prepare();
          } },
        ],
      });
    } else prepare();
  }, [state, closeTopOverlay, openOverlay, showToast, completeStartVpn, confirmStopVpn]);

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

  useEffect(() => {
    if (state.service === 'paused' && (state.secondsRemaining ?? 900) <= 0) resumeVpn();
  }, [state.service, state.secondsRemaining, resumeVpn]);

  // Synchronize app flags and matching rule records in the same edit per simulation.md
  const updateAppPolicy = useCallback(
    (appId: number, patch: Partial<{ wifi: boolean; mobile: boolean; background: boolean; policy: AppPolicy }>) => {
      setState((prev) => {
        const apps = prev.apps.map(a => {
          if (a.id !== appId) return a;
          const next = { ...a, ...patch };
          if (patch.policy === 'normal' && a.policy === 'blocked' && patch.wifi === undefined && patch.mobile === undefined) {
            next.wifi = next.mobile = true;
          }
          if (!next.wifi && !next.mobile) next.policy = 'blocked';
          else if (next.policy === 'blocked') next.policy = 'normal';
          return next;
        });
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
        const changed = apps.find(a => a.id === appId);
        if (!changed) return prev;
        syncScopeRule('wifi', changed.wifi);
        syncScopeRule('mobile', changed.mobile);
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

        if ((prev.temporaryBlocks?.[appId] ?? 0) > Date.now()) {
          decision = 'blocked';
          reason = 'temporary block';
        } else if ((prev.temporaryAllows?.[appId] ?? 0) > Date.now()) {
          reason = 'temporary allow';
        } else if (appBlockRule) {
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
    }));
    showToast('Default settings restored');
  }, [showToast]);

  const currentRoute = routeStack.length > 0 ? routeStack[routeStack.length - 1] : null;

  return (
    <AppContext.Provider
      value={{
        state,
        rootTab,
        scenarioEpoch,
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

