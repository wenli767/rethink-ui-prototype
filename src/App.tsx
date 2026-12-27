import React, { useEffect } from 'react';
import icLauncherImg from './assets/ic_launcher.png';
import { AppProvider, useApp } from './store/useAppState';
import { BottomNav } from './components/BottomNav';
import { ModalDialog, ToastOverlay } from './components/Controls';
import { DemoDrawer } from './components/DemoDrawer';
import { ActivityDetails } from './screens/ActivityDetails';
import { HomeScreen } from './screens/HomeScreen';
import { ConfigureScreen } from './screens/ConfigureScreen';
import { HomeModeSheet, FirewallAssistSheet, LogIntervalSheet } from './screens/HomeOverlays';
import {
  AppListScreen,
  AppInfoScreen,
  AppRuleSheet,
  FirewallSettingsScreen,
  UniversalFirewallScreen,
  CustomRulesScreen,
  RulesImportSheet,
} from './screens/AppsAndFirewall';
import {
  DnsDetailScreen,
  DnsProtocolGridScreen,
  DnsProviderListScreen,
  BlocklistsScreen,
  DnsBlocklistSheet,
  DnsRecordTypesSheet,
} from './screens/DnsScreens';
import {
  ProxySettingsScreen,
  CustomProxyListScreen,
  CustomProxyEditorScreen,
  OrbotBottomSheet,
  WgMainScreen,
  WgDetailScreen,
  WgEditorScreen,
  WgIncludeAppsScreen,
} from './screens/ProxyScreens';
import {
  TunnelSettingsScreen,
  AntiCensorshipScreen,
  MiscSettingsScreen,
  AdvancedSettingsScreen,
  AutomationScreen,
  PingTestScreen,
  ConnectionCheckScreen,
  BackupRestoreSheet,
  BugReportFilesSheet,
  PcapFilesSheet,
} from './screens/NetworkAndSettingsScreens';
import {
  SummaryStatsScreen,
  SummaryStatsFilterSheet,
  DetailedStatsScreen,
  NetworkLogsScreen,
  ConnTrackerBottomSheet,
  ConsoleLogsScreen,
  EventsScreen,
} from './screens/StatsAndLogsScreens';
import {
  RethinkPlusScreen,
  ServerSelectionScreen,
  ServerSettingsSheet,
  RpnConfigDetailScreen,
  RpnBypassAppsScreen,
  RpnRemoteServiceScreen,
  RpnManagePurchaseScreen,
  PurchaseHistoryScreen,
  ServerOrderHistoryScreen,
  CheckoutScreen,
  RpnRecoverySheet,
  PurchaseConflictSheet,
  AutoExcludeCountriesSheet,
  AboutScreen,
  WelcomeScreen,
  PauseScreen,
  AlertsScreen,
  AppLockScreen,
  SupportScreen,
  TcpProxyScreen,
  BubbleScreen,
  RethinkBasicConfigScreen,
  TourOverlay,
} from './screens/RpnAndAboutScreens';

