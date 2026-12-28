import { BLOCKLIST_GROUPS } from '../store/blocklists';
import React, { useMemo, useState } from 'react';
import { useApp, useDraftGuard } from '../store/useAppState';
import {
  AppTopBar,
  BottomSheet,
  ModalDialog,
  SegmentedChip,
  SettingsCard,
  SettingsRow,
  SettingsSwitch,
} from '../components/Controls';
import { Icon } from '../components/Icon';
import type { ResolverRecord, DnsUiExtras } from '../types';

const DEFAULT_DNS_EXTRAS: DnsUiExtras = {
  inAppDownloader: true,
  promptBlocklistUpdates: true,
  advancedDnsFiltering: false,
  showFavicon: false,
  undelegatedSystemDns: false,
  captivePortalSystemDns: true,
  bypassDnsMode: 'System DNS',
};

const DnsHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    className="font-medium"
    style={{
      paddingLeft: 60,
      paddingTop: 20,
      paddingBottom: 21,
      fontSize: 'var(--type-primary-action-size)',
      color: 'var(--accent)',
    }}
  >
    {children}
  </div>
);

const DnsRowDivider: React.FC = () => (
  <div
    style={{
      marginLeft: 60,
      height: 1,
      backgroundColor: 'var(--divider)',
    }}
  />
);

const DnsChoiceRow: React.FC<{
  label: string;
  selected: boolean;
  onSelect: () => void;
  onInfo?: () => void;
}> = ({ label, selected, onSelect, onInfo }) => (
  <div
    className="flex items-center"
    style={{ paddingLeft: 16, paddingRight: 16, paddingTop: 6, paddingBottom: 6 }}
  >
    <div
      role="radio"
      aria-checked={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className="flex items-center flex-1 min-w-0 cursor-pointer active:opacity-75"
      style={{ minHeight: 56, gap: 18 }}
    >
      <span
        className="flex items-center justify-center shrink-0 rounded-full"
        style={{
          width: 20,
          height: 20,
          border: `2px solid ${selected ? 'var(--accent)' : 'var(--text-secondary)'}`,
        }}
      >
        {selected && (
          <span
            className="rounded-full"
            style={{ width: 10, height: 10, backgroundColor: 'var(--accent)' }}
          />
        )}
      </span>
      <span
        className="flex-1 truncate"
        style={{ fontSize: 'var(--type-primary-action-size)', color: 'var(--text-primary)' }}
      >
        {label}
      </span>
      {!onInfo && (
        <span className="shrink-0 flex items-center" style={{ color: 'var(--text-secondary)' }}>
          <Icon name="ic_right_arrow_white" size={22} />
        </span>
      )}
    </div>
    {onInfo && (
      <button
        type="button"
        aria-label="System DNS info"
        onClick={(e) => {
          e.stopPropagation();
          onInfo();
        }}
        className="flex items-center justify-center rounded-full p-2.5 cursor-pointer active:opacity-70 shrink-0"
        style={{ color: 'var(--text-secondary)' }}
      >
        <Icon name="ic_info_white_16" size={18} />
      </button>
    )}
  </div>
);

const DnsSettingRow: React.FC<{
  icon: string;
  title: string;
  description: React.ReactNode;
  statusText?: string;
  statusColor?: string;
  disabled?: boolean;
  checked?: boolean;
  onToggle?: (next: boolean) => void;
  onClick?: () => void;
}> = ({ icon, title, description, statusText, statusColor, disabled, checked, onToggle, onClick }) => {
  const hasSwitch = typeof onToggle === 'function';
  const clickable = !disabled && (hasSwitch || Boolean(onClick));
  const handleRowClick = () => {
    if (disabled) return;
    if (onClick) onClick();
    else if (hasSwitch) onToggle?.(!checked);
  };
  return (
    <div
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? handleRowClick : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleRowClick();
              }
            }
          : undefined
      }
      className={`flex items-center ${clickable ? 'cursor-pointer active:opacity-75' : ''}`}
      style={{
        paddingTop: 20,
        paddingBottom: 20,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <span
        className="shrink-0 flex items-center justify-center"
        style={{ paddingLeft: 16, paddingRight: 16, color: 'var(--text-secondary)' }}
      >
        <Icon name={icon} size={24} />
      </span>
      <div className="min-w-0 flex-1 pr-2">
        <div
          className="leading-tight font-medium"
          style={{ fontSize: 'var(--type-primary-action-size)', color: 'var(--text-primary)' }}
        >
          {title}
        </div>
        {statusText && (
          <div
            className="leading-tight font-medium"
            style={{ marginTop: 4, fontSize: 'var(--type-primary-action-size)', color: statusColor ?? 'var(--accent)' }}
          >
            {statusText}
          </div>
        )}
        <div
          className="leading-snug"
          style={{ marginTop: 4, fontSize: 'var(--type-primary-action-size)', color: 'var(--text-secondary)' }}
        >
          {description}
        </div>
      </div>
      {hasSwitch ? (
        <div style={{ paddingRight: 12, paddingLeft: 6 }} className="shrink-0">
          <SettingsSwitch
            checked={Boolean(checked)}
            disabled={disabled}
            ariaLabel={title}
            onChange={(next) => onToggle?.(next)}
          />
        </div>
      ) : (
        <span
          className="shrink-0 flex items-center justify-center"
          style={{ padding: 10, color: 'var(--text-primary)', opacity: 0.75 }}
        >
          <Icon name="ic_arrow_down_small" size={16} />
        </span>
      )}
    </div>
  );
};

