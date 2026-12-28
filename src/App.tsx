import { ActivityScope } from './components/HomeActivity';
import React, { useEffect } from 'react';
import icLauncherImg from './assets/ic_launcher.png';
import { AppProvider, EntryIdContext, useApp } from './store/useAppState';
import type { RootTab, ScreenRoute } from './types';
import { BottomNav } from './components/BottomNav';
import { ModalDialog, ToastOverlay } from './components/Controls';
import { DemoDrawer } from './components/DemoDrawer';
import { ActivityDetailsScreen } from './screens/ActivityDetails';
import { HomeScreen } from './screens/HomeScreen';
import { ConfigureScreen } from './screens/ConfigureScreen';
import { HomeModeSheet, FirewallAssistScreen, LogIntervalScreen } from './screens/HomeOverlays';
import {
  AppListScreen,
  AppInfoScreen,
  FirewallSettingsScreen,
  UniversalFirewallScreen,
  CustomRulesScreen,
  RulesImportScreen,
} from './screens/AppsAndFirewall';
import {
  DnsDetailScreen,
  DnsProtocolGridScreen,
  DnsProviderListScreen,
  BlocklistsScreen,
  DnsRecordTypesSheet,
} from './screens/DnsScreens';
import {
  ProxySettingsScreen,
  CustomProxyListScreen,
  CustomProxyEditorScreen,
  OrbotScreen,
  OrbotIncludeAppsScreen,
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
  BackupRestoreScreen,
  BugReportFilesSheet,
} from './screens/NetworkAndSettingsScreens';
import {
  SummaryStatsScreen,
  SummaryStatsFilterSheet,
  DetailedStatsScreen,
  NetworkLogsScreen,
  ConnTrackerScreen,
  ConsoleLogsScreen,
  EventsScreen,
} from './screens/StatsAndLogsScreens';
import {
  RethinkPlusScreen,
  ServerSelectionScreen,
  RpnServerSettingsScreen,
  RpnStatsScreen,
  RpnSsidsScreen,
  RpnConfigDetailScreen,
  RpnBypassAppsScreen,
  RpnRemoteServiceScreen,
  RpnManagePurchaseScreen,
  PurchaseHistoryScreen,
  ServerOrderHistoryScreen,
  CheckoutScreen,
  RpnRecoveryScreen,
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
    visitedTabs,
    tabStacks,
    currentRoute,
    scenarioEpoch,
    overlays,
    toasts,
    selectRootTab,
    closeTopOverlay,
    updateState,
  } = useApp();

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

  const renderRoot = (tab: RootTab) => {
    if (tab === 'stats') return <SummaryStatsScreen />;
    if (tab === 'rpn') {
      if (state.subscription === 'valid' || state.subscription === 'expired') {
        return <ServerSelectionScreen isRoot />;
      }
      return <RethinkPlusScreen isRoot />;
    }
    if (tab === 'configure') return <ConfigureScreen />;
    if (tab === 'about') return <AboutScreen />;
    return <HomeScreen />;
  };

  const renderRoute = (route: ScreenRoute) => {
    switch (route.name) {
      case 'apps':
        return <AppListScreen initialFilter={route.filter} />;
      case 'appInfo':
        return <AppInfoScreen appId={route.appId} />;
      case 'firewall':
        return <FirewallSettingsScreen />;
      case 'universalFirewall':
        return <UniversalFirewallScreen />;
      case 'customRules':
        return (
          <CustomRulesScreen
            initialTab={route.tab}
            scope={route.scope}
            appId={route.appId}
          />
        );
      case 'rulesImport':
        return (
          <RulesImportScreen
            scope={route.scope}
            appId={route.appId}
            kind={route.kind}
          />
        );
      case 'firewallAssist':
        return <FirewallAssistScreen initialTab={route.initialTab} />;
      case 'activityScope':
        return <ActivityScope route={route} />;
      case 'activityDetails':
        return <ActivityDetailsScreen />;
      case 'logInterval':
        return (
          <LogIntervalScreen
            intervalIndex={route.intervalIndex}
            blocked={route.blocked}
          />
        );
      case 'dnsDetail':
        return <DnsDetailScreen initialTab={route.tab} />;
      case 'dnsProtocolGrid':
        return <DnsProtocolGridScreen />;
      case 'dnsProviderList':
        return <DnsProviderListScreen dnsType={route.dnsType} />;
      case 'blocklists':
        return <BlocklistsScreen initialSource={route.source} />;
      case 'proxySettings':
        return <ProxySettingsScreen />;
      case 'orbot':
        return <OrbotScreen />;
      case 'orbotIncludeApps':
        return <OrbotIncludeAppsScreen />;
      case 'wireguard':
        return <WgMainScreen />;
      case 'wgEditor':
        return <WgEditorScreen profileId={route.profileId} mode={route.mode} />;
      case 'wgDetail':
        return <WgDetailScreen profileId={route.profileId} />;
      case 'wgIncludeApps':
        return <WgIncludeAppsScreen profileId={route.profileId} />;
      case 'customProxyList':
        return <CustomProxyListScreen proxyType={route.proxyType} />;
      case 'customProxyEditor':
        return <CustomProxyEditorScreen proxyType={route.proxyType} proxyId={route.proxyId} />;
      case 'antiCensorship':
        return <AntiCensorshipScreen />;
      case 'tunnelSettings':
        return <TunnelSettingsScreen />;
      case 'miscSettings':
        return <MiscSettingsScreen />;
      case 'backupRestore':
        return <BackupRestoreScreen />;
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
            initialTab={route.tab}
            appId={route.appId}
            rule={route.rule}
            rpnServer={route.rpnServer}
            filterDecision={route.filterDecision}
            host={route.host}
            ip={route.ip}
            minAgoStart={route.minAgoStart}
            minAgoEnd={route.minAgoEnd}
            windowLabel={route.windowLabel}
            eventId={route.eventId}
          />
        );
      case 'connTracker':
        return <ConnTrackerScreen eventId={route.eventId} />;
      case 'detailedStats':
        return <DetailedStatsScreen metric={route.metric} period={route.period} />;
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
        return <RethinkPlusScreen isRoot={false} />;
      case 'rpnServerSelection':
        return <ServerSelectionScreen isRoot={false} />;
      case 'rpnServerSettings':
        return <RpnServerSettingsScreen />;
      case 'rpnStats':
        return <RpnStatsScreen />;
      case 'rpnSsids':
        return <RpnSsidsScreen serverId={route.serverId} />;
      case 'rpnConfigDetail':
        return <RpnConfigDetailScreen serverId={route.serverId} />;
      case 'rpnBypassApps':
        return <RpnBypassAppsScreen />;
      case 'rpnRemoteService':
        return <RpnRemoteServiceScreen />;
      case 'rpnManagePurchase':
        return <RpnManagePurchaseScreen />;
      case 'rpnRecovery':
        return <RpnRecoveryScreen />;
      case 'purchaseHistory':
        return <PurchaseHistoryScreen />;
      case 'serverOrderHistory':
        return <ServerOrderHistoryScreen />;
      case 'checkout':
        return <CheckoutScreen planId={route.planId} />;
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
      case 'dnsRecordTypesSheet':
        return <DnsRecordTypesSheet key={index} onClose={close} />;
      case 'statsFilterSheet':
        return <SummaryStatsFilterSheet key={index} onClose={close} />;
      case 'autoExcludeCountriesSheet':
        return <AutoExcludeCountriesSheet key={index} onClose={close} />;
      case 'bugReportFilesSheet':
        return <BugReportFilesSheet key={index} onClose={close} />;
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
              onClick: () => a.onClick(),
            }))}
          />
        );
      default:
        return null;
    }
  };

  const hideBottomNav = currentRoute?.name === 'welcome';

  return (
    <div
      className="w-full h-screen flex flex-col overflow-hidden relative"
      style={{ height: '100dvh', paddingTop: 'env(safe-area-inset-top, 0px)', backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}
    >
      <main key={scenarioEpoch} className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {visitedTabs.map((tab) => {
          const stack = tabStacks[tab];
          const isCurrentTab = tab === rootTab;
          return (
            <React.Fragment key={tab}>
              <EntryIdContext.Provider value={`root:${tab}`}>
                <div
                  className={isCurrentTab && stack.length === 0 ? 'flex flex-col min-h-0 h-full' : 'hidden'}
                >
                  {renderRoot(tab)}
                </div>
              </EntryIdContext.Provider>
              {stack.map((entry, idx) => (
                <EntryIdContext.Provider key={entry.id} value={entry.id}>
                  <div
                    className={
                      isCurrentTab && idx === stack.length - 1
                        ? 'flex flex-col min-h-0 h-full'
                        : 'hidden'
                    }
                  >
                    {renderRoute(entry.route)}
                  </div>
                </EntryIdContext.Provider>
              ))}
            </React.Fragment>
          );
        })}
      </main>
      {!hideBottomNav && <BottomNav selected={rootTab} onSelect={selectRootTab} />}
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
