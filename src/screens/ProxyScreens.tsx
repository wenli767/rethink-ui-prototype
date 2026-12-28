import React, { useState } from 'react';
import orbotEnabledImg from '../assets/orbot_enabled.png';
import orbotDisabledImg from '../assets/orbot_disabled.png';
import { useApp, useDraftGuard } from '../store/useAppState';
import {
  AppTopBar,
  SettingsCard,
  GroupLabel,
  SettingsRow,
  SettingsSwitch,
  BottomSheet,
  SegmentedChip,
  AppAvatar,
} from '../components/Controls';
import { Icon } from '../components/Icon';
import type { ProxyRecord, WireGuardProfile } from '../types';

export const ProxySettingsScreen: React.FC = () => {
  const {
    state,
    popRoute,
    pushRoute,
    openOverlay,
    closeTopOverlay,
    showToast,
    addConsoleLog,
  } = useApp();

  const wgEnabled = state.profiles.filter((profile) => profile.enabled);
  const socksEnabled = state.proxies.filter((proxy) => proxy.type === 'SOCKS5' && proxy.enabled);
  const httpEnabled = state.proxies.filter((proxy) => proxy.type === 'HTTP' && proxy.enabled);
  const orbot = state.proxies.find((proxy) => proxy.type === 'Orbot');
  const orbotMode = orbot?.orbotProxyType ?? (orbot?.enabled ? 'SOCKS5' : 'NONE');
  const activeResolver = state.resolvers.find((resolver) => resolver.id === state.resolver);
  const isOrbotDns = activeResolver?.type === 'DNSProxy' && activeResolver.appBacked === true;
  const isRpnOwned = state.rpnActive || state.subscription === 'valid';
  const canEnableProxy = state.mode !== 'dns';
  const proxyLockdown = Boolean(state.network.wgGlobalLockdown);

  const handleRefresh = () => {
    addConsoleLog('INFO', 'PROXY', 'Simulated proxy status refresh completed');
    showToast('Proxy status refreshed (simulated)');
  };

  const handleOrbot = () => {
    if (proxyLockdown) {
      showToast('Proxy Lockdown is enabled. Orbot cannot be changed.');
      return;
    }
    if (!canEnableProxy) return;
    if (!state.orbotInstalled) {
      openOverlay({
        type: 'dialog',
        title: 'Install Orbot?',
        message: 'Orbot brings the features and functionality of Tor to Android.',
        actions: [
          { label: 'Dismiss', onClick: closeTopOverlay },
          { label: 'website', onClick: () => { closeTopOverlay(); showToast('Orbot website (external action simulated)'); } },
          { label: 'Install', variant: 'primary', onClick: () => { closeTopOverlay(); showToast('Install Orbot from an app store (external action simulated)'); } },
        ],
      });
      return;
    }
    if (!state.hasTunnel) {
      showToast('Start Rethink to proceed.');
      return;
    }
    pushRoute({ name: 'orbot' });
  };

  const orbotDescription = !state.orbotInstalled
    ? 'Tap here to install Orbot'
    : orbotMode === 'SOCKS5'
      ? `Forwarding ${isOrbotDns ? 'DNS and TCP' : 'TCP'} connections to Orbot.`
      : orbotMode === 'HTTP'
        ? 'HTTP Proxy is set.'
        : orbotMode === 'HTTP_SOCKS5'
          ? `Forwarding ${isOrbotDns ? 'DNS and TCP' : 'TCP'} to Orbot, HTTP Proxy also set.`
          : 'One-click Tor-as-a-Proxy (Orbot) setup.';

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Proxy"
        onBack={popRoute}
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh proxies"
            className="flex items-center justify-center size-11 rounded-full cursor-pointer active:opacity-70"
            style={{ color: 'var(--text-primary)' }}
          >
            <Icon name="ic_refresh_white" size={20} />
          </button>
        }
      />
      <div className="flex-1 rethink-scroll pb-8">
        {!canEnableProxy && (
          <div className="px-4 pt-4 text-sm leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Cannot setup proxies when VPN is running in DNS only mode.
          </div>
        )}

        <GroupLabel>RPN</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_rethink_plus"
            title="Rethink Proxy Network"
            description={
              state.rpnActive
                ? `Active · Server: ${state.servers.find((server) => server.id === state.selectedServer)?.name ?? state.selectedServer}`
                : state.subscription === 'valid'
                  ? 'Subscription active · Ready to connect'
                  : state.subscription === 'expired'
                    ? 'Subscription expired'
                    : 'Multi-region relay network'
            }
            chevron
            disabled={!canEnableProxy}
            onClick={() => {
              if (isRpnOwned || state.subscription === 'expired') {
                pushRoute({ name: 'rpnServerSelection' });
              } else {
                pushRoute({ name: 'rpnOffer' });
              }
            }}
          />
        </SettingsCard>

        <GroupLabel>WireGuard</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_wireguard_icon"
            title="Setup WireGuard"
            description={
              wgEnabled.length > 0
                ? `${wgEnabled.length} of ${state.profiles.length} profile(s) active (${state.wireguardMode})`
                : 'WireGuard as a proxy.'
            }
            badge={wgEnabled.length > 0 ? 'ON' : undefined}
            chevron
            disabled={!canEnableProxy}
            onClick={() => pushRoute({ name: 'wireguard' })}
          />
        </SettingsCard>

        <GroupLabel>Orbot</GroupLabel>
        <div style={{ opacity: proxyLockdown ? 0.5 : 1 }}>
          <SettingsCard>
            <SettingsRow
              icon="ic_orbot"
              title="Setup Orbot"
              description={orbotDescription}
              trailing={
                <span className="shrink-0 flex items-center" style={{ color: 'var(--text-secondary)' }}>
                  <Icon name="ic_arrow_down_small" size={20} />
                </span>
              }
              disabled={!canEnableProxy}
              onClick={handleOrbot}
            />
          </SettingsCard>
        </div>

        <GroupLabel>Other</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_socks5"
            title="SOCKS5 Proxy"
            description={
              socksEnabled.length > 0
                ? `${socksEnabled[0].host ?? '127.0.0.1'}:${socksEnabled[0].port ?? 1080} · Active`
                : 'Forward connections to SOCKS5 endpoint.'
            }
            badge={socksEnabled.length > 0 ? 'ON' : undefined}
            chevron
            disabled={!canEnableProxy}
            onClick={() => pushRoute({ name: 'customProxyList', proxyType: 'SOCKS5' })}
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_http"
            title="HTTP Proxy"
            description={
              httpEnabled.length > 0
                ? `${httpEnabled[0].host ?? '127.0.0.1'}:${httpEnabled[0].port ?? 8080} · Active`
                : 'Forward connections via an HTTP proxy.'
            }
            badge={httpEnabled.length > 0 ? 'ON' : undefined}
            chevron
            disabled={!canEnableProxy}
            onClick={() => pushRoute({ name: 'customProxyList', proxyType: 'HTTP' })}
          />
          {state.debug && (
            <>
              <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
              <SettingsRow
                icon="ic_network_tunnel"
                title="TCP Proxy"
                description="Debug experimental TCP proxy configuration"
                chevron
                disabled={!canEnableProxy}
                onClick={() => pushRoute({ name: 'tcpProxy' })}
              />
            </>
          )}
        </SettingsCard>
      </div>
    </div>
  );
};