const AppShell: React.FC = () => {
  const {
    state,
    rootTab,
    currentRoute,
    scenarioEpoch,
    routeStack,
    overlays,
    toasts,
    selectRootTab,
    closeTopOverlay,
    updateState,
    openOverlay,
    showToast,
  } = useApp();

  // Keep local state clean when sessionExited resets
  useEffect(() => {
    document.title = state.alpha ? 'Rethink α · v1.5' : 'Rethink UI · v1.5';
  }, [state.alpha]);

  if (state.sessionExited) {
    return (
      <div
        className="w-full h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}
      >
        <img src={icLauncherImg} alt="Rethink" className="w-16 h-16 rounded-2xl mb-4 opacity-80" />
        <div className="text-lg font-semibold mb-1">App closed (simulated)</div>
        <div className="text-xs mb-6 max-w-[260px]" style={{ color: 'var(--text-secondary)' }}>
          Back on Home simulated leaving the app without navigating your browser away.
        </div>
        <button
          type="button"
          onClick={() => updateState((prev) => ({ ...prev, sessionExited: false }))}
          className="px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--text-on-primary)' }}
        >
          Reopen Rethink
        </button>
      </div>
    );
  }

  const renderRoute = (currentRoute: typeof routeStack[number] | null) => {
    if (!currentRoute) {
      if (rootTab === 'stats') return <SummaryStatsScreen />;
      if (rootTab === 'rpn') {
        if (state.subscription === 'valid' || state.subscription === 'expired') {
          return <ServerSelectionScreen isRoot />;
        }
        return <RethinkPlusScreen />;
      }
      if (rootTab === 'configure') return <ConfigureScreen />;
      if (rootTab === 'about') return <AboutScreen />;
      return <HomeScreen />;
    }

    switch (currentRoute.name) {
      case 'apps':
        return <AppListScreen initialFilter={currentRoute.filter} />;
      case 'appInfo':
        return <AppInfoScreen appId={currentRoute.appId} />;
      case 'firewall':
        return <FirewallSettingsScreen />;
      case 'universalFirewall':
        return <UniversalFirewallScreen />;
      case 'customRules':
        return (
          <CustomRulesScreen
            initialTab={currentRoute.tab}
            scope={currentRoute.scope}
            appId={currentRoute.appId}
          />
        );
      case 'dnsDetail':
        return <DnsDetailScreen initialTab={currentRoute.tab} />;
      case 'dnsProtocolGrid':
        return <DnsProtocolGridScreen />;
      case 'dnsProviderList':
        return <DnsProviderListScreen dnsType={currentRoute.dnsType} />;
      case 'blocklists':
        return <BlocklistsScreen initialSource={currentRoute.source} />;
      case 'proxySettings':
        return <ProxySettingsScreen />;
      case 'wireguard':
        return <WgMainScreen />;
      case 'wgEditor':
        return <WgEditorScreen profileId={currentRoute.profileId} mode={currentRoute.mode} />;
      case 'wgDetail':
        return <WgDetailScreen profileId={currentRoute.profileId} />;
      case 'wgIncludeApps':
        return <WgIncludeAppsScreen profileId={currentRoute.profileId} />;
      case 'customProxyList':
        return <CustomProxyListScreen proxyType={currentRoute.proxyType} />;
      case 'customProxyEditor':
        return <CustomProxyEditorScreen proxyType={currentRoute.proxyType} proxyId={currentRoute.proxyId} />;
      case 'antiCensorship':
        return <AntiCensorshipScreen />;
      case 'tunnelSettings':
        return <TunnelSettingsScreen />;
      case 'miscSettings':
        return <MiscSettingsScreen />;
      case 'advancedSettings':
        return <AdvancedSettingsScreen />;
      case 'automation':
        return <AutomationScreen />;
      case 'pingTest':
        return <PingTestScreen />;
      case 'connectionCheck':
        return <ConnectionCheckScreen />;
      case 'networkLogs':
        return (
          <NetworkLogsScreen
            initialTab={currentRoute.tab}
            appId={currentRoute.appId}
            rule={currentRoute.rule}
            rpnServer={currentRoute.rpnServer}
            filterDecision={currentRoute.filterDecision}
          />
        );
      case 'detailedStats':
        return <DetailedStatsScreen metric={currentRoute.metric} period={currentRoute.period} />;
      case 'consoleLogs':
        return <ConsoleLogsScreen />;
      case 'events':
        return <EventsScreen />;
      case 'pause':
        return <PauseScreen />;
      case 'welcome':
        return <WelcomeScreen />;
      case 'appLock':
        return <AppLockScreen />;
      case 'alerts':
        return <AlertsScreen />;
      case 'support':
        return <SupportScreen />;
      case 'rpnPurchase':
        return <RpnManagePurchaseScreen purchase />;
      case 'rpnOffer':
        return <RethinkPlusScreen />;
      case 'rpnServerSelection':
        return <ServerSelectionScreen />;
      case 'rpnConfigDetail':
        return <RpnConfigDetailScreen serverId={currentRoute.serverId} />;
      case 'rpnBypassApps':
        return <RpnBypassAppsScreen />;
      case 'rpnRemoteService':
        return <RpnRemoteServiceScreen />;
      case 'rpnManagePurchase':
        return <RpnManagePurchaseScreen />;
      case 'purchaseHistory':
        return <PurchaseHistoryScreen />;
      case 'serverOrderHistory':
        return <ServerOrderHistoryScreen />;
      case 'checkout':
        return <CheckoutScreen planId={currentRoute.planId} />;
      case 'tcpProxy':
        return <TcpProxyScreen />;
      case 'bubble':
        return <BubbleScreen />;
      case 'rethinkBasicConfig':
        return <RethinkBasicConfigScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const renderOverlay = (overlay: (typeof overlays)[number], index: number) => {
    const close = () => closeTopOverlay();
    switch (overlay.type) {
      case 'homeModeSheet':
        return <HomeModeSheet key={index} onClose={close} />;
      case 'firewallAssistSheet':
        return <FirewallAssistSheet key={index} initialTab={overlay.initialTab} onClose={close} />;
      case 'activityDetails':
        return <ActivityDetails key={index} onClose={close} />;
      case 'logIntervalSheet':
        return (
          <LogIntervalSheet
            key={index}
            intervalIndex={overlay.intervalIndex}
            blocked={overlay.blocked}
            onClose={close}
          />
        );
      case 'connTrackerSheet':
        return <ConnTrackerBottomSheet key={index} eventId={overlay.eventId} onClose={close} />;
      case 'appFilterSheet':
        return (
          <ModalDialog
            key={index}
            title="Filter apps"
            message="Use the search bar and status chips at the top of the Apps list to filter by allowed, blocked, isolated, bypassed, or excluded."
            onDismiss={close}
            actions={[{ label: 'OK', variant: 'primary', onClick: close }]}
          />
        );
      case 'appRuleSheet':
        return (
          <AppRuleSheet
            key={index}
            appId={overlay.appId}
            kind={overlay.kind}
            onClose={close}
          />
        );
      case 'rulesImportSheet':
        return (
          <RulesImportSheet
            key={index}
            appId={overlay.appId}
            kind={overlay.kind}
            onClose={close}
          />
        );
      case 'dnsRecordTypesSheet':
        return <DnsRecordTypesSheet key={index} onClose={close} />;
      case 'dnsBlocklistSheet':
        return <DnsBlocklistSheet key={index} listId={overlay.listId} onClose={close} />;
      case 'orbotSheet':
        return <OrbotBottomSheet key={index} onClose={close} />;
      case 'statsFilterSheet':
        return <SummaryStatsFilterSheet key={index} onClose={close} />;
      case 'backupRestoreSheet':
        return <BackupRestoreSheet key={index} onClose={close} />;
      case 'serverSettingsSheet':
        return <ServerSettingsSheet key={index} onClose={close} />;
      case 'rpnRecoverySheet':
        return <RpnRecoverySheet key={index} onClose={close} />;
      case 'purchaseConflictSheet':
        return <PurchaseConflictSheet key={index} onClose={close} />;
      case 'autoExcludeCountriesSheet':
        return <AutoExcludeCountriesSheet key={index} onClose={close} />;
      case 'bugReportFilesSheet':
        return <BugReportFilesSheet key={index} onClose={close} />;
      case 'pcapFilesSheet':
        return <PcapFilesSheet key={index} onClose={close} />;
      case 'dialog':
        return (
          <ModalDialog
            key={index}
            title={overlay.title}
            message={overlay.message}
            dismissible={overlay.dismissible}
            onDismiss={close}
            actions={overlay.actions.map((a) => ({
              ...a,
              onClick: () => {
                return a.onClick();
              },
            }))}
          />
        );
      default:
        return null;
    }
  };

  // Expose helper safely for keyboard-only debugging check (never shown in UI)
  void openOverlay;
  void showToast;

  return (
    <div
      className="w-full h-screen flex flex-col overflow-hidden relative"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}
    >
      <main key={scenarioEpoch} className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Keep caller DOM, scroll and draft state until its stack entry is removed. */}
        {[null, ...routeStack].map((route, depth) => (
          <div key={depth + ':' + (route ? JSON.stringify(route) : rootTab)}
            className={depth === routeStack.length ? 'flex flex-col min-h-0 h-full' : 'hidden'}>
            {renderRoute(route)}
          </div>
        ))}
      </main>
      {!currentRoute && <BottomNav selected={rootTab} onSelect={selectRootTab} />}
      {overlays.map((ov, i) => renderOverlay(ov, i))}
      <TourOverlay />
      <DemoDrawer />
      <ToastOverlay messages={toasts} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

