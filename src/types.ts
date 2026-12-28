export type ServiceState = 'running' | 'stopped' | 'paused';
export type ConnectivityState = 'online' | 'offline';
export type DnsHealthState = 'responding' | 'timeout' | 'unknown' | 'off';
export type ProtectionMode = 'combined' | 'dns' | 'firewall';
export type PermissionState = 'granted' | 'denied' | 'ask';
export type HandshakeState = 'recent' | 'stale' | 'failed' | 'none' | 'unknown';
export type SubscriptionState = 'none' | 'valid' | 'expired';
export type ThemeMode = 'dark' | 'light' | 'black';
export type AppPolicy = 'normal' | 'isolated' | 'bypass' | 'excluded' | 'blocked';
export type RuleScope = 'wifi' | 'mobile' | 'background' | 'domain' | 'ip';
export type RuleAction = 'allow' | 'block';
export type WireGuardMode = 'simple' | 'advanced';

export interface AppRecord {
  id: number;
  name: string;
  wifi: boolean;
  mobile: boolean;
  background: boolean;
  policy: AppPolicy;
  packageName?: string;
  isSystem?: boolean;
}

export interface WireGuardProfile {
  id: string;
  name: string;
  enabled: boolean;
  assignedApps: number[];
  peer: string;
  lockdown: boolean;
  mtu?: number;
  keepAlive?: number;
  listenPort?: number;
  privateKeyLabel?: string;
  publicKeyLabel?: string;
}

export interface RuleRecord {
  id: string;
  app: number | null;
  scope: RuleScope;
  match?: string;
  port?: number;
  action: RuleAction;
}

export interface HistoryEvent {
  rpnServer?: string;
  active?: boolean;
  id: string;
  minutesAgo: number;
  universalRule?: keyof GlobalPolicies;
  app: number;
  host: string;
  network: 'wifi' | 'mobile';
  decision: 'allowed' | 'blocked';
  reason: string;
  reasonId: string | null;
  bytes: number;
  kind: 'dns' | 'connection';
  resolver?: string;
  background: boolean;
  ip: string;
  upload: number;
  download: number;
}

export interface ResolverRecord {
  id: string;
  name: string;
  type: 'DoH' | 'DoT' | 'DNSCrypt' | 'ODoH' | 'DNSProxy' | 'SmartDNS' | 'Rethink' | 'system';
  address?: string;
  latencyMs: number;
  appBacked?: boolean;
}

export interface DnsUiExtras {
  inAppDownloader: boolean;
  promptBlocklistUpdates: boolean;
  advancedDnsFiltering: boolean;
  showFavicon: boolean;
  undelegatedSystemDns: boolean;
  captivePortalSystemDns: boolean;
  bypassDnsMode: string;
}

export interface BlocklistRecord {
  group?: string;
  id: string;
  name: string;
  enabled: boolean;
  source: 'local' | 'remote';
  domains: string[];
  description?: string;
}

export interface ProxyRecord {
  id: string;
  type: 'SOCKS5' | 'HTTP' | 'Orbot';
  enabled: boolean;
  host?: string;
  port?: number;
  assignedApps: number[];
  username?: string;
  name?: string;
  orbotProxyType?: 'NONE' | 'SOCKS5' | 'HTTP' | 'HTTP_SOCKS5';
  forwarderAppId?: number | null;
}

export interface NetworkPrefs {
  visibility?: boolean;
  allNetworks: boolean;
  excludeProxyApps: boolean;
  excludeLAN: boolean;
  excludeCarrierIPs: boolean;
  allowBypass: boolean;
  ip: 'dual' | 'v4' | 'v6';
  metered: boolean;
  connectivityChecks: boolean;
  stallWhenOffline: boolean;
  protocolTranslation?: boolean;
  defaultDns?: string;
  endpointIndependent?: boolean;
  loopback?: boolean;
  wgGlobalLockdown?: boolean;
}

export interface MiscPrefs {
  logRetentionDays: number;
  notifications: boolean;
  activitySummary: boolean;
  autoStart: boolean;
  automation: boolean;
  wgAutomation?: boolean;
  allowedPackages?: string[];
  biometrics: boolean;
  language: string;
  checkUpdates?: boolean;
  rememberUninstalled?: boolean;
  firewallBubble?: boolean;
  showProviderInfo?: boolean;
  dnsCache?: boolean;
  preventDnsLeaks?: boolean;
  proxyDns?: boolean;
  splitDns?: boolean;
  blockUnknownDns?: boolean;
  pcapEnabled?: boolean;
  logLevel?: string;
  antiCensorshipMode?: 'none' | 'auto' | 'tcp' | 'tcptls' | 'desync' | 'hybrid' | 'split' | 'disorder' | 'sni';
  antiCensorshipRetryStrategy?: 'never' | 'withSplit' | 'afterSplit';
  rethinkBackend?: 'sky' | 'max';
  antiCensorshipValue?: number;
  remoteServiceEnabled?: boolean;
}

