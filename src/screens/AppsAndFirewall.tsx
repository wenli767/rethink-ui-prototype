import React, { useMemo, useState } from 'react';
import { useApp, useDraftGuard } from '../store/useAppState';
import {
  AppTopBar,
  BottomSheet,
  GroupLabel,
  SegmentedChip,
  SettingsCard,
  SettingsRow,
  SettingsSwitch,
} from '../components/Controls';
import { AppIconBadge } from '../components/AppBadge';
import { Icon } from '../components/Icon';
import { formatBytes } from '../store/scenarios';
import type { AppPolicy, RuleAction, RuleScope } from '../types';

export const AppListScreen: React.FC<{ initialFilter?: { network?: string; policy?: string; search?: string } }> = ({
  initialFilter,
}) => {
  const { state, popRoute, pushRoute, updateAppPolicy, showToast, openOverlay, closeTopOverlay } = useApp();
  const [search, setSearch] = useState(initialFilter?.search ?? '');
  const [policyFilter, setPolicyFilter] = useState(initialFilter?.policy ?? 'all');
  const [sortBy, setSortBy] = useState<'name' | 'policy' | 'blocked'>('name');
  const [showFilter, setShowFilter] = useState(false);

  const [scope, setScope] = useState('all');
  const [draft, setDraft] = useState({sortBy, policyFilter, scope});
  const [bulkFlags, setBulkFlags] = useState<Record<string, boolean>>({});
  const bulk = [
    ['isolated', 'Lockdown', 'ic_firewall_lockdown_on'],
    ['excluded', 'Exclude', 'ic_firewall_exclude_on'],
    ['bypass', 'Bypass', 'ic_firewall_bypass_on'],
    ['normal', 'Allow', 'ic_check_circle'],
    ['wifi', 'Wi-Fi', 'ic_firewall_wifi_on'],
    ['mobile', 'Mobile', 'ic_firewall_data_on'],
  ] as const;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = state.apps.filter((a) => {
      if (q && !a.name.toLowerCase().includes(q) && !(a.packageName ?? '').toLowerCase().includes(q)) return false;
      if (scope === 'system' && !a.isSystem || scope === 'user' && a.isSystem) return false;
      if (policyFilter === 'wifi') return !a.wifi;
      if (policyFilter === 'mobile') return !a.mobile;
      if (policyFilter === 'blocked') return a.policy === 'blocked' || !a.wifi || !a.mobile;
      if (policyFilter === 'normal') return a.policy === 'normal' && a.wifi && a.mobile;
      if (policyFilter !== 'all' && a.policy !== policyFilter) return false;
      return true;
    });
    if (sortBy === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'policy') list = [...list].sort((a, b) => a.policy.localeCompare(b.policy));
    if (sortBy === 'blocked') {
      list = [...list].sort(
        (a, b) =>
          state.history.filter((h) => h.app === b.id && h.decision === 'blocked').length -
          state.history.filter((h) => h.app === a.id && h.decision === 'blocked').length
      );
    }
    return list;
  }, [state.apps, state.history, search, policyFilter, sortBy, scope]);

  const filterLabel = policyFilter === 'all' ? 'all' : policyFilter;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <div
        className="flex items-center gap-1 mx-2 mt-1 pl-1 pr-3 pt-2 pb-2 shrink-0 rounded-t-xl bg-[var(--surface-container)]"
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
          className="flex-1 flex items-center gap-2 px-3.5 rounded-full"
          style={{
            height: 44,
            backgroundColor: 'var(--surface-container)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Icon name="ic_search" size={18} color="var(--text-secondary)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search apps by uid, name"
            className="flex-1 min-w-0 bg-transparent outline-none text-sm"
            style={{ color: 'var(--text-primary)' }}
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="cursor-pointer p-0.5"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Clear search"
            >
              <Icon name="ic_cross" size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => showToast('App list refreshed (simulated)')}
              className="cursor-pointer p-1"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Refresh apps"
            >
              <Icon name="ic_refresh_white" size={18} />
            </button>
          )}
          <button
            type="button"
            aria-label="Filter apps"
            onClick={() => { setDraft({sortBy, policyFilter, scope}); setShowFilter(true); }}
            className="cursor-pointer p-1"
            style={{ color: policyFilter !== 'all' ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            <Icon name="ic_filter" size={18} />
          </button>
        </div>
      </div>

      <div className="mx-2 px-3 pb-2 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-3 py-2.5 -mx-3 bg-[var(--surface-container)]">
          {[
            { id: 'all', label: 'All' },
            { id: 'normal', label: 'Allowed' },
            { id: 'blocked', label: 'Blocked' },
            { id: 'wifi', label: 'Blocked: Wi-Fi' },
            { id: 'mobile', label: 'Blocked: Mobile' },
            { id: 'isolated', label: 'Isolated' },
            { id: 'bypass', label: 'Bypass' },
            { id: 'excluded', label: 'Excluded' },
          ].map((p) => {
            const active = policyFilter === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPolicyFilter(p.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--chip-bg-highlight)' : 'var(--surface-variant)',
                  color: 'var(--text-primary)',
                  border: `1px solid ${active ? 'var(--chip-bg-highlight)' : 'var(--border)'}`,
                }}
              >
                {active && <Icon name="ic_check" size={14} color="var(--text-primary)" />}
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        <div className="px-3 py-2 -mx-3 text-sm rounded-b-xl bg-[var(--surface-container)]" style={{ color: 'var(--text-secondary)' }}>
          Showing{' '}
          <span
            className="underline underline-offset-2"
            style={{ color: 'var(--text-primary)' }}
          >
            {filterLabel === 'normal' ? 'allowed' : filterLabel}
          </span>{' '}
          apps
        </div>

        <div className="flex items-center justify-between pt-2 pb-1 px-0.5">
          <button
            type="button"
            aria-label="App firewall info"
            onClick={() =>
              showToast('Tap Wi-Fi or mobile icons to toggle per-app network access')
            }
            className="p-1.5 rounded-full cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_info_white_16" size={18} />
          </button>
          <div className="flex items-center justify-between w-[83%]">
            {bulk.map(([key, name, icon]) => {
              const network = key === 'wifi' || key === 'mobile';
              const reverse = !!bulkFlags[key];
              return <button key={key} aria-label={'Bulk ' + name} type="button"
                disabled={!filtered.length} className="p-1 py-3 text-[var(--text-secondary)]"
                onClick={() => openOverlay({
                  type: 'dialog', title: name,
                  message: (network ? reverse ? 'Allow ' : 'Block ' : reverse ? 'Reset ' : 'Apply ') +
                    name + ' for ' + filtered.length + ' listed apps?',
                  actions: [{label:'Cancel',onClick:closeTopOverlay}, {label:'Apply',variant:'primary', onClick:()=>{
                    for (const app of filtered) {
                      if (key === 'wifi' || key === 'mobile') updateAppPolicy(app.id, {[key]:reverse});
                      else updateAppPolicy(app.id, {policy:reverse ? 'normal' : key});
                    }
                    setBulkFlags({[key]:!reverse});
                    closeTopOverlay();
                  }}],
                })}><Icon name={icon} size={22}/></button>;
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 rethink-scroll px-3 pb-6 flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            No apps match the current filter.
          </div>
        ) : (
          filtered.map((app) => {
            const appEvents = state.history.filter((h) => h.app === app.id);
            const uploadBytes = appEvents.reduce((s, h) => s + (h.upload || 0), 0);
            const downloadBytes = appEvents.reduce((s, h) => s + (h.download || 0), 0);
            const ruleLabel =
              app.policy !== 'normal'
                ? app.policy
                : !app.wifi && !app.mobile
                ? 'blocked'
                : !app.wifi
                ? 'wi-fi blocked'
                : !app.mobile
                ? 'mobile blocked'
                : 'allowed';
            return (
              <div
                key={app.id}
                role="button"
                tabIndex={0}
                onClick={() => pushRoute({ name: 'appInfo', appId: app.id })}
                onKeyDown={(e) => e.key === 'Enter' && pushRoute({ name: 'appInfo', appId: app.id })}
                className="flex items-center min-h-[82px] shrink-0 gap-3 px-3 py-3 cursor-pointer active:opacity-85"
                style={{
                  borderRadius: 13,
                  backgroundColor: 'var(--surface-container)',
                }}
              >
                <AppIconBadge
                  name={app.name}
                  appId={app.id}
                  size={40}
                  rounded="squircle"
                  muted={app.policy === 'blocked'}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[15.5px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {app.name}
                  </div>
                  <div
                    className="text-[12.5px] italic truncate mt-0.5"
                    style={{
                      color:
                        app.policy === 'blocked' || (!app.wifi && !app.mobile)
                          ? 'var(--accent-bad)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    {ruleLabel}
                  </div>
                  <div className="text-[12px] truncate mt-0.5 font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                    {formatBytes(uploadBytes)}{' '}
                    <span style={{ color: 'var(--accent-bad)', fontSize: 10 }}>▲</span> /{' '}
                    {formatBytes(downloadBytes)}{' '}
                    <span style={{ color: 'var(--accent-bad)', fontSize: 10 }}>▼</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    aria-label={`${app.name} Wi-Fi`}
                    onClick={() => {
                      updateAppPolicy(app.id, {
                        wifi: !app.wifi,
                        policy: !app.wifi || app.mobile ? (app.policy === 'blocked' ? 'normal' : app.policy) : 'blocked',
                      });
                      showToast(`${app.name} Wi-Fi ${!app.wifi ? 'allowed' : 'blocked'}`);
                    }}
                    className="size-[48px] rounded-[12px] flex items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: app.wifi ? 'transparent' : 'var(--chip-negative-bg)',
                      border: `1.5px solid ${app.wifi ? 'var(--border)' : 'var(--accent-bad)'}`,
                      color: app.wifi ? 'var(--accent)' : 'var(--accent-bad)',
                    }}
                  >
                    <Icon name={app.wifi ? 'ic_firewall_wifi_on' : 'ic_firewall_wifi_off'} size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label={`${app.name} Mobile`}
                    onClick={() => {
                      updateAppPolicy(app.id, {
                        mobile: !app.mobile,
                        policy: app.wifi || !app.mobile ? (app.policy === 'blocked' ? 'normal' : app.policy) : 'blocked',
                      });
                      showToast(`${app.name} Mobile ${!app.mobile ? 'allowed' : 'blocked'}`);
                    }}
                    className="size-[48px] rounded-[12px] flex items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: app.mobile ? 'transparent' : 'var(--chip-negative-bg)',
                      border: `1.5px solid ${app.mobile ? 'var(--border)' : 'var(--accent-bad)'}`,
                      color: app.mobile ? 'var(--accent)' : 'var(--accent-bad)',
                    }}
                  >
                    <Icon name={app.mobile ? 'ic_firewall_data_on' : 'ic_firewall_data_off'} size={18} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showFilter && (
        <BottomSheet title="Filter & Sort" onClose={() => setShowFilter(false)}>
          <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            Sort by
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {(['name', 'policy', 'blocked'] as const).map((s) => (
              <SegmentedChip key={s} label={s.charAt(0).toUpperCase() + s.slice(1)} selected={draft.sortBy === s} onClick={() => setDraft({...draft,sortBy:s})} />
            ))}
          </div>
          <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            Policy
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {['all', 'normal', 'blocked', 'wifi', 'mobile', 'isolated', 'bypass', 'excluded'].map((p) => (
              <SegmentedChip key={p} label={p.charAt(0).toUpperCase() + p.slice(1)} selected={draft.policyFilter === p} onClick={() => setDraft({...draft,policyFilter:p})} />
            ))}
          </div>
          <div className="flex gap-2 mb-4">
            {['all','user','system'].map(value => <SegmentedChip key={value} label={value + ' apps'}
              selected={draft.scope === value} onClick={() => setDraft({...draft,scope:value})}/>)}
          </div>
          <button
            type="button"
            onClick={() => {setSortBy(draft.sortBy);setPolicyFilter(draft.policyFilter);setScope(draft.scope);setShowFilter(false);}}
            className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Apply
          </button>
        </BottomSheet>
      )}
    </div>
  );
};

export const AppInfoScreen: React.FC<{ appId: number }> = ({ appId }) => {
  const { state, popRoute, pushRoute, updateAppPolicy, showToast } = useApp();
  const app = state.apps.find((a) => a.id === appId);
  if (!app) {
    return (
      <div className="flex flex-col h-full">
        <AppTopBar title="App Info" onBack={popRoute} />
        <div className="p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
          App not found.
        </div>
      </div>
    );
  }

  const appHistory = state.history.filter((h) => h.app === app.id);
  const totalBytes = appHistory.reduce((s, h) => s + (h.bytes || 0), 0);
  const domainRules = state.rules.filter((r) => r.app === app.id && r.scope === 'domain');
  const ipRules = state.rules.filter((r) => r.app === app.id && r.scope === 'ip');
  const policies: { id: AppPolicy; label: string; desc: string }[] = [
    { id: 'normal', label: 'Normal', desc: 'Follow standard Wi-Fi, mobile, and background rules' },
    { id: 'isolated', label: 'Isolate', desc: 'Block all connections except explicit allow rules' },
    { id: 'bypass', label: 'Bypass firewall', desc: 'Bypass universal firewall and custom rules' },
    { id: 'excluded', label: 'Exclude from VPN', desc: 'Route outside the Rethink local tunnel' },
    { id: 'blocked', label: 'Blocked', desc: 'Block Wi-Fi and mobile traffic' },
  ];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={app.name} subtitle={app.packageName} onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-8">
        <div className="flex items-center gap-4 px-5 py-4">
          <AppIconBadge name={app.name} appId={app.id} size={56} rounded="squircle" muted={app.policy === 'blocked'} />
          <div className="flex-1 min-w-0">
            <div className="text-lg font-medium">{app.name}</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              UID {10000 + app.id} · {appHistory.length} events · {formatBytes(totalBytes)}
            </div>
          </div>
        </div>

        <GroupLabel>Network Access</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon={app.wifi ? 'ic_firewall_wifi_on' : 'ic_firewall_wifi_off'}
            title="Wi-Fi"
            description={app.wifi ? 'Allowed on Wi-Fi' : 'Blocked on Wi-Fi'}
            trailing={
              <SettingsSwitch
                checked={app.wifi}
                onChange={(v) => updateAppPolicy(app.id, { wifi: v })}
              />
            }
          />
          <SettingsRow
            icon={app.mobile ? 'ic_firewall_data_on' : 'ic_firewall_data_off'}
            title="Mobile data"
            description={app.mobile ? 'Allowed on mobile data' : 'Blocked on mobile data'}
            trailing={
              <SettingsSwitch
                checked={app.mobile}
                onChange={(v) => updateAppPolicy(app.id, { mobile: v })}
              />
            }
          />
          <SettingsRow
            icon="ic_firewall_lockdown_on"
            title="Background data"
            description={app.background ? 'Allowed in background' : 'Blocked in background'}
            trailing={
              <SettingsSwitch
                checked={app.background}
                onChange={(v) => updateAppPolicy(app.id, { background: v })}
              />
            }
          />
        </SettingsCard>

        <GroupLabel>App Policy</GroupLabel>
        <SettingsCard>
          {policies.map((p) => (
            <SettingsRow
              key={p.id}
              title={p.label}
              description={p.desc}
              trailing={
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ border: `2px solid ${app.policy === p.id ? 'var(--accent)' : 'var(--text-secondary)'}` }}
                >
                  {app.policy === p.id && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />}
                </span>
              }
              onClick={() => {
                updateAppPolicy(app.id, {
                  policy: p.id,
                  ...(p.id === 'blocked' ? { wifi: false, mobile: false } : {}),
                });
                showToast(`${app.name}: ${p.label}`);
              }}
            />
          ))}
        </SettingsCard>

        <GroupLabel>Per-app Rules</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_ip_address"
            title="Domain rules"
            description={`${domainRules.length} scoped rules`}
            chevron
            onClick={() => pushRoute({ name: 'customRules', tab: 'domain', scope: 'APP_SPECIFIC_RULES', appId: app.id })}
          />
          <SettingsRow
            icon="universal_ip_rule"
            title="IP rules"
            description={`${ipRules.length} scoped rules`}
            chevron
            onClick={() => pushRoute({ name: 'customRules', tab: 'ip', scope: 'APP_SPECIFIC_RULES', appId: app.id })}
          />
          <SettingsRow
            icon="ic_logs_accent"
            title="View connection logs"
            description={`${appHistory.length} recent records`}
            chevron
            onClick={() => pushRoute({ name: 'networkLogs', tab: 'network', appId: app.id })}
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const FirewallSettingsScreen: React.FC = () => {
  const { popRoute, pushRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Firewall" onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-8 pt-0">
        <GroupLabel>Universal</GroupLabel>
        <SettingsCard paddingVertical={2}>
          <SettingsRow
            icon="universal_firewall"
            title="Universal firewall rules"
            description="Apply firewall rules on all applications based on device events, for example, firewall when the device is locked or when a particular app is not in use."
            chevron
            rowClassName="pl-4 pr-5 py-[18px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.32 }}
            textContainerClassName="pr-3"
            chevronClassName="pr-1"
            onClick={() => pushRoute({ name: 'universalFirewall' })}
          />
          <div style={{ height: 1, marginLeft: 56, marginRight: 20, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="universal_ip_rule"
            title="IP & Port rules"
            description="Modify blocked or trusted Domain, IP / Port rules."
            chevron
            rowClassName="pl-4 pr-5 py-[18px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.32 }}
            textContainerClassName="pr-3"
            chevronClassName="pr-1"
            onClick={() =>
              pushRoute({ name: 'customRules', tab: 'ip', scope: 'APP_SPECIFIC_RULES', appId: null })
            }
          />
        </SettingsCard>

        <GroupLabel>Per App</GroupLabel>
        <SettingsCard paddingVertical={2}>
          <SettingsRow
            icon="ic_ip_address"
            title="Per app IP / Domain rules"
            description="Modify per app IP / Domain rules."
            chevron
            rowClassName="pl-4 pr-5 py-[18px]"
            titleStyle={{ fontSize: 17.5 }}
            descriptionStyle={{ fontSize: 16, lineHeight: 1.32 }}
            textContainerClassName="pr-3"
            chevronClassName="pr-1"
            onClick={() =>
              pushRoute({ name: 'customRules', tab: 'ip', scope: 'ALL_RULES', appId: null })
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const UniversalFirewallScreen: React.FC = () => {
  const { state, popRoute, pushRoute, updateState, openOverlay, closeTopOverlay, showToast } = useApp();
  const gp = state.globalPolicies;
  const rows = [
    ['blockWhenLocked', 'Block all apps when device is locked', 'ic_device_lock'],
    ['blockWhenUnused', 'Block any app not in use', 'ic_foreground'],
    ['blockUnknown', 'Block when source app is unknown', 'ic_unknown_app'],
    ['blockUDP', 'Block UDP except DNS and NTP', 'ic_udp'],
    ['blockDnsBypass', 'Block when DNS is bypassed', 'ic_prevent_dns_leaks'],
    ['blockNewApps', 'Block newly installed apps by default', 'ic_app_info_accent'],
    ['blockMetered', 'Block on metered (mobile) network', 'ic_univ_metered'],
    ['blockHTTP', 'Block unencrypted HTTP', 'ic_http'],
    ['lockdown', 'Universal lockdown', 'ic_global_lockdown'],
  ] as const;
  const toggle = (key: keyof typeof gp) => {
    if (key === 'blockWhenUnused' && !gp[key] && !state.accessibilityEnabled) {
      openOverlay({type:'dialog', title:'Permission - Accessibility', dismissible:false,
        message:'Rethink uses accessibility service to track which apps are in-use (foreground) versus those that are not in-use (background).',
        actions:[{label:'Deny',onClick:closeTopOverlay},{label:'Grant',variant:'primary',onClick:()=>{
          closeTopOverlay();
          showToast('Simulated Accessibility settings');
          updateState(prev => ({...prev, accessibilityEnabled:true}));
        }}]});
      return;
    }
    updateState(prev => ({...prev,globalPolicies:{...prev.globalPolicies,[key]:!prev.globalPolicies[key]}}));
  };
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Universal firewall" onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-6">
      <GroupLabel>Universal</GroupLabel>
      <p className="px-4 py-2 text-[13.5px] leading-snug text-[var(--text-secondary)]">
        Apply firewall rules on all applications based on device events, for example, firewall when the device is locked or when a particular app is not in use.
      </p>
      {rows.map(([key,title,icon]) => {
        const count=state.history.filter(evt=>evt.decision==='blocked' && evt.universalRule===key).length;
        return <div key={key} className="px-5 pt-2.5">
          <div className="flex items-center gap-4 min-h-12">
            <Icon name={icon} size={23} color="var(--text-secondary)"/>
            <button className="flex-1 text-left leading-snug text-[16.5px] pr-3" onClick={()=>toggle(key)}>{title}</button>
            <SettingsSwitch checked={gp[key]} onChange={()=>toggle(key)} ariaLabel={title}/>
          </div>
          <button className="flex w-full gap-2 items-center pl-10 h-8 text-[13px] text-[var(--text-secondary)]"
            aria-label={'Logs for ' + title} disabled={!count}
            onClick={()=>pushRoute({name:'networkLogs',tab:'network',rule:key})}>
            <span className="flex-1 flex justify-end"><span className="block h-1 rounded-full bg-[var(--accent)]"
              style={{width:count?'100%':5,opacity:count?1:.45}}/></span>
            {count}<Icon name="ic_right_arrow_white" size={14}/>
          </button>
        </div>;
      })}
      </div>
    </div>
  );
};

function isValidIpv4(value: string): boolean {
  const parts = value.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i;

export const CustomRulesScreen: React.FC<{
  initialTab?: 'ip' | 'domain';
  scope: 'ALL_RULES' | 'APP_SPECIFIC_RULES';
  appId: number | null;
}> = ({ initialTab = 'ip', scope, appId }) => {
  const { state, popRoute, pushRoute, addOrUpdateRule, deleteRule, showToast } = useApp();
  const [tab, setTab] = useState<'ip' | 'domain'>(initialTab);
  const [newMatch, setNewMatch] = useState('');
  const [newPort, setNewPort] = useState('');
  const [newAction, setNewAction] = useState<RuleAction>('block');
  const [selectedApp, setSelectedApp] = useState<number | null>(
    scope === 'ALL_RULES' ? (appId ?? state.apps[0]?.id ?? null) : appId
  );

  const isUniversal = scope === 'APP_SPECIFIC_RULES' && appId === null;
  const isLockedApp = scope === 'APP_SPECIFIC_RULES' && appId !== null;
  const lockedApp = isLockedApp ? state.apps.find((a) => a.id === appId) ?? null : null;
  const targetAppId = isUniversal
    ? null
    : isLockedApp
    ? (lockedApp ? lockedApp.id : null)
    : (state.apps.some((a) => a.id === selectedApp) ? selectedApp : state.apps[0]?.id ?? null);

  const visibleRules = useMemo(() => {
    return state.rules.filter((r) => {
      if (r.scope !== tab) return false;
      if (isUniversal) return r.app === null;
      if (isLockedApp) return r.app === appId;
      return r.app !== null;
    });
  }, [state.rules, tab, isUniversal, isLockedApp, appId]);

  const handleAdd = () => {
    if (isLockedApp && !lockedApp) {
      showToast('Target app no longer exists');
      return;
    }
    if (scope === 'ALL_RULES' && targetAppId === null) {
      showToast('Choose a target app first');
      return;
    }
    const m = newMatch.trim();
    if (!m || (tab === 'ip' ? !isValidIpv4(m) : !DOMAIN_RE.test(m))) {
      showToast(tab === 'ip' ? 'Enter a valid IPv4 address' : 'Enter a valid domain');
      return;
    }
    addOrUpdateRule({
      app: targetAppId,
      scope: tab,
      match: m,
      port: tab === 'ip' && newPort ? Number(newPort) : undefined,
      action: newAction,
    });
    setNewMatch('');
    setNewPort('');
    showToast(`Rule added (${newAction})`);
  };

  const title = isUniversal
    ? 'Universal IP & Domain rules'
    : isLockedApp
    ? `${lockedApp?.name ?? 'Missing app'} rules`
    : 'Per app IP / Domain rules';
  const subtitle = isUniversal
    ? 'Applies to all apps'
    : isLockedApp
    ? (lockedApp ? `Scoped to ${lockedApp.name}` : 'App not found')
    : 'Choose target app per rule';

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={title}
        subtitle={subtitle}
        onBack={popRoute}
        actions={
          <button
            type="button"
            disabled={isLockedApp && !lockedApp}
            onClick={() =>
              pushRoute({
                name: 'rulesImport',
                scope,
                appId: isUniversal ? null : isLockedApp ? appId : targetAppId,
                kind: tab,
              })
            }
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer disabled:opacity-45"
            style={{ backgroundColor: 'var(--surface-container)', color: 'var(--accent)' }}
          >
            Import
          </button>
        }
      />

      <div className="flex border-b shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
        {(['ip', 'domain'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="flex-1 py-3 text-sm font-medium cursor-pointer relative"
            style={{ color: tab === t ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            {t === 'ip' ? 'IP & Port Rules' : 'Domain Rules'}
            {tab === t && (
              <span
                className="absolute bottom-0 left-6 right-6 h-[2.5px] rounded-t-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="p-3 shrink-0 flex flex-col gap-2" style={{ backgroundColor: 'var(--surface-container)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={newMatch}
            onChange={(e) => setNewMatch(e.target.value)}
            placeholder={tab === 'ip' ? '198.51.100.4' : 'tracking.example'}
            className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          />
          {tab === 'ip' && (
            <input
              type="text"
              value={newPort}
              onChange={(e) => setNewPort(e.target.value.replace(/\D/g, ''))}
              placeholder="Port"
              className="w-16 px-2 py-2 rounded-xl text-sm outline-none font-mono-num"
              style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          {scope === 'ALL_RULES' && (
            <select
              value={selectedApp ?? state.apps[0]?.id ?? 1}
              onChange={(e) => setSelectedApp(Number(e.target.value))}
              className="px-2 py-1.5 rounded-xl text-xs outline-none"
              style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
            >
              {state.apps.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          )}
          <select
            value={newAction}
            onChange={(e) => setNewAction(e.target.value as RuleAction)}
            className="px-2 py-1.5 rounded-xl text-xs outline-none"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            <option value="block">Block</option>
            <option value="allow">Allow</option>
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="ml-auto px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Add Rule
          </button>
        </div>
      </div>

      <div className="flex-1 rethink-scroll p-3 flex flex-col gap-2">
        {visibleRules.length === 0 ? (
          <div className="py-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            No {tab} rules in this scope.
          </div>
        ) : (
          visibleRules.map((r) => {
            const appName = r.app === null ? 'All apps' : state.apps.find((a) => a.id === r.app)?.name ?? `App ${r.app}`;
            return (
              <div
                key={r.id}
                className="flex items-center gap-3 p-3 rounded-2xl"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-mono-num truncate">
                    {r.match}
                    {r.port ? `:${r.port}` : ''}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {appName} ·{' '}
                    <span style={{ color: r.action === 'allow' ? 'var(--chip-positive-text)' : 'var(--accent-bad)' }}>
                      {r.action.toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addOrUpdateRule({
                      id: r.id,
                      app: r.app,
                      scope: r.scope as RuleScope,
                      match: r.match,
                      port: r.port,
                      action: r.action === 'allow' ? 'block' : 'allow',
                    });
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
                  style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                >
                  Toggle
                </button>
                <button
                  type="button"
                  aria-label="Delete rule"
                  onClick={() => deleteRule(r.id)}
                  className="p-2 cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Icon name="ic_delete" size={18} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const RulesImportScreen: React.FC<{
  scope: 'ALL_RULES' | 'APP_SPECIFIC_RULES';
  appId: number | null;
  kind: 'ip' | 'domain';
}> = ({ scope, appId, kind }) => {
  const { state, dataEpoch, popRoute, addOrUpdateRule, openOverlay, closeTopOverlay, showToast } = useApp();
  const isUniversal = scope === 'APP_SPECIFIC_RULES' && appId === null;
  const isLockedApp = scope === 'APP_SPECIFIC_RULES' && appId !== null;
  const initialTargetApp = isUniversal
    ? null
    : isLockedApp
    ? appId
    : (appId !== null && state.apps.some((a) => a.id === appId) ? appId : state.apps[0]?.id ?? null);

  const [selectedApp, setSelectedApp] = useState<number | null>(initialTargetApp);
  const effectiveAppId = isUniversal ? null : isLockedApp ? appId : selectedApp;
  const targetApp = effectiveAppId === null ? null : state.apps.find((a) => a.id === effectiveAppId) ?? null;
  const targetMissing = !isUniversal && !targetApp;

  const initialText =
    kind === 'domain'
      ? 'ads.example\ntracking.example\ninvalid domain!!'
      : '198.51.100.4\n203.0.113.20\nnot-an-ip';
  const [text, setText] = useState(initialText);
  const [dirty, setDirty] = useState(false);

  const getRulesSignature = (target: number | null) =>
    state.rules
      .filter((r) => r.scope === kind && r.app === target)
      .map((r) => `${r.id}:${r.match}:${r.action}`)
      .sort()
      .join('|');

  const [result, setResult] = useState<{
    targetAppId: number | null;
    targetLabel: string;
    valid: string[];
    dup: string[];
    invalid: string[];
    epoch: number;
    rulesSig: string;
  } | null>(null);

  const confirmDiscard = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    openOverlay({
      type: 'dialog',
      title: 'Discard import draft?',
      message: 'You have unimported edits. Leave without importing them?',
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

  useDraftGuard(dirty, confirmDiscard);

  const handleCancel = () => {
    if (dirty) confirmDiscard();
    else popRoute();
  };

  const preview = () => {
    if (targetMissing) {
      showToast('Target app is no longer available');
      return;
    }
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const valid: string[] = [];
    const dup: string[] = [];
    const invalid: string[] = [];
    const seen = new Set<string>();

    for (const l of lines) {
      const ok = kind === 'ip' ? isValidIpv4(l) : DOMAIN_RE.test(l);
      const norm = kind === 'domain' ? l.toLowerCase() : l;
      if (!ok) {
        invalid.push(l);
      } else if (
        seen.has(norm) ||
        state.rules.some(
          (r) => r.app === effectiveAppId && r.scope === kind && r.match?.toLowerCase() === norm
        )
      ) {
        dup.push(l);
      } else {
        seen.add(norm);
        valid.push(l);
      }
    }
    setResult({
      targetAppId: effectiveAppId,
      targetLabel: isUniversal ? 'All apps (universal)' : targetApp?.name ?? `App ${effectiveAppId}`,
      valid,
      dup,
      invalid,
      epoch: dataEpoch,
      rulesSig: getRulesSignature(effectiveAppId),
    });
  };

  const commit = () => {
    if (!result) return;
    const stillValidTarget =
      result.targetAppId === null || state.apps.some((a) => a.id === result.targetAppId);
    if (!stillValidTarget) {
      openOverlay({
        type: 'dialog',
        title: 'Target app unavailable',
        message: 'The app selected for this import no longer exists. Nothing was imported.',
        actions: [{ label: 'OK', variant: 'primary', onClick: closeTopOverlay }],
      });
      setResult(null);
      return;
    }
    const currentSig = getRulesSignature(result.targetAppId);
    if (dataEpoch !== result.epoch || currentSig !== result.rulesSig) {
      openOverlay({
        type: 'dialog',
        title: 'Rules changed',
        message:
          'Existing rules changed since you ran validation. Re-validate to review duplicates before importing.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Re-validate',
            variant: 'primary',
            onClick: () => {
              closeTopOverlay();
              preview();
            },
          },
        ],
      });
      return;
    }
    result.valid.forEach((m) =>
      addOrUpdateRule({ app: result.targetAppId, scope: kind, match: m, action: 'block' })
    );
    setDirty(false);
    showToast(
      `Imported ${result.valid.length} ${kind} rule${result.valid.length === 1 ? '' : 's'} for ${result.targetLabel}`
    );
    popRoute();
  };

  const scopeBadgeLabel = isUniversal
    ? 'Universal · applies to all apps'
    : isLockedApp
    ? `Locked to ${targetApp?.name ?? `App ${appId}`}`
    : `Per-app · ${targetApp?.name ?? 'Select app'}`;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={`Import ${kind.toUpperCase()} rules`}
        subtitle={scopeBadgeLabel}
        onBack={handleCancel}
      />
      <div className="flex-1 rethink-scroll p-4 flex flex-col gap-3">
        <div
          className="rounded-xl px-3 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--surface-container)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <div className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Import target
          </div>
          {scope === 'ALL_RULES' ? (
            <select
              aria-label="Target app"
              value={selectedApp ?? ''}
              onChange={(e) => {
                setSelectedApp(e.target.value ? Number(e.target.value) : null);
                setResult(null);
                setDirty(true);
              }}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none mt-1"
              style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
            >
              {state.apps.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          ) : (
            <div style={{ color: targetMissing ? 'var(--accent-bad)' : 'var(--accent)' }}>
              {isUniversal
                ? 'All apps (universal rule scope)'
                : targetApp
                ? `${targetApp.name} (per-app scope, locked)`
                : 'Target app not found'}
            </div>
          )}
        </div>

        <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          One {kind === 'ip' ? 'IPv4 address' : 'domain'} per line
          <textarea
            rows={7}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setDirty(true);
              setResult(null);
            }}
            className="w-full rounded-xl p-3 mt-1.5 text-xs font-mono-num outline-none"
            style={{
              backgroundColor: 'var(--surface-variant)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </label>

        {result && (
          <div
            className="rounded-xl p-3 text-xs space-y-1.5"
            style={{ backgroundColor: 'var(--surface-container)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Preview for {result.targetLabel}
            </div>
            <div style={{ color: 'var(--chip-positive-text)' }}>
              Valid: {result.valid.length} ({result.valid.join(', ') || 'none'})
            </div>
            <div style={{ color: 'var(--accent-warning)' }}>
              Duplicate: {result.dup.length} ({result.dup.join(', ') || 'none'})
            </div>
            <div style={{ color: 'var(--accent-bad)' }}>
              Invalid: {result.invalid.length} ({result.invalid.join(', ') || 'none'})
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            Cancel
          </button>
          {!result ? (
            <button
              type="button"
              disabled={targetMissing}
              onClick={preview}
              className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer disabled:opacity-45"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Validate
            </button>
          ) : (
            <button
              type="button"
              disabled={result.valid.length === 0 || targetMissing}
              onClick={commit}
              className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer disabled:opacity-45"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Confirm Import
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

