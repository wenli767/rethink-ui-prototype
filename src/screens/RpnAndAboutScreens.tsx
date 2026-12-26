import React, { useState } from 'react';
import { useApp } from '../store/useAppState';
import { formatCountdown } from '../store/scenarios';
import {
  AppTopBar,
  SettingsCard,
  GroupLabel,
  SettingsRow,
  SettingsSwitch,
  BottomSheet,
  AppAvatar,
} from '../components/Controls';
import { Icon } from '../components/Icon';

export const RethinkPlusScreen: React.FC = () => {
  const { pushRoute, openOverlay, state, showToast } = useApp();

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={state.alpha ? 'Rethink+ α' : 'Rethink+'}
        subtitle="Rethink Proxy Network (preview)"
      />
      <div className="rethink-scroll pb-24 pt-3 space-y-4 px-3">
        <div
          className="rounded-3xl p-5 flex flex-col items-center text-center"
          style={{
            backgroundColor: 'var(--surface-container)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <img
            src="/assets/dolphin_happy_shield.webp"
            alt="Rethink+"
            className="w-28 h-28 object-contain mb-3"
          />
          <div className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Rethink Proxy Network
          </div>
          <div className="text-xs mt-1.5 max-w-[290px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Multi-hop encrypted relays with per-app bypass rules. Subscriptions and payments are fully simulated locally in this preview.
          </div>
          <button
            type="button"
            onClick={() => pushRoute({ name: 'checkout', planId: 'annual' })}
            className="mt-4 w-full max-w-[260px] py-3 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Choose a plan (simulated)
          </button>
          <button
            type="button"
            onClick={() => openOverlay({ type: 'rpnRecoverySheet' })}
            className="mt-2 py-1.5 text-xs font-medium cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Restore existing purchase
          </button>
        </div>

        <SettingsCard>
          <SettingsRow
            icon="ic_shield_check"
            title="Zero external billing"
            description="No real payment processing or account creation occurs here"
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_timer"
            title="Sample purchase history"
            description="Inspect simulated order and server records"
            chevron
            onClick={() => pushRoute({ name: 'purchaseHistory' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_info"
            title="Conflict resolution demo"
            description="Preview subscription conflict notice"
            onClick={() => openOverlay({ type: 'purchaseConflictSheet' })}
          />
        </SettingsCard>

        <div className="text-[11px] text-center" style={{ color: 'var(--text-secondary)' }}>
          Need help?{' '}
          <button
            type="button"
            onClick={() => {
              pushRoute({ name: 'support' });
              showToast('Opened simulated support');
            }}
            className="underline cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            View support options
          </button>
        </div>
      </div>
    </div>
  );
};

export const ServerSelectionScreen: React.FC = () => {
  const { state, popRoute, pushRoute, openOverlay, updateState, showToast } = useApp();
  const isExpired = state.subscription === 'expired';
  const activeServer = state.servers.find((s) => s.id === state.selectedServer);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title="RPN Servers"
        subtitle={
          isExpired
            ? 'Subscription expired'
            : state.rpnActive
            ? `Connected · ${activeServer?.name ?? state.selectedServer}`
            : 'Ready to connect'
        }
        onBack={popRoute}
        actions={
          <button
            type="button"
            aria-label="Server settings"
            onClick={() => openOverlay({ type: 'serverSettingsSheet' })}
            className="p-2 rounded-full cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <Icon name="ic_settings" size={20} />
          </button>
        }
      />

      <div className="rethink-scroll pb-24 pt-3 space-y-4">
        {isExpired && (
          <div
            className="mx-3 p-4 rounded-2xl space-y-2"
            style={{ backgroundColor: 'var(--chip-negative-bg)', border: '1px solid var(--accent-bad)' }}
          >
            <div className="text-sm font-semibold" style={{ color: 'var(--accent-bad)' }}>
              Subscription expired
            </div>
            <div className="text-xs" style={{ color: 'var(--text-primary)' }}>
              Renew your simulated Rethink+ plan to re-enable multi-region relay servers.
            </div>
            <button
              type="button"
              onClick={() => pushRoute({ name: 'checkout', planId: 'monthly' })}
              className="mt-1 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Renew (simulated)
            </button>
          </div>
        )}

        <SettingsCard>
          <SettingsRow
            icon="ic_rethink_plus"
            title={state.rpnActive ? 'RPN Active' : 'RPN Paused'}
            description={
              state.rpnActive
                ? `Selected exit: ${activeServer?.name ?? state.selectedServer}`
                : 'Enable to route through Rethink Proxy Network'
            }
            trailing={
              <SettingsSwitch
                checked={state.rpnActive}
                disabled={isExpired}
                onChange={(next) => {
                  updateState((prev) => ({
                    ...prev,
                    rpnActive: next,
                    handshake: next ? 'recent' : prev.profiles.some((p) => p.enabled) ? 'recent' : 'none',
                  }));
                  showToast(next ? 'RPN connected (simulated)' : 'RPN disconnected');
                }}
              />
            }
          />
        </SettingsCard>

        <GroupLabel>Available Regions</GroupLabel>
        <SettingsCard>
          {state.servers.map((srv, i) => {
            const selected = state.selectedServer === srv.id;
            const excluded = state.rpnExcludedCountries.includes(srv.id);
            return (
              <React.Fragment key={srv.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <div className="px-4 py-3.5 flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isExpired || excluded}
                    onClick={() => {
                      updateState((prev) => ({ ...prev, selectedServer: srv.id }));
                      showToast(`Selected server: ${srv.name}`);
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer disabled:opacity-45"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {srv.name}
                      </span>
                      {selected && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                          style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)' }}
                        >
                          ACTIVE
                        </span>
                      )}
                      {excluded && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-secondary)' }}>
                          EXCLUDED
                        </span>
                      )}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {srv.city ?? 'Region'} · {srv.latencyMs ?? 40} ms · {srv.ipVersion ?? 'v4/v6'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => pushRoute({ name: 'rpnConfigDetail', serverId: srv.id })}
                    className="p-2 rounded-full cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                    aria-label={`Details for ${srv.name}`}
                  >
                    <Icon name="ic_right_arrow_white" size={20} />
                  </button>
                </div>
              </React.Fragment>
            );
          })}
        </SettingsCard>

        <GroupLabel>Management</GroupLabel>
        <SettingsCard>
          <SettingsRow
            icon="ic_firewall_bypass_on"
            title="RPN bypass apps"
            description={`${state.rpnBypassApps.length} app(s) excluded from RPN`}
            chevron
            onClick={() => pushRoute({ name: 'rpnBypassApps' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_network_tunnel"
            title="Remote service"
            description={state.preferences.remoteServiceEnabled ? 'Enabled (simulated)' : 'Off'}
            chevron
            onClick={() => pushRoute({ name: 'rpnRemoteService' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_person"
            title="Manage subscription"
            description={`Plan status: ${state.subscription}`}
            chevron
            onClick={() => pushRoute({ name: 'rpnManagePurchase' })}
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const ServerSettingsSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { openOverlay, pushRoute } = useApp();
  return (
    <BottomSheet title="RPN Server Settings" onClose={onClose}>
      <div className="space-y-2 py-1">
        <button
          type="button"
          onClick={() => {
            onClose();
            openOverlay({ type: 'autoExcludeCountriesSheet' });
          }}
          className="w-full text-left px-4 py-3 rounded-xl text-sm cursor-pointer"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          Auto-exclude countries
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            pushRoute({ name: 'serverOrderHistory' });
          }}
          className="w-full text-left px-4 py-3 rounded-xl text-sm cursor-pointer"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          Server order history
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            openOverlay({ type: 'rpnRecoverySheet' });
          }}
          className="w-full text-left px-4 py-3 rounded-xl text-sm cursor-pointer"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        >
          Recover subscription key
        </button>
      </div>
    </BottomSheet>
  );
};

export const RpnConfigDetailScreen: React.FC<{ serverId: string }> = ({ serverId }) => {
  const { state, popRoute, updateState, showToast } = useApp();
  const srv = state.servers.find((s) => s.id === serverId);
  if (!srv) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="Server Details" onBack={popRoute} />
      </div>
    );
  }
  const isSelected = state.selectedServer === srv.id;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={srv.name} subtitle={srv.city ?? 'Region'} onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow title="Region ID" description={srv.id.toUpperCase()} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="Simulated Latency" description={`${srv.latencyMs ?? 40} ms`} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="IP Families" description={srv.ipVersion ?? 'v4/v6'} />
        </SettingsCard>
        <div className="px-3">
          <button
            type="button"
            onClick={() => {
              updateState((prev) => ({ ...prev, selectedServer: srv.id }));
              showToast(`Active server set to ${srv.name}`);
            }}
            className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            {isSelected ? 'Currently selected' : 'Use this server'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const RpnBypassAppsScreen: React.FC = () => {
  const { state, popRoute, updateState, showToast } = useApp();
  const toggle = (appId: number) => {
    const exists = state.rpnBypassApps.includes(appId);
    updateState((prev) => ({
      ...prev,
      rpnBypassApps: exists ? prev.rpnBypassApps.filter((x) => x !== appId) : [...prev.rpnBypassApps, appId],
    }));
    showToast(exists ? 'App removed from RPN bypass' : 'App added to RPN bypass');
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="RPN Bypass Apps" subtitle={`${state.rpnBypassApps.length} excluded`} onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          {state.apps.map((app, i) => {
            const checked = state.rpnBypassApps.includes(app.id);
            return (
              <React.Fragment key={app.id}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <button
                  type="button"
                  onClick={() => toggle(app.id)}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left cursor-pointer"
                >
                  <AppAvatar name={app.name} size={32} />
                  <span className="flex-1 text-sm" style={{ color: 'var(--text-primary)' }}>
                    {app.name}
                  </span>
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

export const RpnRemoteServiceScreen: React.FC = () => {
  const { state, popRoute, updateState, showToast } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Remote Service" subtitle="Simulated relay service controls" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_network_tunnel"
            title="Enable remote service"
            description="Local preview toggle only"
            trailing={
              <SettingsSwitch
                checked={Boolean(state.preferences.remoteServiceEnabled)}
                onChange={(next) => {
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, remoteServiceEnabled: next },
                  }));
                  showToast(next ? 'Remote service enabled (sim)' : 'Remote service disabled');
                }}
              />
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const RpnManagePurchaseScreen: React.FC = () => {
  const { state, popRoute, pushRoute, updateState, showToast } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Manage Subscription" subtitle={`Status: ${state.subscription}`} onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow title="Current plan" description={state.subscription === 'valid' ? 'Rethink+ Annual (Simulated)' : state.subscription === 'expired' ? 'Expired Plan' : 'No active plan'} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_event_note"
            title="Purchase history"
            chevron
            onClick={() => pushRoute({ name: 'purchaseHistory' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_view_list"
            title="Server order history"
            chevron
            onClick={() => pushRoute({ name: 'serverOrderHistory' })}
          />
        </SettingsCard>

        {state.subscription === 'valid' && (
          <div className="px-3">
            <button
              type="button"
              onClick={() => {
                updateState((prev) => ({ ...prev, subscription: 'expired', rpnActive: false }));
                showToast('Simulated subscription expired');
              }}
              className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
            >
              Cancel simulated subscription
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const PurchaseHistoryScreen: React.FC = () => {
  const { popRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Purchase History" subtitle="Simulated local records" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          <SettingsRow title="Rethink+ Annual (Sample)" description="Simulated order #SIM-2026-01 · Active preview" />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="Rethink+ Monthly (Sample)" description="Simulated order #SIM-2025-11 · Completed" />
        </SettingsCard>
      </div>
    </div>
  );
};

export const ServerOrderHistoryScreen: React.FC = () => {
  const { popRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Server Order History" subtitle="Simulated allocation logs" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          <SettingsRow title="United States (us)" description="Provisioned locally · Sample record" />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow title="Mexico (mx)" description="Standby region · Sample record" />
        </SettingsCard>
      </div>
    </div>
  );
};

export const CheckoutScreen: React.FC<{ planId?: string }> = ({ planId = 'annual' }) => {
  const { popRoute, updateState, replaceRoute, showToast } = useApp();
  const [selected, setSelected] = useState(planId);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Checkout (Simulated)" subtitle="No real billing or payment occurs" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4 px-3">
        <div
          className="p-4 rounded-2xl text-xs"
          style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--text-primary)' }}
        >
          This is an offline simulation. Activating a plan updates local preview state only.
        </div>

        {(
          [
            { id: 'monthly', title: 'Monthly Preview', price: '$0.00 (sim)', desc: 'Try RPN server routing locally' },
            { id: 'annual', title: 'Annual Preview', price: '$0.00 (sim)', desc: 'Includes multi-region failover demo' },
          ] as const
        ).map((plan) => (
          <button
            key={plan.id}
            type="button"
            onClick={() => setSelected(plan.id)}
            className="w-full p-4 rounded-2xl text-left cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-container)',
              border: `1.5px solid ${selected === plan.id ? 'var(--accent)' : 'var(--border-subtle)'}`,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {plan.title}
              </span>
              <span className="text-xs font-mono-num" style={{ color: 'var(--accent)' }}>
                {plan.price}
              </span>
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {plan.desc}
            </div>
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            updateState((prev) => ({
              ...prev,
              subscription: 'valid',
              rpnActive: true,
              handshake: 'recent',
            }));
            showToast(`Activated simulated ${selected} plan`);
            replaceRoute({ name: 'rpnServerSelection' });
          }}
          className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Activate simulated plan
        </button>
      </div>
    </div>
  );
};

export const RpnRecoverySheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { updateState, showToast } = useApp();
  const [code, setCode] = useState('');
  return (
    <BottomSheet title="Restore Purchase" onClose={onClose}>
      <div className="space-y-3 py-1">
        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Enter any sample recovery token to simulate restoring an active Rethink+ plan.
        </div>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="SIM-RECOVERY-KEY"
          className="w-full px-3 py-2 rounded-xl text-sm outline-none font-mono-num"
          style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
        />
        <button
          type="button"
          onClick={() => {
            updateState((prev) => ({ ...prev, subscription: 'valid' }));
            showToast('Simulated purchase restored');
            onClose();
          }}
          className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Restore (simulated)
        </button>
      </div>
    </BottomSheet>
  );
};

export const PurchaseConflictSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <BottomSheet title="Purchase Conflict" onClose={onClose}>
    <div className="space-y-3 py-1">
      <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        A simulated subscription conflict was detected between two sample accounts. Keep your current local plan or switch cleanly.
      </div>
      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
        style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
      >
        Keep current plan
      </button>
    </div>
  </BottomSheet>
);

export const AutoExcludeCountriesSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, updateState, showToast } = useApp();
  const countries = [
    { id: 'us', name: 'United States' },
    { id: 'mx', name: 'Mexico' },
    { id: 'de', name: 'Germany' },
  ];
  return (
    <BottomSheet title="Auto-Exclude Countries" onClose={onClose}>
      <div className="space-y-2 py-1">
        {countries.map((c) => {
          const checked = state.rpnExcludedCountries.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                updateState((prev) => ({
                  ...prev,
                  rpnExcludedCountries: checked
                    ? prev.rpnExcludedCountries.filter((x) => x !== c.id)
                    : [...prev.rpnExcludedCountries, c.id],
                }));
                showToast(`${c.name} ${checked ? 'included' : 'excluded'}`);
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm cursor-pointer"
              style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
            >
              <span>{c.name}</span>
              <span style={{ color: checked ? 'var(--accent)' : 'var(--text-secondary)' }}>
                {checked ? 'Excluded' : 'Included'}
              </span>
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
};

export const AboutScreen: React.FC = () => {
  const { state, pushRoute, setTourActive, setTourStep, showToast } = useApp();
  const openExternalSim = (label: string) => {
    showToast(`${label} (external link disabled in preview)`);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="About" subtitle={state.alpha ? 'Rethink α · UI Prototype' : 'Rethink · UI Prototype'} />
      <div className="rethink-scroll pb-24 pt-3 space-y-4">
        <div className="flex flex-col items-center py-4">
          <img src="/assets/ic_launcher.png" alt="Rethink" className="w-16 h-16 rounded-2xl mb-2.5" />
          <div className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            {state.alpha ? 'Rethink α' : 'Rethink'}
          </div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Interactive local preview · Apache-2.0 License
          </div>
        </div>

        <SettingsCard>
          <SettingsRow
            icon="ic_whats_new"
            title="Start guided tour"
            description="Walk through key Home and Configure controls"
            chevron
            onClick={() => {
              setTourStep(0);
              setTourActive(true);
            }}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_mail"
            title="Support"
            description="Simulated support center and diagnostic tips"
            chevron
            onClick={() => pushRoute({ name: 'support' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_about_key"
            title="Welcome screen"
            description="Re-open onboarding overview"
            chevron
            onClick={() => pushRoute({ name: 'welcome' })}
          />
        </SettingsCard>

        <GroupLabel>Project Links (Preview Only)</GroupLabel>
        <SettingsCard>
          <SettingsRow icon="ic_website" title="Website" description="rethinkdns.com" onClick={() => openExternalSim('Website')} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_github" title="Source Code" description="GitHub repository" onClick={() => openExternalSim('GitHub')} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_faq" title="FAQ" description="Common setup questions" onClick={() => openExternalSim('FAQ')} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_privacy_policy" title="Privacy Policy" description="Zero telemetry or external calls in preview" onClick={() => openExternalSim('Privacy Policy')} />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_terms_service" title="License" description="Apache License, Version 2.0 (celzero/rethink-app)" onClick={() => openExternalSim('Apache 2.0 License')} />
        </SettingsCard>
      </div>
    </div>
  );
};

export const WelcomeScreen: React.FC = () => {
  const { clearRoutes, startVpnFlow } = useApp();
  return (
    <div className="flex flex-col h-full justify-between px-6 py-10" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <img src="/assets/dolphin_waves.webp" alt="Welcome" className="w-40 h-40 object-contain mb-6" />
        <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Welcome to Rethink
        </div>
        <div className="text-sm mt-2 max-w-[300px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Encrypt DNS, inspect network traffic, block trackers, and route apps securely with an on-device firewall.
        </div>
      </div>
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => {
            clearRoutes();
            startVpnFlow();
          }}
          className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Get Started
        </button>
        <button
          type="button"
          onClick={clearRoutes}
          className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          Explore Home first
        </button>
      </div>
    </div>
  );
};

export const PauseScreen: React.FC = () => {
  const { state, resumeVpn, confirmStopVpn } = useApp();
  return (
    <div className="flex flex-col h-full items-center justify-center px-6 text-center" style={{ backgroundColor: 'var(--bg)' }}>
      <img src="/assets/dolphin_secure.webp" alt="Paused" className="w-32 h-32 object-contain mb-5 opacity-85" />
      <div className="text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>
        Protection Paused
      </div>
      <div className="font-mono-num text-5xl font-bold mb-2" style={{ color: 'var(--accent-warning)' }}>
        {formatCountdown(state.secondsRemaining ?? 900)}
      </div>
      <div className="text-xs max-w-[260px] mb-8" style={{ color: 'var(--text-secondary)' }}>
        Rethink will automatically resume when the countdown finishes.
      </div>
      <div className="w-full max-w-[260px] space-y-2.5">
        <button
          type="button"
          onClick={resumeVpn}
          className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Resume now
        </button>
        <button
          type="button"
          onClick={confirmStopVpn}
          className="w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--chip-negative-bg)', color: 'var(--accent-bad)' }}
        >
          Stop Rethink
        </button>
      </div>
    </div>
  );
};

export const AlertsScreen: React.FC = () => {
  const { state, popRoute } = useApp();
  const alerts = [
    ...(state.lockdown
      ? [{ title: 'Lockdown active', detail: 'Another app is enforcing block-without-VPN.' }]
      : []),
    ...(state.alwaysOn
      ? [{ title: 'Always-on VPN conflict', detail: 'Another VPN app is set as Always-on.' }]
      : []),
    ...(state.dns === 'timeout'
      ? [{ title: 'DNS timeouts detected', detail: 'Active resolver is not responding.' }]
      : []),
    ...(state.connectivity === 'offline'
      ? [{ title: 'Device offline', detail: 'No simulated network connection available.' }]
      : []),
  ];
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Alerts" subtitle={`${alerts.length} active`} onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        {alerts.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            No active alerts.
          </div>
        ) : (
          <SettingsCard>
            {alerts.map((a, i) => (
              <React.Fragment key={a.title}>
                {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <SettingsRow icon="ic_error_state" title={a.title} description={a.detail} />
              </React.Fragment>
            ))}
          </SettingsCard>
        )}
      </div>
    </div>
  );
};

export const AppLockScreen: React.FC = () => {
  const { state, popRoute, updateState, showToast } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="App Lock" subtitle="Biometric prompt (simulated)" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          <SettingsRow
            icon="ic_biometric"
            title="Require biometric unlock"
            description="Simulated device prompt — no biometric hardware accessed"
            trailing={
              <SettingsSwitch
                checked={state.preferences.biometrics}
                onChange={(next) => {
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, biometrics: next },
                  }));
                  showToast(next ? 'App lock enabled (simulated)' : 'App lock disabled');
                }}
              />
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const SupportScreen: React.FC = () => {
  const { popRoute, showToast } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Support" subtitle="Preview support information" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_mail"
            title="Email support"
            description="Disabled in local preview"
            onClick={() => showToast('External email disabled in preview')}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_faq"
            title="Troubleshooting guide"
            description="Check DNS, Always-on VPN, and firewall rules"
            onClick={() => showToast('Guide opened (simulated)')}
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const TcpProxyScreen: React.FC = () => {
  const { popRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="TCP Proxy" subtitle="Debug experimental view" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          <SettingsRow
            icon="ic_network_tunnel"
            title="TCP Proxy status"
            description="Inactive — local simulation stub only"
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const BubbleScreen: React.FC = () => {
  const { state, popRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Firewall Bubble" subtitle="Simulated floating overlay preview" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3">
        <SettingsCard>
          {state.apps.slice(0, 4).map((app, i) => (
            <React.Fragment key={app.id}>
              {i > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <div className="px-4 py-3 flex items-center gap-3">
                <AppAvatar name={app.name} size={32} />
                <span className="flex-1 text-sm" style={{ color: 'var(--text-primary)' }}>
                  {app.name}
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: app.wifi ? 'var(--accent-good)' : 'var(--accent-bad)' }}
                >
                  {app.wifi ? 'Allowed' : 'Blocked'}
                </span>
              </div>
            </React.Fragment>
          ))}
        </SettingsCard>
      </div>
    </div>
  );
};

export const RethinkBasicConfigScreen: React.FC = () => {
  const { popRoute, showToast } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Rethink DNS Basic" subtitle="Local blocklist selector" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <SettingsCard>
          <SettingsRow
            icon="ic_local_blocklist"
            title="Apply recommended lists"
            description="Select privacy and tracker blocklists locally"
            onClick={() => showToast('Applied recommended local lists (sim)')}
          />
        </SettingsCard>
      </div>
    </div>
  );
};

export const TourOverlay: React.FC = () => {
  const { tourActive, tourStep, setTourStep, setTourActive, selectRootTab } = useApp();
  if (!tourActive) return null;

  const steps = [
    { title: 'Home Dashboard', text: 'Check service uptime, DNS health, active proxies, and live 24h traffic charts here.', tab: 'home' as const },
    { title: 'Stats & Logs', text: 'Review allowed/blocked totals, top apps, and tap any log entry to inspect or allow a domain.', tab: 'stats' as const },
    { title: 'Configure', text: 'Manage DNS resolvers, blocklists, firewall rules, WireGuard profiles, and logging preferences.', tab: 'configure' as const },
  ];
  const current = steps[tourStep] ?? steps[0];

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4" style={{ backgroundColor: 'var(--scrim)' }}>
      <div
        className="w-full max-w-[420px] rounded-3xl p-5 space-y-3"
        style={{ backgroundColor: 'var(--surface-variant)', border: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            Step {tourStep + 1} of {steps.length}
          </span>
          <button
            type="button"
            onClick={() => setTourActive(false)}
            className="text-xs cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            Skip
          </button>
        </div>
        <div className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
          {current.title}
        </div>
        <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {current.text}
        </div>
        <div className="flex justify-end gap-2 pt-1">
          {tourStep < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                const next = tourStep + 1;
                setTourStep(next);
                selectRootTab(steps[next].tab);
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTourActive(false);
                selectRootTab('home');
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Finish
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
