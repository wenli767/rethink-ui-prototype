import { withTagCatalog } from './blocklists';
import rawData from '../data/scenarios.json';
import type { SimulationState, WireGuardProfile, ProxyRecord, AppRecord, ResolverRecord, BlocklistRecord } from '../types';

export const SCENARIO_NAMES = Object.keys((rawData as { scenarios: Record<string, unknown> }).scenarios);

const DEFAULT_RESOLVERS_EXTRA: ResolverRecord[] = [
  { id: 'dns4', name: 'Sky (Rethink)', type: 'Rethink', address: 'https://sky.rethinkdns.com/', latencyMs: 31 },
  { id: 'dns5', name: 'Quad9 DoH', type: 'DoH', address: 'https://dns.quad9.net/dns-query', latencyMs: 42 },
  { id: 'dns6', name: 'Cloudflare DoT', type: 'DoT', address: '1dot1dot1dot1.cloudflare-dns.com', latencyMs: 24 },
  { id: 'dns7', name: 'DNSCrypt Relay', type: 'DNSCrypt', address: 'sdns://example-dnscrypt', latencyMs: 48 },
  { id: 'dns8', name: 'ODoH Test', type: 'ODoH', address: 'https://odoh.example/dns-query', latencyMs: 63 },
  { id: 'dns9', name: 'Orbot DNS Proxy', type: 'DNSProxy', address: '127.0.0.1:5400', latencyMs: 118, appBacked: true },
  { id: 'dns10', name: 'Smart DNS (Privacy)', type: 'SmartDNS', address: 'smart://privacy', latencyMs: 27 },
];

const PACKAGE_NAMES: Record<number, string> = {
  1: 'org.example.reader',
  2: 'org.example.maps',
  3: 'org.example.chat',
  4: 'org.example.music',
  5: 'org.example.scanner',
  6: 'com.android.deskclock',
  7: 'org.example.notes',
  8: 'org.example.weather',
};

function deepClone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

