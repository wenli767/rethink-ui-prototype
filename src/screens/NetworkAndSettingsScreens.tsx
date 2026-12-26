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
} from '../components/Controls';
import { Icon } from '../components/Icon';
import type { ThemeMode } from '../types';

export const TunnelSettingsScreen: React.FC = () => {
  const { state, popRoute, pushRoute, updateState, openOverlay, closeTopOverlay, restoreDefaultSettings, showToast } = useApp();
  const net = state.network;

  const setNet = (patch: Partial<typeof net>) =>
    updateState((prev) => ({ ...prev, network: { ...prev.network, ...patch } }));

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <button className="sr-only focus:not-sr-only" onClick={popRoute}>Back</button>
      <div className="rethink-scroll pb-8">
        <div className="flex items-center justify-between pr-4">
          <GroupLabel>Network</GroupLabel>
          <button
            type="button"
            aria-label="Restore default network settings"
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: 'Restore default settings?',
                message: 'Your network and miscellaneous preferences will revert to defaults.',
                actions: [
                  { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                  {
                    label: 'Restore',
                    variant: 'danger',
                    onClick: () => {
                      closeTopOverlay();
                      restoreDefaultSettings();
                    },
                  },
                ],
              })
            }
            className="p-2 mt-2 rounded-full cursor-pointer active:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_restore" size={20} />
          </button>
        </div>

        <SettingsCard>
          <SettingsRow
            icon="ic_no_network"
            title="Stall on network loss"
            description="When enabled, Rethink stalls all data when no connectivity is available, like in Airplane Mode."
            trailing={
              <SettingsSwitch
                checked={net.stallWhenOffline}
                onChange={(v) => setNet({ stallWhenOffline: v })}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_connectivity_checks"
            title="Enable network visibility"
            description="Allow requesting apps to access all available networks. These apps may bypass Rethink's VPN tunnel to make on-device connections. Some audio/video conference apps like Zoom and Meet may require this to function properly."
            trailing={
              <SettingsSwitch
                checked={net.visibility ?? false}
                onChange={(v) => setNet({ visibility: v })}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_allow_bypass"
            title="Do not route Private IPs"
            description="Exclude LAN, loopback, broadcast, and link-local routes from Rethink's VPN tunnel."
            trailing={
              <SettingsSwitch
                checked={net.excludeLAN}
                onChange={(v) => setNet({ excludeLAN: v })}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <div className="flex items-center gap-4 px-4 py-4" style={{ minHeight: 56 }}>
            <span style={{ color: 'var(--text-secondary)' }} className="shrink-0 flex items-center">
              <Icon name="ic_meter_mobile_only" size={24} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-normal leading-tight" style={{ fontSize: 16, color: 'var(--text-primary)' }}>
                  Do not route carrier IPs
                </span>
                <span
                  className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full uppercase tracking-wide"
                  style={{ backgroundColor: 'var(--accent-bad)', color: '#14080b' }}
                >
                  NEW
                </span>
              </div>
              <div className="mt-0.5 leading-snug" style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                Exclude the Wi-Fi calling IP ranges of your SIM carrier from Rethink's VPN tunnel.
              </div>
            </div>
            <SettingsSwitch
              checked={net.excludeCarrierIPs}
              onChange={(v) => setNet({ excludeCarrierIPs: v })}
            />
          </div>
        </SettingsCard>

        <GroupLabel>Traffic Scope</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_network_tunnel"
            title="Use all networks"
            description="Route across active Wi-Fi and mobile interfaces simultaneously"
            trailing={<SettingsSwitch checked={net.allNetworks} onChange={(v) => setNet({ allNetworks: v })} />}
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_firewall_exclude_on"
            title="Exclude proxy apps"
            description="Bypass tunnel for apps backed by local DNS proxy tools"
            trailing={<SettingsSwitch checked={net.excludeProxyApps} onChange={(v) => setNet({ excludeProxyApps: v })} />}
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_bypass"
            title="Allow bypass"
            description="Permit system apps to bind directly around the VPN"
            trailing={<SettingsSwitch checked={net.allowBypass} onChange={(v) => setNet({ allowBypass: v })} />}
          />
        </SettingsCard>

        <GroupLabel>IP &amp; Protocol</GroupLabel>
        <SettingsCard>
          <div className="px-4 py-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                IP version
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Select tunnel address families
              </div>
            </div>
            <div className="flex gap-1.5">
              {(['dual', 'v4', 'v6'] as const).map((ip) => (
                <SegmentedChip
                  key={ip}
                  label={ip === 'dual' ? 'Dual' : ip.toUpperCase()}
                  selected={net.ip === ip}
                  onClick={() => setNet({ ip })}
                />
              ))}
            </div>
          </div>
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_protocol_translations"
            title="Protocol translation"
            description="Translate IPv4 literals on IPv6-only networks (NAT64)"
            trailing={
              <SettingsSwitch
                checked={Boolean(net.protocolTranslation)}
                onChange={(v) => setNet({ protocolTranslation: v })}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_ipv6"
            title="Default DNS fallback"
            description={net.defaultDns || 'dns.quad9.net'}
            onClick={() => {
              const next = net.defaultDns === 'dns.quad9.net' ? 'one.one.one.one' : 'dns.quad9.net';
              setNet({ defaultDns: next });
              showToast(`Default DNS: ${next}`);
            }}
          />
        </SettingsCard>

        <GroupLabel>Diagnostics &amp; Resilience</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_connectivity_checks"
            title="Connectivity checks"
            description="Monitor active reachability inside the tunnel"
            trailing={
              <SettingsSwitch
                checked={net.connectivityChecks}
                onChange={(v) => setNet({ connectivityChecks: v })}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_univ_metered"
            title="Treat VPN as metered"
            description="Report tunnel interface as metered to apps"
            trailing={<SettingsSwitch checked={net.metered} onChange={(v) => setNet({ metered: v })} />}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_no_network"
            title="Stall when offline"
            description="Hold packets briefly when no network interface is available"
            trailing={
              <SettingsSwitch
                checked={net.stallWhenOffline}
                onChange={(v) => setNet({ stallWhenOffline: v })}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_loopback"
            title="Endpoint-independent mapping"
            description="Preserve NAT port mappings for peer-to-peer apps"
            trailing={
              <SettingsSwitch
                checked={Boolean(net.endpointIndependent)}
                onChange={(v) => setNet({ endpointIndependent: v })}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_loopback"
            title="Allow loopback routing"
            description="Allow forwarding local loopback traffic through tunnel"
            trailing={<SettingsSwitch checked={Boolean(net.loopback)} onChange={(v) => setNet({ loopback: v })} />}
          />
        </SettingsCard>

        <GroupLabel>Tools</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_timer"
            title="Ping Test"
            description="Run simulated latency probes against sample endpoints"
            chevron
            onClick={() => pushRoute({ name: 'pingTest' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_check_circle"
            title="Connection Check"
            description="Verify simulated DNS, HTTPS, and tunnel reachability"
            chevron
            onClick={() => pushRoute({ name: 'connectionCheck' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_restore"
            title="Restore default settings"
            description="Reset network and preference toggles to factory defaults"
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: 'Restore default settings?',
                message: 'Your network and miscellaneous preferences will revert to defaults.',
                actions: [
                  { label: 'Cancel', variant: 'neutral', onClick: () => closeTopOverlay() },
                  {
                    label: 'Restore',
                    variant: 'danger',
                    onClick: () => {
                      closeTopOverlay();
                      restoreDefaultSettings();
                    },
                  },
                ],
              })
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const AntiCensorshipScreen: React.FC = () => {
  const { state, popRoute, updateState, showToast } = useApp();
  const mode = state.preferences.antiCensorshipMode ?? 'none';
  const value = state.preferences.antiCensorshipValue ?? 40;
  const [strategy, setStrategy] = useState<'auto' | 'aggressive' | 'safe'>('auto');

  const options = [
    { id: 'none', title: 'None', desc: 'Do not alter packets.' },
    { id: 'auto', title: 'Auto', desc: 'Alter packets as necessary.' },
    { id: 'tcp', title: 'TCP', desc: 'Alter TCP packets.' },
    { id: 'tcptls', title: 'TCP/TLS', desc: 'Alter TCP or TLS packets.' },
    { id: 'desync', title: 'Desync', desc: 'Send decoy packets as necessary.' },
    { id: 'hybrid', title: 'Hybrid', desc: 'Also uses proxy as necessary.' },
  ] as const;

  const setMode = (next: (typeof options)[number]['id']) => {
    updateState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, antiCensorshipMode: next },
    }));
    showToast(`Anti-censorship: ${next}`);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <button className="sr-only focus:not-sr-only" onClick={popRoute}>Back</button>
      <div className="rethink-scroll pb-8">
        <div className="px-4 pt-5 pb-3">
          <div className="ml-11 text-sm font-medium tracking-wider uppercase mb-4" style={{ color: 'var(--accent)' }}>
            TECHNIQUE
          </div>
          <div className="text-[13px] mt-1.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Anti-censorship tools can grant internet freedom, but those may not work everywhere. Only attempted on non-proxied connections.
          </div>
        </div>

        <SettingsCard>
          {options.map((item, i) => {
            const selected = mode === item.id;
            return (
              <React.Fragment key={item.id}>

                <div
                  role="radio"
                  aria-checked={selected}
                  tabIndex={0}
                  onClick={() => setMode(item.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setMode(item.id)}
                  className="flex items-center gap-9 px-4 min-h-[88px] cursor-pointer active:opacity-75"
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      border: `2px solid ${selected ? 'var(--accent)' : 'var(--text-secondary)'}`,
                    }}
                  >
                    {selected && (
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15.5px] font-normal leading-tight" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </div>
                    <div className="text-[13px] mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {item.desc}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </SettingsCard>

        <div className="px-4 pt-6 pb-3">
          <div className="ml-11 text-sm font-medium tracking-wider uppercase mb-4" style={{ color: 'var(--accent)' }}>
            STRATEGY
          </div>
          <div className="text-[13px] mt-1.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Set how retries work for censored connections.
          </div>
        </div>

        <SettingsCard>
          <div className="px-4 py-3.5 flex items-center justify-between gap-2">
            <span className="text-[14.5px]" style={{ color: 'var(--text-primary)' }}>
              Retry mode
            </span>
            <div className="flex gap-1.5">
              {(['auto', 'safe', 'aggressive'] as const).map((st) => (
                <SegmentedChip
                  key={st}
                  label={st.charAt(0).toUpperCase() + st.slice(1)}
                  selected={strategy === st}
                  onClick={() => {
                    setStrategy(st);
                    showToast(`Retry strategy: ${st}`);
                  }}
                />
              ))}
            </div>
          </div>
          {mode !== 'none' && (
            <>
              <div style={{ height: 1, marginLeft: 16, marginRight: 16, backgroundColor: 'var(--divider)' }} />
              <div className="px-4 py-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Split offset / jitter
                  </span>
                  <span className="text-xs font-mono-num" style={{ color: 'var(--accent)' }}>
                    {value} bytes
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={120}
                  value={value}
                  onChange={(e) =>
                    updateState((prev) => ({
                      ...prev,
                      preferences: { ...prev.preferences, antiCensorshipValue: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#5bc0f8]"
                />
              </div>
            </>
          )}
        </SettingsCard>
      </div>
    </div>
  );
};

export const MiscSettingsScreen: React.FC = () => {
  const { state, popRoute, pushRoute, updateState, openOverlay, showToast } = useApp();
  const prefs = state.preferences;
  const checkUpdates = prefs.checkUpdates ?? false;
  const [backupExpanded, setBackupExpanded] = useState(false);
  const rememberUninstalled = prefs.rememberUninstalled ?? false;
  const firewallBubble = prefs.firewallBubble ?? false;
  const showProviderInfo = prefs.showProviderInfo ?? false;

  const setPref = (patch: Partial<typeof prefs>) =>
    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));

  const themes: ThemeMode[] = ['dark', 'light', 'black'];
  const languages = ['English', 'Deutsch', 'Français', 'Español', '日本語'];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <button className="sr-only focus:not-sr-only" onClick={popRoute}>Back</button>
      <div className="rethink-scroll pb-8">
        <GroupLabel>General</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_update"
            title="Check for app updates"
            description="Automatically check for app updates once a week."
            trailing={
              <SettingsSwitch
                checked={checkUpdates}
                ariaLabel="Check for app updates"
                onChange={(next) => {
                  setPref({ checkUpdates: next });
                  showToast(next ? 'Update checks enabled' : 'Update checks disabled');
                }}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_backup_restore"
            title="Backup &amp; Restore"
            description="Manually back up or restore app data and settings."
            trailing={
              <span
                className="shrink-0 flex items-center transition-transform"
                style={{
                  color: 'var(--text-secondary)',
                  transform: backupExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              >
                <Icon name="ic_arrow_down_small" size={20} />
              </span>
            }
            onClick={() => setBackupExpanded((v) => !v)}
          />
          {backupExpanded && (
            <div className="px-4 pb-3.5 pl-14 flex items-center gap-2">
              <button
                type="button"
                onClick={() => openOverlay({ type: 'backupRestoreSheet', mode: 'backup' })}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)' }}
              >
                Backup
              </button>
              <button
                type="button"
                onClick={() => openOverlay({ type: 'backupRestoreSheet', mode: 'restore' })}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
              >
                Restore
              </button>
            </div>
          )}
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_app_info_accent"
            title="Remember uninstalled apps"
            description="When enabled, keep app rules for 7 days."
            trailing={
              <SettingsSwitch
                checked={rememberUninstalled}
                ariaLabel="Remember uninstalled apps"
                onChange={(next) => {
                  setPref({ rememberUninstalled: next });
                  showToast(next ? 'Keeping rules for 7 days' : 'Disabled');
                }}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_firewall_bubble"
            title="Firewall Bubble"
            description="Shows a floating bubble with recently blocked apps."
            trailing={
              <SettingsSwitch
                checked={firewallBubble}
                ariaLabel="Firewall Bubble"
                onChange={(next) => {
                  setPref({ firewallBubble: next });
                  showToast(next ? 'Firewall Bubble enabled (simulated)' : 'Firewall Bubble disabled');
                }}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_info_white_16"
            title="Show provider information"
            description="Fetch service provider details for websites from rethinkdns.com, powered by IPinfo Inc."
            trailing={
              <SettingsSwitch
                checked={showProviderInfo}
                ariaLabel="Show provider information"
                onChange={(next) => {
                  setPref({ showProviderInfo: next });
                  showToast(next ? 'Provider info shown' : 'Provider info hidden');
                }}
              />
            }
          />
        </SettingsCard>

        <GroupLabel>Logs</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_logs_accent"
            title="Network &amp; DNS logging"
            description="Record local lookups and connection events for Home charts and Logs"
            trailing={
              <SettingsSwitch
                checked={state.logging}
                ariaLabel="Toggle logging"
                onChange={(next) => {
                  updateState((prev) => ({ ...prev, logging: next }));
                  showToast(next ? 'Logging enabled' : 'Logging disabled');
                }}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <div className="px-4 py-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Log retention
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Days to keep simulated logs locally
              </div>
            </div>
            <div className="flex gap-1.5">
              {[1, 7, 30].map((days) => (
                <SegmentedChip
                  key={days}
                  label={`${days}d`}
                  selected={prefs.logRetentionDays === days}
                  onClick={() => setPref({ logRetentionDays: days })}
                />
              ))}
            </div>
          </div>
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_pcap"
            title="PCAP captures"
            description={prefs.pcapEnabled ? 'Simulated capture enabled' : 'Manage sample local capture files'}
            chevron
            onClick={() => openOverlay({ type: 'pcapFilesSheet' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_event_note"
            title="Events"
            description={`${state.events.length} system events recorded`}
            chevron
            onClick={() => pushRoute({ name: 'events' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_error_state"
            title="Alerts"
            description="Review simulated notices and warnings"
            chevron
            onClick={() => pushRoute({ name: 'alerts' })}
          />
        </SettingsCard>

        <GroupLabel>Appearance &amp; Language</GroupLabel>
        <SettingsCard>
          <div className="px-4 py-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Theme
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Switch between dark, light, and true black
              </div>
            </div>
            <div className="flex gap-1.5">
              {themes.map((t) => (
                <SegmentedChip
                  key={t}
                  label={t === 'black' ? 'Black' : t.charAt(0).toUpperCase() + t.slice(1)}
                  selected={state.theme === t}
                  onClick={() => updateState((prev) => ({ ...prev, theme: t }))}
                />
              ))}
            </div>
          </div>
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Font scale
              </span>
              <span className="text-xs font-mono-num" style={{ color: 'var(--accent)' }}>
                {Math.round((state.fontScale || 1) * 100)}%
              </span>
            </div>
            <div className="flex gap-1.5">
              {[0.9, 1, 1.15, 1.3].map((sc) => (
                <SegmentedChip
                  key={sc}
                  label={`${Math.round(sc * 100)}%`}
                  selected={Math.abs((state.fontScale || 1) - sc) < 0.02}
                  onClick={() => updateState((prev) => ({ ...prev, fontScale: sc }))}
                />
              ))}
            </div>
          </div>
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_translate"
            title="Language"
            description={prefs.language}
            onClick={() => {
              const idx = languages.indexOf(prefs.language);
              const next = languages[(idx + 1) % languages.length];
              setPref({ language: next });
              showToast(`Language: ${next} (label only)`);
            }}
          />
        </SettingsCard>

        <GroupLabel>System &amp; Security</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_notification"
            title="Notifications"
            description="Show connection status and block alerts"
            trailing={<SettingsSwitch checked={prefs.notifications} onChange={(v) => setPref({ notifications: v })} />}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_statistics"
            title="Activity summary"
            description="Daily simulated protection summary"
            trailing={<SettingsSwitch checked={prefs.activitySummary} onChange={(v) => setPref({ activitySummary: v })} />}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_auto_start"
            title="Auto-start on boot"
            description="Automatically start protection when device restarts"
            trailing={<SettingsSwitch checked={prefs.autoStart} onChange={(v) => setPref({ autoStart: v })} />}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_biometric"
            title="App lock (biometrics)"
            description={prefs.biometrics ? 'Protected (simulated)' : 'Require unlock before opening settings'}
            chevron
            onClick={() => pushRoute({ name: 'appLock' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_tasker"
            title="Automation"
            description="Simulated external automation intents"
            chevron
            onClick={() => pushRoute({ name: 'automation' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_backup_restore"
            title="Backup &amp; Restore"
            description="Manually back up or restore app data and settings."
            chevron
            onClick={() => openOverlay({ type: 'backupRestoreSheet', mode: 'backup' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_folder"
            title="Bug report files"
            description="Review simulated diagnostic archive list"
            chevron
            onClick={() => openOverlay({ type: 'bugReportFilesSheet' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_log_level"
            title="Console logs"
            description={`${state.consoleLogs.length} runtime entries`}
            chevron
            onClick={() => pushRoute({ name: 'consoleLogs' })}
          />
        </SettingsCard>

        <GroupLabel>Preview Flags</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_advanced_settings"
            title="Debug mode"
            description="Reveals Advanced settings and experimental rows in Configure"
            trailing={
              <SettingsSwitch
                checked={state.debug}
                onChange={(v) => {
                  updateState((prev) => ({ ...prev, debug: v }));
                  showToast(v ? 'Debug mode enabled' : 'Debug mode disabled');
                }}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_rethink_plus_sparkle"
            title="Alpha channel"
            description="Applies α branding and gates RPN tab to coming soon"
            trailing={
              <SettingsSwitch
                checked={state.alpha}
                onChange={(v) => {
                  updateState((prev) => ({ ...prev, alpha: v }));
                  showToast(v ? 'Alpha channel enabled' : 'Website channel enabled');
                }}
              />
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const AdvancedSettingsScreen: React.FC = () => {
  const { state, popRoute, updateState, pushRoute, showToast } = useApp();

  if (!state.debug) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="Advanced" onBack={popRoute} />
        <div className="p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Enable debug mode in Settings to access Advanced options.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Advanced" subtitle="Debug-only controls" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_log_level"
            title="Log level"
            description={state.preferences.logLevel ?? 'INFO'}
            onClick={() => {
              const levels = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
              const idx = levels.indexOf(state.preferences.logLevel ?? 'INFO');
              const next = levels[(idx + 1) % levels.length];
              updateState((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, logLevel: next },
              }));
              showToast(`Log level: ${next}`);
            }}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_firewall_bubble"
            title="Firewall bubble"
            description="Preview floating firewall bubble view"
            chevron
            onClick={() => pushRoute({ name: 'bubble' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_network_tunnel"
            title="TCP proxy lab"
            description="Inspect simulated TCP proxy state"
            chevron
            onClick={() => pushRoute({ name: 'tcpProxy' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_device_lock"
            title="Self-block protection"
            description="Can Rethink block its own traffic"
            trailing={
              <SettingsSwitch
                checked={state.canRethinkBlockItself}
                onChange={(v) => updateState((prev) => ({ ...prev, canRethinkBlockItself: v }))}
              />
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const AutomationScreen: React.FC = () => {
  const { state, popRoute, updateState, showToast } = useApp();
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed' | 'granted'>(
    state.preferences.automation ? 'granted' : 'idle'
  );

  const handleToggle = (next: boolean) => {
    if (!next) {
      setStatus('idle');
      updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, automation: false } }));
      showToast('Automation disabled');
      return;
    }
    setStatus('pending');
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Automation" subtitle="Simulated external intent control" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_tasker"
            title="Allow external automation"
            description={`Status: ${status}`}
            trailing={<SettingsSwitch checked={state.preferences.automation} onChange={handleToggle} />}
          />
        </SettingsCard>

        {status === 'pending' && (
          <SettingsCard>
            <div className="p-4 space-y-3">
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Simulate automation permission outcome
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Preview how Rethink handles grant, cancel, or failure with automatic rollback.
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('granted');
                    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, automation: true } }));
                    showToast('Automation granted (simulated)');
                  }}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
                >
                  Grant
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle');
                    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, automation: false } }));
                    showToast('Cancelled — toggle rolled back');
                  }}
                  className="px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus('failed');
                    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, automation: false } }));
                    showToast('Permission failed — rolled back');
                  }}
                  className="px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
                >
                  Simulate fail
                </button>
              </div>
            </div>
          </SettingsCard>
        )}
      </div>
    </div>
  );
};

export const PingTestScreen: React.FC = () => {
  const { state, popRoute, showToast } = useApp();
  const [results, setResults] = useState([
    { host: 'dns.quad9.net', ms: 34, status: 'ok' },
    { host: 'one.one.one.one', ms: 21, status: 'ok' },
    { host: 'sky.rethinkdns.com', ms: 46, status: 'ok' },
  ]);

  const runProbe = () => {
    const offline = state.connectivity === 'offline';
    const timeout = state.dns === 'timeout';
    setResults([
      { host: 'dns.quad9.net', ms: offline || timeout ? -1 : 28, status: offline || timeout ? 'timeout' : 'ok' },
      { host: 'one.one.one.one', ms: offline ? -1 : 19, status: offline ? 'timeout' : 'ok' },
      { host: 'sky.rethinkdns.com', ms: offline || timeout ? -1 : 41, status: offline || timeout ? 'timeout' : 'ok' },
    ]);
    showToast('Fixture ping test complete');
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Ping Test" subtitle="Local fixture results only" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <div className="px-3">
          <button
            type="button"
            onClick={runProbe}
            className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Run simulated probe
          </button>
        </div>
        <SettingsCard>
          {results.map((r, i) => (
            <React.Fragment key={r.host}>
              {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <div className="px-4 py-3.5 flex items-center justify-between">
                <div className="text-sm font-mono-num" style={{ color: 'var(--text-primary)' }}>
                  {r.host}
                </div>
                <span
                  className="text-xs font-mono-num font-semibold"
                  style={{ color: r.status === 'ok' ? 'var(--accent-good)' : 'var(--accent-bad)' }}
                >
                  {r.status === 'ok' ? `${r.ms} ms` : 'Timeout'}
                </span>
              </div>
            </React.Fragment>
          ))}
        </SettingsCard>
      </div>
    </div>
  );
};

export const ConnectionCheckScreen: React.FC = () => {
  const { state, popRoute } = useApp();
  const checks = [
    {
      label: 'Internet connectivity',
      ok: state.connectivity === 'online',
      detail: state.connectivity === 'online' ? 'Simulated link up' : 'Offline scenario active',
    },
    {
      label: 'DNS resolution',
      ok: state.dns === 'responding' || state.mode === 'firewall',
      detail: state.mode === 'firewall' ? 'DNS disabled in firewall-only mode' : `Status: ${state.dns}`,
    },
    {
      label: 'Local VPN tunnel',
      ok: state.service === 'running' && state.hasTunnel,
      detail: state.service === 'running' ? 'Tunnel active' : `Service: ${state.service}`,
    },
    {
      label: 'WireGuard handshake',
      ok: state.handshake !== 'failed',
      detail: `Handshake: ${state.handshake}`,
    },
  ];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Connection Check" subtitle="Simulated diagnostic snapshot" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          {checks.map((c, i) => (
            <React.Fragment key={c.label}>
              {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <div className="px-4 py-3.5 flex items-center gap-3">
                <span style={{ color: c.ok ? 'var(--accent-good)' : 'var(--accent-bad)' }}>
                  <Icon name={c.ok ? 'ic_check_circle' : 'ic_cross'} size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {c.label}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {c.detail}
                  </div>
                </div>
              </div>
            </React.Fragment>
          ))}
        </SettingsCard>
      </div>
    </div>
  );
};

export const BackupRestoreSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { showToast, addLogEvent } = useApp();
  return (
    <BottomSheet title="Backup & Restore" onClose={onClose}>
      <div className="space-y-3 py-1">
        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Backup and restore are simulated locally inside this preview. No files leave your browser.
        </div>
        <button
          type="button"
          onClick={() => {
            addLogEvent('BACKUP', 'Local backup created', 'Simulated snapshot saved');
            showToast('Backup snapshot created (simulated)');
            onClose();
          }}
          className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Create backup (sim)
        </button>
        <button
          type="button"
          onClick={() => {
            showToast('Restore verified from local fixture');
            onClose();
          }}
          className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          Restore sample backup (sim)
        </button>
      </div>
    </BottomSheet>
  );
};

export const BugReportFilesSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { showToast } = useApp();
  const files = [
    { name: 'rethink-diag-sample-01.log', size: '48 KB' },
    { name: 'rethink-dns-trace.json', size: '19 KB' },
  ];
  return (
    <BottomSheet title="Bug Report Files" onClose={onClose}>
      <div className="space-y-2 py-1">
        {files.map((f) => (
          <div
            key={f.name}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl"
            style={{ backgroundColor: 'var(--surface-variant)' }}
          >
            <div>
              <div className="text-xs font-mono-num" style={{ color: 'var(--text-primary)' }}>
                {f.name}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {f.size} · local sample
              </div>
            </div>
            <button
              type="button"
              onClick={() => showToast(`Shared ${f.name} (simulated)`)}
              className="px-2.5 py-1 rounded-full text-xs cursor-pointer"
              style={{ color: 'var(--accent)', backgroundColor: 'var(--chip-bg-highlight)' }}
            >
              Export
            </button>
          </div>
        ))}
      </div>
    </BottomSheet>
  );
};

export const PcapFilesSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, updateState, showToast } = useApp();
  return (
    <BottomSheet title="PCAP Captures" onClose={onClose}>
      <div className="space-y-3 py-1">
        <div
          className="flex items-center justify-between px-4 py-3 rounded-2xl"
          style={{ backgroundColor: 'var(--surface-variant)' }}
        >
          <div>
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Enable PCAP logging
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Simulated capture state only
            </div>
          </div>
          <SettingsSwitch
            checked={Boolean(state.preferences.pcapEnabled)}
            onChange={(next) => {
              updateState((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, pcapEnabled: next },
              }));
              showToast(next ? 'PCAP capture started (sim)' : 'PCAP capture stopped');
            }}
          />
        </div>
        <div className="text-xs px-1" style={{ color: 'var(--text-secondary)' }}>
          No real packet capture files are written in the web preview.
        </div>
      </div>
    </BottomSheet>
  );
};

