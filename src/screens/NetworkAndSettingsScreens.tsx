import React, { useState } from 'react';
import { useApp, useDraftGuard } from '../store/useAppState';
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
      <AppTopBar
        title="Network"
        onBack={popRoute}
        actions={
          <button
            type="button"
            aria-label="Restore default network settings"
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: 'Restore default settings?',
                message: 'Your network settings will revert to defaults.',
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
            className="flex items-center justify-center size-11 rounded-full cursor-pointer active:opacity-70"
            style={{ color: 'var(--text-primary)' }}
          >
            <Icon name="ic_backup_restore" size={22} />
          </button>
        }
      />
      <div className="flex-1 rethink-scroll pt-0 pb-8">
        <GroupLabel>Network</GroupLabel>

        <SettingsCard radius={12} paddingVertical={4}>
          <SettingsRow
            icon="ic_no_network"
            title="Stall on network loss"
            description={<>When enabled, Rethink stalls all data when no connectivity is available, like in <em>Airplane Mode.</em></>}
            rowClassName="px-4 py-[15px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.3 }}
            textContainerClassName="pr-3"
            trailing={
              <SettingsSwitch
                checked={net.stallWhenOffline}
                onChange={(v) => setNet({ stallWhenOffline: v })}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_allow_bypass"
            title="Enable network visibility"
            description="Allow requesting apps to access all available networks. These apps may bypass Rethink's VPN tunnel on-demand. Some audio/video conference apps like Zoom and Meet may require this to function properly."
            rowClassName="px-4 py-[15px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.3 }}
            textContainerClassName="pr-3"
            trailing={
              <SettingsSwitch
                checked={net.visibility ?? false}
                onChange={(v) => setNet({ visibility: v })}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_private_network"
            title="Do not route Private IPs"
            description="Exclude LAN, loopback, broadcast, and link-local routes from Rethink's VPN tunnel."
            rowClassName="px-4 py-[15px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.3 }}
            textContainerClassName="pr-3"
            trailing={
              <SettingsSwitch
                checked={net.excludeLAN}
                onChange={(v) => setNet({ excludeLAN: v })}
              />
            }
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_ip_network"
            title="Do not route carrier IPs"
            badge="NEW"
            badgeTop
            description="Exclude the Wi-Fi calling IP ranges of your SIM carrier from Rethink's VPN tunnel."
            rowClassName="px-4 py-[15px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.3 }}
            textContainerClassName="pr-3"
            trailing={
              <SettingsSwitch
                checked={net.excludeCarrierIPs}
                onChange={(v) => setNet({ excludeCarrierIPs: v })}
              />
            }
          />
        </SettingsCard>

        <div className="h-6" />
        <GroupLabel>Traffic Scope</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_network"
            title="Use all networks"
            description="Route across active Wi-Fi and mobile interfaces simultaneously"
            trailing={<SettingsSwitch checked={net.allNetworks} onChange={(v) => setNet({ allNetworks: v })} />}
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_firewall_exclude_on"
            title="Exclude proxy apps"
            description="Bypass tunnel for apps backed by local DNS proxy tools"
            trailing={<SettingsSwitch checked={net.excludeProxyApps} onChange={(v) => setNet({ excludeProxyApps: v })} />}
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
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
            icon="ic_endpoint_independent"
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
            icon="ic_backup_restore"
            title="Restore default settings"
            description="Reset network settings to factory defaults"
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: 'Restore default settings?',
                message: 'Your network settings will revert to defaults.',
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
  const retry = state.preferences.antiCensorshipRetryStrategy ?? (mode === 'none' ? 'never' : 'withSplit');
  const proxyLockdown = Boolean(state.network.wgGlobalLockdown);

  const techniques = [
    { id: 'none', title: 'None', desc: 'Do not alter packets.' },
    { id: 'auto', title: 'Auto', desc: 'Alter packets as necessary.' },
    { id: 'tcp', title: 'TCP', desc: 'Alter TCP packets.' },
    { id: 'tcptls', title: 'TCP/TLS', desc: 'Alter TCP or TLS packets.' },
    { id: 'desync', title: 'Desync', desc: 'Send decoy packets as necessary.' },
    { id: 'hybrid', title: 'Hybrid', desc: 'Also uses proxy as necessary.' },
  ] as const;
  const retryOptions = [
    { id: 'never', title: 'None', desc: 'On failure, never retry anti-censorship techniques.' },
    { id: 'withSplit', title: 'Auto', desc: 'Apply anti-censorship techniques when necessary.' },
    { id: 'afterSplit', title: 'Always', desc: 'Always apply anti-censorship techniques.' },
  ] as const;

  const setMode = (next: (typeof techniques)[number]['id']) => {
    if (proxyLockdown && next !== 'none' && next !== 'hybrid') {
      showToast('Proxy Lockdown is enabled. This setting cannot be changed.');
      return;
    }
    updateState((prev) => {
      const currentRetry = prev.preferences.antiCensorshipRetryStrategy ??
        ((prev.preferences.antiCensorshipMode ?? 'none') === 'none' ? 'never' : 'withSplit');
      const nextRetry = next === 'none'
        ? 'never'
        : next === 'auto' || next === 'hybrid'
          ? (proxyLockdown ? 'never' : 'withSplit')
          : currentRetry;
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          antiCensorshipMode: next,
          antiCensorshipRetryStrategy: nextRetry,
        },
      };
    });
  };

  const setRetry = (next: (typeof retryOptions)[number]['id']) => {
    if (proxyLockdown && next !== 'never') {
      showToast('Proxy Lockdown is enabled. This setting cannot be changed.');
      return;
    }
    if (mode === 'none' && next !== 'never') {
      showToast('Pick any anti-censorship option to choose strategy.');
      return;
    }
    updateState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, antiCensorshipRetryStrategy: next },
    }));
  };

  const heading = (label: string) => (
    <div
      className="font-semibold"
      style={{
        marginLeft: 66,
        paddingTop: 30,
        paddingLeft: 4,
        paddingRight: 4,
        paddingBottom: 10,
        fontSize: 15,
        lineHeight: '20px',
        textTransform: 'uppercase',
        letterSpacing: '0.02em',
        color: 'var(--accent)',
      }}
    >
      {label}
    </div>
  );

  const description = (text: string) => (
    <div
      style={{
        paddingLeft: 22,
        paddingRight: 22,
        paddingTop: 10,
        paddingBottom: 18,
        fontSize: 14.5,
        lineHeight: 1.44,
        color: 'var(--text-secondary)',
      }}
    >
      {text}
    </div>
  );

  const optionRow = (
    id: string,
    title: string,
    desc: string,
    selected: boolean,
    onSelect: () => void,
    disabledByLockdown: boolean,
    ariaLabel: string,
  ) => (
    <div
      key={id}
      role="radio"
      aria-label={ariaLabel}
      aria-checked={selected}
      aria-disabled={disabledByLockdown}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect();
        }
      }}
      className="flex items-center cursor-pointer active:opacity-75"
      style={{
        paddingTop: 18.5,
        paddingBottom: 18.5,
        paddingLeft: 18,
        paddingRight: 16,
        gap: 22,
        opacity: disabledByLockdown ? 0.5 : 1,
      }}
    >
      <span
        className="flex items-center justify-center rounded-full shrink-0"
        style={{
          width: 22,
          height: 22,
          border: '2px solid ' + (selected ? 'var(--accent)' : 'var(--text-secondary)'),
        }}
      >
        {selected && <span className="rounded-full" style={{ width: 10, height: 10, backgroundColor: 'var(--accent)' }} />}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className="block font-normal"
          style={{ fontSize: 16.5, lineHeight: '22px', color: 'var(--text-primary)' }}
        >
          {title}
        </span>
        <span
          className="block mt-1"
          style={{ fontSize: 14.5, lineHeight: '20px', color: 'var(--text-secondary)' }}
        >
          {desc}
        </span>
      </span>
    </div>
  );

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Anti-censorship" onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-16">
        {heading('technique')}
        {description('Anti-censorship tools can grant internet freedom, but those may not work everywhere. Only attempted on non-proxied connections.')}
        <SettingsCard radius={12} paddingVertical={10} marginHorizontal={12}>
          {techniques.map((item) => {
            const disabled = proxyLockdown && item.id !== 'none' && item.id !== 'hybrid';
            return optionRow(
              item.id,
              item.title,
              item.desc,
              mode === item.id,
              () => setMode(item.id),
              disabled,
              'Technique ' + (item.id === 'tcptls' ? 'TLS/TCP' : item.title),
            );
          })}
        </SettingsCard>

        {heading('strategy')}
        {description('Set how retries work for censored connections.')}
        <SettingsCard radius={12} paddingVertical={10} marginHorizontal={12}>
          {retryOptions.map((item) => {
            const disabled = proxyLockdown && item.id !== 'never';
            return optionRow(
              item.id,
              item.title,
              item.desc,
              retry === item.id,
              () => setRetry(item.id),
              disabled,
              'Retry ' + item.title,
            );
          })}
        </SettingsCard>
      </div>
    </div>
  );
};