export function buildScenarioState(scenarioName: string): SimulationState {
  const data = rawData as {
    base: Record<string, unknown>;
    scenarios: Record<string, Record<string, unknown>>;
  };
  const base = deepClone(data.base);
  const captured = scenarioName === 'capturedHome' || scenarioName === 'alternateHome';
  const override = deepClone(data.scenarios[captured ? 'capturedHome' : scenarioName] ?? {});

  // Merge top-level fields from scenario override into base copy
  const merged: Record<string, unknown> = { ...base, ...override };

  // Extract fixture-only selectors (never keep as duplicate flags in runtime state)
  const enabledProfiles = Array.isArray(override.enabledProfiles)
    ? (override.enabledProfiles as string[])
    : null;
  const enabledProxies = Array.isArray(override.enabledProxies)
    ? (override.enabledProxies as string[])
    : null;
  delete merged.enabledProfiles;
  delete merged.enabledProxies;

  const profiles = (merged.profiles as WireGuardProfile[]).map((p) => ({
    ...p,
    enabled: enabledProfiles !== null ? enabledProfiles.includes(p.id) : p.enabled,
    mtu: p.mtu ?? 1280,
    keepAlive: p.keepAlive ?? 25,
    listenPort: p.listenPort ?? 51820,
    privateKeyLabel: p.privateKeyLabel ?? '•••• (local fixture key)',
    publicKeyLabel: p.publicKeyLabel ?? `wg-pub-${p.id}.example`,
  }));

  const proxies = (merged.proxies as ProxyRecord[]).map((p) => ({
    ...p,
    enabled: enabledProxies !== null ? enabledProxies.includes(p.id) : p.enabled,
    name: p.name ?? `${p.type} (${p.id})`,
    orbotProxyType: p.type === 'Orbot' ? (p.orbotProxyType ?? 'NONE') : p.orbotProxyType,
  }));

  const apps = (merged.apps as AppRecord[]).map((a) => ({
    ...a,
    packageName: a.packageName ?? PACKAGE_NAMES[a.id] ?? `org.example.app${a.id}`,
    isSystem: a.id === 6,
  }));

  const baseResolvers = (merged.resolvers as ResolverRecord[]) ?? [];
  const resolvers: ResolverRecord[] = [
    ...baseResolvers,
    ...DEFAULT_RESOLVERS_EXTRA.filter((er) => !baseResolvers.some((br) => br.id === er.id)),
  ];

  // Preserve the original event IDs and decisions while concentrating activity in the last six hours.
  const history = (merged.history as SimulationState['history']) ?? [];
  if (scenarioName === 'running') {
    // Bursts of recent traffic make the default dashboard useful at short time ranges.
    const sample = history.slice(0, 10);
    const bursts = [[0,1,3,4,6], [0,2,4,6,7,9], [2,5], [1,5,7,8], [0,1,4,6,9], [3],
      [1,2,4,7], [0,6,7,8], [0,1,3,4,5,6,7,9], [1,2,3,5,9], [4,8], [0,1,2,5,6]];
    const recent = bursts.flatMap((ids, bucket) => ids.map((index, n) => ({
      ...sample[index], id: `burst-${bucket}-${n}`, minutesAgo: 5 * bucket + n % 5,
    })));
    history.push(...recent, {...sample[1], id:'music-denied', app:4, host:'media.example',
      minutesAgo:2, reason:'Firewall', reasonId:null});
    history.sort((a,b) => a.minutesAgo-b.minutesAgo);
    for (const event of history.filter(h => h.kind === 'connection' && h.decision === 'allowed').slice(0,3)) event.active = true;
  }
  if (captured) {
    resolvers.unshift({ id: 'rdns', name: 'RDNS Default', type: 'Rethink', address: 'https://dns.example/', latencyMs: 29 });
    for (const event of history) event.minutesAgo = Math.floor(event.minutesAgo / (scenarioName === 'alternateHome' ? 2 : 4));
    for (const event of history) {
      if (event.kind === 'connection') event.rpnServer = event.app % 2 ? 'us' : 'mx';
    }
    (merged.globalPolicies as SimulationState['globalPolicies']).blockWhenUnused = true;
  }
  if (captured) {
    // A populated 10-minute bucket for the activity sheet and 15-minute Assist window.
    apps.push({id: 9, name: 'Journal', packageName: 'org.example.journal', wifi: true, mobile: true,
      background: true, policy: 'normal', isSystem: false});
    const recentAllowedCounts: [number, number][] = [
      [1, 6], // Reader -> 10 total (7 allowed, 3 blocked -> blue)
      [2, 5], // Maps -> 9 total (6 allowed, 3 blocked -> blue)
      [4, 4], // Music -> 7 total (5 allowed, 2 blocked -> blue)
      [3, 1], // Chat -> 5 total (2 allowed, 3 blocked -> pink)
      [7, 2], // Notes -> 4 total (2 allowed, 2 blocked -> blue)
    ];
    let allowedIdx = 0;
    for (const [appId, count] of recentAllowedCounts) {
      for (let k = 0; k < count; k++) {
        history.unshift({
          id: 'recent-allowed-' + allowedIdx,
          app: appId,
          minutesAgo: allowedIdx % 8,
          host: `service${allowedIdx}.example`,
          network: allowedIdx % 3 === 0 ? 'mobile' : 'wifi',
          decision: 'allowed',
          bytes: 1024 + allowedIdx * 128,
          kind: 'connection',
          reason: 'allowed',
          reasonId: null,
          background: false,
          ip: '198.51.100.' + (10 + allowedIdx),
          upload: 256,
          download: 768 + allowedIdx * 128,
          rpnServer: appId % 2 ? 'us' : 'mx',
        });
        allowedIdx += 1;
      }
    }
    for (let i = 0; i < 18; i++) {
      const app = apps[i % apps.length];
      const isDns = i % 3 === 0;
      // Share first two tracker hosts across multiple apps so domain attribution displays "+ N other..."
      const host = i < 4 ? `tracker${i % 2}.example` : `tracker${i}.example`;
      history.unshift({
        id: 'recent-' + i,
        app: app.id,
        minutesAgo: i % 8,
        host,
        network: i % 4 === 1 ? 'mobile' : 'wifi',
        decision: 'blocked',
        bytes: 0,
        kind: isDns ? 'dns' : 'connection',
        reason: isDns ? 'DNS' : 'Firewall',
        reasonId: isDns ? 'list1' : null,
        universalRule: isDns ? undefined : 'blockWhenUnused',
        background: !isDns,
        ip: '203.0.113.' + (i + 1),
        upload: 0,
        download: 0,
      });
    }
  }
  if (!apps.some(app => app.packageName === 'com.celzero.bravedns')) {
    apps.push({ id: 100, name: 'Rethink', packageName: 'com.celzero.bravedns', wifi: true, mobile: true,
      background: true, policy: 'normal', isSystem: false });
  }

  const blocklists = ((merged.blocklists as BlocklistRecord[]) ?? []).map((b) => ({
    ...b,
    description:
      b.id === 'list1'
        ? 'Local curated tracker and advertising domains'
        : 'Remote malware and phishing protection list',
  }));

  if (captured) blocklists.forEach(list => { if (list.source === 'local') list.enabled = false; });
  const extraServers: { id: string; name: string; city: string; latencyMs: number; ipVersion: string }[] = [
    { id: 'al', name: 'Albania', city: 'Tirana', latencyMs: 64, ipVersion: 'v4/v6' },
    { id: 'au', name: 'Australia', city: 'Sydney', latencyMs: 142, ipVersion: 'v4/v6' },
    { id: 'ca', name: 'Canada', city: 'Toronto', latencyMs: 28, ipVersion: 'v4/v6' },
    { id: 'de', name: 'Germany', city: 'Frankfurt', latencyMs: 44, ipVersion: 'v4/v6' },
    { id: 'fr', name: 'France', city: 'Paris', latencyMs: 49, ipVersion: 'v4/v6' },
    { id: 'jp', name: 'Japan', city: 'Tokyo', latencyMs: 118, ipVersion: 'v4/v6' },
    { id: 'nl', name: 'Netherlands', city: 'Amsterdam', latencyMs: 46, ipVersion: 'v4/v6' },
    { id: 'sg', name: 'Singapore', city: 'Singapore', latencyMs: 136, ipVersion: 'v4/v6' },
    { id: 'gb', name: 'United Kingdom', city: 'London', latencyMs: 41, ipVersion: 'v4/v6' },
  ];
  const baseServers = (merged.servers as { id: string; name: string }[]).map((s) => ({
    ...s,
    city: s.id === 'us' ? 'New York' : s.id === 'mx' ? 'Mexico City' : s.name,
    latencyMs: s.id === 'us' ? 32 : s.id === 'mx' ? 58 : 45,
    ipVersion: 'v4/v6',
  }));
  const servers = [
    ...baseServers,
    ...extraServers.filter((es) => !baseServers.some((bs) => bs.id === es.id)),
  ].sort((a, b) => a.name.localeCompare(b.name));

  const net = merged.network as SimulationState['network'];
  const prefs = merged.preferences as SimulationState['preferences'];

  return {
    version: 1,
    scenarioStartedAt: Date.now(),
    channel: merged.channel === 'play' ? 'play' : 'website',
    accessibilityEnabled: captured,
    scenarioName: data.scenarios[scenarioName] ? scenarioName : 'running',
    service: (merged.service as SimulationState['service']) ?? 'running',
    connectivity: (merged.connectivity as SimulationState['connectivity']) ?? 'online',
    dns: (merged.dns as SimulationState['dns']) ?? 'responding',
    resolver: (merged.resolver as string) ?? 'dns1',
    mode: (merged.mode as SimulationState['mode']) ?? 'combined',
    logging: Boolean(merged.logging),
    permission: (merged.permission as SimulationState['permission']) ?? 'granted',
    rpnActive: Boolean(merged.rpnActive),
    locationSettings: captured ? {mx:{wifiOnly:true}} : {},
    rpnConnections: (merged.rpnConnections as SimulationState['rpnConnections']) ?? {},
    handshake: (merged.handshake as SimulationState['handshake']) ?? 'none',
    apps,
    profiles,
    rules: (merged.rules as SimulationState['rules']) ?? [],
    history,
    debug: Boolean(merged.debug),
    alpha: Boolean(merged.alpha),
    alwaysOn: Boolean(merged.alwaysOn),
    otherAlwaysOn: Boolean(merged.otherAlwaysOn),
    lockdown: Boolean(merged.lockdown),
    hasTunnel: Boolean(merged.hasTunnel),
    subscription: (merged.subscription as SimulationState['subscription']) ?? 'none',
    subscriptionCancelled:
      typeof merged.subscriptionCancelled === 'boolean'
        ? merged.subscriptionCancelled
        : merged.subscription === 'valid',
    uptimeSeconds: Number(merged.uptimeSeconds ?? 0),
    secondsRemaining:
      typeof merged.secondsRemaining === 'number' ? merged.secondsRemaining : 900,
    theme: (merged.theme as SimulationState['theme']) ?? 'dark',
    fontScale: 1,
    splitDns: captured || Boolean(merged.splitDns),
    wireguardMode: (merged.wireguardMode as SimulationState['wireguardMode']) ?? 'advanced',
    resolvers,
    blocklists: withTagCatalog(blocklists),
    proxies,
    network: {
      ...net,
      protocolTranslation: true,
      defaultDns: 'dns.quad9.net',
      endpointIndependent: false,
      loopback: false,
      wgGlobalLockdown: Boolean(merged.wgGlobalLockdown ?? net.wgGlobalLockdown),
    },
    preferences: {
      ...prefs,
      dnsCache: true,
      preventDnsLeaks: true,
      proxyDns: true,
      splitDns: captured || Boolean(merged.splitDns),
      blockUnknownDns: false,
      pcapEnabled: false,
      logLevel: 'INFO',
      antiCensorshipMode: prefs.antiCensorshipMode ?? 'none',
      antiCensorshipRetryStrategy: prefs.antiCensorshipRetryStrategy ??
        ((prefs.antiCensorshipMode ?? 'none') === 'none' ? 'never' : 'withSplit'),
      rethinkBackend: prefs.rethinkBackend ?? 'sky',
      antiCensorshipValue: 40,
      remoteServiceEnabled: false,
    },
    globalPolicies: merged.globalPolicies as SimulationState['globalPolicies'],
    servers,
    selectedServer: (merged.selectedServer as string) ?? 'us',
    selectedEvent: typeof merged.selectedEvent === 'string' ? merged.selectedEvent : undefined,
    screen: typeof merged.screen === 'string' ? merged.screen : undefined,
    privateDnsActive: false,
    canRethinkBlockItself: true,
    localNetworkPermission: (merged.localNetworkPermission as SimulationState['localNetworkPermission']) ?? 'granted',
    batteryOptimized: false,
    orbotInstalled: scenarioName !== 'capturedHome',
    orbotRunning: false,
    dnsRecordTypes: ['A', 'AAAA', 'CNAME', 'MX', 'TXT'],
    remoteServiceServers: ['us'],
    rpnBypassApps: [6],
    rpnExcludedCountries: [],
    proxyDnsInverted: false,
    preventDnsLeaks: true,
    consoleLogs: [
      { id: 'cl1', ts: '13:28:01', level: 'INFO', tag: 'VPN', message: 'Local TUN interface established (mtu: 1500)' },
      { id: 'cl2', ts: '13:28:02', level: 'INFO', tag: 'DNS', message: 'Resolver initialized: Example DNS (DoH)' },
      { id: 'cl3', ts: '13:28:15', level: 'DEBUG', tag: 'WG', message: 'WireGuard profile wg1 (Travel) evaluated' },
      { id: 'cl4', ts: '13:29:04', level: 'WARN', tag: 'FIREWALL', message: 'Blocked mobile traffic for Maps (rule: mobile2)' },
      { id: 'cl5', ts: '13:29:40', level: 'INFO', tag: 'RDNS', message: 'Local blocklist list1 active (2 sample domains)' },
    ],
    events: [
      { id: 'ev1', time: '2m ago', type: 'VPN_START', severity: 'LOW', message: 'Protection started', details: 'Simulated local tunnel active in combined mode' },
      { id: 'ev2', time: '6m ago', type: 'POLICY_BLOCK', severity: 'LOW', message: 'Mobile policy blocked Maps', details: 'Rule mobile2 matched connection host1.example' },
      { id: 'ev3', time: '24m ago', type: 'DNS_BLOCK', severity: 'LOW', message: 'Blocklist blocked ads.example', details: 'Reader matched list1 (Example trackers)' },
    ],
    tourCompleted: true,
    sessionExited: false,
    lastLookupCounter: 1,
  };
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb >= 100 ? Math.round(mb) : mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function formatUptime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

// A legacy single-location profile follows the selected server. Catalog entries are not connections.
export function rpnLocations(state: SimulationState) {
  const configured = Object.keys(state.rpnConnections).length
    ? state.rpnConnections
    : { [state.selectedServer]: 'active' as const };
  return Object.entries(configured).map(([id, status]) => ({
    id,
    name: state.servers.find(server => server.id === id)?.name ?? id,
    status: !state.rpnActive || state.service !== 'running' || state.mode === 'dns' ? 'stopped'
      : state.connectivity === 'offline' ? 'failing' : status,
  }));
}

export function computeProxyHealth(state: SimulationState) {
  const wgEnabled = state.profiles.filter((p) => p.enabled);
  const otherEnabled = state.proxies.filter((p) => p.enabled);
  const isRpnOwned = state.rpnActive || state.subscription === 'valid';
  const hasExpired = state.subscription === 'expired';
  const totalMappings = state.profiles.reduce((sum, p) => sum + (p.enabled ? 1 : 0), 0);
  // Per screens.md: stoppedWgCount is zero when no WG is active, else max(0, profiles.length - activeWg)
  const stoppedWgCount = wgEnabled.length === 0 ? 0 : Math.max(0, state.profiles.length - wgEnabled.length);
  const isStoppedSlotVisible = state.rpnActive || state.subscription === 'valid' || stoppedWgCount > 0;

  let active = 0;
  let idle = 0;
  let failing = 0;
  const stopped = stoppedWgCount + (!state.rpnActive && state.subscription === 'valid' ? 1 : 0);

  if (state.service === 'running' && state.mode !== 'dns') {
    wgEnabled.forEach(() => {
      if (state.handshake === 'recent') active += 1;
      else if (state.handshake === 'stale' || state.handshake === 'unknown') idle += 1;
      else if (state.handshake === 'failed') failing += 1;
      else idle += 1;
    });
    otherEnabled.forEach(() => {
      if (state.connectivity === 'offline') failing += 1;
      else active += 1;
    });
    if (state.rpnActive) {
      for (const location of rpnLocations(state)) {
        if (location.status === 'active') active++;
        if (location.status === 'idle') idle++;
        if (location.status === 'failing') failing++;
      }
    }
  }

  const anyConfiguredOrRpn = wgEnabled.length > 0 || otherEnabled.length > 0 || isRpnOwned || hasExpired;
  const showInactive = state.service !== 'running' || state.mode === 'dns' || !anyConfiguredOrRpn;

  const activeNames: string[] = [];
  if (state.rpnActive) activeNames.push('RPN');
  else if (state.subscription === 'valid') activeNames.push('RPN');
  wgEnabled.forEach((p) => activeNames.push(p.name));
  otherEnabled.forEach((p) => activeNames.push(p.type));

  return {
    wgEnabled,
    otherEnabled,
    isRpnOwned,
    hasExpired,
    active,
    idle,
    failing,
    stopped,
    stoppedWgCount,
    isStoppedSlotVisible,
    showInactive,
    totalMappings,
    summaryLabel:
      activeNames.length === 1
        ? activeNames[0]
        : `${active + idle + failing} Proxies`,
  };
}

export function computeAppSummary(apps: AppRecord[]) {
  const total = apps.length;
  let blocked = 0;
  let isolated = 0;
  let bypassed = 0;
  let excluded = 0;
  let allowed = 0;

  for (const a of apps) {
    if (a.policy === 'blocked') {
      blocked += 1;
    } else if (a.policy === 'isolated') {
      isolated += 1;
    } else if (a.policy === 'bypass') {
      bypassed += 1;
    } else if (a.policy === 'excluded') {
      excluded += 1;
    } else {
      // normal: count as allowed if at least wifi or mobile is allowed
      if (!a.wifi && !a.mobile) blocked += 1;
      else allowed += 1;
    }
  }

  return { total, allowed, blocked, isolated, bypassed, excluded };
}

export function computeRuleCounts(state: SimulationState) {
  const gp = state.globalPolicies;
  const universalCount = Object.values(gp).filter(Boolean).length;
  const ipCount = state.rules.filter((r) => r.scope === 'ip' && r.app === null).length;
  const domainCount = state.rules.filter((r) => r.scope === 'domain' && r.app === null).length;
  return { universalCount, ipCount, domainCount };
}

export function resolveReasonLabel(state: SimulationState, reasonId: string | null, fallback: string): string {
  if (!reasonId) return fallback;
  const bl = state.blocklists.find((b) => b.id === reasonId);
  if (bl) return `${bl.name} (blocklist)`;
  const rule = state.rules.find((r) => r.id === reasonId);
  if (rule) return `${rule.scope} policy (${rule.action})`;
  return fallback;
}

