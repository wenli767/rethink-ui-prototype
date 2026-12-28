import React, { useState } from 'react';
import dolphinHappyShieldImg from '../assets/dolphin_happy_shield.webp';
import dolphinHappyGlobeImg from '../assets/dolphin_happy_globe.webp';
import dolphinWavesImg from '../assets/dolphin_waves.webp';
import { useApp, useDraftGuard } from '../store/useAppState';
import type { LocationSettings, SsidRule } from "../types";
import { formatBytes, formatCountdown, formatUptime, rpnLocations } from '../store/scenarios';
import {
  AppTopBar,
  SettingsCard,
  GroupLabel,
  SettingsRow,
  SettingsSwitch,
  BottomSheet,
  AppAvatar,
} from '../components/Controls';
import { CountryFlagBadge } from '../components/AppBadge';
import { Icon } from '../components/Icon';

export const RethinkPlusScreen: React.FC<{ isRoot?: boolean }> = ({ isRoot = false }) => {
  const { popRoute, pushRoute, openOverlay, closeTopOverlay, state, showToast } = useApp();

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar
        title={state.alpha ? 'Rethink+ α' : 'Rethink+'}
        subtitle="Rethink Proxy Network (preview)"
        onBack={isRoot ? undefined : popRoute}
      />
      <div className="rethink-scroll pb-8 pt-3 space-y-4 px-3">
        <div
          className="rounded-3xl p-5 flex flex-col items-center text-center"
          style={{
            backgroundColor: 'var(--surface-container)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <img
            src={dolphinHappyShieldImg}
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
            onClick={() => pushRoute({ name: 'rpnRecovery' })}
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
            onClick={() =>
              openOverlay({
                type: 'dialog',
                title: 'Purchase Conflict',
                message:
                  'A simulated subscription conflict was detected between two sample accounts. Keep your current local plan or switch cleanly.',
                actions: [{ label: 'Keep current plan', variant: 'primary', onClick: closeTopOverlay }],
              })
            }
          />
        </SettingsCard>

        <div className="text-[length:var(--type-caption-size)] text-center" style={{ color: 'var(--text-secondary)' }}>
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

export const ServerSelectionScreen: React.FC<{ isRoot?: boolean }> = ({ isRoot = false }) => {
  const { state, popRoute, pushRoute, openOverlay, updateState, showToast } = useApp();
  const isExpired = state.subscription === 'expired';
  const [search, setSearch] = useState('');
  const starred = state.rpnFavorites ?? ['us'];
  const setStarred = (fn:(ids:string[])=>string[]) => updateState(prev=>({...prev,rpnFavorites:fn(prev.rpnFavorites ?? ['us'])}));
  const searchField = React.useRef<HTMLInputElement>(null);
  const locations = rpnLocations(state).filter(l=>l.id !== 'auto');
  const relayCount = locations.filter(l=>state.locationSettings?.[l.id]?.relay).length;
  const relayOn = locations.length > 0 && relayCount === locations.length;
  const toggleRelay = () => {
    if (isExpired) return;
    if (!state.rpnActive) return showToast('Stopped');
    if (!locations.length) return showToast('Select a location to enable relay');
    const apply = () => updateState(prev=>{
      const settings = {...prev.locationSettings};
      for (const l of locations) settings[l.id] = {...settings[l.id],relay:!relayOn};
      return {...prev,locationSettings:settings};
    });
    const auto = state.locationSettings?.auto;
    if (!relayOn && (auto?.mobileOnly || auto?.wifiOnly)) confirmAutomation(apply);
    else apply();
  };
  const confirmAutomation = useAutomationWarning();

  const filteredServers = state.servers.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || (s.city ?? '').toLowerCase().includes(q);
  });

  const sortedServers = [...filteredServers].sort((a, b) => a.name.localeCompare(b.name));
  const grouped = sortedServers.reduce<Record<string, typeof sortedServers>>((acc, srv) => {
    const letter = srv.name.charAt(0).toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(srv);
    return acc;
  }, {});

  const hourly = Array.from({length:24},()=>0);
  for (const event of state.history) {
    if (event.rpnServer && event.minutesAgo < 1440) hourly[23-Math.floor(event.minutesAgo/60)]++;
  }
  const peak = Math.max(1, ...hourly);
  const dots = Array.from({length:24*4}, (_,i)=>hourly[i%24]/peak > (3-Math.floor(i/24))/4);

  const activeServer = state.servers.find((s) => s.id === state.selectedServer);
  const rpnTotalEvents = state.history.filter((h) => !!h.rpnServer).length;

  return (
    <div className="flex flex-col h-full relative" style={{ backgroundColor: 'var(--bg)' }}>
      {!isRoot && <AppTopBar title="RPN" onBack={popRoute} />}
      <div className="flex-1 rethink-scroll pb-24 pt-3 space-y-3 px-3">
        {/* Green-tinted gradient activity card matching rpn-dashboard.webp */}
        <div
          className="rounded-[24px] mx-1 min-h-[164px] p-4 relative overflow-hidden flex flex-col justify-between"
          style={{
            background: isExpired
              ? 'linear-gradient(145deg, rgba(66, 30, 34, 0.92), rgba(24, 18, 20, 0.96))'
              : 'linear-gradient(145deg, rgba(20, 68, 48, 0.94), rgba(14, 30, 26, 0.98))',
            border: `1px solid ${isExpired ? 'rgba(245, 125, 146, 0.25)' : 'rgba(74, 222, 128, 0.22)'}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.18)',
                }}
              >
                <CountryFlagBadge code={activeServer?.id ?? 'mx'} size={28} rounded="circle" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[length:var(--type-row-size)] font-medium">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: isExpired
                        ? 'var(--accent-bad)'
                        : state.rpnActive
                        ? '#4ade80'
                        : 'var(--text-secondary)',
                    }}
                  />
                  <span style={{ color: isExpired ? 'var(--accent-bad)' : state.rpnActive ? '#4ade80' : '#ffffff' }}>
                    {isExpired ? 'Expired' : state.rpnActive ? 'Active' : 'Standby'}
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.68)' }}>
                    · {state.rpnActive ? formatUptime(state.uptimeSeconds) : 'Ready'}
                  </span>
                </div>
                <div className="text-[length:var(--type-caption-size)] truncate mt-0.5" style={{ color: 'rgba(255,255,255,0.62)' }}>
                  {activeServer?.name ?? 'Mexico'} · {activeServer?.city ?? 'Mexico City'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                aria-label="RPN account"
                onClick={() => pushRoute({ name: 'rpnManagePurchase' })}
                className="p-2 rounded-full cursor-pointer"
                style={{ color: 'rgba(255,255,255,0.85)' }}
              >
                <Icon name="ic_person" size={20} />
              </button>
              <button
                type="button"
                aria-label="Server settings"
                onClick={() => pushRoute({ name: 'rpnServerSettings' })}
                className="p-2 rounded-full cursor-pointer"
                style={{ color: 'rgba(255,255,255,0.85)' }}
              >
                <Icon name="ic_settings" size={20} />
              </button>
            </div>
          </div>

          <div className="mt-3">
            <div
              className="flex justify-between text-[length:var(--type-caption-size)] font-mono-num mb-2"
              style={{ color: 'rgba(255,255,255,0.58)' }}
            >
              <span>-24H</span>
              <span>-12H</span>
              <span>now</span>
            </div>
            {/* Dot matrix activity visual */}
            <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
              {dots.map((active, idx) => (
                <span
                  key={idx}
                  className="rounded-full"
                  style={{
                    width: 4,
                    height: 4,
                    backgroundColor:
                      active && state.rpnActive ? '#4ade80' : 'rgba(255,255,255,0.16)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {isExpired && (
          <div
            className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
            style={{ backgroundColor: 'var(--chip-negative-bg)', border: '1px solid var(--accent-bad)' }}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold" style={{ color: 'var(--accent-bad)' }}>
                Subscription expired
              </div>
              <div className="text-[length:var(--type-caption-size)]" style={{ color: 'var(--text-secondary)' }}>
                Renew to re-enable RPN locations
              </div>
            </div>
            <button
              type="button"
              onClick={() => pushRoute({ name: 'checkout', planId: 'monthly' })}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            >
              Renew
            </button>
          </div>
        )}

        {/* 4 equal outlined neutral dark shortcut tiles matching rpn-dashboard.webp */}
        <div className="grid grid-cols-4 gap-2">
          {[
            {
              label: 'Relay',
              sub: `${relayCount}/${locations.length}`,
              icon: 'ic_hop',
              onClick: toggleRelay,
            },
            {
              label: 'Bypass apps',
              sub: `${state.rpnBypassApps.length}/${state.apps.length}`,
              icon: 'ic_bypass',
              onClick: () => pushRoute({ name: 'rpnBypassApps' }),
            },
            {
              label: 'Stats',
              sub: String(rpnTotalEvents),
              icon: 'ic_statistics',
              onClick: () => { if (!isExpired) pushRoute({ name: 'rpnStats' }); },
            },
            {
              label: 'Connect',
              sub: state.rpnActive ? 'On' : 'Off',
              icon: 'ic_laptop',
              onClick: () => {
                if (isExpired) {
                  showToast('Renew subscription to connect');
                  return;
                }
                const next = !state.rpnActive;
                updateState((prev) => ({
                  ...prev,
                  rpnActive: next,
                  handshake: next ? 'recent' : prev.profiles.some((p) => p.enabled) ? 'recent' : 'none',
                }));
                showToast(next ? 'RPN connected (simulated)' : 'RPN disconnected');
              },
            },
          ].map((tile) => (
            <button
              key={tile.label}
              type="button"
              onClick={tile.onClick}
              className="flex flex-col items-center justify-center py-2.5 px-1 rounded-[16px] cursor-pointer active:opacity-75"
              style={{
                backgroundColor: 'var(--surface-container)',
                border: '1px solid var(--border)',
              }}
            >
              <div className="flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                <Icon name={tile.icon} size={15} color="var(--text-secondary)" />
                <span className="text-[length:var(--type-detail-size)] font-semibold font-mono-num">{tile.sub}</span>
              </div>
              <span
                className="text-[length:var(--type-caption-size)] font-normal mt-1 text-center leading-tight whitespace-nowrap"
                style={{ color: 'var(--text-secondary)' }}
              >
                {tile.label}
              </span>
            </button>
          ))}
        </div>

        {(state.rpnActive || state.subscription === 'valid') && (
          <div className="grid grid-cols-2 gap-3">
            {rpnLocations(state).map((location) => {
              const locSettings = state.locationSettings?.[location.id];
              const appCount = locSettings?.assignedApps?.length ?? 0;
              const isLocationActive = location.status === 'active';
              const isFailing = location.status === 'failing';
              return (
                <button
                  key={location.id}
                  type="button"
                  aria-label={`${location.name} ${location.status}`}
                  className="relative overflow-hidden rounded-[22px] p-3.5 text-left min-h-[154px] flex flex-col justify-between cursor-pointer active:opacity-85"
                  style={{
                    backgroundColor: 'var(--surface-container)',
                    border: '1px solid var(--border-subtle)',
                  }}
                  onClick={() => pushRoute({ name: 'rpnConfigDetail', serverId: location.id })}
                >
                  {/* Large bottom-right clipped flag watermark */}
                  <div
                    className="pointer-events-none absolute -right-2 -bottom-2 rotate-[-14deg]"
                    aria-hidden="true"
                  >
                    <CountryFlagBadge code={location.id} size={64} rounded="rect" opacity={0.22} />
                  </div>

                  <div className="relative z-10 flex items-start justify-between gap-1.5">
                    <span className="text-[length:var(--type-primary-action-size)] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {location.name}
                    </span>
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        border: '1px solid var(--border)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Icon name={isLocationActive ? 'ic_cross' : 'ic_refresh_white'} size={13} />
                    </span>
                  </div>

                  <div className="relative z-10 flex items-center gap-1.5 mt-1">
                    <span
                      className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isLocationActive
                          ? '#4ade80'
                          : isFailing
                          ? 'var(--accent-bad)'
                          : 'var(--accent-warning)',
                        color: '#0e1418',
                      }}
                    >
                      <Icon name={isFailing ? 'ic_cross' : 'ic_check'} size={9} />
                    </span>
                    <span
                      className="text-[length:var(--type-detail-size)] capitalize font-medium"
                      style={{
                        color: isLocationActive
                          ? '#4ade80'
                          : isFailing
                          ? 'var(--accent-bad)'
                          : 'var(--accent-warning)',
                      }}
                    >
                      {location.status}
                    </span>
                    <span className="text-[length:var(--type-caption-size)] font-mono-num truncate" style={{ color: 'var(--text-secondary)' }}>
                      {location.id}.example
                    </span>
                  </div>

                  <div className="relative z-10 flex flex-col items-start gap-1.5 mt-2.5">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[length:var(--type-caption-size)]"
                      style={{
                        border: '1px solid var(--border)',
                        backgroundColor: 'rgba(0,0,0,0.22)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Apps · {locSettings?.catchAll ? 'All' : appCount} <span style={{ opacity: 0.7 }}>›</span>
                    </span>
                    <span
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-[length:var(--type-caption-size)]"
                      style={{
                        border: '1px solid var(--border)',
                        backgroundColor: 'rgba(0,0,0,0.22)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Relay · {locSettings?.relay ? 'On' : 'Off'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {/* Half-width stacked dashed Add location card matching rpn-dashboard.webp */}
        <button
          type="button"
          disabled={isExpired}
          onClick={() => {
            searchField.current?.scrollIntoView({block:'start'});
            searchField.current?.focus();
          }}
          className="py-5 px-4 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer active:opacity-80"
          style={{
            width: '48%',
            border: '1.5px dashed var(--border)',
            color: 'var(--text-primary)',
            backgroundColor: 'transparent',
          }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ border: '1.5px solid var(--text-secondary)', color: 'var(--text-secondary)' }}
          >
            <Icon name="ic_add" size={18} />
          </span>
          <span className="text-[length:var(--type-row-size)] font-medium">Add location</span>
        </button>

        {/* Pill search bar with filter circle */}
        <div className="flex items-center gap-2">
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
              ref={searchField}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search countries or location..."
              className="flex-1 min-w-0 bg-transparent text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
          <button
            type="button"
            aria-label="Auto-exclude countries"
            onClick={() => openOverlay({ type: 'autoExcludeCountriesSheet' })}
            className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--surface-container)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Icon name="ic_filter" size={18} />
          </button>
        </div>

        <div className="px-1 pt-2 flex items-center justify-between">
          <span className="text-[length:var(--type-page-size)] font-bold" style={{ color: 'var(--text-primary)' }}>
            {sortedServers.length} locations
          </span>
        </div>

        {/* Alphabetical location rows */}
        {Object.entries(grouped).map(([letter, list]) => (
          <div key={letter} className="space-y-1.5">
            <div className="px-1 pt-1 text-[length:var(--type-row-size)] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {letter}
            </div>
            <div className="flex flex-col gap-2">
              {list.map((srv) => {
                const selected = state.selectedServer === srv.id;
                const isStar = starred.includes(srv.id);
                return (
                  <div
                    key={srv.id}
                    className="flex items-center gap-3 px-3.5 py-3 rounded-2xl"
                    style={{
                      backgroundColor: 'var(--surface-container)',
                      border: `1px solid ${selected ? 'var(--accent)' : 'transparent'}`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (isExpired) return;
                        updateState((prev) => ({ ...prev, selectedServer: srv.id }));
                        showToast(`Selected server: ${srv.name}`);
                      }}
                      className="w-10 h-10 rounded-full flex flex-col items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--chip-bg-highlight)' : 'var(--surface-variant)',
                      }}
                    >
                      <CountryFlagBadge code={srv.id} size={18} rounded="circle" />
                      <span className="text-[9px] font-bold leading-none mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {srv.id.toUpperCase()}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => pushRoute({ name: 'rpnConfigDetail', serverId: srv.id })}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-[length:var(--type-title-size)] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {srv.name}
                      </div>
                      <div className="text-[length:var(--type-detail-size)] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {srv.city ?? 'Region'} · {srv.latencyMs ?? 40} ms
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Favorite ${srv.name}`}
                      onClick={() =>
                        setStarred((prev) =>
                          prev.includes(srv.id) ? prev.filter((x) => x !== srv.id) : [...prev, srv.id]
                        )
                      }
                      className="p-1.5 cursor-pointer"
                      style={{ color: isStar ? '#ECC062' : 'var(--text-secondary)' }}
                    >
                      <Icon name={isStar ? 'ic_star_filled' : 'ic_star_outline'} size={20} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Configure ${srv.name}`}
                      onClick={() => pushRoute({ name: 'rpnConfigDetail', serverId: srv.id })}
                      className="p-1 cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Icon name="ic_expand_more_24" size={20} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Floating pink rounded-square stop FAB with white circle + pink square inside */}
      <button
        type="button"
        aria-label={state.rpnActive ? 'Stop RPN' : 'Start RPN'}
        onClick={() => {
          const next = !state.rpnActive;
          updateState((prev) => ({ ...prev, rpnActive: next }));
          showToast(next ? 'RPN started (simulated)' : 'RPN stopped');
        }}
        className="absolute right-4 bottom-5 w-14 h-14 rounded-[18px] flex items-center justify-center shadow-lg cursor-pointer active:opacity-85"
        style={{ backgroundColor: '#f57d92' }}
      >
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center"
          style={{ backgroundColor: '#ffffff' }}
        >
          <span
            className="block rounded-[2px]"
            style={{ width: 10, height: 10, backgroundColor: '#f57d92' }}
          />
        </span>
      </button>
    </div>
  );
};

export const RpnServerSettingsScreen: React.FC = () => {
  const { popRoute, openOverlay, pushRoute } = useApp();
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="RPN Server Settings" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-3 px-3">
        <SettingsCard>
          <SettingsRow
            icon="ic_filter"
            title="Auto-exclude countries"
            description="Skip specific regions when auto-selecting relays"
            chevron
            onClick={() => openOverlay({ type: 'autoExcludeCountriesSheet' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_timer"
            title="Server order history"
            description="Inspect simulated region allocation logs"
            chevron
            onClick={() => pushRoute({ name: 'serverOrderHistory' })}
          />
          <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <SettingsRow
            icon="ic_backup_restore"
            title="Recover subscription key"
            description="Restore an existing simulated Rethink+ plan"
            chevron
            onClick={() => pushRoute({ name: 'rpnRecovery' })}
          />
        </SettingsCard>
      </div>
    </div>
  );
};

function useAutomationWarning() {
  const {openOverlay,closeTopOverlay} = useApp();
  return (apply:()=>void) => openOverlay({
    type:'dialog',title:'Automation warning',
    message:'Since all other active locations will be relayed through Auto, its automation will be applied to all other locations. Do you want to proceed?',
    actions:[{label:'Cancel',onClick:closeTopOverlay},{label:'Proceed',variant:'primary',onClick:()=>{ closeTopOverlay(); apply(); }}],
  });
}

export const RpnStatsScreen: React.FC = () => {
  const { state, popRoute, pushRoute } = useApp();
  const recent = state.history.filter(
    (h) => h.rpnServer && h.minutesAgo < 1440 && h.kind === 'connection'
  );
  const apps = state.apps
    .map((app) => ({ app, count: recent.filter((h) => h.app === app.id).length }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Stats" subtitle="Last 24 hours" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 px-4 space-y-4">
        <div
          className="rounded-2xl p-4 space-y-3"
          style={{ backgroundColor: 'var(--surface-container)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex justify-between text-base font-mono-num">
            <span>↓ {formatBytes(recent.reduce((total, h) => total + h.download, 0))}</span>
            <span>↑ {formatBytes(recent.reduce((total, h) => total + h.upload, 0))}</span>
          </div>
          <div style={{ height: 1, backgroundColor: 'var(--divider)' }} />
          <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span>{recent.length} Connections</span>
            <span>{recent.filter((h) => h.decision === 'blocked').length} Blocked</span>
            <span>{apps.length} Apps</span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-medium px-1" style={{ color: 'var(--text-secondary)' }}>
            Top apps · last 24h
          </h3>
          {apps.length > 0 ? (
            <SettingsCard>
              {apps.slice(0, 5).map(({ app, count }, idx) => (
                <React.Fragment key={app.id}>
                  {idx > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                  <div className="px-4 py-3 flex gap-3 items-center text-sm">
                    <AppAvatar name={app.name} size={30} />
                    <span className="flex-1 truncate" style={{ color: 'var(--text-primary)' }}>
                      {app.name}
                    </span>
                    <span className="font-mono-num text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {count} conns
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </SettingsCard>
          ) : (
            <div
              className="rounded-2xl p-5 text-sm text-center"
              style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-secondary)' }}
            >
              No connections have gone through selected servers in the last 24 hours.
            </div>
          )}
        </div>

        <button
          type="button"
          className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)' }}
          onClick={() =>
            pushRoute({
              name: 'networkLogs',
              rpnServer: '*',
              minAgoEnd: 1440,
              windowLabel: '24h',
            })
          }
        >
          View connection logs
        </button>
      </div>
    </div>
  );
};

export const RpnSsidsScreen: React.FC<{ serverId: string }> = ({ serverId }) => {
  const { state, dataEpoch, popRoute, updateState, openOverlay, closeTopOverlay, showToast } = useApp();
  const srv = state.servers.find((s) => s.id === serverId);
  const currentRules = state.locationSettings?.[serverId]?.ssids ?? [];
  const currentSig = JSON.stringify(currentRules);

  const [baseEpoch, setBaseEpoch] = useState(dataEpoch);
  const [baseSig, setBaseSig] = useState(currentSig);
  const [entries, setEntries] = useState<SsidRule[]>(currentRules);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [name, setName] = useState('');
  const [equal, setEqual] = useState(true);
  const [exact, setExact] = useState(true);

  const isDirty = JSON.stringify(entries) !== baseSig;

  const openAddSheet = () => {
    setName('');
    setEqual(true);
    setExact(true);
    setAddSheetOpen(true);
  };

  const closeAddSheet = () => {
    setAddSheetOpen(false);
    setName('');
  };

  const confirmBack = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    if (!isDirty) {
      proceed();
      return;
    }
    openOverlay({
      type: 'dialog',
      title: 'Unsaved SSID changes',
      message: 'You have unsaved Wi-Fi identifier changes. Discard them and go back?',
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

  useDraftGuard(isDirty, confirmBack);

  const reloadLatest = () => {
    setBaseEpoch(dataEpoch);
    setBaseSig(currentSig);
    setEntries(currentRules);
    setAddSheetOpen(false);
    setName('');
    closeTopOverlay();
    showToast('Reloaded latest SSID rules');
  };

  const commitSave = () => {
    updateState((prev) => {
      if (!prev.servers.some((s) => s.id === serverId)) return prev;
      return {
        ...prev,
        locationSettings: {
          ...prev.locationSettings,
          [serverId]: { ...prev.locationSettings?.[serverId], ssids: entries },
        },
      };
    });
    showToast('Saved Wi-Fi identifiers');
    popRoute();
  };

  const handleSave = () => {
    if (!srv) {
      showToast('Server no longer exists');
      popRoute();
      return;
    }
    if (dataEpoch !== baseEpoch || currentSig !== baseSig) {
      openOverlay({
        type: 'dialog',
        title: 'SSID list changed',
        message: 'This location’s Wi-Fi identifiers changed while you were editing. Reload the latest list or overwrite with your changes?',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          { label: 'Reload latest', variant: 'neutral', onClick: reloadLatest },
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

  const add = () => {
    const value = name.trim();
    if (!value) {
      showToast('SSID name cannot be empty');
      return;
    }
    if (entries.some((item) => item.name.toLowerCase() === value.toLowerCase())) {
      showToast('SSID already exists in the list');
      return;
    }
    setEntries((prev) => [...prev, { name: value, equal, exact }]);
    setName('');
    setAddSheetOpen(false);
  };

  const remove = (item: SsidRule) => {
    openOverlay({
      type: 'dialog',
      title: 'Delete SSID',
      message: `Delete "${item.name}"?`,
      actions: [
        { label: 'Cancel', variant: 'neutral', onClick: closeTopOverlay },
        {
          label: 'Delete',
          variant: 'danger',
          onClick: () => {
            setEntries((items) => items.filter((rule) => rule !== item));
            closeTopOverlay();
          },
        },
      ],
    });
  };

  if (!srv) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="Wi-Fi identifiers" onBack={popRoute} />
        <div className="p-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          This RPN location is no longer available.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={`Wi-Fi identifiers · ${srv.name}`} onBack={confirmBack} />
      <div className="flex-1 rethink-scroll pb-8 pt-3 px-4 space-y-4 text-sm">
        <button
          type="button"
          className="w-full py-3 rounded-full font-semibold flex items-center justify-center gap-2 cursor-pointer active:opacity-80 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{ backgroundColor: 'var(--chip-bg-highlight)', color: 'var(--accent)' }}
          onClick={openAddSheet}
        >
          <Icon name="ic_add" size={18} />
          Add SSID
        </button>

        <SettingsCard>
          {entries.length === 0 ? (
            <div className="px-4 py-5 text-sm text-center" style={{ color: 'var(--text-secondary)' }}>
              No SSID rules configured. Matches all Wi-Fi networks.
            </div>
          ) : (
            entries.map((item, idx) => (
              <React.Fragment key={item.name}>
                {idx > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
                <div className="flex items-center gap-2 px-4 py-3">
                  <div className="flex-1 min-w-0 truncate">
                    <div style={{ color: 'var(--text-primary)' }}>{item.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {item.equal ? 'Enable' : 'Disable'} · {item.exact ? 'Matches exactly' : 'Matches partially'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="p-2.5 rounded-full cursor-pointer"
                    onClick={() => remove(item)}
                    aria-label={'Delete ' + item.name}
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Icon name="ic_delete" size={20} />
                  </button>
                </div>
              </React.Fragment>
            ))
          )}
        </SettingsCard>

        <div className="flex gap-3 justify-end pt-1">
          <button
            type="button"
            className="px-5 py-2.5 rounded-full text-sm font-medium cursor-pointer"
            style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
            onClick={() => confirmBack()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>

      {addSheetOpen && (
        <BottomSheet title="Add SSID" onClose={closeAddSheet}>
          <form
            className="space-y-4 text-sm"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input
              value={name}
              maxLength={32}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter Wi-Fi identifier (SSID)"
              aria-label="Wi-Fi identifier (SSID)"
              className="rounded-xl w-full p-3 outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              style={{
                backgroundColor: 'var(--bg)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <label className="flex items-center justify-between gap-3">
              <span style={{ color: 'var(--text-primary)' }}>Action</span>
              <select
                className="rounded-lg px-2.5 py-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                value={equal ? 'enable' : 'disable'}
                onChange={(e) => setEqual(e.target.value === 'enable')}
              >
                <option value="enable">Enable</option>
                <option value="disable">Disable</option>
              </select>
            </label>
            <label className="flex items-center justify-between gap-3">
              <span style={{ color: 'var(--text-primary)' }}>Match Type</span>
              <select
                className="rounded-lg px-2.5 py-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
                value={exact ? 'exact' : 'partial'}
                onChange={(e) => setExact(e.target.value === 'exact')}
              >
                <option value="exact">Matches exactly</option>
                <option value="partial">Matches partially</option>
              </select>
            </label>
            <div className="flex gap-3 justify-end pt-1">
              <button
                type="button"
                className="px-5 py-2.5 rounded-full text-sm font-medium cursor-pointer"
                style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                onClick={closeAddSheet}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
              >
                Add SSID
              </button>
            </div>
          </form>
        </BottomSheet>
      )}
    </div>
  );
};

export const RpnConfigDetailScreen: React.FC<{ serverId: string }> = ({serverId}) => {
  const {state,popRoute,pushRoute,updateState,showToast}=useApp();
  const confirmAutomation=useAutomationWarning();
  const srv=state.servers.find(s=>s.id===serverId);
  if (!srv) {
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
        <AppTopBar title="Server Details" onBack={popRoute} />
        <div className="p-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          This RPN location is no longer available.
        </div>
      </div>
    );
  }
  const settings=state.locationSettings?.[serverId] ?? {};
  const change=(patch:LocationSettings)=>updateState(prev=>({...prev,locationSettings:{
    ...prev.locationSettings,[serverId]:{...prev.locationSettings?.[serverId],...patch},
  }}));
  const events=state.history.filter(h=>h.rpnServer===serverId && h.kind==='connection');
  const status=rpnLocations(state).find(l=>l.id===serverId)?.status ?? 'stopped';
  const count=settings.assignedApps?.length ?? 0;
  const row=(key:'relay'|'lockdown'|'catchAll'|'mobileOnly'|'wifiOnly',label:string,title:string,description:string)=>{
    const checked=!!settings[key];
    const toggle=()=>{
      const apply=()=>{
        change({[key]:!checked});
        if (key==='catchAll' || key==='lockdown') showToast((key==='catchAll'?'Catch all':'Lockdown')+' mode '+(checked?'disabled':'enabled'));
      };
      const auto=state.locationSettings?.auto;
      const warn=key==='relay' ? (auto?.mobileOnly || auto?.wifiOnly) :
        (key==='wifiOnly'||key==='mobileOnly') && serverId==='auto' && Object.values(state.locationSettings ?? {}).some(s=>s.relay);
      if (!checked && warn) confirmAutomation(apply);
      else apply();
    };
    return <div className="flex gap-4 items-center py-4">
      <button onClick={toggle} className="text-left flex-1">
        <div className="text-[length:var(--type-primary-action-size)] font-semibold">{title}</div>
        <div className="text-[length:var(--type-title-size)] leading-[1.18] mt-1 text-[var(--text-secondary)]">{description}</div>
      </button>
      <SettingsSwitch checked={checked} ariaLabel={label} onChange={toggle}/>
    </div>;
  };
  const totalRx = events.reduce((v, h) => v + h.download, 0);
  const totalTx = events.reduce((v, h) => v + h.upload, 0);
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Pinned green flag hero header matching rpn-location.webp */}
      <header
        className="relative overflow-hidden shrink-0 px-5 pt-4 pb-3"
        style={{
          background: 'linear-gradient(160deg, rgba(16, 62, 44, 0.96), rgba(14, 32, 26, 0.98))',
          borderBottom: '1px solid rgba(74, 222, 128, 0.2)',
        }}
      >
        <div className="pointer-events-none absolute -right-4 top-0 rotate-[-10deg]" aria-hidden="true">
          <CountryFlagBadge code={srv.id} size={96} rounded="rect" opacity={0.18} />
        </div>
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              aria-label="Back"
              onClick={popRoute}
              className="size-12 -ml-3 shrink-0 flex items-center justify-center rounded-full cursor-pointer active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
              style={{ color: '#ffffff' }}
            >
              <span className="inline-flex rtl:-scale-x-100">
                <Icon name="ic_arrow_back" size={22} color="#ffffff" />
              </span>
            </button>
            <div className="min-w-0">
              <div className="text-[24px] font-medium leading-tight text-white truncate">{srv.name}</div>
              <div className="text-[length:var(--type-detail-size)] uppercase tracking-wider text-white/75 mt-0.5 truncate">
                {srv.city ?? srv.id}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => showToast(`Refreshed ${srv.name} status`)}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-white flex items-center gap-1.5 shrink-0 cursor-pointer active:opacity-80"
            style={{ backgroundColor: 'rgba(0,0,0,0.48)', border: '1px solid rgba(255,255,255,0.18)' }}
          >
            <Icon name="ic_refresh_white" size={14} />
            <span>Refresh</span>
          </button>
        </div>
      </header>
      <div className="flex-1 rethink-scroll pb-10 space-y-5">
        <div
          className="flex items-center justify-between gap-2 px-5 py-3"
          style={{
            background: 'linear-gradient(180deg, rgba(14, 32, 26, 0.92), rgba(14, 32, 26, 0.6))',
            borderBottom: '1px solid rgba(74, 222, 128, 0.14)',
          }}
        >
          <div className="text-[length:var(--type-detail-size)] font-mono-num text-white/80 truncate">
            {srv.id}-wg.example:51820
          </div>
          <span
            className="px-3 py-1 rounded-full text-[length:var(--type-caption-size)] font-mono-num text-white shrink-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.48)', border: '1px solid rgba(255,255,255,0.14)' }}
          >
            10 Gbps · 11%
          </span>
        </div>

        <div className="px-4 space-y-5">
          {/* Status + Exit IP card */}
          <div className="bg-[var(--surface-container)] p-4 rounded-[20px] space-y-3.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-medium">
                <span
                  className="capitalize"
                  style={{
                    color:
                      status === 'active'
                        ? '#4ade80'
                        : status === 'failing'
                        ? 'var(--accent-bad)'
                        : 'var(--text-primary)',
                  }}
                >
                  {status}
                </span>{' '}
                <span className="text-[var(--text-secondary)]">· 4 hr. ago</span>
              </span>
              <span className="font-mono-num text-xs text-[var(--text-primary)]">
                {formatBytes(totalRx)} <span style={{ color: 'var(--accent-bad)', fontSize: 'var(--type-caption-size)' }}>▼</span>{' '}
                {formatBytes(totalTx)} <span style={{ color: 'var(--accent-bad)', fontSize: 'var(--type-caption-size)' }}>▲</span>
              </span>
            </div>
            <div style={{ height: 1, backgroundColor: 'var(--divider)' }} />
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Connected · {events.length} connections</span>
              <span>TTL · 10 min. ago</span>
            </div>
            <div style={{ height: 1, backgroundColor: 'var(--divider)' }} />
            <div>
              <div className="text-xs text-[var(--text-secondary)]">Exit IP</div>
              <div className="text-sm font-mono-num mt-0.5 text-[var(--text-primary)]">192.0.2.1</div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {srv.ipVersion} · {srv.latencyMs ?? 45} ms · Example ASN
              </div>
            </div>
          </div>

          <section className="bg-[var(--surface-container)] p-4 rounded-[20px]">
            <h2 className="type-section">Actions</h2>
            <div className="pt-3 pb-1 flex flex-wrap gap-3">
              <button
                type="button"
                className="flex gap-2 items-center px-4 py-2.5 rounded-full bg-[#11342a] text-[var(--accent)] text-sm cursor-pointer"
                onClick={() => pushRoute({ name: 'wgIncludeApps', profileId: 'rpn:' + serverId })}
              >
                <Icon name="ic_app_info_accent" size={18} />
                {settings.catchAll ? 'All Apps' : count ? `Apps (${count})` : 'Apps…'} ›
              </button>
              <button
                type="button"
                className="flex gap-2 items-center px-4 py-2.5 rounded-full bg-[#11342a] text-[var(--accent)] text-sm cursor-pointer"
                onClick={() => pushRoute({ name: 'networkLogs', rpnServer: serverId })}
              >
                <Icon name="ic_logs_accent" size={18} />
                Logs ›
              </button>
            </div>
          </section>

          <section className="bg-[var(--surface-container)] p-4 rounded-[20px]">
            <h2 className="type-section">Advanced</h2>
            {serverId !== 'auto' &&
              row(
                'relay',
                'Relay',
                'Relay 🐇',
                'Relay this client through an automatically selected server. This adds an extra hop to your connection and may increase latency or reduce speed.'
              )}
            {row(
              'lockdown',
              'Lockdown',
              'Lockdown 🔒',
              'Selected apps will only be routed through this WireGuard VPN, regardless of whether the VPN is active or disabled.'
            )}
            {row(
              'catchAll',
              'Always-on',
              'Always-on ⚡',
              'All connections and apps not routed by other WireGuard VPNs will be routed by this one.'
            )}
          </section>

          <section className="bg-[var(--surface-container)] p-4 rounded-[20px]">
            <h2 className="type-section">Automation</h2>
            {row('mobileOnly', 'Mobile only', 'Mobile only (experimental) 📱', 'Use this WireGuard VPN over mobile data.')}
            {row(
              'wifiOnly',
              'Wi-Fi only',
              'Wi-Fi only (experimental) 🆔',
              'Enable this WireGuard VPN only when connected to Wi-Fi or to one of the specified WiFi identifiers (SSIDs).'
            )}
            {settings.wifiOnly && (
              <button
                type="button"
                aria-label="Edit SSIDs"
                className="flex items-center justify-between border border-[var(--border)] w-full p-3.5 rounded-2xl text-sm mt-1 cursor-pointer"
                onClick={() => pushRoute({ name: 'rpnSsids', serverId })}
              >
                <span className="truncate">
                  {settings.ssids?.map((s) => `${s.name} (${s.exact ? 'exact' : 'partial'})`).join(', ') || '(All SSIDs)'}
                </span>
                <Icon name="ic_edit_icon" size={20} />
              </button>
            )}
          </section>

          <div className="flex flex-col items-center pt-2 pb-2">
            <img src={dolphinHappyGlobeImg} alt="Rethink dolphin" className="w-16 h-16 object-contain opacity-95" />
            <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Leave only ripples.
            </div>
          </div>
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

export const RpnManagePurchaseScreen: React.FC<{purchase?: boolean}> = ({purchase = false}) => {
  const { state, popRoute, pushRoute, showToast } = useApp();
  const isValid = state.subscription === 'valid';
  const isCancelled = isValid && state.subscriptionCancelled !== false;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title={purchase ? 'Manage Purchase' : 'RPN Account'} onBack={popRoute} />
      <div className="rethink-scroll pb-8 px-4 pt-3">
        {/* Green gradient CURRENT PLAN card matching rpn-account.webp & rpn-purchase.webp */}
        <div
          className="mx-1 min-h-[208px] rounded-[24px] p-6 flex flex-col justify-between"
          style={{
            background: isValid
              ? 'linear-gradient(145deg, rgba(22, 76, 52, 0.94), rgba(14, 34, 28, 0.96))'
              : 'linear-gradient(145deg, rgba(46, 36, 40, 0.94), rgba(24, 26, 30, 0.96))',
            border: `1px solid ${isValid ? 'rgba(74, 222, 128, 0.28)' : 'var(--border-subtle)'}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[length:var(--type-detail-size)] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'rgba(255,255,255,0.72)' }}
            >
              CURRENT PLAN
            </span>
            <span
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[length:var(--type-row-size)] font-semibold"
              style={{
                backgroundColor: 'rgba(0,0,0,0.22)',
                border: '1px solid rgba(255,255,255,0.22)',
                color: isValid && !isCancelled ? '#4ade80' : '#f57d92',
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: isValid ? '#4ade80' : '#f57d92' }}
              />
              {isCancelled ? 'Cancelled' : isValid ? 'Active' : state.subscription === 'expired' ? 'Expired' : 'Inactive'}
            </span>
          </div>

          <div className="text-[33px] font-light leading-tight tracking-tight mt-3" style={{ color: '#ffffff' }}>
            {isValid ? 'Standard.tier' : state.subscription === 'expired' ? 'Expired Plan' : 'No active plan'}
          </div>

          <div className="mt-3 space-y-1">
            <div className="text-[length:var(--type-row-size)]" style={{ color: 'rgba(255,255,255,0.82)' }}>
              {isValid ? 'Purchased Dec 26, 2026' : 'Activate a simulated plan to test RPN.'}
            </div>
            {isValid && (
              <div className="text-[length:var(--type-detail-size)] font-mono-num" style={{ color: 'rgba(255,255,255,0.6)' }}>
                ref · example-01
              </div>
            )}
          </div>
        </div>

        {!purchase && (
          <div className="mt-5">
            <SettingsCard marginHorizontal={4}>
              <button
                type="button"
                disabled={!isValid}
                onClick={() => pushRoute({ name: 'pingTest' })}
                className="w-full px-4 py-3.5 flex items-center gap-3 text-left cursor-pointer active:opacity-80"
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(74, 222, 128, 0.14)', color: '#4ade80' }}
                >
                  <Icon name="ic_rethink_plus_sparkle" size={19} color="#4ade80" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[length:var(--type-primary-action-size)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Run test
                  </div>
                  <div className="text-[length:var(--type-row-size)] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Test your connection to RPN proxies.
                  </div>
                </div>
                <Icon name="ic_right_arrow_white" size={18} color="var(--text-secondary)" />
              </button>
            </SettingsCard>
          </div>
        )}

        <h2 className="mx-1 mt-6 mb-2.5 text-[length:var(--type-caption-size)] tracking-[0.14em] text-[var(--text-secondary)] font-semibold">
          PLAN DETAILS
        </h2>
        <SettingsCard marginHorizontal={4}>
          {(purchase
            ? [
                {
                  icon: 'ic_rethink_plus_sparkle',
                  title: 'Order History',
                  description: 'View historical orders.',
                  onClick: () => pushRoute({ name: 'serverOrderHistory' }),
                },
                {
                  icon: 'ic_rethink_plus_sparkle',
                  title: 'Resubscribe',
                  description: 'Resume automatic renewal or extend your RPN access.',
                  onClick: () => pushRoute({ name: 'checkout' }),
                },
                ...(state.channel === 'play'
                  ? [
                      {
                        icon: 'ic_rethink_plus_sparkle',
                        title: 'Manage on Google Play',
                        description: 'Payment method, receipts, renewal.',
                        onClick: () => showToast('Simulated Play subscription settings'),
                      },
                    ]
                  : []),
              ]
            : [
                {
                  icon: 'ic_rethink_plus_sparkle',
                  title: 'Manage Purchase',
                  description: 'Plan, orders, cancel.',
                  onClick: () => pushRoute({ name: 'rpnPurchase' }),
                },
                {
                  icon: 'ic_backup_restore',
                  title: 'Restore Defaults',
                  description: 'This usually completes in a few seconds. Keep your internet connection active.',
                  onClick: () => pushRoute({ name: 'rpnRecovery' }),
                },
              ]
          ).map((row, idx) => (
            <React.Fragment key={row.title}>
              {idx > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <button
                type="button"
                onClick={row.onClick}
                className="w-full px-4 py-3.5 flex items-center gap-3 text-left cursor-pointer active:opacity-80"
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(74, 222, 128, 0.14)', color: '#4ade80' }}
                >
                  <Icon name={row.icon} size={19} color="#4ade80" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[length:var(--type-primary-action-size)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {row.title}
                  </div>
                  <div className="text-[length:var(--type-row-size)] mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    {row.description}
                  </div>
                </div>
                <Icon name="ic_right_arrow_white" size={18} color="var(--text-secondary)" />
              </button>
            </React.Fragment>
          ))}
        </SettingsCard>

        <h2 className="mx-1 mt-6 mb-2.5 text-[length:var(--type-caption-size)] tracking-[0.14em] text-[var(--text-secondary)] font-semibold">
          CONTACT
        </h2>
        <SettingsCard marginHorizontal={4}>
          <button
            type="button"
            onClick={() => pushRoute({ name: 'support' })}
            className="w-full px-4 py-3.5 flex items-center gap-3 text-left cursor-pointer active:opacity-80"
          >
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(74, 222, 128, 0.14)', color: '#4ade80' }}
            >
              <Icon name="ic_info" size={19} color="#4ade80" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[length:var(--type-primary-action-size)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                Contact Support
              </div>
              <div className="text-[length:var(--type-row-size)] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Report an issue with RPN.
              </div>
            </div>
            <Icon name="ic_right_arrow_white" size={18} color="var(--text-secondary)" />
          </button>
        </SettingsCard>

        <div className="flex flex-col items-center pt-6 pb-4">
          <img
            src={dolphinHappyGlobeImg}
            alt="Rethink dolphin"
            className="w-14 h-14 object-contain opacity-95"
          />
          <div className="text-[length:var(--type-detail-size)] mt-1.5" style={{ color: 'var(--text-secondary)' }}>
            {purchase ? 'Leave only ripples.' : 'Hop. Skip. Swim.'}
          </div>
        </div>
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
  const { popRoute, completeRpnActivation, showToast } = useApp();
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
            completeRpnActivation({
              subscription: 'valid',
              subscriptionCancelled: false,
              rpnActive: true,
              handshake: 'recent',
            });
            showToast(`Activated simulated ${selected} plan`);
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

export const RpnRecoveryScreen: React.FC = () => {
  const { popRoute, completeRpnActivation, openOverlay, closeTopOverlay, showToast } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const isDirty = code.trim().length > 0;

  const confirmBack = (onProceed?: () => void) => {
    const proceed = typeof onProceed === 'function' ? onProceed : popRoute;
    if (!isDirty) {
      proceed();
      return;
    }
    openOverlay({
      type: 'dialog',
      title: 'Discard recovery token?',
      message: 'You entered a sample token that has not been submitted. Discard it and go back?',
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

  useDraftGuard(isDirty, confirmBack);

  const submit = () => {
    if (!code.trim()) {
      setError('Enter a sample recovery token before restoring.');
      showToast('Enter a sample recovery token');
      return;
    }
    setError('');
    setCode('');
    completeRpnActivation({ subscription: 'valid', subscriptionCancelled: false });
    showToast('Simulated purchase restored');
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Restore Purchase" subtitle="Simulated local recovery" onBack={confirmBack} />
      <div className="rethink-scroll pb-8 pt-4 px-4 space-y-4">
        <div
          className="rounded-2xl p-4 space-y-3"
          style={{ backgroundColor: 'var(--surface-container)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Enter any sample recovery token to simulate restoring an active Rethink+ plan. Sample tokens are never saved to history or sent anywhere.
          </div>
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError('');
            }}
            placeholder="SIM-RECOVERY-KEY"
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none font-mono-num"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}
          />
          {error && (
            <div className="text-xs" style={{ color: 'var(--accent-bad)' }}>
              {error}
            </div>
          )}
          <button
            type="button"
            onClick={submit}
            className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Restore (simulated)
          </button>
        </div>
      </div>
    </div>
  );
};

export const AutoExcludeCountriesSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, dataEpoch, updateState, openOverlay, closeTopOverlay, showToast } = useApp();
  const countries = [
    { id: 'us', name: 'United States' },
    { id: 'mx', name: 'Mexico' },
    { id: 'de', name: 'Germany' },
  ];
  const currentSorted = [...state.rpnExcludedCountries].sort();
  const currentSig = JSON.stringify(currentSorted);
  const [baseEpoch, setBaseEpoch] = useState(dataEpoch);
  const [baseSig, setBaseSig] = useState(currentSig);
  const [draft, setDraft] = useState<string[]>(state.rpnExcludedCountries);

  const toggle = (id: string) => {
    setDraft((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleApply = () => {
    if (dataEpoch !== baseEpoch || currentSig !== baseSig) {
      openOverlay({
        type: 'dialog',
        title: 'Excluded countries changed',
        message: 'Excluded countries changed while this sheet was open. Reload the latest list before applying.',
        actions: [
          { label: 'Keep editing', variant: 'neutral', onClick: closeTopOverlay },
          {
            label: 'Reload latest',
            variant: 'primary',
            onClick: () => {
              setBaseEpoch(dataEpoch);
              setBaseSig(currentSig);
              setDraft(state.rpnExcludedCountries);
              closeTopOverlay();
            },
          },
        ],
      });
      return;
    }
    updateState((prev) => ({
      ...prev,
      rpnExcludedCountries: draft,
    }));
    showToast('Updated excluded countries');
    onClose();
  };

  return (
    <BottomSheet title="Auto-Exclude Countries" onClose={onClose}>
      <div className="space-y-2 py-1">
        {countries.map((c) => {
          const checked = draft.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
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
        <div className="flex justify-end gap-2 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-sm font-medium cursor-pointer"
            style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            Apply
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export const AboutScreen: React.FC = () => {
  const { state, pushRoute, showToast } = useApp();
  const openExternalSim = (label: string) => {
    showToast(`${label} (external link disabled in preview)`);
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="rethink-scroll pb-8 pt-5">
        {/* Left-aligned spaced wordmark matching about.webp */}
        <div className="flex flex-col items-start px-5 pb-4 text-left">
          <div
            className="font-medium select-none"
            style={{
              fontSize: 30,
              letterSpacing: 7,
              lineHeight: 1.1,
              color: 'var(--text-primary)',
              opacity: 0.68,
            }}
          >
            {state.alpha ? 'RETHINK α' : 'RETHINK'}
          </div>
          <div className="text-[length:var(--type-row-size)] mt-2" style={{ color: 'var(--text-secondary)' }}>
            Detect and block network security threats
          </div>
        </div>

        {/* Intro card with verbatim copy and Manage RPN outlined button */}
        <SettingsCard>
          <div className="px-7 pt-8 pb-7 space-y-6">
            <div className="text-[length:var(--type-primary-action-size)] leading-[1.5]" style={{ color: 'var(--text-primary)' }}>
              Rethink is the easiest way to monitor app activity, circumvent Internet censorship, and firewall apps on your Android device.
            </div>
            <div className="text-[length:var(--type-primary-action-size)] leading-[1.5]" style={{ color: 'var(--text-primary)' }}>
              Rethink is a free and open-source project, led by ex-engineers from Amazon, IBM, and Scientific Games.
            </div>
            <button
              type="button"
              onClick={() => pushRoute({ name: 'rpnManagePurchase' })}
              className="w-full py-3.5 px-4 rounded-full text-[length:var(--type-title-size)] font-medium flex items-center justify-center relative cursor-pointer active:opacity-80"
              style={{
                border: '1px solid var(--border)',
                color: 'var(--accent)',
                backgroundColor: 'transparent',
              }}
            >
              <span className="absolute left-5 flex items-center">
                <Icon name="ic_rethink_plus_sparkle" size={20} color="var(--accent)" />
              </span>
              <span>Manage RPN</span>
            </button>
          </div>
        </SettingsCard>

        {/* Paired Telegram / Bug report outlined pill buttons with exact icons */}
        <div className="grid grid-cols-2 gap-3.5 px-4 mt-6">
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => openExternalSim('Telegram')}
              className="w-full py-3.5 px-4 rounded-full text-[length:var(--type-title-size)] font-medium flex items-center justify-center gap-2.5 cursor-pointer active:opacity-80"
              style={{
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
                backgroundColor: 'transparent',
              }}
            >
              <Icon name="ic_telegram" size={20} color="var(--text-primary)" />
              <span>Telegram</span>
            </button>
            <span className="text-[length:var(--type-title-size)] mt-2.5" style={{ color: 'var(--text-secondary)' }}>
              help &amp; feedback
            </span>
          </div>
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => pushRoute({ name: 'support' })}
              className="w-full py-3.5 px-4 rounded-full text-[length:var(--type-title-size)] font-medium flex items-center justify-center gap-2.5 cursor-pointer active:opacity-80"
              style={{
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
                backgroundColor: 'transparent',
              }}
            >
              <Icon name="ic_android_icon" size={22} color="var(--text-primary)" />
              <span>Bug report</span>
            </button>
            <span className="text-[length:var(--type-title-size)] mt-2.5" style={{ color: 'var(--text-secondary)' }}>
              email crash logs
            </span>
          </div>
        </div>

        <div className="px-4 pt-11">
          <div
            className="text-[length:var(--type-title-size)] font-medium mb-3 pl-12"
            style={{ color: 'var(--accent)' }}
          >
            App
          </div>
          <button
            type="button"
            onClick={() => showToast('Checking for updates (simulated — up to date)')}
            className="w-full py-3.5 flex items-center gap-5 text-left cursor-pointer active:opacity-80"
          >
            <Icon name="ic_update" size={24} color="var(--text-secondary)" />
            <span className="text-[length:var(--type-primary-action-size)]" style={{ color: 'var(--text-primary)' }}>
              Check for app updates
            </span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Contributors (simulated preview)')}
            className="w-full mt-3 py-4 flex items-center gap-5 text-left cursor-pointer active:opacity-80"
          >
            <Icon name="ic_authors" size={24} color="var(--text-secondary)" />
            <span className="text-[length:var(--type-primary-action-size)]" style={{ color: 'var(--text-primary)' }}>
              Contributors
            </span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Translate Rethink (simulated preview)')}
            className="w-full py-3.5 flex items-center gap-5 text-left cursor-pointer active:opacity-80"
          >
            <Icon name="ic_translate" size={24} color="var(--text-secondary)" />
            <span className="text-[length:var(--type-primary-action-size)]" style={{ color: 'var(--text-primary)' }}>
              Translate
            </span>
          </button>
        </div>

        <GroupLabel>Project Links</GroupLabel>
        <SettingsCard>
          <SettingsRow icon="ic_website" title="Website" description="rethinkdns.com" onClick={() => openExternalSim('Website')} />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_github" title="Source Code" description="GitHub repository" onClick={() => openExternalSim('GitHub')} />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_faq" title="FAQ" description="Common setup questions" onClick={() => openExternalSim('FAQ')} />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
          <SettingsRow icon="ic_privacy_policy" title="Privacy Policy" description="Zero telemetry or external calls in preview" onClick={() => openExternalSim('Privacy Policy')} />
          <div style={{ height: 1, marginLeft: 56, backgroundColor: 'var(--divider)' }} />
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
        <img src={dolphinWavesImg} alt="Welcome" className="w-40 h-40 object-contain mb-6" />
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

// PauseActivity repeats the minute adjustment every 200ms after long press.
function MinuteButton({ direction }: { direction: 1 | -1 }) {
  const { updateState } = useApp();
  const timer = React.useRef<number | undefined>(undefined);
  const repeated = React.useRef(false);
  const adjust = () => updateState(prev => prev.service !== 'paused' ? prev : ({
    ...prev, secondsRemaining: Math.max(0, (prev.secondsRemaining ?? 900) + 60 * direction),
  }));
  const cancel = () => window.clearTimeout(timer.current);
  React.useEffect(() => {
    window.addEventListener('blur', cancel);
    return () => { cancel(); window.removeEventListener('blur', cancel); };
  }, []);
  return (
    <button type="button" aria-label={direction > 0 ? 'Add 1 minute' : 'Subtract 1 minute'}
      className="relative rounded-full size-[54px] bg-[var(--text-primary)] touch-none select-none"
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        cancel();
        repeated.current = false;
        const repeat = () => {
          repeated.current = true;
          adjust();
          timer.current = window.setTimeout(repeat, 200);
        };
        timer.current = window.setTimeout(repeat, 700);
      }}
      onContextMenu={e => e.preventDefault()}
      onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel}
      onClick={event => { if (!repeated.current || event.detail === 0) adjust(); }}>
      <span className="absolute inset-0 m-auto rounded-sm w-[30px] h-[8px] bg-[var(--bg)]" />
      {direction > 0 && <span className="absolute inset-0 m-auto w-[8px] h-[30px] bg-[var(--bg)]" />}
    </button>
  );
}

export const PauseScreen: React.FC = () => {
  const { state, popRoute, resumeVpn } = useApp();
  const blocked = state.apps.filter(app => app.policy === 'blocked' || !app.wifi || !app.mobile).length;
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Paused" onBack={popRoute} />
      <div className="rethink-scroll flex-1">
        <div className="min-h-[480px] h-full grid justify-items-center items-center text-center"
          style={{ gridTemplateRows: '24% 9% 35% 10% 22%' }}>
          <div className="self-start mt-6">
            <div className="font-medium text-[28px] tracking-[6px] opacity-55">RETHINK</div>
            <div className="text-[length:var(--type-row-size)]">taking a nap...</div>
          </div>
          <div className="font-bold text-[38px]">PAUSED</div>
          <div role="timer" className="text-[min(22vw,86px)] font-normal tabular-nums leading-none text-[var(--accent)]">
            {formatCountdown(state.secondsRemaining ?? 900)}
          </div>
          <div className="flex items-center gap-7">
            <MinuteButton direction={-1} />
            <button type="button" aria-label="Resume protection" onClick={resumeVpn}
              className="size-20 rounded-full grid place-items-center bg-[var(--text-primary)]">
              <span className="size-[34px] rounded-md bg-[var(--bg)]" />
            </button>
            <MinuteButton direction={1} />
          </div>
          <p className="text-sm text-[var(--text-secondary)] px-6">Note: {blocked} blocked apps will continue to be firewalled.</p>
        </div>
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
  const { state, popRoute, pushRoute, updateState, showToast } = useApp();
  const backend = state.preferences.rethinkBackend ?? 'sky';
  const setBackend = (next: 'sky' | 'max') => updateState((prev) => ({
    ...prev,
    preferences: { ...prev.preferences, rethinkBackend: next },
  }));
  const endpoints = state.resolvers.filter((resolver) => resolver.type === 'Rethink');

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Rethink DNS" subtitle="Rethink DNS endpoints" onBack={popRoute} />
      <div className="rethink-scroll pb-8 pt-3 space-y-4">
        <div className="flex justify-center gap-6 px-4">
          <button
            type="button"
            role="radio"
            aria-checked={backend === 'sky'}
            onClick={() => setBackend('sky')}
            className="flex flex-col items-center gap-[5px] p-2 cursor-pointer active:opacity-75"
            style={{ color: 'var(--text-primary)' }}
          >
            <span className="text-sm">Sky</span>
            <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ border: `2px solid ${backend === 'sky' ? 'var(--accent)' : 'var(--text-secondary)'}` }}>
              {backend === 'sky' && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />}
            </span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={backend === 'max'}
            onClick={() => setBackend('max')}
            className="flex flex-col items-center gap-[5px] p-2 cursor-pointer active:opacity-75"
            style={{ color: 'var(--text-primary)' }}
          >
            <span className="text-sm">Max</span>
            <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ border: `2px solid ${backend === 'max' ? 'var(--accent)' : 'var(--text-secondary)'}` }}>
              {backend === 'max' && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />}
            </span>
          </button>
        </div>

        <div className="px-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {backend === 'max'
            ? '50+ locations; more private; recursive resolver running on fly.io'
            : '280+ locations; higher uptime; stub resolver running on cloudflare.com'}
        </div>

        <SettingsCard>
          {endpoints.map((endpoint, index) => (
            <React.Fragment key={endpoint.id}>
              {index > 0 && <div className="mx-4" style={{ height: 1, backgroundColor: 'var(--divider)' }} />}
              <SettingsRow
                icon="dns_home_screen"
                title={endpoint.name}
                description={endpoint.address}
                trailing={
                  <span className="text-xs font-medium" style={{ color: state.resolver === endpoint.id ? 'var(--accent)' : 'var(--text-secondary)' }}>
                    {state.resolver === endpoint.id ? 'Selected' : String(endpoint.latencyMs ?? '--') + ' ms'}
                  </span>
                }
                onClick={() => {
                  updateState((prev) => ({ ...prev, resolver: endpoint.id }));
                  showToast(endpoint.name + ' selected');
                }}
              />
            </React.Fragment>
          ))}
          {endpoints.length === 0 && (
            <div className="px-4 py-5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              No Rethink DNS endpoints are available in this fixture.
            </div>
          )}
        </SettingsCard>

        <div className="px-4">
          <button
            type="button"
            onClick={() => pushRoute({ name: 'blocklists', source: 'remote' })}
            className="w-full flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
          >
            <Icon name="ic_add" size={18} />
            Add server
          </button>
        </div>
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

