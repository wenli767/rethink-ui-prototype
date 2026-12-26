import React, { useState } from 'react';
import { useApp } from '../store/useAppState';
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
    showToast,
    updateState,
    addConsoleLog,
  } = useApp();
  const [orbotExpanded, setOrbotExpanded] = useState(false);

  const wgEnabled = state.profiles.filter((p) => p.enabled);
  const socksEnabled = state.proxies.filter((p) => p.type === 'SOCKS5' && p.enabled);
  const httpEnabled = state.proxies.filter((p) => p.type === 'HTTP' && p.enabled);
  const orbotEnabled = state.proxies.some((p) => p.type === 'Orbot' && p.enabled);
  const isRpnOwned = state.rpnActive || state.subscription === 'valid';

  const handleRefresh = () => {
    addConsoleLog('INFO', 'PROXY', 'Simulated proxy status refresh completed');
    showToast('Proxy status refreshed (simulated)');
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Proxy" onBack={popRoute} />

      <div className="rethink-scroll pb-8">
        {/* RPN group with inline refresh icon matching proxy.webp */}
        <div className="flex items-center justify-between pr-4">
          <GroupLabel>RPN</GroupLabel>
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh proxies"
            className="p-2 mt-2 rounded-full cursor-pointer active:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_refresh_white" size={20} />
          </button>
        </div>
        <SettingsCard>
          <SettingsRow
            icon="ic_rethink_plus"
            title="Rethink Proxy Network"
            description={
              state.rpnActive
                ? `Active · Server: ${state.servers.find((s) => s.id === state.selectedServer)?.name ?? state.selectedServer}`
                : state.subscription === 'valid'
                ? 'Subscription active · Ready to connect'
                : state.subscription === 'expired'
                ? 'Subscription expired'
                : 'Multi-region relay network'
            }
            badge={state.rpnActive ? 'ON' : state.subscription === 'expired' ? 'EXPIRED' : undefined}
            trailing={
              isRpnOwned ? (
                <SettingsSwitch
                  checked={state.rpnActive}
                  ariaLabel="Toggle RPN"
                  onChange={(next) => {
                    updateState((prev) => ({
                      ...prev,
                      rpnActive: next,
                      handshake: next ? 'recent' : prev.profiles.some((p) => p.enabled) ? 'recent' : 'none',
                    }));
                    showToast(next ? 'RPN enabled (simulated)' : 'RPN disabled');
                  }}
                />
              ) : undefined
            }
            chevron
            onClick={() => {
              if (state.alpha) {
                showToast('coming soon');
                return;
              }
              if (isRpnOwned || state.subscription === 'expired') {
                pushRoute({ name: 'rpnServerSelection' });
              } else {
                pushRoute({ name: 'checkout' });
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
                : `${state.profiles.length} configured · Off`
            }
            badge={wgEnabled.length > 0 ? 'ON' : undefined}
            chevron
            onClick={() => pushRoute({ name: 'wireguard' })}
          />
        </SettingsCard>

        <GroupLabel>Orbot</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_orbot"
            title="Setup Orbot"
            description={
              !state.orbotInstalled
                ? 'Tap here to install Orbot'
                : orbotEnabled
                ? state.orbotRunning
                  ? 'Connected via Orbot'
                  : 'Enabled · Orbot stopped'
                : 'Route apps over Tor via Orbot'
            }
            badge={orbotEnabled ? 'ON' : undefined}
            trailing={
              <span
                className="shrink-0 flex items-center transition-transform"
                style={{
                  color: 'var(--text-secondary)',
                  transform: orbotExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              >
                <Icon name="ic_arrow_down_small" size={20} />
              </span>
            }
            onClick={() => setOrbotExpanded((v) => !v)}
          />
          {orbotExpanded && (
            <div className="px-4 pb-3.5 pt-1 flex items-center justify-between gap-3">
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {!state.orbotInstalled
                  ? 'Simulated Orbot package not installed on this device.'
                  : 'Manage local SOCKS5 bridge (127.0.0.1:9050).'}
              </span>
              <button
                type="button"
                onClick={() => openOverlay({ type: 'orbotSheet' })}
                className="px-3 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)' }}
              >
                Configure
              </button>
            </div>
          )}
        </SettingsCard>

        <GroupLabel>Other</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_socks5"
            title="SOCKS5 Proxy"
            description={
              socksEnabled.length > 0
                ? `${socksEnabled[0].host ?? '127.0.0.1'}:${socksEnabled[0].port ?? 1080} · Active`
                : 'Configure custom SOCKS5 proxy endpoints'
            }
            badge={socksEnabled.length > 0 ? 'ON' : undefined}
            chevron
            onClick={() => pushRoute({ name: 'customProxyList', proxyType: 'SOCKS5' })}
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_http"
            title="HTTP Proxy"
            description={
              httpEnabled.length > 0
                ? `${httpEnabled[0].host ?? '127.0.0.1'}:${httpEnabled[0].port ?? 8080} · Active`
                : 'Configure HTTP CONNECT proxy endpoints'
            }
            badge={httpEnabled.length > 0 ? 'ON' : undefined}
            chevron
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
                onClick={() => pushRoute({ name: 'tcpProxy' })}
              />
            </>
          )}
        </SettingsCard>

        <GroupLabel>App Routing &amp; Health</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_connectivity_checks"
            title="Proxy DNS"
            description="Send DNS queries through the active proxy when supported"
            trailing={
              <SettingsSwitch
                checked={Boolean(state.preferences.proxyDns)}
                onChange={(next) =>
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, proxyDns: next },
                  }))
                }
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_prevent_dns_leaks"
            title="Prevent DNS leaks"
            description="Keep DNS lookups pinned inside the active tunnel"
            trailing={
              <SettingsSwitch
                checked={state.preventDnsLeaks}
                onChange={(next) => updateState((prev) => ({ ...prev, preventDnsLeaks: next }))}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_logs_accent"
            title="View Proxy Logs"
            description="Inspect WireGuard and proxy connection events"
            chevron
            onClick={() => pushRoute({ name: 'networkLogs', tab: 'wireguard' })}
          />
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
  const { state, popRoute, upsertProxy, showToast } = useApp();
  const existing = proxyId ? state.proxies.find((p) => p.id === proxyId) : undefined;

  // Draft copy so Cancel discards edits
  const [name, setName] = useState(existing?.name ?? `${proxyType} Endpoint`);
  const [host, setHost] = useState(existing?.host ?? '127.0.0.1');
  const [port, setPort] = useState(String(existing?.port ?? (proxyType === 'SOCKS5' ? 1080 : 8080)));
  const [username, setUsername] = useState(existing?.username ?? '');
  const [assignedApps, setAssignedApps] = useState<number[]>(existing?.assignedApps ?? []);
  const [enabled, setEnabled] = useState<boolean>(existing?.enabled ?? false);
  const [error, setError] = useState<string | null>(null);

  const toggleApp = (id: number) => {
    setAssignedApps((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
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
    const record: ProxyRecord = {
      id: existing?.id ?? `${proxyType.toLowerCase()}-${Date.now()}`,
      type: proxyType,
      name: name.trim() || `${proxyType} (${host.trim()})`,
      host: host.trim(),
      port: portNum,
      username: username.trim() || undefined,
      assignedApps,
      enabled,
    };
    upsertProxy(record);
    showToast(existing ? 'Proxy updated' : 'Proxy added');
    popRoute();
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={existing ? `Edit ${proxyType}` : `New ${proxyType}`}
        onBack={popRoute}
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
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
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

        <div className="flex gap-2 px-3">
          <button
            type="button"
            onClick={popRoute}
            className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
};

export const OrbotBottomSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, updateState, upsertProxy, showToast } = useApp();
  const existing = state.proxies.find((p) => p.type === 'Orbot');
  const enabled = Boolean(existing?.enabled);

  const toggleOrbot = (next: boolean) => {
    if (!state.orbotInstalled) {
      showToast('Orbot is not installed (simulated)');
      return;
    }
    if (existing) {
      upsertProxy({ ...existing, enabled: next });
    } else {
      upsertProxy({
        id: 'orbot1',
        type: 'Orbot',
        name: 'Orbot',
        host: '127.0.0.1',
        port: 9050,
        enabled: next,
        assignedApps: [],
      });
    }
    updateState((prev) => ({
      ...prev,
      orbotRunning: next ? true : prev.orbotRunning,
    }));
    showToast(next ? 'Orbot routing enabled (simulated)' : 'Orbot routing disabled');
  };

  return (
    <BottomSheet title="Orbot" onClose={onClose}>
      <div className="flex flex-col items-center py-3 text-center">
        <img
          src={enabled && state.orbotRunning ? '/assets/orbot_enabled.png' : '/assets/orbot_disabled.png'}
          alt="Orbot"
          className="w-16 h-16 object-contain mb-3"
        />
        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          {!state.orbotInstalled
            ? 'Orbot is not installed'
            : enabled && state.orbotRunning
            ? 'Orbot connected (simulated)'
            : 'Orbot is ready to connect'}
        </div>
        <div className="text-xs mt-1 max-w-[280px]" style={{ color: 'var(--text-secondary)' }}>
          Local SOCKS5 bridge at 127.0.0.1:9050. External Tor network calls are disabled in this preview.
        </div>
      </div>

      <div
        className="rounded-2xl p-4 mt-2 space-y-3"
        style={{ backgroundColor: 'var(--surface-variant)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
            Orbot proxy routing
          </span>
          <SettingsSwitch checked={enabled} disabled={!state.orbotInstalled} onChange={toggleOrbot} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Simulated app installed
          </span>
          <SettingsSwitch
            checked={state.orbotInstalled}
            onChange={(next) =>
              updateState((prev) => ({
                ...prev,
                orbotInstalled: next,
                orbotRunning: next ? prev.orbotRunning : false,
              }))
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Simulated Orbot daemon running
          </span>
          <SettingsSwitch
            checked={state.orbotRunning}
            disabled={!state.orbotInstalled}
            onChange={(next) => updateState((prev) => ({ ...prev, orbotRunning: next }))}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full mt-4 py-2.5 rounded-full text-sm font-medium cursor-pointer"
        style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
      >
        Done
      </button>
    </BottomSheet>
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
        onBack={popRoute}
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
          className="mx-3 mt-2 rounded-2xl p-2 flex flex-wrap gap-2"
          style={{ backgroundColor: 'var(--surface-variant)', border: '1px solid var(--border-subtle)' }}
        >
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
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onClick={() => pushRoute({ name: 'wgDetail', profileId: profile.id })}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {profile.name}
                      </span>
                      {profile.lockdown && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-medium"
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
                  </div>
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
  const { state, popRoute, upsertWgProfile, showToast } = useApp();
  const existing = profileId ? state.profiles.find((p) => p.id === profileId) : undefined;

  const [name, setName] = useState(
    existing?.name ?? (mode === 'file' ? 'Imported Tunnel' : mode === 'qr' ? 'QR Tunnel' : 'New Tunnel')
  );
  const [peer, setPeer] = useState(existing?.peer ?? 'peer-new.example:51820');
  const [mtu, setMtu] = useState(String(existing?.mtu ?? 1280));
  const [keepAlive, setKeepAlive] = useState(String(existing?.keepAlive ?? 25));
  const [lockdown, setLockdown] = useState(existing?.lockdown ?? false);

  const handleSave = () => {
    const profile: WireGuardProfile = {
      id: existing?.id ?? `wg-${Date.now()}`,
      name: name.trim() || 'WireGuard',
      peer: peer.trim() || 'peer.example:51820',
      mtu: Number(mtu) || 1280,
      keepAlive: Number(keepAlive) || 25,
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

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={existing ? 'Edit WireGuard' : mode === 'qr' ? 'Scan QR (simulated)' : mode === 'file' ? 'Import File (simulated)' : 'New WireGuard'}
        onBack={popRoute}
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
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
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
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export const WgIncludeAppsScreen: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { state, popRoute, upsertWgProfile, showToast } = useApp();
  const profile = state.profiles.find((p) => p.id === profileId);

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
    upsertWgProfile({ ...profile, assignedApps });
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
