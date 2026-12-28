import React from 'react';
import { useApp } from '../store/useAppState';
import { GroupLabel, SettingsCard } from '../components/Controls';
import { Icon } from '../components/Icon';

const ConfigureMenuRow: React.FC<{
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}> = ({ icon, title, description, onClick }) => (
  <div
    role="button"
    tabIndex={0}
    onClick={onClick}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    }}
    className="flex items-center cursor-pointer active:opacity-75 transition-opacity"
    style={{ padding: '21px 16px' }}
  >
    <span style={{ color: 'var(--text-secondary)' }} className="shrink-0 flex items-center">
      <Icon name={icon} size={24} />
    </span>
    <div className="min-w-0 flex-1" style={{ paddingLeft: 20, paddingRight: 12 }}>
      <div
        className="leading-tight"
        style={{ fontSize: 'var(--type-title-size)', lineHeight: 'var(--type-title-leading)', fontWeight: 'var(--type-medium)', color: 'var(--text-primary)' }}
      >
        {title}
      </div>
      <div
        className="leading-snug"
        style={{ marginTop: 2, fontSize: 'var(--type-detail-size)', lineHeight: 'var(--type-detail-leading)', color: 'var(--text-secondary)' }}
      >
        {description}
      </div>
    </div>
    <span style={{ color: 'var(--text-secondary)' }} className="shrink-0 flex items-center">
      <Icon name="ic_right_arrow_white" size={24} />
    </span>
  </div>
);

export const ConfigureScreen: React.FC = () => {
  const { state, pushRoute } = useApp();

  const heading = state.alpha ? 'RETHINK α' : 'RETHINK';

  return (
    <div
      className="h-full rethink-scroll"
      style={{ backgroundColor: 'var(--bg)', paddingBottom: 36 }}
    >
      {/* Release Heading per SettingsMenus.kt.txt */}
      <div style={{ paddingLeft: 20, paddingTop: 22, paddingRight: 20, paddingBottom: 8 }}>
        <div
          className={state.alpha ? '' : 'small-caps'}
          style={{
            fontSize: 28,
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
            fontSize: 'var(--type-detail-size)',
            opacity: 0.62,
            color: 'var(--text-secondary)',
          }}
        >
          A highly customizable DNS and Firewall
        </div>
      </div>

      {/* Protection & Routing */}
      <GroupLabel>Protection &amp; Routing</GroupLabel>
      <SettingsCard marginHorizontal={20}>
        <ConfigureMenuRow
          icon="dns_home_screen"
          title="DNS"
          description="Monitor, block, and encrypt DNS requests."
          onClick={() => pushRoute({ name: 'dnsDetail', tab: 'configure' })}
        />
        <div style={{ marginLeft: 60, marginRight: 16, height: 1, backgroundColor: 'var(--divider)' }} />
        <ConfigureMenuRow
          icon="firewall_home_screen"
          title="Firewall"
          description="Monitor network activity and firewall any app or IP address."
          onClick={() => pushRoute({ name: 'firewall' })}
        />
        <div style={{ marginLeft: 60, marginRight: 16, height: 1, backgroundColor: 'var(--divider)' }} />
        <ConfigureMenuRow
          icon="ic_proxy"
          title="Proxy"
          description="WireGuard, SOCKS5, and HTTP proxy routing"
          onClick={() => pushRoute({ name: 'proxySettings' })}
        />
        <div style={{ marginLeft: 60, marginRight: 16, height: 1, backgroundColor: 'var(--divider)' }} />
        <ConfigureMenuRow
          icon="ic_anti_dpi"
          title="Anti-censorship"
          description="Choose from various Anti-censorship technique."
          onClick={() => pushRoute({ name: 'antiCensorship' })}
        />
      </SettingsCard>

      {/* Apps & Activity */}
      <GroupLabel>Apps &amp; Activity</GroupLabel>
      <SettingsCard marginHorizontal={20}>
        <ConfigureMenuRow
          icon="ic_app_info_accent"
          title="Apps"
          description="Per-app firewall rules and network policy"
          onClick={() => pushRoute({ name: 'apps' })}
        />
        <div style={{ marginLeft: 60, marginRight: 16, height: 1, backgroundColor: 'var(--divider)' }} />
        <ConfigureMenuRow
          icon="ic_logs_accent"
          title="Logs"
          description="Review DNS queries and connection logs"
          onClick={() => pushRoute({ name: 'networkLogs', tab: 'network' })}
        />
      </SettingsCard>

      {/* System */}
      <GroupLabel>System</GroupLabel>
      <SettingsCard marginHorizontal={20}>
        <ConfigureMenuRow
          icon="ic_network_tunnel"
          title="Network"
          description="VPN tunnel mode and network preferences"
          onClick={() => pushRoute({ name: 'tunnelSettings' })}
        />
        <div style={{ marginLeft: 60, marginRight: 16, height: 1, backgroundColor: 'var(--divider)' }} />
        <ConfigureMenuRow
          icon="ic_other_settings"
          title="Settings"
          description="Appearance, notifications, and more"
          onClick={() => pushRoute({ name: 'miscSettings' })}
        />
        {state.debug && (
          <>
            <div style={{ marginLeft: 60, marginRight: 16, height: 1, backgroundColor: 'var(--divider)' }} />
            <ConfigureMenuRow
              icon="ic_advanced_settings"
              title="Advanced"
              description="Developer tools and diagnostics"
              onClick={() => pushRoute({ name: 'advancedSettings' })}
            />
          </>
        )}
      </SettingsCard>
    </div>
  );
};