export const MiscSettingsScreen: React.FC = () => {
  const { state, popRoute, pushRoute, updateState, openOverlay, showToast } = useApp();
  const prefs = state.preferences;
  const checkUpdates = prefs.checkUpdates ?? false;
  const [languageOpen, setLanguageOpen] = useState(false);
  const rememberUninstalled = prefs.rememberUninstalled ?? false;
  const firewallBubble = prefs.firewallBubble ?? false;
  const showProviderInfo = prefs.showProviderInfo ?? false;

  const setPref = (patch: Partial<typeof prefs>) =>
    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));

  const themes: ThemeMode[] = ['dark', 'light', 'black'];
  const languages = ['System default', ...["en-US","ab","ar","bn","zh-CN","zh-TW","zh-HK","cs","nl","fr","de","iw","hi","hu","id","it","ja","ko","lo","lt","fa","pl","pt-BR","pt-PT","ro","ru","sr","es","sv","ta","th","tr","uk","vi"].map(tag =>
    new Intl.DisplayNames([tag],{type:'language'}).of(tag) ?? tag)];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Settings" onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-8">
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
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_backup_restore"
            title="Backup &amp; Restore"
            description="Manually back up or restore app data and settings."
            chevron
            onClick={() => pushRoute({ name: 'backupRestore' })}
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_tombstone"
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
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_firewall_shield"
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
          <div style={{ height: 1, marginLeft: 56, marginRight: 16, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_ip_info"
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
            description="Simulated packet capture state only; no real capture files are written in the web preview."
            trailing={
              <SettingsSwitch
                checked={Boolean(prefs.pcapEnabled)}
                ariaLabel="Enable PCAP logging"
                onChange={(next) => {
                  setPref({ pcapEnabled: next });
                  showToast(next ? 'PCAP capture started (sim)' : 'PCAP capture stopped');
                }}
              />
            }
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
            onClick={()=>setLanguageOpen(true)}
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
            description={[prefs.wgAutomation && 'WireGuard', prefs.automation && 'DNS',
              prefs.allowedPackages?.length ? prefs.allowedPackages.length + ' apps allowed' : 'Blocked'].filter(Boolean).join(' · ')}
            chevron
            onClick={() => pushRoute({ name: 'automation' })}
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
            icon="ic_app_log"
            title="Console logs"
            description={`${state.consoleLogs.length} runtime entries`}
            chevron
            onClick={() => pushRoute({ name: 'consoleLogs' })}
          />
        </SettingsCard>

        {languageOpen && <BottomSheet title="Choose your preferred language" onClose={()=>setLanguageOpen(false)}>
          {languages.map(lang=><button key={lang} role="radio" aria-checked={prefs.language===lang || (prefs.language==='English' && lang.startsWith('English'))}
            className="w-full text-left px-4 py-3 aria-checked:text-[var(--accent)]" onClick={()=>{
              setPref({language:lang});setLanguageOpen(false);
            }}>{lang}</button>)}
          <button className="text-[var(--accent)] p-4" onClick={()=>{setLanguageOpen(false);showToast('Translation site (simulated)');}}>Help translate this app</button>
        </BottomSheet>}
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
  const { state, dataEpoch, updateState, popRoute, openOverlay, closeTopOverlay, showToast, addLogEvent } = useApp();
  const prefs = state.preferences;
  const packages = prefs.allowedPackages ?? [];
  const currentSig = packages.join(',');

  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    sig: currentSig,
    input: currentSig,
  }));
  const [input, setInput] = useState(baseSnapshot.input);
  const [category, setCategory] = useState('VPN');
  const isDirty = input !== baseSnapshot.input;

  const confirmDiscard = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    openOverlay({
      type: 'dialog',
      title: 'Discard changes?',
      message: 'You have unsaved allowed app package edits.',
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
    const allowedPackages = [...new Set(input.split(',').map((value) => value.trim()).filter(Boolean))];
    const nextSig = allowedPackages.join(',');
    setInput(nextSig);
    setBaseSnapshot({ epoch: dataEpoch, sig: nextSig, input: nextSig });
    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, allowedPackages } }));
    addLogEvent('UI_SETTING_CHANGED', 'Automation allowed apps updated', nextSig);
    showToast(allowedPackages.length ? allowedPackages.length + ' apps allowed' : 'Blocked');
  };

  const save = () => {
    if (dataEpoch !== baseSnapshot.epoch || currentSig !== baseSnapshot.sig) {
      openOverlay({
        type: 'dialog',
        title: 'Allowed apps changed',
        message: 'Allowed automation packages changed while this screen was parked.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Reload latest',
            variant: 'neutral',
            onClick: () => {
              closeTopOverlay();
              setBaseSnapshot({ epoch: dataEpoch, sig: currentSig, input: currentSig });
              setInput(currentSig);
            },
          },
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

  const toggle = (key: 'automation' | 'wgAutomation') => {
    updateState((prev) => ({ ...prev, preferences: { ...prev.preferences, [key]: !prev.preferences[key] } }));
    addLogEvent('UI_SETTING_CHANGED', key === 'automation' ? 'DNS automation toggled' : 'WireGuard automation toggled', String(!prefs[key]));
  };
  const references: Record<string, string[]> = {
    VPN: ['VPN_START', 'VPN_STOP'],
    WireGuard: ['WG_START', 'WG_STOP', 'WG_PAUSE', 'WG_RESUME'],
    DNS: ['DNS_SET', 'DNS_SETTINGS'],
  };
  const handleBack = () => (isDirty ? confirmDiscard() : popRoute());

  return <div className="flex flex-col h-full">
    <AppTopBar title="Automation" onBack={handleBack} />
    <div className="flex-1 rethink-scroll pb-8">
      <GroupLabel>Allowed apps</GroupLabel>
      <SettingsCard>
        <div className="p-4 space-y-4">
          <div className="flex justify-between text-sm">
            <span>{packages.length ? packages.length + ' apps allowed' : 'Blocked'}</span>
            <span>VPN · {packages.length ? 'Active' : 'Inactive'}</span>
          </div>
          <input className="w-full p-3 rounded-xl bg-[var(--surface)]" aria-label="Allowed apps"
            value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} />
          <div className="flex items-center gap-3">
            <button type="button" onClick={save} className="text-[var(--accent)] p-2 font-medium cursor-pointer">Save</button>
            {isDirty && (
              <button
                type="button"
                onClick={() => setInput(baseSnapshot.input)}
                className="text-[var(--text-secondary)] p-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </SettingsCard>
      <div className="h-5"/>
      <SettingsCard>
        <SettingsRow title="WireGuard automation" description="Allow trusted apps to start, stop, pause and resume WireGuard configs by id. While enabled, in-app WireGuard automation (mobile-only / SSID) is controlled by the external app instead."
          onClick={()=>toggle('wgAutomation')} trailing={<SettingsSwitch ariaLabel="WireGuard automation" checked={!!prefs.wgAutomation} onChange={()=>toggle('wgAutomation')}/>}/>
        <SettingsRow title="DNS automation (experimental)" description="Allow trusted apps to switch DNS resolvers or update DNS settings."
          onClick={()=>toggle('automation')} trailing={<SettingsSwitch ariaLabel="DNS automation" checked={prefs.automation} onChange={()=>toggle('automation')}/>}/>
      </SettingsCard>
      <GroupLabel>Intent reference</GroupLabel>
      <SettingsCard>
        <div className="p-4 space-y-3">
          <div className="flex gap-2">{Object.keys(references).map(label=><SegmentedChip key={label} label={label} selected={category===label} onClick={()=>setCategory(label)}/>)}</div>
          {references[category].map(action=>{
            const value='com.celzero.bravedns.intent.action.'+action;
            return <div className="flex items-center gap-2 text-sm" key={action}>
              <code className="flex-1 break-all">{value}</code>
              <button className="text-[var(--accent)] p-2" aria-label={'Copy '+action} onClick={async()=>{
                try {await navigator.clipboard.writeText(value);showToast('Copied to clipboard');}
                catch {showToast('Could not copy to clipboard');}
              }}>Copy</button>
            </div>;
          })}
        </div>
      </SettingsCard>
    </div>
  </div>;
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

export const BackupRestoreScreen: React.FC = () => {
  const { state, popRoute, updateState, completeBackupRestore, showToast, addLogEvent, openOverlay, closeTopOverlay } = useApp();
  const [includeLogs, setIncludeLogs] = useState(false);
  const backup = () => {
    const {
      preferences,
      dnsExtras,
      network,
      profiles,
      proxies,
      globalPolicies,
      rules,
      apps,
      resolvers,
      resolver,
      blocklists,
      mode,
      dnsRecordTypes,
      splitDns,
      wireguardMode,
      theme,
      fontScale,
      locationSettings,
      rpnBypassApps,
    } = state;
    const snapshot = {
      preferences,
      dnsExtras,
      network,
      profiles,
      proxies,
      globalPolicies,
      rules,
      apps,
      resolvers,
      resolver,
      blocklists,
      mode,
      dnsRecordTypes,
      splitDns,
      wireguardMode,
      theme,
      fontScale,
      locationSettings,
      rpnBypassApps,
      history: includeLogs ? state.history : undefined,
    };
    updateState((prev) => ({ ...prev, localBackup: snapshot }));
    addLogEvent('BACKUP', 'Local backup created', includeLogs ? 'With logs' : 'Without logs');
    showToast('Backup complete');
    closeTopOverlay();
  };
  const restore = () => {
    const snapshot = state.localBackup;
    closeTopOverlay();
    if (!snapshot) {
      openOverlay({
        type: 'dialog',
        title: 'Restore failed',
        message: 'No backup file available.',
        actions: [{ label: 'Dismiss', onClick: closeTopOverlay }],
      });
      return;
    }
    completeBackupRestore(snapshot);
    showToast('Restore complete');
  };
  const confirm = (save: boolean) =>
    openOverlay({
      type: 'dialog',
      title: save ? 'Take backup' : 'Restore backup',
      message: save
        ? 'Backs up your app settings, firewall rules, and proxy configurations to a file.'
        : 'Restore app settings, network, and dns logs from a backup file. This will restart the app.',
      actions: [
        { label: 'Cancel', onClick: closeTopOverlay },
        { label: save ? 'Backup' : 'Restore', variant: 'primary', onClick: save ? backup : restore },
      ],
    });
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Backup & Restore" onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_backup_restore"
            title="Backup"
            description="Backup app settings, firewall rules, and proxies"
            chevron
            onClick={() => confirm(true)}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            title="Include network and DNS logs"
            description="Off by default for smaller, faster backups"
            onClick={() => setIncludeLogs((value) => !value)}
            trailing={
              <SettingsSwitch
                ariaLabel="Include network and DNS logs"
                checked={includeLogs}
                onChange={setIncludeLogs}
              />
            }
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            title="Restore"
            description={state.localBackup ? 'Restore from your saved local backup' : 'No local backup saved yet'}
            chevron
            onClick={() => confirm(false)}
          />
        </SettingsCard>
        <p className="px-5 text-sm leading-snug text-[var(--text-secondary)]">
          Backups from older versions migrate automatically. Newer backups require updating the app first.
        </p>
      </div>
    </div>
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
              onClick={() => {
                onClose();
                showToast(`Exported ${f.name} (simulated)`);
              }}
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

