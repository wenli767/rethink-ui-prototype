import React from 'react';
import { useApp } from '../store/useAppState';
import { GroupLabel, SettingsCard, SettingsRow } from '../components/Controls';

export const ConfigureScreen: React.FC = () => {
  const { state, pushRoute } = useApp();

  const heading = state.alpha ? 'RETHINK α' : 'RETHINK';

  return (
    <div className="h-full rethink-scroll pb-4" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Release Heading per SettingsMenus.kt.txt */}
      <div style={{ paddingLeft: 20, paddingTop: 20, paddingRight: 20, paddingBottom: 8 }}>
        <div
          className={state.alpha ? '' : 'small-caps'}
          style={{
            fontSize: 24,
            fontWeight: 500,
            letterSpacing: 6,
            opacity: 0.55,
            color: 'var(--text-primary)',
          }}
        >
          {heading}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: 11,
            opacity: 0.45,
            color: 'var(--text-primary)',
          }}
        >
          A highly customizable DNS and Firewall
        </div>
      </div>

      {/* Protection & Routing */}
      <GroupLabel>Protection &amp; Routing</GroupLabel>
      <SettingsCard>
        <SettingsRow
          icon="dns_home_screen"
          title="DNS"
          description="Monitor, block, and encrypt DNS requests."
          chevron
          onClick={() => pushRoute({ name: 'dnsDetail', tab: 'configure' })}
        />
        <SettingsRow
          icon="firewall_home_screen"
          title="Firewall"
          description="Monitor network activity and firewall any app or IP address."
          chevron
          onClick={() => pushRoute({ name: 'firewall' })}
        />
        <SettingsRow
          icon="ic_proxy"
          title="Proxy"
          description="WireGuard, SOCKS5, and HTTP proxy routing"
          chevron
          onClick={() => pushRoute({ name: 'proxySettings' })}
        />
        <SettingsRow
          icon="ic_anti_dpi"
          title="Anti-censorship"
          description="Choose from various Anti-censorship technique."
          chevron
          onClick={() => pushRoute({ name: 'antiCensorship' })}
        />
      </SettingsCard>

      {/* Apps & Activity */}
      <GroupLabel>Apps &amp; Activity</GroupLabel>
      <SettingsCard>
        <SettingsRow
          icon="ic_app_info_accent"
          title="Apps"
          description="Per-app firewall rules and network policy"
          chevron
          onClick={() => pushRoute({ name: 'apps' })}
        />
        <SettingsRow
          icon="ic_logs_accent"
          title="Logs"
          description="Review DNS queries and connection logs"
          chevron
          onClick={() => pushRoute({ name: 'networkLogs', tab: 'network' })}
        />
      </SettingsCard>

      {/* System */}
      <GroupLabel>System</GroupLabel>
      <SettingsCard>
        <SettingsRow
          icon="ic_network_tunnel"
          title="Network"
          description="VPN tunnel mode and network preferences"
          chevron
          onClick={() => pushRoute({ name: 'tunnelSettings' })}
        />
        <SettingsRow
          icon="ic_other_settings"
          title="Settings"
          description="Appearance, notifications, and more"
          chevron
          onClick={() => pushRoute({ name: 'miscSettings' })}
        />
        {state.debug && (
          <SettingsRow
            icon="ic_advanced_settings"
            title="Advanced"
            description="Developer tools and diagnostics"
            chevron
            onClick={() => pushRoute({ name: 'advancedSettings' })}
          />
        )}
      </SettingsCard>
    </div>
  );
};
