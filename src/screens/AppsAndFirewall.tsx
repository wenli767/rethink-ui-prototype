import React, { useMemo, useState } from 'react';
import { useApp } from '../store/useAppState';
import {
  AppTopBar,
  AppAvatar,
  BottomSheet,
  GroupLabel,
  SegmentedChip,
  SettingsCard,
  SettingsRow,
  SettingsSwitch,
} from '../components/Controls';
import { Icon } from '../components/Icon';
import { formatBytes } from '../store/scenarios';
import type { AppPolicy, RuleAction, RuleScope } from '../types';

export const AppListScreen: React.FC<{ initialFilter?: { network?: string; policy?: string; search?: string } }> = ({
  initialFilter,
}) => {
  const { state, popRoute, pushRoute, updateAppPolicy, showToast } = useApp();
  const [search, setSearch] = useState(initialFilter?.search ?? '');
  const [policyFilter, setPolicyFilter] = useState(initialFilter?.policy ?? 'all');
  const [sortBy, setSortBy] = useState<'name' | 'policy' | 'blocked'>('name');
  const [showFilter, setShowFilter] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = state.apps.filter((a) => {
      if (q && !a.name.toLowerCase().includes(q) && !(a.packageName ?? '').toLowerCase().includes(q)) return false;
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
  }, [state.apps, state.history, search, policyFilter, sortBy]);

  const filterLabel = policyFilter === 'all' ? 'all' : policyFilter;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <div
        className="flex items-center gap-2 px-3 pt-2.5 pb-2 shrink-0"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <button
          type="button"
          onClick={popRoute}
          aria-label="Back"
          className="p-2 rounded-full cursor-pointer active:opacity-70 shrink-0"
          style={{ color: 'var(--text-primary)' }}
        >
          <Icon name="ic_arrow_back" size={22} />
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
            onClick={() => setShowFilter(true)}
            className="cursor-pointer p-1"
            style={{ color: policyFilter !== 'all' ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            <Icon name="ic_filter" size={18} />
          </button>
        </div>
      </div>

      <div className="px-3 pb-2 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'normal', label: 'Allowed' },
            { id: 'blocked', label: 'Blocked' },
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
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--chip-bg-highlight)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {active && <Icon name="ic_check_circle" size={14} color="var(--accent)" />}
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        <div className="px-1 pt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          Showing{' '}
          <span
            className="underline underline-offset-2"
            style={{ color: 'var(--text-primary)' }}
          >
            {filterLabel === 'normal' ? 'allowed' : filterLabel}
          </span>{' '}
          apps ({filtered.length})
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
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Universal firewall rules"
              onClick={() => pushRoute({ name: 'universalFirewall' })}
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Icon name="ic_firewall_lockdown_on" size={19} />
            </button>
            <button
              type="button"
              aria-label="Custom rules"
              onClick={() => pushRoute({ name: 'customRules', tab: 'ip', scope: 'ALL_RULES', appId: null })}
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Icon name="ic_adv_dns_filter" size={19} />
            </button>
            <button
              type="button"
              aria-label="Bypass apps filter"
              onClick={() => setPolicyFilter(policyFilter === 'bypass' ? 'all' : 'bypass')}
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: policyFilter === 'bypass' ? 'var(--accent)' : 'var(--text-secondary)' }}
            >
              <Icon name="ic_firewall_bypass_on" size={19} />
            </button>
            <button
              type="button"
              aria-label="Allowed apps filter"
              onClick={() => setPolicyFilter(policyFilter === 'normal' ? 'all' : 'normal')}
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: policyFilter === 'normal' ? 'var(--accent)' : 'var(--text-secondary)' }}
            >
              <Icon name="ic_check_circle" size={19} />
            </button>
            <button
              type="button"
              aria-label="Wi-Fi policy info"
              onClick={() => showToast('Tap Wi-Fi icons below to toggle per-app Wi-Fi access')}
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Icon name="ic_firewall_wifi_on" size={19} />
            </button>
            <button
              type="button"
              aria-label="Mobile data policy info"
              onClick={() => showToast('Tap mobile icons below to toggle per-app cellular access')}
              className="p-1.5 rounded-full cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Icon name="ic_firewall_data_on" size={19} />
            </button>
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
            const blockedHits = state.history.filter((h) => h.app === app.id && h.decision === 'blocked').length;
            return (
              <div
                key={app.id}
                role="button"
                tabIndex={0}
                onClick={() => pushRoute({ name: 'appInfo', appId: app.id })}
                onKeyDown={(e) => e.key === 'Enter' && pushRoute({ name: 'appInfo', appId: app.id })}
                className="flex items-center gap-3 px-3.5 py-3 cursor-pointer active:opacity-85"
                style={{
                  borderRadius: 16,
                  backgroundColor: 'var(--surface-container)',
                }}
              >
                <AppAvatar name={app.name} size={40} muted={app.policy === 'blocked'} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {app.name}
                    </span>
                    {app.policy !== 'normal' && (
                      <span
                        className="text-[10px] uppercase px-1.5 py-0.5 rounded font-medium"
                        style={{
                          backgroundColor:
                            app.policy === 'blocked' ? 'var(--chip-negative-bg)' : 'var(--chip-neutral-bg)',
                          color:
                            app.policy === 'blocked' ? 'var(--chip-negative-text)' : 'var(--chip-neutral-text)',
                        }}
                      >
                        {app.policy}
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {app.packageName}
                    {blockedHits > 0 ? ` · ${blockedHits} blocked` : ''}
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
                    className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: app.wifi ? 'transparent' : 'var(--chip-negative-bg)',
                      border: `1.5px solid ${app.wifi ? 'var(--border)' : 'var(--accent-bad)'}`,
                      color: app.wifi ? 'var(--text-primary)' : 'var(--accent-bad)',
                    }}
                  >
                    <Icon name={app.wifi ? 'ic_firewall_wifi_on' : 'ic_firewall_wifi_off'} size={19} />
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
                    className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: app.mobile ? 'var(--chip-bg-highlight)' : 'var(--chip-negative-bg)',
                      border: `1.5px solid ${app.mobile ? 'var(--accent)' : 'var(--accent-bad)'}`,
                      color: app.mobile ? 'var(--accent)' : 'var(--accent-bad)',
                    }}
                  >
                    <Icon name={app.mobile ? 'ic_firewall_data_on' : 'ic_firewall_data_off'} size={19} />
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
              <SegmentedChip key={s} label={s.charAt(0).toUpperCase() + s.slice(1)} selected={sortBy === s} onClick={() => setSortBy(s)} />
            ))}
          </div>
          <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            Policy
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {['all', 'normal', 'blocked', 'isolated', 'bypass', 'excluded'].map((p) => (
              <SegmentedChip key={p} label={p.charAt(0).toUpperCase() + p.slice(1)} selected={policyFilter === p} onClick={() => setPolicyFilter(p)} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowFilter(false)}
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
  const { state, popRoute, pushRoute, updateAppPolicy, openOverlay, showToast } = useApp();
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
          <AppAvatar name={app.name} size={56} muted={app.policy === 'blocked'} />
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
            onClick={() => openOverlay({ type: 'appRuleSheet', appId: app.id, kind: 'domain' })}
          />
          <SettingsRow
            icon="universal_ip_rule"
            title="IP rules"
            description={`${ipRules.length} scoped rules`}
            chevron
            onClick={() => openOverlay({ type: 'appRuleSheet', appId: app.id, kind: 'ip' })}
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

export const AppRuleSheet: React.FC<{ appId: number; kind: 'domain' | 'ip'; onClose: () => void }> = ({
  appId,
  kind,
  onClose,
}) => {
  const { state, addOrUpdateRule, deleteRule, showToast } = useApp();
  const app = state.apps.find((a) => a.id === appId);
  const rules = state.rules.filter((r) => r.app === appId && r.scope === kind);
  const [match, setMatch] = useState('');
  const [action, setAction] = useState<RuleAction>('allow');

  const handleAdd = () => {
    const trimmed = match.trim();
    if (!trimmed) {
      showToast(`Enter a ${kind} first`);
      return;
    }
    addOrUpdateRule({ app: appId, scope: kind, match: trimmed, action });
    setMatch('');
    showToast(`Saved ${action} rule for ${app?.name ?? 'app'}`);
  };

  return (
    <BottomSheet title={`${app?.name ?? 'App'} · ${kind === 'domain' ? 'Domain' : 'IP'} rules`} onClose={onClose}>
      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={match}
          onChange={(e) => setMatch(e.target.value)}
          placeholder={kind === 'domain' ? 'ads.example' : '198.51.100.4'}
          className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
          style={{
            backgroundColor: 'var(--surface-variant)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
        />
        <select
          value={action}
          onChange={(e) => setAction(e.target.value as RuleAction)}
          className="px-2 py-2 rounded-xl text-xs font-medium outline-none"
          style={{
            backgroundColor: 'var(--surface-variant)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <option value="allow">Allow</option>
          <option value="block">Block</option>
        </select>
        <button
          type="button"
          onClick={handleAdd}
          className="px-3 py-2 rounded-xl text-xs font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Add
        </button>
      </div>

      {rules.length === 0 ? (
        <div className="py-6 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
          No per-app {kind} rules yet.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {rules.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{ backgroundColor: 'var(--surface-variant)' }}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-mono-num truncate">{r.match}</div>
                <div className="text-[11px]" style={{ color: r.action === 'allow' ? 'var(--chip-positive-text)' : 'var(--accent-bad)' }}>
                  {r.action.toUpperCase()} · scoped to {app?.name ?? `App ${appId}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteRule(r.id)}
                className="p-2 cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Delete rule"
              >
                <Icon name="ic_delete" size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </BottomSheet>
  );
};

export const FirewallSettingsScreen: React.FC = () => {
  const { popRoute, pushRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Firewall" onBack={popRoute} />
      <div className="flex-1 rethink-scroll pb-8">
        <GroupLabel>Universal</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="universal_firewall"
            title="Universal firewall rules"
            description="Apply firewall rules on all applications based on device events, for example, firewall when the device is locked or when a particular app is not in use."
            chevron
            onClick={() => pushRoute({ name: 'universalFirewall' })}
          />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="universal_ip_rule"
            title="IP & Port rules"
            description="Modify blocked or trusted Domain, IP / Port rules."
            chevron
            onClick={() =>
              pushRoute({ name: 'customRules', tab: 'ip', scope: 'APP_SPECIFIC_RULES', appId: null })
            }
          />
        </SettingsCard>

        <GroupLabel>Per App</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_ip_address"
            title="Per app IP / Domain rules"
            description="Modify per app IP / Domain rules."
            chevron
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
  const { state, popRoute, pushRoute, updateState } = useApp();
  const gp = state.globalPolicies;
  const setFlag = (key: keyof typeof gp, val: boolean) => {
    updateState((prev) => ({
      ...prev,
      globalPolicies: { ...prev.globalPolicies, [key]: val },
    }));
  };

  const rows: {
    key: keyof typeof gp;
    title: string;
    desc: string;
    icon: string;
    opensApps?: boolean;
    count?: number;
  }[] = [
    {
      key: 'blockWhenLocked',
      title: 'Block when device is locked',
      desc: 'Block all apps when screen is locked',
      icon: 'ic_device_lock',
    },
    {
      key: 'blockWhenUnused',
      title: 'Block any app not in use',
      desc: 'Block background connections for unused apps',
      icon: 'ic_timer',
      count: state.apps.filter((a) => !a.background).length,
    },
    {
      key: 'blockNewApps',
      title: 'Block newly installed apps',
      desc: 'Require approval before new apps access the network',
      icon: 'ic_app_info_accent',
      opensApps: true,
      count: state.apps.filter((a) => a.policy === 'blocked').length,
    },
    {
      key: 'blockUnknown',
      title: 'Block unknown connections',
      desc: 'Block connections that cannot be attributed to an app',
      icon: 'ic_block',
    },
    {
      key: 'blockUDP',
      title: 'Block all UDP traffic',
      desc: 'Drop UDP except DNS queries',
      icon: 'ic_udp',
    },
    {
      key: 'blockMetered',
      title: 'Block on metered networks',
      desc: 'Restrict apps when using cellular or metered Wi-Fi',
      icon: 'ic_univ_metered',
    },
    {
      key: 'blockHTTP',
      title: 'Block unencrypted HTTP',
      desc: 'Block port 80 plaintext traffic',
      icon: 'ic_http',
    },
    {
      key: 'lockdown',
      title: 'Universal lockdown',
      desc: 'Block all apps unless explicitly whitelisted',
      icon: 'ic_global_lockdown',
      opensApps: true,
      count: state.apps.filter((a) => a.policy === 'blocked').length,
    },
    {
      key: 'blockDnsBypass',
      title: 'Block DNS bypass',
      desc: 'Block apps attempting hardcoded DNS servers',
      icon: 'ic_dns_firewall',
    },
  ];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <header className="flex items-center gap-2 px-3 pt-3 pb-1 shrink-0" style={{ backgroundColor: 'var(--bg)' }}>
        <button
          type="button"
          onClick={popRoute}
          aria-label="Back"
          className="p-2 rounded-full cursor-pointer active:opacity-70"
          style={{ color: 'var(--text-primary)' }}
        >
          <Icon name="ic_arrow_back" size={22} />
        </button>
        <div className="text-[16px] font-semibold" style={{ color: 'var(--accent)' }}>
          Universal
        </div>
      </header>
      <div className="flex-1 rethink-scroll pb-8">
        <div className="px-4 pt-1 pb-4">
          <div className="text-[13.5px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Apply firewall rules on all applications based on device events, for example, firewall when the device is locked or when a particular app is not in use.
          </div>
        </div>

        {/* Unboxed list matching firewall-universal.webp */}
        <div className="flex flex-col">
          {rows.map((r) => {
            const active = gp[r.key];
            return (
              <div key={r.key} className="relative">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={
                    r.opensApps
                      ? () =>
                          pushRoute({
                            name: 'apps',
                            filter: { policy: r.key === 'lockdown' ? 'blocked' : 'normal' },
                          })
                      : () => setFlag(r.key, !gp[r.key])
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (r.opensApps) {
                        pushRoute({
                          name: 'apps',
                          filter: { policy: r.key === 'lockdown' ? 'blocked' : 'normal' },
                        });
                      } else {
                        setFlag(r.key, !gp[r.key]);
                      }
                    }
                  }}
                  className="flex items-start gap-4 px-4 py-4 cursor-pointer active:opacity-75"
                >
                  <span
                    className="shrink-0 mt-0.5 flex items-center"
                    style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                  >
                    <Icon name={r.icon} size={23} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[16px] font-normal leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {r.title}
                    </div>
                    <div
                      className="text-[13px] mt-1 leading-snug"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {r.desc}
                    </div>
                  </div>
                  <div className="shrink-0 mt-0.5">
                    <SettingsSwitch
                      checked={active}
                      onChange={(v) => setFlag(r.key, v)}
                      ariaLabel={r.title}
                    />
                  </div>
                </div>

                {typeof r.count === 'number' && (
                  <button
                    type="button"
                    onClick={() =>
                      pushRoute({
                        name: 'apps',
                        filter: { policy: r.key === 'lockdown' ? 'blocked' : 'normal' },
                      })
                    }
                    className="w-full flex items-center justify-end gap-2 px-4 pb-2.5 -mt-1 cursor-pointer active:opacity-75"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                    />
                    <span className="text-xs font-mono-num">{r.count}</span>
                    <Icon name="ic_right_arrow_white" size={16} />
                  </button>
                )}

                <div
                  style={{
                    height: active ? 3 : 1,
                    backgroundColor: active ? 'var(--accent)' : 'var(--divider)',
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const CustomRulesScreen: React.FC<{
  initialTab?: 'ip' | 'domain';
  scope: 'ALL_RULES' | 'APP_SPECIFIC_RULES';
  appId: number | null;
}> = ({ initialTab = 'ip', scope, appId }) => {
  const { state, popRoute, addOrUpdateRule, deleteRule, openOverlay, showToast } = useApp();
  const [tab, setTab] = useState<'ip' | 'domain'>(initialTab);
  const [newMatch, setNewMatch] = useState('');
  const [newPort, setNewPort] = useState('');
  const [newAction, setNewAction] = useState<RuleAction>('block');
  const [selectedApp, setSelectedApp] = useState<number | null>(appId);

  const visibleRules = useMemo(() => {
    return state.rules.filter((r) => {
      if (r.scope !== tab) return false;
      if (scope === 'APP_SPECIFIC_RULES') return r.app === appId;
      return r.app !== null;
    });
  }, [state.rules, tab, scope, appId]);

  const handleAdd = () => {
    const m = newMatch.trim();
    if (!m) {
      showToast(`Enter a valid ${tab}`);
      return;
    }
    const targetApp = scope === 'APP_SPECIFIC_RULES' ? appId : selectedApp ?? state.apps[0]?.id ?? null;
    addOrUpdateRule({
      app: targetApp,
      scope: tab,
      match: m,
      port: tab === 'ip' && newPort ? Number(newPort) : undefined,
      action: newAction,
    });
    setNewMatch('');
    setNewPort('');
    showToast(`Rule added (${newAction})`);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={scope === 'ALL_RULES' ? 'Per app IP / Domain rules' : 'Universal IP & Domain rules'}
        subtitle={scope === 'ALL_RULES' ? 'ALL_RULES · scoped' : 'APP_SPECIFIC_RULES · UID_EVERYBODY'}
        onBack={popRoute}
        actions={
          <button
            type="button"
            onClick={() => openOverlay({ type: 'rulesImportSheet', appId, kind: tab })}
            className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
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

export const RulesImportSheet: React.FC<{
  appId: number | null;
  kind: 'ip' | 'domain';
  onClose: () => void;
}> = ({ appId, kind, onClose }) => {
  const { state, addOrUpdateRule, showToast } = useApp();
  const [text, setText] = useState(
    kind === 'domain' ? 'ads.example\ntracking.example\ninvalid domain!!' : '198.51.100.4\n203.0.113.20\nnot-an-ip'
  );
  const [result, setResult] = useState<{ valid: string[]; dup: string[]; invalid: string[] } | null>(null);

  const preview = () => {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const valid: string[] = [];
    const dup: string[] = [];
    const invalid: string[] = [];
    const ipRe = /^\d{1,3}(\.\d{1,3}){3}$/;
    const domRe = /^[a-z0-9.-]+\.[a-z]{2,}$/i;

    for (const l of lines) {
      const ok = kind === 'ip' ? ipRe.test(l) : domRe.test(l);
      if (!ok) {
        invalid.push(l);
      } else if (state.rules.some((r) => r.app === appId && r.scope === kind && r.match === l)) {
        dup.push(l);
      } else {
        valid.push(l);
      }
    }
    setResult({ valid, dup, invalid });
  };

  const commit = () => {
    if (!result) return;
    result.valid.forEach((m) => addOrUpdateRule({ app: appId, scope: kind, match: m, action: 'block' }));
    showToast(`Imported ${result.valid.length} rules (${result.dup.length} dup, ${result.invalid.length} invalid)`);
    onClose();
  };

  return (
    <BottomSheet title={`Import ${kind.toUpperCase()} rules`} onClose={onClose}>
      <textarea
        rows={5}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setResult(null);
        }}
        className="w-full rounded-xl p-3 text-xs font-mono-num outline-none mb-3"
        style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
      />
      {result && (
        <div className="rounded-xl p-3 mb-3 text-xs space-y-1" style={{ backgroundColor: 'var(--surface-variant)' }}>
          <div style={{ color: 'var(--chip-positive-text)' }}>Valid: {result.valid.length} ({result.valid.join(', ') || 'none'})</div>
          <div style={{ color: 'var(--accent-warning)' }}>Duplicate: {result.dup.length} ({result.dup.join(', ') || 'none'})</div>
          <div style={{ color: 'var(--accent-bad)' }}>Invalid: {result.invalid.length} ({result.invalid.join(', ') || 'none'})</div>
        </div>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          Cancel
        </button>
        {!result ? (
          <button
            type="button"
            onClick={preview}
            className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Validate
          </button>
        ) : (
          <button
            type="button"
            onClick={commit}
            className="flex-1 py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Confirm Import
          </button>
        )}
      </div>
    </BottomSheet>
  );
};