export interface GlobalPolicies {
  blockNewApps: boolean;
  blockWhenLocked: boolean;
  blockWhenUnused: boolean;
  blockUDP: boolean;
  blockHTTP: boolean;
  blockMetered: boolean;
  blockUnknown: boolean;
  blockDnsBypass: boolean;
  lockdown: boolean;
}

export interface SsidRule { name: string; equal: boolean; exact: boolean }
export interface LocationSettings {
  relay?: boolean;
  lockdown?: boolean;
  catchAll?: boolean;
  mobileOnly?: boolean;
  wifiOnly?: boolean;
  ssids?: SsidRule[];
  assignedApps?: number[];
}

export interface RpnServer {
  id: string;
  name: string;
  city?: string;
  latencyMs?: number;
  ipVersion?: string;
}

export interface ConsoleLogEntry {
  id: string;
  ts: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  tag: string;
  message: string;
}

export interface SimulationState {
  localBackup?: Pick<SimulationState, 'preferences'|'dnsExtras'|'network'|'profiles'|'proxies'|
    'globalPolicies'|'rules'|'apps'|'resolvers'|'resolver'|'blocklists'|'mode'|'dnsRecordTypes'|'splitDns'|
    'wireguardMode'|'theme'|'fontScale'|'locationSettings'|'rpnBypassApps'> & {history?:HistoryEvent[]};
  statsFilters?: string[];
  dnsExtras?: DnsUiExtras;
  version: number;
  channel?: 'website' | 'play';
  scenarioName: string;
  scenarioStartedAt?: number;
  temporaryBlocks?: Record<number, number>;
  temporaryAllows?: Record<number, number>;
  accessibilityEnabled?: boolean;
  service: ServiceState;
  connectivity: ConnectivityState;
  dns: DnsHealthState;
  resolver: string;
  mode: ProtectionMode;
  logging: boolean;
  permission: PermissionState;
  rpnActive: boolean;
  locationSettings?: Record<string, LocationSettings>;
  rpnFavorites?: string[];
  rpnConnections: Record<string, 'active' | 'idle' | 'failing'>;
  handshake: HandshakeState;
  apps: AppRecord[];
  profiles: WireGuardProfile[];
  rules: RuleRecord[];
  history: HistoryEvent[];
  debug: boolean;
  alpha: boolean;
  alwaysOn: boolean;
  otherAlwaysOn?: boolean;
  lockdown: boolean;
  hasTunnel: boolean;
  subscription: SubscriptionState;
  subscriptionCancelled?: boolean;
  uptimeSeconds: number;
  secondsRemaining?: number;
  theme: ThemeMode;
  fontScale: number;
  splitDns: boolean;
  wireguardMode: WireGuardMode;
  resolvers: ResolverRecord[];
  blocklists: BlocklistRecord[];
  proxies: ProxyRecord[];
  network: NetworkPrefs;
  preferences: MiscPrefs;
  globalPolicies: GlobalPolicies;
  servers: RpnServer[];
  selectedServer: string;
  selectedEvent?: string;
  screen?: string;
  privateDnsActive: boolean;
  canRethinkBlockItself: boolean;
  localNetworkPermission: PermissionState;
  batteryOptimized: boolean;
  orbotInstalled: boolean;
  orbotRunning: boolean;
  dnsRecordTypes: string[];
  remoteServiceServers: string[];
  rpnBypassApps: number[];
  rpnExcludedCountries: string[];
  proxyDnsInverted: boolean;
  preventDnsLeaks: boolean;
  consoleLogs: ConsoleLogEntry[];
  events: { id: string; time: string; type: string; severity: 'LOW' | 'MEDIUM' | 'HIGH'; message: string; details: string }[];
  tourCompleted: boolean;
  sessionExited: boolean;
  lastLookupCounter: number;
}

export type RootTab = 'home' | 'stats' | 'rpn' | 'configure' | 'about';