export const DnsDetailScreen: React.FC<{ initialTab?: 'configure' | 'providers' | 'blocklists' | 'logs' }> = () => {
  const { state, popRoute, pushRoute, updateState, openOverlay, showToast } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [systemDnsDialog, setSystemDnsDialog] = useState<string | null>(null);
  const [bypassDialogOpen, setBypassDialogOpen] = useState(false);
  const extras = state.dnsExtras ?? DEFAULT_DNS_EXTRAS;
  const setExtra = <K extends keyof DnsUiExtras>(key: K, value: DnsUiExtras[K]) => {
    updateState(prev => ({...prev, dnsExtras: {...(prev.dnsExtras ?? DEFAULT_DNS_EXTRAS), [key]: value}}));
  };

  const activeResolver = useMemo(
    () => state.resolvers.find((r) => r.id === state.resolver) ?? state.resolvers[0],
    [state.resolvers, state.resolver]
  );

  // Per DnsSettingsScreen.kt.txt & DnsDetailActivity.kt.txt radio mapping
  const radioMode: 'network' | 'custom' | 'rethink' | 'smart' =
    activeResolver?.type === 'system'
      ? 'network'
      : activeResolver?.type === 'Rethink'
      ? 'rethink'
      : activeResolver?.type === 'SmartDNS'
      ? 'smart'
      : 'custom';

  const isAppBackedProxy = Boolean(activeResolver?.appBacked);
  const proxyDnsDisabled = isAppBackedProxy;
  const preventLeaksDisabled = isAppBackedProxy && !state.network.excludeProxyApps;

  const enabledBlocklistCount = state.blocklists.filter((b) => b.enabled && b.source === 'local').length;
  const statusTitle =
    state.connectivity === 'offline'
      ? 'Offline'
      : state.dns === 'off'
      ? 'DNS off'
      : state.dns === 'timeout'
      ? 'Timeout'
      : 'Connected';
  const statusSubtitle =
    activeResolver?.type === 'system'
      ? 'System DNS'
      : activeResolver?.name ?? 'Unset';

  const selectSystemDns = () => {
    const sys = state.resolvers.find((r) => r.type === 'system');
    if (sys) {
      updateState((p) => ({ ...p, resolver: sys.id }));
      showToast('System DNS selected');
    } else {
      updateState((p) => ({ ...p, resolver: 'system' }));
      showToast('System DNS selected');
    }
  };

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      showToast('DNS state refreshed');
    }, 750);
  };

  const handleRestoreDefaults = () => {
    setRestoreOpen(false);
    const defaultExtras = { ...DEFAULT_DNS_EXTRAS };

    updateState((p) => ({
      ...p,
      dnsExtras: defaultExtras,
      splitDns: false,
      proxyDnsInverted: false,
      preventDnsLeaks: false,
      dnsRecordTypes: ['A', 'AAAA', 'CNAME', 'MX', 'TXT'],
      preferences: {
        ...p.preferences,
        dnsCache: false,
        blockUnknownDns: false,
      },
    }));
    showToast('DNS settings restored to defaults');
  };

  const copySystemDns = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast('Copied to clipboard');
    } catch {
      showToast('Could not copy to clipboard');
    }
    setSystemDnsDialog(null);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Pinned Global header row matching DnsSettingsScreen.kt.txt line 36 */}
      <header
        className="flex items-center shrink-0"
        style={{
          paddingLeft: 4,
          paddingTop: 6,
          paddingRight: 12,
          paddingBottom: 4,
          backgroundColor: 'var(--bg)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <button
          type="button"
          onClick={popRoute}
          aria-label="Back"
          className="flex items-center justify-center size-12 shrink-0 rounded-full cursor-pointer active:opacity-70 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{ color: 'var(--text-primary)' }}
        >
          <span className="inline-flex rtl:-scale-x-100">
            <Icon name="ic_arrow_back" size={22} />
          </span>
        </button>
        <div
          className="flex-1 font-medium"
          style={{ padding: 5, fontSize: 'var(--type-primary-action-size)', color: 'var(--accent)' }}
        >
          Global
        </div>
        <button
          type="button"
          aria-label="Restore default settings?"
          onClick={() => setRestoreOpen(true)}
          className="p-2.5 rounded-full cursor-pointer active:opacity-70"
          style={{ color: 'var(--text-primary)' }}
        >
          <Icon name="ic_backup_restore" size={22} />
        </button>
        <button
          type="button"
          aria-label="Refresh"
          disabled={refreshing}
          onClick={handleRefresh}
          className="p-2.5 rounded-full cursor-pointer active:opacity-70 disabled:opacity-50"
          style={{ color: 'var(--text-primary)' }}
        >
          <Icon
            name="ic_refresh_white"
            size={22}
            className={refreshing ? 'animate-rethink-spin' : ''}
          />
        </button>
      </header>
      <div className="flex-1 rethink-scroll pb-8">

        {/* Conditional Automation Warning Card per DnsSettingsScreen.kt.txt line 45 */}
        {state.preferences.automation && (
          <div
            role="button"
            tabIndex={0}
            onClick={() => pushRoute({ name: 'automation' })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                pushRoute({ name: 'automation' });
              }
            }}
            className="mx-2 my-2 rounded-lg p-4 cursor-pointer active:opacity-80"
            style={{
              backgroundColor: 'var(--surface-variant)',
              color: 'var(--text-primary)',
            }}
          >
            <div style={{ fontSize: 'var(--type-primary-action-size)', fontWeight: 500 }}>Automation active</div>
            <div style={{ fontSize: 'var(--type-row-size)', color: 'var(--text-secondary)', marginTop: 4 }}>
              DNS mode may be overridden by scheduled or network automation rules. Tap to manage.
            </div>
          </div>
        )}

        {/* Primary DNS Mode Radio Card per dns.webp */}
        <SettingsCard radius={18} paddingVertical={10} marginHorizontal={12}>
          <DnsChoiceRow
            label="System DNS"
            selected={radioMode === 'network'}
            onSelect={selectSystemDns}
            onInfo={() =>
              setSystemDnsDialog(
                state.network.defaultDns ||
                  activeResolver?.address ||
                  'Device-assigned DNS (simulated local resolver)'
              )
            }
          />
          <DnsChoiceRow
            label="Other DNS"
            selected={radioMode === 'custom'}
            onSelect={() => pushRoute({ name: 'dnsProtocolGrid' })}
          />
          <DnsChoiceRow
            label="Rethink DNS"
            selected={radioMode === 'rethink'}
            onSelect={() => pushRoute({ name: 'rethinkBasicConfig' })}
          />
          <DnsChoiceRow
            label="Smart DNS"
            selected={radioMode === 'smart'}
            onSelect={() => pushRoute({ name: 'dnsProviderList', dnsType: 'SmartDNS' })}
          />
          <div
            className="flex items-center"
            style={{ paddingLeft: 20, paddingRight: 20, paddingTop: 4, opacity: 0.5 }}
          >
            <span
              className="flex-1 truncate"
              style={{ padding: 5, fontSize: 'var(--type-title-size)', color: 'var(--text-primary)' }}
            >
              {statusTitle === 'Connected' ? statusSubtitle : statusTitle}
            </span>
            <span
              className="flex-1 truncate text-right"
              style={{ padding: 5, fontSize: 'var(--type-title-size)', color: 'var(--text-primary)' }}
            >
              {activeResolver?.type === 'Rethink' || activeResolver?.type === 'DoH' ? 'DNS over HTTPS' : activeResolver?.type}
            </span>
          </div>
        </SettingsCard>

        {/* Rules section */}
        <DnsHeading>Rules</DnsHeading>
        <SettingsCard radius={18} paddingVertical={4} marginHorizontal={12}>
          <DnsSettingRow
            icon="ic_local_blocklist"
            title="On-device blocklists"
            statusText={enabledBlocklistCount > 0 ? `${enabledBlocklistCount} enabled` : 'Disabled'}
            statusColor={enabledBlocklistCount > 0 ? 'var(--chip-positive-text)' : 'var(--accent-bad)'}
            description="Choose from 195+ blocklists. Click here to download or configure blocklists."
            onClick={() => pushRoute({ name: 'blocklists', source: 'local' })}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_update"
            title="Use in-app downloader"
            description={<>If disabled, Android&apos;s built-in <em>Download Manager</em> is used.</>}
            checked={extras.inAppDownloader}
            onToggle={(v) => setExtra('inAppDownloader', v)}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_blocklist_update_check"
            title="Prompt on blocklist updates"
            description={<>Check for blocklist updates once every <em>three</em> days.</>}
            checked={extras.promptBlocklistUpdates}
            onToggle={(v) => setExtra('promptBlocklistUpdates', v)}
          />
        </SettingsCard>

        {/* Filtering section */}
        <DnsHeading>Filtering</DnsHeading>
        <SettingsCard radius={18} paddingVertical={4} marginHorizontal={12}>
          <DnsSettingRow
            icon="ic_adv_dns_filter"
            title="Advanced DNS filtering (experimental)"
            description="Assign unique IP per DNS request."
            checked={extras.advancedDnsFiltering}
            onToggle={(v) => setExtra('advancedDnsFiltering', v)}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_split_dns"
            title="Split DNS (experimental)"
            description="Forward DNS queries from proxied apps to the proxy's DNS servers."
            checked={state.splitDns}
            onToggle={(v) => updateState((p) => ({ ...p, splitDns: v }))}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_allow_dns_records"
            title="Allowed DNS record types"
            description={
              state.dnsRecordTypes.length > 0
                ? state.dnsRecordTypes.join(', ')
                : 'Select which DNS resource record types to allow.'
            }
            onClick={() => openOverlay({ type: 'dnsRecordTypesSheet' })}
          />
        </SettingsCard>

        {/* Advanced section */}
        <DnsHeading>Advanced</DnsHeading>
        <SettingsCard radius={18} paddingVertical={4} marginHorizontal={12}>
          <DnsSettingRow
            icon="ic_fav_icon"
            title="Show website icon in DNS logs"
            description="Fetches website icons from nextdns.io and duckduckgo.com. Consumes up to 350 mb in disk space."
            checked={extras.showFavicon}
            onToggle={(v) => setExtra('showFavicon', v)}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_auto_start"
            title="DNS booster"
            description="Coalesce requests, cache responses, resilient error handling."
            checked={Boolean(state.preferences.dnsCache)}
            onToggle={(v) =>
              updateState((p) => ({ ...p, preferences: { ...p.preferences, dnsCache: v } }))
            }
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_prevent_dns_proxy"
            title="Never proxy DNS"
            description="Do not proxy DNS over Always-on WireGuard, SOCKS5, HTTP proxies."
            disabled={proxyDnsDisabled}
            checked={state.proxyDnsInverted}
            onToggle={(v) => updateState((p) => ({ ...p, proxyDnsInverted: v }))}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_prevent_dns_leaks"
            title="Prevent DNS leaks"
            description="When enabled, Rethink captures all packets on port 53 and forwards it to a user-set DNS endpoint."
            disabled={preventLeaksDisabled}
            checked={state.preventDnsLeaks}
            onToggle={(v) => updateState((p) => ({ ...p, preventDnsLeaks: v }))}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_block_unknown_dns"
            title="Block DNS from Unknown source"
            description="Block all DNS requests originating from unknown applications."
            checked={Boolean(state.preferences.blockUnknownDns)}
            onToggle={(v) =>
              updateState((p) => ({
                ...p,
                preferences: { ...p.preferences, blockUnknownDns: v },
              }))
            }
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_undelegated_domain"
            title="Use System DNS for undelegated domains"
            description="Use System DNS for undelegated domains like .lan, .internal, etc."
            checked={extras.undelegatedSystemDns}
            onToggle={(v) => setExtra('undelegatedSystemDns', v)}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_captive_portal_setting"
            title="Use System DNS on captive portals"
            description="Use System DNS to resolve domains until captive portal sign-in is complete."
            checked={extras.captivePortalSystemDns}
            onToggle={(v) => setExtra('captivePortalSystemDns', v)}
          />
          <DnsRowDivider />
          <DnsSettingRow
            icon="ic_use_fallback_bypass"
            title="DNS for bypass"
            description={extras.bypassDnsMode}
            onClick={() => setBypassDialogOpen(true)}
          />
        </SettingsCard>
      </div>

      {restoreOpen && (
        <ModalDialog
          title="Restore default settings?"
          message="All settings on this screen will be reset to their default values. This action cannot be undone."
          onDismiss={() => setRestoreOpen(false)}
          actions={[
            { label: 'Cancel', variant: 'neutral', onClick: () => setRestoreOpen(false) },
            { label: 'Proceed', variant: 'primary', onClick: handleRestoreDefaults },
          ]}
        />
      )}

      {systemDnsDialog !== null && (
        <ModalDialog
          title="System DNS"
          message={systemDnsDialog}
          onDismiss={() => setSystemDnsDialog(null)}
          actions={[
            { label: 'Copy', variant: 'neutral', onClick: () => void copySystemDns(systemDnsDialog) },
            { label: 'Okay', variant: 'primary', onClick: () => setSystemDnsDialog(null) },
          ]}
        />
      )}

      {bypassDialogOpen && (
        <BottomSheet title="DNS for bypass" onClose={() => setBypassDialogOpen(false)}>
          <div className="text-xs px-1 mb-3" style={{ color: 'var(--text-secondary)' }}>
            Choose which DNS resolver handles bypassed apps.
          </div>
          <div className="flex flex-col gap-1">
            {['System DNS', 'Rethink DNS', 'None'].map((option) => {
              const selected = extras.bypassDnsMode === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setExtra('bypassDnsMode', option);
                    setBypassDialogOpen(false);
                    showToast(`DNS for bypass: ${option}`);
                  }}
                  className="w-full flex items-center justify-between px-3 py-3.5 rounded-xl text-left cursor-pointer active:opacity-75"
                  style={{ backgroundColor: selected ? 'var(--surface-variant)' : 'transparent' }}
                >
                  <span className="text-[length:var(--type-title-size)] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {option}
                  </span>
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                    style={{ border: `2px solid ${selected ? 'var(--accent)' : 'var(--text-secondary)'}` }}
                  >
                    {selected && (
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </BottomSheet>
      )}
    </div>
  );
};

/* ---------- DnsProtocolGridScreen (DnsProtocolGrid.kt.txt) ---------- */
export const DnsProtocolGridScreen: React.FC = () => {
  const { state, popRoute, pushRoute } = useApp();
  const activeResolver = useMemo(
    () => state.resolvers.find((r) => r.id === state.resolver) ?? state.resolvers[0],
    [state.resolvers, state.resolver]
  );

  const items: {
    key: string;
    dnsType: string;
    title: string;
    description: string;
    dots: string[];
  }[] = [
    {
      key: 'cardDoh',
      dnsType: 'DoH',
      title: 'DoH',
      description: 'DNS-over-HTTPS',
      dots: ['var(--chip-neutral-text)', 'var(--chip-positive-text)'],
    },
    {
      key: 'cardDot',
      dnsType: 'DoT',
      title: 'DoT',
      description: 'DNS-over-TLS',
      dots: ['var(--chip-neutral-text)', 'var(--chip-positive-text)'],
    },
    {
      key: 'cardDnscrypt',
      dnsType: 'DNSCrypt',
      title: 'DC',
      description: 'DNSCrypt',
      dots: ['var(--chip-neutral-text)', 'var(--chip-positive-text)', 'var(--accent)'],
    },
    {
      key: 'cardDnsproxy',
      dnsType: 'DNSProxy',
      title: 'DNS 53',
      description: 'DNS Proxy',
      dots: ['var(--chip-negative-text)'],
    },
    {
      key: 'cardOdoh',
      dnsType: 'ODoH',
      title: 'ODoH',
      description: 'Oblivious DNS-over-HTTPS',
      dots: ['var(--chip-neutral-text)', 'var(--chip-positive-text)', 'var(--accent)'],
    },
    {
      key: 'cardRethinkDns',
      dnsType: 'Rethink',
      title: 'RDNS',
      description: 'Rethink DNS',
      dots: ['var(--chip-negative-text)', 'var(--chip-neutral-text)', 'var(--chip-positive-text)'],
    },
  ];

  const legend = [
    { label: 'fast', color: 'var(--chip-negative-text)' },
    { label: 'private', color: 'var(--chip-neutral-text)' },
    { label: 'secure', color: 'var(--chip-positive-text)' },
    { label: 'anonymous', color: 'var(--accent)' },
  ];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Other DNS" onBack={popRoute} />
      <div
        className="flex-1 rethink-scroll"
        style={{ paddingLeft: 8, paddingRight: 8, paddingTop: 16, paddingBottom: 24 }}
      >
        <div style={{ height: 10 }} />
        <div className="grid grid-cols-2 min-[480px]:grid-cols-3">
          {items.map((item) => {
            const isSelected = activeResolver?.type.toLowerCase() === item.dnsType.toLowerCase();
            return (
              <div key={item.key} style={{ padding: 8 }}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => pushRoute({ name: 'dnsProviderList', dnsType: item.dnsType })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pushRoute({ name: 'dnsProviderList', dnsType: item.dnsType });
                    }
                  }}
                  className="aspect-square flex flex-col items-center justify-center cursor-pointer active:opacity-80"
                  style={{
                    backgroundColor: 'var(--surface-container)',
                    borderRadius: 8,
                    padding: 12,
                    border: isSelected ? '2px solid var(--accent)' : '1px solid transparent',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <div
                    className="w-full text-center truncate"
                    style={{
                      marginTop: 8,
                      fontSize: 'var(--type-primary-action-size)',
                      fontWeight: 500,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    className="w-full text-center leading-tight line-clamp-2"
                    style={{
                      marginTop: 4,
                      fontSize: 'var(--type-row-size)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {item.description}
                  </div>
                  <div
                    className="flex items-center justify-center"
                    style={{ marginTop: 8, marginBottom: 4, gap: 4 }}
                  >
                    {item.dots.map((dotColor, idx) => (
                      <span
                        key={idx}
                        className="rounded-full"
                        style={{ width: 10, height: 10, backgroundColor: dotColor }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trait legend per DnsProtocolGrid.kt.txt line 64 */}
        <div
          className="flex flex-wrap items-center justify-center"
          style={{ marginTop: 16, gap: 6 }}
        >
          {legend.map((entry) => (
            <div
              key={entry.label}
              className="flex items-center"
              style={{ padding: 6, gap: 4 }}
            >
              <span
                className="rounded-full shrink-0"
                style={{ width: 10, height: 10, backgroundColor: entry.color }}
              />
              <span style={{ fontSize: 'var(--type-detail-size)', color: 'var(--text-primary)' }}>{entry.label}</span>
            </div>
          ))}
        </div>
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
              className="flex items-center gap-3 p-3.5 rounded-lg text-left cursor-pointer"
              style={{
                backgroundColor: selected ? 'var(--chip-bg-highlight)' : 'var(--surface-container)',
                border: `1px solid ${selected ? 'var(--accent)' : 'transparent'}`,
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{r.name}</div>
                <div className="text-[length:var(--type-caption-size)] font-mono-num truncate" style={{ color: 'var(--text-secondary)' }}>
                  {r.address ?? 'default'}
                </div>
              </div>
              <span className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                {r.latencyMs}ms
              </span>
            </button>
          );
        })}

        <div
          className="rounded-lg p-4 mt-2 flex flex-col gap-2"
          style={{ backgroundColor: 'var(--surface-container)', boxShadow: 'var(--card-shadow)' }}
        >
          <div className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
            Add custom {dnsType}
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Display name"
            className="px-3 py-2 rounded-lg text-sm outline-none"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          />
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={dnsType === 'DoH' ? 'https://dns.example/dns-query' : 'dns.example'}
            className="px-3 py-2 rounded-lg text-sm font-mono-num outline-none"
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
  const { state, dataEpoch, popRoute, updateState, openOverlay, closeTopOverlay, showToast } = useApp();
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
  const lists = state.blocklists.filter((b) => b.source === initialSource);

  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    enabledMap: Object.fromEntries(lists.map((b) => [b.id, b.enabled])),
  }));
  const [draftIds, setDraftIds] = useState(() => new Set(lists.filter((b) => b.enabled).map((b) => b.id)));

  const changed = lists.some((b) => {
    const baseVal = b.id in baseSnapshot.enabledMap ? baseSnapshot.enabledMap[b.id] : b.enabled;
    return draftIds.has(b.id) !== baseVal;
  });

  const commitDraft = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    const validIds = new Set(state.blocklists.filter((b) => b.source === initialSource).map((b) => b.id));
    updateState((prev) => ({
      ...prev,
      blocklists: prev.blocklists.map((b) =>
        b.source === initialSource && validIds.has(b.id)
          ? { ...b, enabled: draftIds.has(b.id) }
          : b
      ),
    }));
    showToast(initialSource === 'remote' ? 'Applied RDNS Plus blocklists' : 'Applied on-device blocklists');
    proceed();
  };

  const reloadLatest = () => {
    const latest = state.blocklists.filter((b) => b.source === initialSource);
    setBaseSnapshot({
      epoch: dataEpoch,
      enabledMap: Object.fromEntries(latest.map((b) => [b.id, b.enabled])),
    });
    setDraftIds(new Set(latest.filter((b) => b.enabled).map((b) => b.id)));
    showToast('Reloaded latest blocklists');
  };

  const apply = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    const currentKeys = lists.map((b) => b.id).sort().join('|');
    const baseKeys = Object.keys(baseSnapshot.enabledMap).sort().join('|');
    const drifted =
      dataEpoch !== baseSnapshot.epoch ||
      currentKeys !== baseKeys ||
      lists.some((b) => baseSnapshot.enabledMap[b.id] !== b.enabled);

    if (drifted) {
      openOverlay({
        type: 'dialog',
        title: 'Blocklists changed',
        message:
          'Blocklists were updated while this editor was parked. Reload the latest state or apply your selection to the lists that still exist.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Reload latest',
            variant: 'neutral',
            onClick: () => {
              closeTopOverlay();
              reloadLatest();
            },
          },
          {
            label: 'Apply to current',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              commitDraft(proceed);
            },
          },
        ],
      });
      return;
    }
    commitDraft(proceed);
  };

  const confirmBack = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    openOverlay({
      type: 'dialog',
      title: 'Save Changes',
      message: 'Do you want to apply newly configured blocklists?',
      actions: [
        { label: 'Continue', onClick: closeTopOverlay },
        {
          label: 'Discard',
          variant: 'danger',
          onClick: () => {
            closeTopOverlay();
            proceed();
          },
        },
        {
          label: 'Apply',
          variant: 'primary',
          onClick: () => {
            closeTopOverlay();
            apply(proceed);
          },
        },
      ],
    });
  };

  useDraftGuard(changed, confirmBack);

  const toggleGroup = (tags: string[], checked: boolean) =>
    setDraftIds((prev) => {
      const next = new Set(prev);
      for (const tag of tags) {
        if (checked) next.delete(tag);
        else next.add(tag);
      }
      return next;
    });

  const toggleList = (id: string) => {
    setDraftIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Centered Simple / Advanced pill selector with visible Back */}
      <div className="flex items-center gap-2 px-1 pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => (changed ? confirmBack() : popRoute())}
          aria-label="Back"
          className="flex items-center justify-center size-12 shrink-0 rounded-full cursor-pointer active:opacity-70 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{ color: 'var(--text-primary)' }}
        >
          <span className="inline-flex rtl:-scale-x-100">
            <Icon name="ic_arrow_back" size={22} />
          </span>
        </button>
        <div
          className="flex-1 flex items-stretch overflow-hidden rounded-full max-w-[300px] mx-auto"
          style={{
            border: '1px solid var(--accent)',
            backgroundColor: 'var(--bg)',
          }}
        >
          <button
            type="button"
            onClick={() => setMode('simple')}
            className="flex-1 py-2.5 text-[length:var(--type-title-size)] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: mode === 'simple' ? 'var(--accent)' : 'transparent',
              color: mode === 'simple' ? 'var(--text-on-primary)' : 'var(--text-primary)',
            }}
          >
            Simple
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className="flex-1 py-2.5 text-[length:var(--type-title-size)] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: mode === 'advanced' ? 'var(--accent)' : 'transparent',
              color: mode === 'advanced' ? 'var(--text-on-primary)' : 'var(--text-primary)',
            }}
          >
            Advanced
          </button>
        </div>
        <div className="size-12 shrink-0" aria-hidden="true" />
      </div>

      <div className="flex-1 rethink-scroll px-3 pb-20">
        {mode === 'simple' ? (
          BLOCKLIST_GROUPS.map((group) => (
            <div key={group.id} className="mb-5">
              <div
                className="text-center font-bold"
                style={{ fontSize: 22, color: 'var(--accent-bad)', marginTop: 8 }}
              >
                {group.title}
              </div>
              <div
                className="text-center px-4 mb-4 leading-snug"
                style={{ fontSize: 'var(--type-row-size)', color: 'var(--text-secondary)', marginTop: 4 }}
              >
                {group.subtitle}
              </div>
              <div className="flex flex-col gap-3">
                {group.items.map((item) => {
                  const tags = lists.filter(b => b.group === item.id).map(b => b.id);
                  const checked = tags.length > 0 && tags.every(id => draftIds.has(id));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleGroup(tags, checked)}
                      className="relative flex items-center justify-between overflow-hidden rounded-[16px] text-left cursor-pointer active:opacity-85"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--surface) 87%, var(--chip-bg-highlight))',
                        padding: '19px 20px 19px 24px',
                        boxShadow: 'var(--card-shadow)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 bottom-0"
                        style={{ width: 6, backgroundColor: item.strip, opacity: checked || item.id === 'shorteners' ? 1 : 0.17 }}
                      />
                      <div className="min-w-0 pr-3">
                        <div className="text-[length:var(--type-primary-action-size)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {item.label}
                        </div>
                        <div className="text-[length:var(--type-row-size)] mt-1" style={{ color: 'var(--text-secondary)' }}>
                          {item.count}
                        </div>
                      </div>
                      <span
                        className="w-5 h-5 rounded-[3px] flex items-center justify-center shrink-0"
                        style={{
                          border: `2px solid ${checked ? 'var(--accent)' : 'var(--text-secondary)'}`,
                          backgroundColor: checked ? 'var(--accent)' : 'transparent',
                          color: 'var(--text-on-primary)',
                          fontSize: 'var(--type-row-size)',
                          fontWeight: 700,
                        }}
                      >
                        {checked ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col gap-3 pt-2">
            {lists.map((bl) => {
              const checked = draftIds.has(bl.id);
              return (
                <div
                  key={bl.id}
                  className="relative flex items-center justify-between overflow-hidden rounded-[16px]"
                  style={{
                    backgroundColor: 'var(--surface-container)',
                    padding: '16px 20px 16px 22px',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0"
                    style={{ width: 5, backgroundColor: bl.source === 'local' ? '#22c55e' : '#facc15' }}
                  />
                  <div
                    className="min-w-0 flex-1 pr-3 cursor-pointer"
                    onClick={() => toggleList(bl.id)}
                  >
                    <div className="text-[length:var(--type-title-size)] font-semibold truncate">{bl.name}</div>
                    <div className="text-[length:var(--type-detail-size)] mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                      {bl.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={checked} aria-label={`Toggle ${bl.name}`}
                    onClick={() => toggleList(bl.id)}
                    className="w-5 h-5 rounded-[3px] flex items-center justify-center shrink-0 cursor-pointer"
                    style={{
                      border: `2px solid ${checked ? 'var(--accent)' : 'var(--text-secondary)'}`,
                      backgroundColor: checked ? 'var(--accent)' : 'transparent',
                      color: 'var(--text-on-primary)',
                      fontSize: 'var(--type-row-size)',
                      fontWeight: 700,
                    }}
                  >
                    {checked ? '✓' : ''}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fixed Discard / Apply footer matching dns-blocklists.webp */}
      <div
        className="flex items-center shrink-0"
        style={{
          height: 58,
          backgroundColor: 'var(--nav-bg)',
          borderTop: '1px solid var(--divider)',
        }}
      >
        <button
          type="button"
          onClick={() => (changed ? confirmBack() : popRoute())}
          className="flex-1 h-full text-[length:var(--type-title-size)] font-medium cursor-pointer active:opacity-75"
          style={{ color: 'var(--text-primary)' }}
        >
          Discard
        </button>
        <button
          type="button"
          onClick={() => apply()}
          className="flex-1 h-full text-[length:var(--type-title-size)] font-semibold cursor-pointer active:opacity-75"
          style={{ color: 'var(--accent)' }}
        >
          Apply ({initialSource === 'remote' ? 'RDNS Plus' : 'On-device'})
        </button>
      </div>
    </div>
  );
};

export const DnsRecordTypesSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, dataEpoch, updateState, openOverlay, closeTopOverlay, showToast } = useApp();
  const types = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'HTTPS', 'SVCB', 'PTR'];
  const [baseSnapshot, setBaseSnapshot] = useState(() => ({
    epoch: dataEpoch,
    sig: [...state.dnsRecordTypes].sort().join(','),
  }));
  const [draft, setDraft] = useState<string[]>(() => [...state.dnsRecordTypes]);

  const commit = () => {
    updateState((p) => ({ ...p, dnsRecordTypes: [...draft] }));
    showToast(`Updated allowed DNS record types (${draft.length})`);
    onClose();
  };

  const handleApply = () => {
    const currentSig = [...state.dnsRecordTypes].sort().join(',');
    if (dataEpoch !== baseSnapshot.epoch || currentSig !== baseSnapshot.sig) {
      openOverlay({
        type: 'dialog',
        title: 'Record types changed',
        message: 'Allowed DNS record types changed while this sheet was open.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Reload latest',
            variant: 'neutral',
            onClick: () => {
              closeTopOverlay();
              setBaseSnapshot({ epoch: dataEpoch, sig: currentSig });
              setDraft([...state.dnsRecordTypes]);
            },
          },
          {
            label: 'Overwrite',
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

  return (
    <BottomSheet title="Allowed DNS record types" onClose={onClose}>
      <div className="flex flex-col gap-1 mb-4">
        {types.map((t) => {
          const checked = draft.includes(t);
          return (
            <SettingsRow
              key={t}
              title={t}
              trailing={
                <SettingsSwitch
                  checked={checked}
                  ariaLabel={t}
                  onChange={(v) =>
                    setDraft((prev) => (v ? Array.from(new Set([...prev, t])) : prev.filter((x) => x !== t)))
                  }
                />
              }
            />
          );
        })}
      </div>
      <div className="flex gap-2 pb-1">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleApply}
          className="flex-1 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Apply
        </button>
      </div>
    </BottomSheet>
  );
};