export const CustomProxyListScreen: React.FC<{ proxyType: 'SOCKS5' | 'HTTP' }> = ({ proxyType }) => {
  const { state, popRoute, pushRoute, upsertProxy, deleteProxy, openOverlay, closeTopOverlay, showToast } = useApp();
  const list = state.proxies.filter((p) => p.type === proxyType);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={`${proxyType} Proxies`}
        subtitle={`${list.length} configured`}
        onBack={popRoute}
        actions={
          <button
            type="button"
            onClick={() => pushRoute({ name: 'customProxyEditor', proxyType })}
            aria-label={`Add ${proxyType} proxy`}
            className="p-2 rounded-full cursor-pointer active:opacity-70"
            style={{ color: 'var(--accent)' }}
          >
            <Icon name="ic_add" size={22} />
          </button>
        }
      />

      <div className="rethink-scroll pb-8 pt-3">
        {list.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              No {proxyType} proxies configured
            </div>
            <div className="text-xs mt-1 mb-4" style={{ color: 'var(--text-secondary)' }}>
              Add a local or remote {proxyType} endpoint to assign specific apps.
            </div>
            <button
              type="button"
              onClick={() => pushRoute({ name: 'customProxyEditor', proxyType })}
              className="px-4 py-2 rounded-full text-sm font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Add {proxyType}
            </button>
          </div>
        ) : (
          <SettingsCard>
            {list.map((proxy, i) => (
              <React.Fragment key={proxy.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onClick={() => pushRoute({ name: 'customProxyEditor', proxyType, proxyId: proxy.id })}
                  >
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {proxy.name || `${proxyType} (${proxy.id})`}
                    </div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                      {proxy.host || '127.0.0.1'}:{proxy.port ?? (proxyType === 'SOCKS5' ? 1080 : 8080)} ·{' '}
                      {proxy.assignedApps.length === 0 ? 'All apps' : `${proxy.assignedApps.length} app(s)`}
                    </div>
                  </div>
                  <SettingsSwitch
                    checked={proxy.enabled}
                    ariaLabel={`Toggle ${proxy.name || proxy.id}`}
                    onChange={(next) => {
                      upsertProxy({ ...proxy, enabled: next });
                      showToast(next ? `${proxy.name || proxy.id} enabled` : `${proxy.name || proxy.id} disabled`);
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Delete proxy"
                    onClick={() =>
                      openOverlay({
                        type: 'dialog',
                        title: 'Delete proxy?',
                        message: `Remove ${proxy.name || proxy.id} from your ${proxyType} configurations?`,
                        actions: [
                          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                          {
                            label: 'Delete',
                            variant: 'danger',
                            onClick: () => {
                              closeTopOverlay();
                              deleteProxy(proxy.id);
                              showToast('Proxy deleted');
                            },
                          },
                        ],
                      })
                    }
                    className="p-1.5 rounded-full cursor-pointer"
                    style={{ color: 'var(--accent-bad)' }}
                  >
                    <Icon name="ic_delete" size={18} />
                  </button>
                </div>
              </React.Fragment>
            ))}
          </SettingsCard>
        )}
      </div>
    </div>
  );
};

export const CustomProxyEditorScreen: React.FC<{
  proxyType: 'SOCKS5' | 'HTTP';
  proxyId?: string;
}> = ({ proxyType, proxyId }) => {
  const { state, dataEpoch, popRoute, upsertProxy, openOverlay, closeTopOverlay, showToast } = useApp();
  const existing = proxyId ? state.proxies.find((p) => p.id === proxyId) : undefined;
  const proxyLockdown = Boolean(state.network.wgGlobalLockdown);

  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    sig: existing ? JSON.stringify(existing) : 'new',
    existed: Boolean(existing),
    name: existing?.name ?? `${proxyType} Endpoint`,
    host: existing?.host ?? '127.0.0.1',
    port: String(existing?.port ?? (proxyType === 'SOCKS5' ? 1080 : 8080)),
    username: existing?.username ?? '',
    assignedApps: existing?.assignedApps ?? [],
    forwarderAppId: existing?.forwarderAppId ?? null,
    enabled: existing?.enabled ?? false,
  }));

  // Draft copy so Cancel discards edits
  const [name, setName] = useState(baseSnapshot.name);
  const [host, setHost] = useState(baseSnapshot.host);
  const [port, setPort] = useState(baseSnapshot.port);
  const [username, setUsername] = useState(baseSnapshot.username);
  const [assignedApps, setAssignedApps] = useState<number[]>(baseSnapshot.assignedApps);
  const [forwarderAppId, setForwarderAppId] = useState<number | null>(baseSnapshot.forwarderAppId);
  const [forwarderPickerOpen, setForwarderPickerOpen] = useState(false);
  const forwarderApp = state.apps.find((app) => app.id === forwarderAppId);
  const [enabled, setEnabled] = useState<boolean>(baseSnapshot.enabled);
  const [error, setError] = useState<string | null>(null);

  const isDirty =
    name !== baseSnapshot.name ||
    host !== baseSnapshot.host ||
    port !== baseSnapshot.port ||
    username !== baseSnapshot.username ||
    enabled !== baseSnapshot.enabled ||
    forwarderAppId !== baseSnapshot.forwarderAppId ||
    assignedApps.slice().sort().join(',') !== baseSnapshot.assignedApps.slice().sort().join(',');

  const confirmDiscard = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    openOverlay({
      type: 'dialog',
      title: 'Discard changes?',
      message: 'You have unsaved proxy edits.',
      actions: [
        { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
        {
          label: 'Discard',
          variant: 'danger',
          onClick: () => {
            closeTopOverlay();
            proceed();
          },
        },
      ],
    });
  };

  useDraftGuard(isDirty, confirmDiscard);

  const toggleApp = (id: number) => {
    setAssignedApps((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const commitSave = () => {
    const portNum = Number(port);
    const record: ProxyRecord = {
      id: existing?.id ?? `${proxyType.toLowerCase()}-${Date.now()}`,
      type: proxyType,
      name: name.trim() || `${proxyType} (${host.trim()})`,
      host: host.trim(),
      port: portNum,
      username: username.trim() || undefined,
      assignedApps: assignedApps.filter((id) => state.apps.some((a) => a.id === id)),
      forwarderAppId:
        forwarderAppId !== null && state.apps.some((a) => a.id === forwarderAppId) ? forwarderAppId : null,
      enabled,
    };
    upsertProxy(record);
    showToast(existing ? 'Proxy updated' : 'Proxy added');
    popRoute();
  };

  const handleSave = () => {
    const portNum = Number(port);
    if (!host.trim()) {
      setError('Host is required.');
      return;
    }
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      setError('Enter a valid port between 1 and 65535.');
      return;
    }
    if (baseSnapshot.existed && !existing) {
      openOverlay({
        type: 'dialog',
        title: 'Proxy no longer exists',
        message: 'This proxy was deleted while you were editing it. Changes were not saved.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Close editor',
            variant: 'danger',
            onClick: () => {
              closeTopOverlay();
              popRoute();
            },
          },
        ],
      });
      return;
    }
    const currentSig = existing ? JSON.stringify(existing) : 'new';
    if (dataEpoch !== baseSnapshot.epoch || currentSig !== baseSnapshot.sig) {
      openOverlay({
        type: 'dialog',
        title: 'Proxy changed',
        message: 'This proxy changed while this editor was parked.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          ...(existing
            ? [
                {
                  label: 'Reload latest',
                  variant: 'neutral' as const,
                  onClick: () => {
                    closeTopOverlay();
                    setBaseSnapshot({
                      epoch: dataEpoch,
                      sig: JSON.stringify(existing),
                      existed: true,
                      name: existing.name ?? '',
                      host: existing.host ?? '127.0.0.1',
                      port: String(existing.port ?? (proxyType === 'SOCKS5' ? 1080 : 8080)),
                      username: existing.username ?? '',
                      assignedApps: existing.assignedApps,
                      forwarderAppId: existing.forwarderAppId ?? null,
                      enabled: existing.enabled,
                    });
                    setName(existing.name ?? '');
                    setHost(existing.host ?? '127.0.0.1');
                    setPort(String(existing.port ?? (proxyType === 'SOCKS5' ? 1080 : 8080)));
                    setUsername(existing.username ?? '');
                    setAssignedApps(existing.assignedApps);
                    setForwarderAppId(existing.forwarderAppId ?? null);
                    setEnabled(existing.enabled);
                    setError(null);
                  },
                },
              ]
            : []),
          {
            label: 'Overwrite',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              commitSave();
            },
          },
        ],
      });
      return;
    }
    commitSave();
  };

  const handleCancel = () => (isDirty ? confirmDiscard() : popRoute());

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={existing ? `Edit ${proxyType}` : `New ${proxyType}`}
        onBack={handleCancel}
        actions={
          <button
            type="button"
            onClick={handleSave}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Save
          </button>
        }
      />
      <div className="flex-1 rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <div className="p-4 space-y-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Host / IP
                </label>
                <input
                  value={host}
                  onChange={(e) => { setHost(e.target.value); setError(null); }}
                  placeholder="127.0.0.1"
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Port
                </label>
                <input
                  value={port}
                  onChange={(e) => { setPort(e.target.value); setError(null); }}
                  inputMode="numeric"
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Username (optional)
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="No credentials stored remotely"
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                Enable immediately
              </span>
              <SettingsSwitch checked={enabled} onChange={setEnabled} />
            </div>
            {error && (
              <div className="text-xs" style={{ color: 'var(--accent-bad)' }}>
                {error}
              </div>
            )}
          </div>
        </SettingsCard>

        <GroupLabel>Per-app assignment</GroupLabel>
        <SettingsCard>
          <div className="px-4 py-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Leave all unchecked to apply as a general proxy option, or select specific apps.
          </div>
          {state.apps.map((app, i) => {
            const checked = assignedApps.includes(app.id);
            return (
              <React.Fragment key={app.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <button
                  type="button"
                  onClick={() => toggleApp(app.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer"
                >
                  <AppAvatar name={app.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                      {app.name}
                    </div>
                  </div>
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: checked ? 'var(--accent)' : 'transparent',
                      border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
                      color: 'var(--text-on-primary)',
                    }}
                  >
                    {checked ? '✓' : ''}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </SettingsCard>

        <GroupLabel>Forwarder</GroupLabel>
        <div style={{ opacity: proxyLockdown ? 0.5 : 1 }}>
          <SettingsCard>
            <SettingsRow
              icon="ic_app_info_accent"
              title="Forwarder"
              description={forwarderApp?.name ?? 'None'}
              chevron
              onClick={() => {
                if (proxyLockdown) {
                  showToast('Proxy Lockdown is enabled. This setting cannot be changed.');
                  return;
                }
                setForwarderPickerOpen(true);
              }}
            />
          </SettingsCard>
        </div>

        {forwarderPickerOpen && (
          <BottomSheet title="Choose forwarder" onClose={() => setForwarderPickerOpen(false)}>
            <button
              type="button"
              role="radio"
              aria-checked={forwarderAppId === null}
              onClick={() => { setForwarderAppId(null); setForwarderPickerOpen(false); }}
              className="w-full text-left px-4 py-3 cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
            >
              None
            </button>
            {state.apps.map((app) => (
              <button
                key={app.id}
                type="button"
                role="radio"
                aria-checked={forwarderAppId === app.id}
                onClick={() => { setForwarderAppId(app.id); setForwarderPickerOpen(false); }}
                className="w-full flex items-center gap-3 text-left px-4 py-3 cursor-pointer"
              >
                <AppAvatar name={app.name} size={32} />
                <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{app.name}</span>
              </button>
            ))}
          </BottomSheet>
        )}

        <div className="px-3">
          <button
            type="button"
            onClick={handleCancel}
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export const OrbotScreen: React.FC = () => {
  const { state, popRoute, updateState, openOverlay, closeTopOverlay, pushRoute, showToast } = useApp();
  const existing = state.proxies.find((proxy) => proxy.type === 'Orbot');
  const mode = existing?.orbotProxyType ?? (existing?.enabled ? 'SOCKS5' : 'NONE');
  const assignedApps = existing?.assignedApps ?? [];
  const appCountText = assignedApps.length === 1 ? '1 app' : `${assignedApps.length} apps`;
  const activeResolver = state.resolvers.find((resolver) => resolver.id === state.resolver);
  const isOrbotDns = activeResolver?.type === 'DNSProxy' && activeResolver.appBacked === true;

  const status = mode === 'SOCKS5'
    ? `Forwarding ${isOrbotDns ? 'DNS and TCP' : 'TCP'} connections to Orbot.`
    : mode === 'HTTP'
      ? 'HTTP Proxy is set.'
      : mode === 'HTTP_SOCKS5'
        ? `Forwarding ${isOrbotDns ? 'DNS and TCP' : 'TCP'} to Orbot, HTTP Proxy also set.`
        : 'One-click Tor-as-a-Proxy (Orbot) setup.';

  const writeMode = (next: 'NONE' | 'SOCKS5' | 'HTTP' | 'HTTP_SOCKS5') => {
    updateState((prev) => {
      const current = prev.proxies.find((proxy) => proxy.type === 'Orbot');
      const nextProxy: ProxyRecord = current
        ? { ...current, enabled: next !== 'NONE', orbotProxyType: next }
        : {
            id: 'o1',
            type: 'Orbot',
            name: 'Orbot',
            host: '127.0.0.1',
            port: 9050,
            enabled: next !== 'NONE',
            assignedApps: [],
            orbotProxyType: next,
          };
      const proxies = current
        ? prev.proxies.map((proxy) => (proxy.type === 'Orbot' ? nextProxy : proxy))
        : [...prev.proxies, nextProxy];
      return { ...prev, proxies, orbotRunning: next !== 'NONE' };
    });
  };

  const selectMode = (next: 'NONE' | 'SOCKS5' | 'HTTP' | 'HTTP_SOCKS5') => {
    if (state.network.wgGlobalLockdown) {
      showToast('Proxy Lockdown is enabled. This setting cannot be changed.');
      return;
    }
    if (next === mode) return;
    if (next !== 'NONE') {
      if (!state.hasTunnel) {
        showToast('Start Rethink to proceed.');
        return;
      }
      if (assignedApps.length === 0) {
        showToast('Add at least one app to enable Orbot');
        return;
      }
      writeMode(next);
      showToast(
        next === 'HTTP_SOCKS5'
          ? 'Orbot HTTP and SOCKS5 proxies enabled (simulated)'
          : 'Orbot ' + next + ' proxy enabled (simulated)'
      );
      return;
    }

    writeMode('NONE');
    openOverlay({
      type: 'dialog',
      title: 'Manual intervention required',
      message: isOrbotDns
        ? 'Rethink has stopped forwarding connections to Orbot, but Orbot maybe running in the background.\n\nRethink is setup to forward DNS queries to Orbot. Change as required.'
        : 'Rethink has stopped forwarding connections to Orbot, but Orbot maybe running in the background.',
      actions: [
        { label: 'Dismiss', onClick: closeTopOverlay },
        {
          label: 'Stop Orbot',
          onClick: () => {
            closeTopOverlay();
            showToast('Open Orbot app (external action simulated)');
          },
        },
        ...(isOrbotDns
          ? [
              {
                label: 'Change DNS',
                onClick: () => {
                  closeTopOverlay();
                  pushRoute({ name: 'dnsDetail', tab: 'configure' });
                },
              },
            ]
          : []),
      ],
    });
  };

  const options = [
    { id: 'HTTP', title: 'HTTP Proxy', description: 'Establishes HTTP CONNECT tunnel to Orbot.' },
    { id: 'SOCKS5', title: 'TCP-only Proxy', description: 'Forwards all TCP connections to Orbot.' },
    { id: 'HTTP_SOCKS5', title: 'TCP + HTTP Proxy', description: 'All of the above.' },
    { id: 'NONE', title: 'None (default)', description: 'None of the above.' },
  ] as const;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Orbot"
        onBack={popRoute}
        actions={
          <button
            type="button"
            aria-label="Orbot information"
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: 'Orbot and Proxies',
                message:
                  'Orbot is a free proxy app that empowers other apps to use the Internet more securely.\n\nOrbot uses Tor to encrypt your Internet traffic which helps you bypass censorship and defend against forms of network surveillance that threaten personal freedom and privacy.\n\nTCP Proxy: Rethink forwards only TCP connections of included apps to Orbot.\n\nHTTP Proxy: Rethink establishes HTTP CONNECT tunnel to Orbot and forwards only TCP connections of included apps.',
                actions: [{ label: 'Dismiss', onClick: closeTopOverlay }],
              })
            }
            className="flex items-center justify-center size-11 rounded-full cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_info_white_16" size={18} />
          </button>
        }
      />
      <div className="flex-1 rethink-scroll px-4 pt-3 pb-8">
        <div className="flex items-center justify-center gap-3 pt-2 pb-4">
          <button
            type="button"
            aria-label="Open Orbot"
            onClick={() => showToast('Open Orbot app (external action simulated)')}
            className="rounded-full cursor-pointer"
          >
            <img
              src={state.orbotRunning ? orbotEnabledImg : orbotDisabledImg}
              alt="Orbot"
              className="w-10 h-10 object-contain"
            />
          </button>
          <span className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
            Orbot
          </span>
        </div>

        <button
          type="button"
          onClick={() => pushRoute({ name: 'orbotIncludeApps' })}
          className="w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left cursor-pointer"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            Add / Remove ({appCountText})
          </span>
          <span className="flex items-center text-xs" style={{ color: 'var(--text-secondary)' }}>
            <Icon name="ic_right_arrow_white" size={18} />
          </span>
        </button>

        <div className="py-4 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          {state.orbotInstalled ? status : 'Orbot is not installed.'}
        </div>

        <div className="space-y-1">
          {options.map((option) => {
            const selected = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-label={'Orbot ' + option.title}
                aria-checked={selected}
                onClick={() => selectMode(option.id)}
                className="w-full flex items-center gap-3 pl-4 pr-3 py-3 text-left rounded-xl cursor-pointer active:opacity-75"
                style={{ backgroundColor: selected ? 'var(--surface-variant)' : 'transparent' }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[length:var(--type-title-size)]" style={{ color: 'var(--text-primary)' }}>
                    {option.title}
                  </span>
                  <span className="block text-xs mt-0.5 opacity-75" style={{ color: 'var(--text-secondary)' }}>
                    {option.description}
                  </span>
                </span>
                <span
                  className="w-5 h-5 shrink-0 rounded-full flex items-center justify-center"
                  style={{ border: '2px solid ' + (selected ? 'var(--accent)' : 'var(--text-secondary)') }}
                >
                  {selected && (
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const OrbotIncludeAppsScreen: React.FC = () => {
  const { state, dataEpoch, popRoute, updateState, openOverlay, closeTopOverlay, showToast } = useApp();
  const existing = state.proxies.find((proxy) => proxy.type === 'Orbot');
  const currentAssigned = existing?.assignedApps ?? [];

  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    sig: [...currentAssigned].sort((a, b) => a - b).join(','),
    apps: [...currentAssigned],
  }));
  const [draftApps, setDraftApps] = useState<number[]>(() => [...currentAssigned]);

  const isDirty =
    [...draftApps].sort((a, b) => a - b).join(',') !==
    [...baseSnapshot.apps].sort((a, b) => a - b).join(',');

  const confirmDiscard = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    openOverlay({
      type: 'dialog',
      title: 'Discard changes?',
      message: 'You have unsaved Orbot app selections.',
      actions: [
        { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
        {
          label: 'Discard',
          variant: 'danger',
          onClick: () => {
            closeTopOverlay();
            proceed();
          },
        },
      ],
    });
  };

  useDraftGuard(isDirty, confirmDiscard);

  const toggleApp = (appId: number) => {
    setDraftApps((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  };

  const commit = () => {
    const validIds = new Set(state.apps.map((a) => a.id));
    const filtered = draftApps.filter((id) => validIds.has(id));
    updateState((prev) => {
      const proxy = prev.proxies.find((item) => item.type === 'Orbot');
      if (proxy) {
        return {
          ...prev,
          proxies: prev.proxies.map((item) =>
            item.type === 'Orbot' ? { ...item, assignedApps: filtered } : item
          ),
        };
      }
      return {
        ...prev,
        proxies: [
          ...prev.proxies,
          {
            id: 'o1',
            type: 'Orbot',
            name: 'Orbot',
            host: '127.0.0.1',
            port: 9050,
            enabled: false,
            assignedApps: filtered,
            orbotProxyType: 'NONE',
          },
        ],
      };
    });
    showToast(`Updated Orbot apps (${filtered.length} selected)`);
    popRoute();
  };

  const handleApply = () => {
    const currentSig = [...currentAssigned].sort((a, b) => a - b).join(',');
    if (dataEpoch !== baseSnapshot.epoch || currentSig !== baseSnapshot.sig) {
      openOverlay({
        type: 'dialog',
        title: 'App selection changed',
        message: 'Orbot included apps changed while this editor was parked.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Reload latest',
            variant: 'neutral',
            onClick: () => {
              closeTopOverlay();
              setBaseSnapshot({ epoch: dataEpoch, sig: currentSig, apps: [...currentAssigned] });
              setDraftApps([...currentAssigned]);
            },
          },
          {
            label: 'Apply draft',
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

  const handleCancel = () => (isDirty ? confirmDiscard() : popRoute());

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Include applications"
        subtitle={`${draftApps.length} selected`}
        onBack={handleCancel}
        actions={
          <button
            type="button"
            onClick={handleApply}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Apply
          </button>
        }
      />
      <div className="flex-1 rethink-scroll pb-8 pt-2">
        <SettingsCard>
          {state.apps.map((app, i) => {
            const checked = draftApps.includes(app.id);
            return (
              <React.Fragment key={app.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <button
                  type="button"
                  onClick={() => toggleApp(app.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer"
                >
                  <AppAvatar name={app.name} size={34} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {app.name}
                    </span>
                    <span className="block text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {app.packageName}
                    </span>
                  </span>
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: checked ? 'var(--accent)' : 'transparent',
                      border: '1.5px solid ' + (checked ? 'var(--accent)' : 'var(--border)'),
                      color: 'var(--text-on-primary)',
                    }}
                  >
                    {checked ? '✓' : ''}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </SettingsCard>
        <div className="px-3 pt-4">
          <button
            type="button"
            onClick={handleCancel}
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export const WgMainScreen: React.FC = () => {
  const {
    state,
    popRoute,
    pushRoute,
    updateState,
    upsertWgProfile,
    openOverlay,
    closeTopOverlay,
    showToast,
  } = useApp();
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  const activeCount = state.profiles.filter((p) => p.enabled).length;

  const requestModeSwitch = (targetMode: 'simple' | 'advanced') => {
    if (targetMode === state.wireguardMode) return;
    if (activeCount > 0) {
      openOverlay({
        type: 'dialog',
        title: `Switch to ${targetMode === 'simple' ? 'One-WG (Simple)' : 'Advanced'} mode?`,
        message: `${activeCount} active WireGuard profile(s) will be disabled before changing mode. Cancel to keep your active profiles running.`,
        actions: [
          { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
          {
            label: 'Disable & switch',
            variant: 'danger',
            onClick: () => {
              closeTopOverlay();
              updateState((prev) => ({
                ...prev,
                wireguardMode: targetMode,
                profiles: prev.profiles.map((p) => ({ ...p, enabled: false })),
                handshake: prev.rpnActive ? prev.handshake : 'none',
              }));
              showToast(`Switched to ${targetMode} mode`);
            },
          },
        ],
      });
    } else {
      updateState((prev) => ({ ...prev, wireguardMode: targetMode }));
      showToast(`WireGuard mode: ${targetMode}`);
    }
  };

  const confirmDeleteAll = () => {
    openOverlay({
      type: 'dialog',
      title: 'Delete all WireGuard profiles?',
      message: 'This will remove every configured WireGuard profile from local state.',
      actions: [
        { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
        {
          label: 'Delete all',
          variant: 'danger',
          onClick: () => {
            closeTopOverlay();
            updateState((prev) => ({ ...prev, profiles: [], handshake: 'none' }));
            showToast('All WireGuard profiles deleted');
          },
        },
      ],
    });
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="WireGuard"
        subtitle={`${activeCount} active · ${state.profiles.length} total`}
        onBack={() => (addMenuOpen ? setAddMenuOpen(false) : popRoute())}
        actions={
          <>
            {state.profiles.length > 0 && (
              <button
                type="button"
                aria-label="Delete all profiles"
                onClick={confirmDeleteAll}
                className="p-2 rounded-full cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Icon name="ic_delete" size={20} />
              </button>
            )}
            <button
              type="button"
              aria-label="Add WireGuard profile"
              aria-expanded={addMenuOpen}
              onClick={() => setAddMenuOpen((v) => !v)}
              className="p-2 rounded-full cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              <Icon name="ic_add" size={22} />
            </button>
          </>
        }
      />

      {addMenuOpen && (
        <div
          role="menu"
          aria-label="Add WireGuard profile options"
          className="mx-3 mt-2 rounded-2xl p-2 flex flex-wrap items-center gap-2 shrink-0"
          style={{ backgroundColor: 'var(--surface-variant)', border: '1px solid var(--border-subtle)' }}
        >
          <button
            type="button"
            data-back-handler
            aria-label="Close add profile menu"
            onClick={() => setAddMenuOpen(false)}
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ backgroundColor: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => { setAddMenuOpen(false); pushRoute({ name: 'wgEditor', mode: 'create' }); }}
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Create profile
          </button>
          <button
            type="button"
            onClick={() => { setAddMenuOpen(false); pushRoute({ name: 'wgEditor', mode: 'file' }); }}
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-primary)' }}
          >
            Import file (sim)
          </button>
          <button
            type="button"
            onClick={() => { setAddMenuOpen(false); pushRoute({ name: 'wgEditor', mode: 'qr' }); }}
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-primary)' }}
          >
            Scan QR (sim)
          </button>
        </div>
      )}

      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        {/* Mode switcher */}
        <SettingsCard>
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                WireGuard mode
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {state.wireguardMode === 'simple'
                  ? 'One-WG: single global tunnel for all apps'
                  : 'Advanced: multiple profiles with per-app rules'}
              </div>
            </div>
            <div className="flex gap-1.5">
              <SegmentedChip
                label="Simple"
                selected={state.wireguardMode === 'simple'}
                onClick={() => requestModeSwitch('simple')}
              />
              <SegmentedChip
                label="Advanced"
                selected={state.wireguardMode === 'advanced'}
                onClick={() => requestModeSwitch('advanced')}
              />
            </div>
          </div>
        </SettingsCard>

        {state.profiles.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              No WireGuard profiles yet
            </div>
            <div className="text-xs mt-1 mb-4" style={{ color: 'var(--text-secondary)' }}>
              Create or import a simulated profile to route apps over WireGuard.
            </div>
            <button
              type="button"
              onClick={() => pushRoute({ name: 'wgEditor', mode: 'create' })}
              className="px-4 py-2 rounded-full text-sm font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Create profile
            </button>
          </div>
        ) : (
          <SettingsCard>
            {state.profiles.map((profile, i) => (
              <React.Fragment key={profile.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <div className="px-4 py-3.5 flex items-center gap-3">
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    onClick={() => pushRoute({ name: 'wgDetail', profileId: profile.id })}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {profile.name}
                      </span>
                      {profile.lockdown && (
                        <span
                          className="text-[length:var(--type-caption-size)] px-1.5 py-0.5 rounded font-medium"
                          style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
                        >
                          LOCKDOWN
                        </span>
                      )}
                    </div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                      {profile.peer} ·{' '}
                      {profile.assignedApps.length === 0 ? 'All apps' : `${profile.assignedApps.length} app(s)`} ·{' '}
                      {profile.enabled
                        ? state.handshake === 'recent'
                          ? 'Active'
                          : state.handshake === 'failed'
                          ? 'Failing'
                          : 'Idle'
                        : 'Stopped'}
                    </div>
                  </button>
                  <SettingsSwitch
                    checked={profile.enabled}
                    ariaLabel={`Toggle ${profile.name}`}
                    onChange={(next) => {
                      if (next && state.wireguardMode === 'simple') {
                        updateState((prev) => ({
                          ...prev,
                          profiles: prev.profiles.map((p) => ({ ...p, enabled: p.id === profile.id })),
                          handshake: 'recent',
                        }));
                      } else {
                        upsertWgProfile({ ...profile, enabled: next });
                        if (next && state.handshake === 'none') {
                          updateState((prev) => ({ ...prev, handshake: 'recent' }));
                        }
                      }
                      showToast(next ? `${profile.name} enabled` : `${profile.name} stopped`);
                    }}
                  />
                </div>
              </React.Fragment>
            ))}
          </SettingsCard>
        )}
      </div>
    </div>
  );
};

export const WgDetailScreen: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { state, popRoute, pushRoute, upsertWgProfile, deleteWgProfile, openOverlay, closeTopOverlay, showToast } = useApp();
  const profile = state.profiles.find((p) => p.id === profileId);

  if (!profile) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="WireGuard Profile" onBack={popRoute} />
        <div className="p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Profile not found.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={profile.name}
        subtitle={profile.enabled ? `Peer: ${profile.peer}` : 'Stopped'}
        onBack={popRoute}
        actions={
          <button
            type="button"
            aria-label="Edit profile"
            onClick={() => pushRoute({ name: 'wgEditor', profileId: profile.id })}
            className="p-2 rounded-full cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <Icon name="ic_edit_icon" size={20} />
          </button>
        }
      />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_wireguard_icon"
            title="Active"
            description={
              profile.enabled
                ? `Handshake state: ${state.handshake}`
                : 'Profile is currently disabled'
            }
            trailing={
              <SettingsSwitch
                checked={profile.enabled}
                onChange={(next) => upsertWgProfile({ ...profile, enabled: next })}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_global_lockdown"
            title="Lockdown"
            description="Block apps assigned to this profile if tunnel drops"
            trailing={
              <SettingsSwitch
                checked={profile.lockdown}
                onChange={(next) => upsertWgProfile({ ...profile, lockdown: next })}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_app_info_accent"
            title="Included apps"
            description={
              profile.assignedApps.length === 0
                ? 'No apps specifically pinned'
                : `${profile.assignedApps.length} app(s) assigned`
            }
            chevron
            onClick={() => pushRoute({ name: 'wgIncludeApps', profileId: profile.id })}
          />
        </SettingsCard>

        <GroupLabel>Configuration</GroupLabel>
        <SettingsCard>
          <SettingsRow title="Endpoint" description={profile.peer} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="MTU" description={String(profile.mtu ?? 1280)} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="Persistent keepalive" description={`${profile.keepAlive ?? 25}s`} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="Public key" description={profile.publicKeyLabel ?? 'wg-pub.example'} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="Private key" description="•••• (local fixture key)" />
        </SettingsCard>

        <div className="px-3">
          <button
            type="button"
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: `Delete ${profile.name}?`,
                message: 'This profile will be removed from local state.',
                actions: [
                  { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                  {
                    label: 'Delete',
                    variant: 'danger',
                    onClick: () => {
                      closeTopOverlay();
                      deleteWgProfile(profile.id);
                      showToast('Profile deleted');
                      popRoute();
                    },
                  },
                ],
              })
            }
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
          >
            Delete profile
          </button>
        </div>
      </div>
    </div>
  );
};

export const WgEditorScreen: React.FC<{
  profileId?: string;
  mode?: 'create' | 'file' | 'qr';
}> = ({ profileId, mode = 'create' }) => {
  const { state, dataEpoch, popRoute, upsertWgProfile, openOverlay, closeTopOverlay, showToast } = useApp();
  const existing = profileId ? state.profiles.find((p) => p.id === profileId) : undefined;

  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    sig: existing ? JSON.stringify(existing) : 'new',
    existed: Boolean(existing),
    name: existing?.name ?? (mode === 'file' ? 'Imported Tunnel' : mode === 'qr' ? 'QR Tunnel' : 'New Tunnel'),
    peer: existing?.peer ?? 'peer-new.example:51820',
    mtu: String(existing?.mtu ?? 1280),
    keepAlive: String(existing?.keepAlive ?? 25),
    lockdown: existing?.lockdown ?? false,
  }));

  const [name, setName] = useState(baseSnapshot.name);
  const [peer, setPeer] = useState(baseSnapshot.peer);
  const [mtu, setMtu] = useState(baseSnapshot.mtu);
  const [keepAlive, setKeepAlive] = useState(baseSnapshot.keepAlive);
  const [lockdown, setLockdown] = useState(baseSnapshot.lockdown);
  const [error, setError] = useState<string | null>(null);

  const isDirty =
    name !== baseSnapshot.name ||
    peer !== baseSnapshot.peer ||
    mtu !== baseSnapshot.mtu ||
    keepAlive !== baseSnapshot.keepAlive ||
    lockdown !== baseSnapshot.lockdown;

  const confirmDiscard = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    openOverlay({
      type: 'dialog',
      title: 'Discard changes?',
      message: 'You have unsaved WireGuard profile edits.',
      actions: [
        { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
        {
          label: 'Discard',
          variant: 'danger',
          onClick: () => {
            closeTopOverlay();
            proceed();
          },
        },
      ],
    });
  };

  useDraftGuard(isDirty, confirmDiscard);

  const commitSave = () => {
    const profile: WireGuardProfile = {
      id: existing?.id ?? `wg-${Date.now()}`,
      name: name.trim(),
      peer: peer.trim(),
      mtu: Number(mtu),
      keepAlive: Number(keepAlive),
      lockdown,
      enabled: existing?.enabled ?? false,
      assignedApps: existing?.assignedApps ?? [],
      publicKeyLabel: existing?.publicKeyLabel ?? 'wg-pub-fixture.example',
      privateKeyLabel: existing?.privateKeyLabel ?? '•••• (local fixture key)',
    };
    upsertWgProfile(profile);
    showToast(existing ? 'Profile updated' : 'Profile saved');
    popRoute();
  };

  const handleSave = () => {
    const mtuNum = Number(mtu);
    const keepNum = Number(keepAlive);
    if (!name.trim()) {
      setError('Profile name is required.');
      return;
    }
    if (!peer.trim()) {
      setError('Peer endpoint is required.');
      return;
    }
    if (!Number.isInteger(mtuNum) || mtuNum < 576 || mtuNum > 9000) {
      setError('MTU must be an integer between 576 and 9000.');
      return;
    }
    if (!Number.isInteger(keepNum) || keepNum < 0 || keepNum > 3600) {
      setError('Keepalive must be an integer between 0 and 3600.');
      return;
    }
    if (baseSnapshot.existed && !existing) {
      openOverlay({
        type: 'dialog',
        title: 'Profile no longer exists',
        message: 'This WireGuard profile was deleted while you were editing it. Changes were not saved.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Close editor',
            variant: 'danger',
            onClick: () => {
              closeTopOverlay();
              popRoute();
            },
          },
        ],
      });
      return;
    }
    const currentSig = existing ? JSON.stringify(existing) : 'new';
    if (dataEpoch !== baseSnapshot.epoch || currentSig !== baseSnapshot.sig) {
      openOverlay({
        type: 'dialog',
        title: 'Profile changed',
        message: 'This WireGuard profile changed while this editor was parked.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          ...(existing
            ? [
                {
                  label: 'Reload latest',
                  variant: 'neutral' as const,
                  onClick: () => {
                    closeTopOverlay();
                    setBaseSnapshot({
                      epoch: dataEpoch,
                      sig: JSON.stringify(existing),
                      existed: true,
                      name: existing.name,
                      peer: existing.peer,
                      mtu: String(existing.mtu ?? 1280),
                      keepAlive: String(existing.keepAlive ?? 25),
                      lockdown: existing.lockdown,
                    });
                    setName(existing.name);
                    setPeer(existing.peer);
                    setMtu(String(existing.mtu ?? 1280));
                    setKeepAlive(String(existing.keepAlive ?? 25));
                    setLockdown(existing.lockdown);
                    setError(null);
                  },
                },
              ]
            : []),
          {
            label: 'Overwrite',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              commitSave();
            },
          },
        ],
      });
      return;
    }
    commitSave();
  };

  const handleCancel = () => (isDirty ? confirmDiscard() : popRoute());

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={existing ? 'Edit WireGuard' : mode === 'qr' ? 'Scan QR (simulated)' : mode === 'file' ? 'Import File (simulated)' : 'New WireGuard'}
        onBack={handleCancel}
        actions={
          <button
            type="button"
            onClick={handleSave}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Save
          </button>
        }
      />
      <div className="flex-1 rethink-scroll pb-8 pt-3 space-y-4">
        {mode !== 'create' && !existing && (
          <div
            className="mx-3 px-4 py-3 rounded-2xl text-xs"
            style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--text-primary)' }}
          >
            Simulated {mode === 'qr' ? 'QR scan' : 'config file import'} populated sample fields locally. No camera or file upload is used.
          </div>
        )}
        <SettingsCard>
          <div className="p-4 space-y-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Profile name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                Peer endpoint
              </label>
              <input
                value={peer}
                onChange={(e) => setPeer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none font-mono-num"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                  MTU
                </label>
                <input
                  value={mtu}
                  onChange={(e) => setMtu(e.target.value)}
                  inputMode="numeric"
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Keepalive (s)
                </label>
                <input
                  value={keepAlive}
                  onChange={(e) => setKeepAlive(e.target.value)}
                  inputMode="numeric"
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                Lockdown when tunnel fails
              </span>
              <SettingsSwitch checked={lockdown} onChange={setLockdown} />
            </div>
            {error && (
              <div className="text-xs" style={{ color: 'var(--accent-bad)' }}>
                {error}
              </div>
            )}
          </div>
        </SettingsCard>
        <div className="px-3">
          <button
            type="button"
            onClick={handleCancel}
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export const WgIncludeAppsScreen: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { state, popRoute, upsertWgProfile, updateState, showToast } = useApp();
  const serverId = profileId.startsWith('rpn:') ? profileId.slice(4) : '';
  const location = state.servers.find(server=>server.id === serverId);
  const config = state.locationSettings?.[serverId];
  const wg = state.profiles.find(p=>p.id===profileId);
  const profile = location ? {name:location.name,assignedApps:config?.assignedApps ?? []} : wg;

  if (!profile) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="Included Apps" onBack={popRoute} />
      </div>
    );
  }

  const toggle = (appId: number) => {
    const exists = profile.assignedApps.includes(appId);
    const assignedApps = exists
      ? profile.assignedApps.filter((id) => id !== appId)
      : [...profile.assignedApps, appId];
    if (location) {
      updateState(prev=>({...prev,locationSettings:{
        ...prev.locationSettings,
        [serverId]:{...prev.locationSettings?.[serverId],catchAll:false,assignedApps},
      }}));
    } else if (wg) upsertWgProfile({ ...wg, assignedApps });
    showToast(exists ? 'App removed from profile' : 'App added to profile');
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Included Apps"
        subtitle={`${profile.name} · ${profile.assignedApps.length} selected`}
        onBack={popRoute}
      />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          {state.apps.map((app, i) => {
            const checked = profile.assignedApps.includes(app.id);
            return (
              <React.Fragment key={app.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <button
                  type="button"
                  onClick={() => toggle(app.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer"
                >
                  <AppAvatar name={app.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {app.name}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {app.packageName}
                    </div>
                  </div>
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: checked ? 'var(--accent)' : 'transparent',
                      border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
                      color: 'var(--text-on-primary)',
                    }}
                  >
                    {checked ? '✓' : ''}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </SettingsCard>
      </div>
    </div>
  );
};