export interface RouteEntry {
  id: string;
  route: ScreenRoute;
}

export type TabStacks = Record<RootTab, RouteEntry[]>;

export type ScreenRoute =
  | { name: 'apps'; filter?: { network?: string; policy?: string; search?: string } }
  | { name: 'appInfo'; appId: number }
  | { name: 'firewall' }
  | { name: 'universalFirewall' }
  | { name: 'customRules'; tab?: 'ip' | 'domain'; scope: 'ALL_RULES' | 'APP_SPECIFIC_RULES'; appId: number | null }
  | { name: 'rulesImport'; scope: 'ALL_RULES' | 'APP_SPECIFIC_RULES'; appId: number | null; kind: 'ip' | 'domain' }
  | { name: 'dnsDetail'; tab?: 'configure' | 'providers' | 'blocklists' | 'logs' }
  | { name: 'dnsProtocolGrid' }
  | { name: 'dnsProviderList'; dnsType: string }
  | { name: 'blocklists'; source?: 'local' | 'remote' }
  | { name: 'proxySettings' }
  | { name: 'orbot' }
  | { name: 'orbotIncludeApps' }
  | { name: 'wireguard' }
  | { name: 'wgEditor'; profileId?: string; mode?: 'create' | 'file' | 'qr' }
  | { name: 'wgDetail'; profileId: string }
  | { name: 'wgIncludeApps'; profileId: string }
  | { name: 'customProxyList'; proxyType: 'SOCKS5' | 'HTTP' }
  | { name: 'customProxyEditor'; proxyType: 'SOCKS5' | 'HTTP'; proxyId?: string }
  | { name: 'antiCensorship' }
  | { name: 'tunnelSettings' }
  | { name: 'miscSettings' }
  | { name: 'advancedSettings' }
  | { name: 'automation' }
  | { name: 'backupRestore'; mode?: 'backup' | 'restore' }
  | { name: 'pingTest' }
  | { name: 'connectionCheck' }
  | {
      name: 'networkLogs';
      rpnServer?: string;
      tab?: 'all' | 'network' | 'dns' | 'rethink' | 'wireguard';
      appId?: number;
      filterDecision?: string;
      rule?: keyof GlobalPolicies;
      host?: string;
      ip?: string;
      minAgoStart?: number;
      minAgoEnd?: number;
      windowLabel?: string;
      eventId?: string;
    }
  | { name: 'detailedStats'; metric?: string; period?: string }
  | { name: 'consoleLogs' }
  | { name: 'events' }
  | { name: 'firewallAssist'; initialTab?: 'apps' | 'domains' }
  | { name: 'activityDetails' }
  | { name: 'activityScope'; category: 'Apps' | 'Domain' | 'Network' | 'DNS';
      range: '10m' | '1h' | '24h' | '1w'; decision?: HistoryEvent['decision']; appId?: number; host?: string }
  | { name: 'logInterval'; intervalIndex: number; blocked: boolean; openedAt?: number }
  | { name: 'connTracker'; eventId: string }
  | { name: 'pause' }
  | { name: 'welcome' }
  | { name: 'appLock' }
  | { name: 'alerts' }
  | { name: 'support' }
  | { name: 'rpnServerSelection' }
  | { name: 'rpnOffer' }
  | { name: 'rpnPurchase' }
  | { name: 'rpnConfigDetail'; serverId: string }
  | { name: 'rpnServerSettings' }
  | { name: 'rpnRecovery' }
  | { name: 'rpnStats' }
  | { name: 'rpnSsids'; serverId: string }
  | { name: 'rpnBypassApps' }
  | { name: 'rpnRemoteService' }
  | { name: 'rpnManagePurchase' }
  | { name: 'purchaseHistory' }
  | { name: 'serverOrderHistory' }
  | { name: 'checkout'; planId?: string }
  | { name: 'tcpProxy' }
  | { name: 'bubble' }
  | { name: 'rethinkBasicConfig' };

export type OverlaySpec =
  | { type: 'homeModeSheet' }
  | { type: 'dnsRecordTypesSheet' }
  | { type: 'statsFilterSheet' }
  | { type: 'autoExcludeCountriesSheet' }
  | { type: 'bugReportFilesSheet' }
  | {
      type: 'dialog';
      title: string;
      message: string;
      dismissible?: boolean;
      actions: { label: string; variant?: 'primary' | 'danger' | 'neutral'; onClick: () => void }[];
    };

export type ToastMessage = {
  id: number;
  text: string;
};


