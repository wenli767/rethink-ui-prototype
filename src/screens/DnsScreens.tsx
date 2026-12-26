import React, { useMemo, useState } from 'react';
import { useApp } from '../store/useAppState';
import {
  AppTopBar,
  BottomSheet,
  GroupLabel,
  SegmentedChip,
  SettingsCard,
  SettingsRow,
  SettingsSwitch,
} from '../components/Controls';
import { Icon } from '../components/Icon';
import type { ResolverRecord } from '../types';

export const DnsDetailScreen: React.FC<{ initialTab?: 'configure' | 'providers' | 'blocklists' | 'logs' }> = ({
  initialTab = 'configure',
}) => {
  const { state, popRoute, pushRoute, updateState, openOverlay, showToast } = useApp();
  const [tab, setTab] = useState(initialTab);
  const activeResolver = useMemo(
    () => state.resolvers.find((r) => r.id === state.resolver) ?? state.resolvers[0],
    [state.resolvers, state.resolver]
  );

  // Per screens.md: handleProxyDnsUi & handlePreventDnsLeaksUi
  const isAppBackedProxy = Boolean(activeResolver?.appBacked);
  const proxyDnsDisabled = isAppBackedProxy;
  const preventLeaksDisabled = isAppBackedProxy && !state.network.excludeProxyApps;

  const dnsTypes = [
    { key: 'DoH', label: 'DNS over HTTPS', desc: 'Encrypted HTTPS resolver' },
    { key: 'DoT', label: 'DNS over TLS', desc: 'Encrypted TLS resolver' },
    { key: 'DNSCrypt', label: 'DNSCrypt', desc: 'Authenticated encrypted DNS' },
    { key: 'ODoH', label: 'Oblivious DoH', desc: 'Proxy-relayed DoH queries' },
    { key: 'DNSProxy', label: 'DNS Proxy', desc: 'Local or app-backed DNS proxy' },
    { key: 'SmartDNS', label: 'Smart DNS', desc: 'Adaptive filtering profiles' },
    { key: 'Rethink', label: 'Rethink DNS', desc: 'Managed blocklist-capable endpoint' },
  ];

  const dnsLogs = state.history.filter((h) => h.kind === 'dns').slice(0, 40);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="DNS" subtitle={activeResolver?.name} onBack={popRoute} />

      <div className="flex border-b shrink-0 overflow-x-auto no-scrollbar" style={{ borderColor: 'var(--border-subtle)' }}>
        {[
          { id: 'configure', label: 'Configure' },
          { id: 'providers', label: 'Providers' },
          { id: 'blocklists', label: 'Blocklists' },
          { id: 'logs', label: 'Logs' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className="flex-1 px-3 py-3 text-xs font-medium whitespace-nowrap cursor-pointer relative"
            style={{ color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            {t.label}
            {tab === t.id && (
              <span
                className="absolute bottom-0 left-3 right-3 h-[2.5px] rounded-t-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 rethink-scroll pb-8">
        {tab === 'configure' && (
          <>
            <div className="p-3">
              <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
                <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  Active resolver
                </div>
                <div className="text-lg font-medium mt-1">{activeResolver?.name}</div>
                <div className="text-xs font-mono-num mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                  {activeResolver?.type} · {activeResolver?.address ?? 'Device default'}
                </div>
                <div className="flex items-center gap-2 mt-3 text-xs">
                  <span
                    className="px-2 py-0.5 rounded-full font-medium"
                    style={{
                      backgroundColor:
                        state.dns === 'timeout'
                          ? 'var(--chip-negative-bg)'
                          : state.connectivity === 'offline'
                          ? 'var(--chip-neutral-bg)'
                          : 'var(--chip-positive-bg)',
                      color:
                        state.dns === 'timeout'
                          ? 'var(--accent-bad)'
                          : state.connectivity === 'offline'
                          ? 'var(--accent-warning)'
                          : 'var(--chip-positive-text)',
                    }}
                  >
                    {state.connectivity === 'offline'
                      ? 'Offline'
                      : state.dns === 'timeout'
                      ? 'Resolver timeout'
                      : state.dns === 'off'
                      ? 'DNS off'
                      : `Connected · ${activeResolver?.latencyMs ?? 0}ms`}
                  </span>
                </div>
              </div>
            </div>

            <GroupLabel>DNS Protocols</GroupLabel>
            <SettingsCard>
              {dnsTypes.map((dt) => (
                <SettingsRow
                  key={dt.key}
                  icon="dns_home_screen"
                  title={dt.label}
                  description={dt.desc}
                  badge={activeResolver?.type === dt.key ? 'Active' : undefined}
                  chevron
                  onClick={() => pushRoute({ name: 'dnsProviderList', dnsType: dt.key })}
                />
              ))}
            </SettingsCard>

            <GroupLabel>DNS Options</GroupLabel>
            <SettingsCard>
              <SettingsRow
                icon="ic_split_dns"
                title="Split DNS"
                description="Route specific domains through alternate resolvers"
                trailing={
                  <SettingsSwitch
                    checked={state.splitDns}
                    onChange={(v) => updateState((p) => ({ ...p, splitDns: v }))}
                  />
                }
              />
              <SettingsRow
                icon="ic_prevent_dns_leaks"
                title="Prevent DNS leaks"
                description={
                  preventLeaksDisabled
                    ? 'Disabled for app-backed DNS proxy unless proxy apps are excluded'
                    : 'Drop fallback queries outside the selected resolver'
                }
                disabled={preventLeaksDisabled}
                trailing={
                  <SettingsSwitch
                    checked={state.preventDnsLeaks}
                    disabled={preventLeaksDisabled}
                    onChange={(v) => updateState((p) => ({ ...p, preventDnsLeaks: v }))}
                  />
                }
              />
              <SettingsRow
                icon="ic_proxy"
                title="Do not proxy DNS (inverted)"
                description={
                  proxyDnsDisabled
                    ? 'Disabled when an app-backed DNS proxy is active'
                    : state.proxyDnsInverted
                    ? 'DNS bypasses active proxy'
                    : 'DNS routed through active proxy'
                }
                disabled={proxyDnsDisabled}
                trailing={
                  <SettingsSwitch
                    checked={state.proxyDnsInverted}
                    disabled={proxyDnsDisabled}
                    onChange={(v) => updateState((p) => ({ ...p, proxyDnsInverted: v }))}
                  />
                }
              />
              <SettingsRow
                icon="ic_allow_dns_records"
                title="Allowed DNS record types"
                description={state.dnsRecordTypes.join(', ')}
                chevron
                onClick={() => openOverlay({ type: 'dnsRecordTypesSheet' })}
              />
              <SettingsRow
                icon="ic_dns_cache"
                title="DNS cache"
                description="Cache resolved records in memory"
                trailing={
                  <SettingsSwitch
                    checked={Boolean(state.preferences.dnsCache)}
                    onChange={(v) =>
                      updateState((p) => ({ ...p, preferences: { ...p.preferences, dnsCache: v } }))
                    }
                  />
                }
              />
            </SettingsCard>
          </>
        )}

        {tab === 'providers' && (
          <div className="p-3 flex flex-col gap-2">
            {state.resolvers.map((r) => {
              const selected = r.id === state.resolver;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    updateState((p) => ({ ...p, resolver: r.id }));
                    showToast(`Selected ${r.name}`);
                  }}
                  className="flex items-center gap-3 p-3.5 rounded-2xl text-left cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--chip-bg-highlight)' : 'var(--surface-container)',
                    border: `1px solid ${selected ? 'var(--accent)' : 'transparent'}`,
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-[11px] font-mono-num truncate" style={{ color: 'var(--text-secondary)' }}>
                      {r.type} · {r.address ?? 'system'}
                    </div>
                  </div>
                  <div className="text-xs font-mono-num shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    {r.latencyMs}ms
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'blocklists' && (
          <div className="p-3 flex flex-col gap-2">
            {state.blocklists.map((bl) => (
              <div
                key={bl.id}
                className="flex items-center gap-3 p-3.5 rounded-2xl"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => openOverlay({ type: 'dnsBlocklistSheet', listId: bl.id })}
                >
                  <div className="text-sm font-medium">{bl.name}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {bl.source} · {bl.domains.length} sample domains
                  </div>
                </div>
                <SettingsSwitch
                  checked={bl.enabled}
                  onChange={(v) => {
                    updateState((p) => ({
                      ...p,
                      blocklists: p.blocklists.map((b) => (b.id === bl.id ? { ...b, enabled: v } : b)),
                    }));
                    showToast(`${bl.name} ${v ? 'enabled' : 'disabled'}`);
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => pushRoute({ name: 'blocklists', source: 'local' })}
              className="mt-2 py-2.5 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--accent)' }}
            >
              Manage all blocklists
            </button>
          </div>
        )}

        {tab === 'logs' && (
          <div className="p-3 flex flex-col gap-2">
            {dnsLogs.length === 0 ? (
              <div className="py-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                No DNS queries recorded.
              </div>
            ) : (
              dnsLogs.map((evt) => {
                const app = state.apps.find((a) => a.id === evt.app);
                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => openOverlay({ type: 'connTrackerSheet', eventId: evt.id })}
                    className="flex items-center gap-3 p-3 rounded-2xl text-left cursor-pointer"
                    style={{ backgroundColor: 'var(--surface-container)' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-mono-num truncate">{evt.host}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {app?.name ?? `App ${evt.app}`} · {evt.minutesAgo}m ago · {evt.reason}
                      </div>
                    </div>
                    <span
                      className="text-[10px] uppercase px-2 py-0.5 rounded font-medium"
                      style={{
                        backgroundColor: evt.decision === 'blocked' ? 'var(--chip-negative-bg)' : 'var(--chip-positive-bg)',
                        color: evt.decision === 'blocked' ? 'var(--chip-negative-text)' : 'var(--chip-positive-text)',
                      }}
                    >
                      {evt.decision}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const DnsProviderListScreen: React.FC<{ dnsType: string }> = ({ dnsType }) => {
  const { state, popRoute, updateState, showToast } = useApp();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  const list = state.resolvers.filter((r) => r.type.toLowerCase() === dnsType.toLowerCase());

  const addCustom = () => {
    const n = name.trim();
    const a = address.trim();
    if (!n || !a) {
      showToast('Enter both name and endpoint');
      return;
    }
    const newRec: ResolverRecord = {
      id: `custom-${Date.now()}`,
      name: n,
      type: dnsType as ResolverRecord['type'],
      address: a,
      latencyMs: 38,
      appBacked: dnsType === 'DNSProxy',
    };
    updateState((p) => ({
      ...p,
      resolvers: [...p.resolvers, newRec],
    }));
    setName('');
    setAddress('');
    showToast(`Added ${n}`);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={dnsType} subtitle="Select or add a resolver" onBack={popRoute} />
      <div className="flex-1 rethink-scroll p-3 flex flex-col gap-3">
        {list.map((r) => {
          const selected = state.resolver === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                updateState((p) => ({ ...p, resolver: r.id }));
                showToast(`Active DNS: ${r.name}`);
                popRoute();
              }}
              className="flex items-center gap-3 p-3.5 rounded-2xl text-left cursor-pointer"
              style={{
                backgroundColor: selected ? 'var(--chip-bg-highlight)' : 'var(--surface-container)',
                border: `1px solid ${selected ? 'var(--accent)' : 'transparent'}`,
              }}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{r.name}</div>
                <div className="text-[11px] font-mono-num truncate" style={{ color: 'var(--text-secondary)' }}>
                  {r.address ?? 'default'}
                </div>
              </div>
              <span className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                {r.latencyMs}ms
              </span>
            </button>
          );
        })}

        <div className="rounded-2xl p-4 mt-2 flex flex-col gap-2" style={{ backgroundColor: 'var(--surface-container)' }}>
          <div className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
            Add custom {dnsType}
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Display name"
            className="px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          />
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={dnsType === 'DoH' ? 'https://dns.example/dns-query' : 'dns.example'}
            className="px-3 py-2 rounded-xl text-sm font-mono-num outline-none"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          />
          <div className="flex gap-2 mt-1">
            <button
              type="button"
              onClick={popRoute}
              className="flex-1 py-2 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={addCustom}
              className="flex-1 py-2 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BlocklistsScreen: React.FC<{ initialSource?: 'local' | 'remote' }> = ({ initialSource = 'local' }) => {
  const { state, popRoute, updateState, openOverlay, showToast } = useApp();
  const [source, setSource] = useState<'local' | 'remote'>(initialSource);
  const [query, setQuery] = useState('');
  const [simulatingDownload, setSimulatingDownload] = useState(false);

  const filtered = state.blocklists.filter(
    (b) => b.source === source && (!query.trim() || b.name.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="Blocklists"
        onBack={popRoute}
        actions={
          <button
            type="button"
            onClick={() => {
              setSimulatingDownload(true);
              window.setTimeout(() => {
                setSimulatingDownload(false);
                showToast('Blocklist metadata refreshed (local fixture)');
              }, 800);
            }}
            className="p-2 rounded-full cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <Icon name="ic_refresh_white" size={20} className={simulatingDownload ? 'animate-rethink-spin' : ''} />
          </button>
        }
      />
      <div className="p-3 flex items-center gap-2 shrink-0">
        <SegmentedChip label="Local" selected={source === 'local'} onClick={() => setSource('local')} />
        <SegmentedChip label="Remote" selected={source === 'remote'} onClick={() => setSource('remote')} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lists"
          className="flex-1 px-3 py-1.5 rounded-full text-xs outline-none"
          style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-primary)' }}
        />
      </div>
      <div className="flex-1 rethink-scroll p-3 flex flex-col gap-2">
        {filtered.map((bl) => (
          <div key={bl.id} className="flex items-center gap-3 p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openOverlay({ type: 'dnsBlocklistSheet', listId: bl.id })}>
              <div className="text-sm font-medium">{bl.name}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {bl.description}
              </div>
            </div>
            <SettingsSwitch
              checked={bl.enabled}
              onChange={(v) =>
                updateState((p) => ({
                  ...p,
                  blocklists: p.blocklists.map((b) => (b.id === bl.id ? { ...b, enabled: v } : b)),
                }))
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const DnsBlocklistSheet: React.FC<{ listId: string; onClose: () => void }> = ({ listId, onClose }) => {
  const { state, deleteBlocklist, updateState, showToast } = useApp();
  const bl = state.blocklists.find((b) => b.id === listId);
  if (!bl) return null;
  return (
    <BottomSheet title={bl.name} onClose={onClose}>
      <div className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
        {bl.description} · Source: {bl.source}
      </div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {bl.domains.map((d) => (
          <span
            key={d}
            className="text-xs font-mono-num px-2.5 py-1 rounded-full"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            {d}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            updateState((p) => ({
              ...p,
              blocklists: p.blocklists.map((b) => (b.id === bl.id ? { ...b, enabled: !b.enabled } : b)),
            }));
          }}
          className="flex-1 py-2.5 rounded-full text-xs font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          {bl.enabled ? 'Disable' : 'Enable'}
        </button>
        <button
          type="button"
          onClick={() => {
            deleteBlocklist(bl.id);
            showToast(`Removed ${bl.name} (history labels preserved)`);
            onClose();
          }}
          className="flex-1 py-2.5 rounded-full text-xs font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
        >
          Remove list
        </button>
      </div>
    </BottomSheet>
  );
};

export const DnsRecordTypesSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, updateState } = useApp();
  const types = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'HTTPS', 'SVCB', 'PTR'];
  return (
    <BottomSheet title="Allowed DNS record types" onClose={onClose}>
      <div className="flex flex-col gap-1">
        {types.map((t) => {
          const checked = state.dnsRecordTypes.includes(t);
          return (
            <SettingsRow
              key={t}
              title={t}
              trailing={
                <SettingsSwitch
                  checked={checked}
                  onChange={(v) =>
                    updateState((p) => ({
                      ...p,
                      dnsRecordTypes: v
                        ? Array.from(new Set([...p.dnsRecordTypes, t]))
                        : p.dnsRecordTypes.filter((x) => x !== t),
                    }))
                  }
                />
              }
            />
          );
        })}
      </div>
    </BottomSheet>
  );
};
