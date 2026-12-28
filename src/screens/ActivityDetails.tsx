import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../store/useAppState';
import { formatBytes } from '../store/scenarios';
import { Icon } from '../components/Icon';
import { AppTopBar } from '../components/Controls';
import {
  ActivityHeatmap,
  TopAppsHistogram,
  TrafficSplineChart,
  buildHeatmapIntervals,
  buildTopAppsEntries,
} from '../components/HomeCharts';

const SeparateSeriesPills: React.FC<{
  rightSelected: boolean;
  onSelectLeft: () => void;
  onSelectRight: () => void;
}> = ({ rightSelected, onSelectLeft, onSelectRight }) => (
  <div
    className="inline-flex items-center gap-1.5 shrink-0"
    onClick={(e) => e.stopPropagation()}
  >
    <button
      type="button"
      onClick={onSelectLeft}
      className="px-3 h-[28px] rounded-full text-[length:var(--type-detail-size)] font-medium cursor-pointer transition-colors"
      style={{
        backgroundColor: !rightSelected ? 'rgba(91, 192, 248, 0.14)' : 'var(--surface-variant)',
        color: !rightSelected ? 'var(--accent)' : 'var(--text-primary)',
        border: !rightSelected ? '1.5px solid var(--accent)' : '1px solid transparent',
      }}
    >
      Allowed
    </button>
    <button
      type="button"
      onClick={onSelectRight}
      className="px-3 h-[28px] rounded-full text-[length:var(--type-detail-size)] font-medium cursor-pointer transition-colors"
      style={{
        backgroundColor: rightSelected ? 'rgba(245, 125, 146, 0.14)' : 'var(--surface-variant)',
        color: rightSelected ? 'var(--accent-bad)' : 'var(--text-primary)',
        border: rightSelected ? '1.5px solid var(--accent-bad)' : '1px solid transparent',
      }}
    >
      Blocked
    </button>
  </div>
);


// The original 24-hour charts remain available from the comparison graph.
export function ActivityDetailsScreen() {
  const { state, pushRoute, handleBack } = useApp();
  const firewallActive = state.mode !== 'dns';
  const [logsPage, setLogsPage] = useState(0);
  const [activityBlocked, setActivityBlocked] = useState(false);
  const [topAppsBlocked, setTopAppsBlocked] = useState(false);
  const [selectedBarIdx, setSelectedBarIdx] = useState(-1);

  const logsSwipeStartX = useRef<number | null>(null);
  const logsSwiped = useRef(false);

  const logsPageCount = firewallActive ? 3 : 2;
  const recentHistory = useMemo(
    () => state.history.filter((event) => event.minutesAgo >= 0 && event.minutesAgo < 1440),
    [state.history]
  );

  const heatmapIntervals = useMemo(() => buildHeatmapIntervals(recentHistory), [recentHistory]);

  const allowedCount = useMemo(
    () => recentHistory.filter((e) => e.decision === 'allowed').length,
    [recentHistory]
  );
  const blockedCount = useMemo(
    () => recentHistory.filter((e) => e.decision === 'blocked').length,
    [recentHistory]
  );

  const topAppsEntries = useMemo(
    () => buildTopAppsEntries(recentHistory, state.apps, topAppsBlocked),
    [recentHistory, state.apps, topAppsBlocked]
  );

  const totalUpload = useMemo(
    () => recentHistory.reduce((s, e) => s + (e.decision === 'allowed' ? e.upload || 0 : 0), 0),
    [recentHistory]
  );
  const totalDownload = useMemo(
    () => recentHistory.reduce((s, e) => s + (e.decision === 'allowed' ? e.download || 0 : 0), 0),
    [recentHistory]
  );
  const selectedAppEntry = selectedBarIdx >= 0 ? topAppsEntries[selectedBarIdx] : null;


  const openChartLogs = () => {
    pushRoute({
      name: 'networkLogs',
      tab: 'all',
      minAgoStart: 0,
      minAgoEnd: 1440,
      windowLabel: '24h',
      ...(logsPage === 0
        ? { filterDecision: activityBlocked ? 'blocked' : 'allowed' }
        : logsPage === 1 && firewallActive
        ? {
            filterDecision: topAppsBlocked ? 'blocked' : 'allowed',
            ...(selectedAppEntry ? { appId: selectedAppEntry.appId } : {}),
          }
        : {}),
    });
  };

  const chartLogsLabel =
    logsPage === 0
      ? `View ${activityBlocked ? 'blocked' : 'allowed'} logs`
      : logsPage === 1 && firewallActive
      ? `View ${topAppsBlocked ? 'blocked' : 'allowed'} logs`
      : 'View traffic logs';

  return (
    <div className="flex flex-col h-full min-h-0" style={{ backgroundColor: 'var(--bg)' }}>
      <AppTopBar title="Last 24 hours" onBack={handleBack} />
      <div className="rethink-scroll flex-1 px-4 pt-3 pb-8">
      <div
        className="relative select-none touch-pan-y"
        onPointerDown={(e) => {
          logsSwipeStartX.current = e.clientX;
          logsSwiped.current = false;
        }}
        onPointerUp={(e) => {
          if (logsSwipeStartX.current === null) return;
          const dx = e.clientX - logsSwipeStartX.current;
          logsSwipeStartX.current = null;
          if (Math.abs(dx) >= 36) {
            logsSwiped.current = true;
            setLogsPage((p) =>
              dx < 0 ? (p + 1) % logsPageCount : (p - 1 + logsPageCount) % logsPageCount
            );
          }
        }}
        onPointerCancel={() => {
          logsSwipeStartX.current = null;
        }}
      >
        <div
          className="relative flex flex-col justify-between cursor-pointer"
          style={{ minHeight: 190 }}
          onClick={() => {
            if (logsSwiped.current) {
              logsSwiped.current = false;
              return;
            }
            openChartLogs();
          }}
        >
          {logsPage === 0 && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 grid grid-cols-2 gap-3 pr-1">
                  <div
                    className="min-w-0 transition-opacity"
                    style={{ opacity: activityBlocked ? 0.42 : 1 }}
                  >
                    <div
                      className="leading-none font-medium tabular-nums truncate"
                      style={{ fontSize: 30, color: 'var(--text-primary)' }}
                    >
                      {allowedCount}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 max-w-full uppercase text-[length:var(--type-caption-size)] tracking-[0.07em]">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--accent)' }}
                      />
                      <span
                        className="truncate"
                        style={{ color: !activityBlocked ? 'var(--accent)' : 'var(--text-secondary)' }}
                      >
                        Allowed
                      </span>
                    </div>
                  </div>
                  <div
                    className="min-w-0 transition-opacity"
                    style={{ opacity: activityBlocked ? 1 : 0.42 }}
                  >
                    <div
                      className="leading-none font-medium tabular-nums truncate"
                      style={{ fontSize: 30, color: 'var(--text-primary)' }}
                    >
                      {blockedCount}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 max-w-full uppercase text-[length:var(--type-caption-size)] tracking-[0.07em]">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--accent-bad)' }}
                      />
                      <span
                        className="truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Blocked
                      </span>
                    </div>
                  </div>
                </div>
                <SeparateSeriesPills
                  rightSelected={activityBlocked}
                  onSelectLeft={() => setActivityBlocked(false)}
                  onSelectRight={() => setActivityBlocked(true)}
                />
              </div>

              <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                <ActivityHeatmap
                  intervals={heatmapIntervals}
                  blocked={activityBlocked}
                  light={state.theme === 'light'}
                  onCellClick={(idx) =>
                    !logsSwiped.current && pushRoute({
                      name: 'logInterval',
                      intervalIndex: idx,
                      blocked: activityBlocked,
                    })
                  }
                />
                <div
                  className="flex items-center justify-between mt-5"
                  style={{ fontSize: 'var(--type-caption-size)', color: 'var(--text-secondary)', opacity: 0.75 }}
                >
                  <span>24h</span>
                  <span>18h</span>
                  <span>12h</span>
                  <span>6h</span>
                  <span>now</span>
                </div>
              </div>
            </div>
          )}

          {firewallActive && logsPage === 1 && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-start gap-4">
                  <div>
                    <div className="font-mono-num" style={{ fontSize: 'var(--type-page-size)', color: 'var(--text-primary)' }}>
                      {topAppsBlocked
                        ? selectedAppEntry
                          ? selectedAppEntry.blockedCount
                          : blockedCount
                        : formatBytes(
                            selectedAppEntry
                              ? selectedAppEntry.wifiUpload + selectedAppEntry.mobileUpload
                              : totalUpload
                          )}
                    </div>
                    <div
                      className="uppercase"
                      style={{ fontSize: 'var(--type-caption-size)', letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}
                    >
                      {topAppsBlocked ? 'blocked' : 'Upload'}
                    </div>
                  </div>
                  {!topAppsBlocked && (
                    <div>
                      <div className="font-mono-num" style={{ fontSize: 'var(--type-page-size)', color: 'var(--text-primary)' }}>
                        {formatBytes(
                          selectedAppEntry
                            ? selectedAppEntry.wifiDownload + selectedAppEntry.mobileDownload
                            : totalDownload
                        )}
                      </div>
                      <div
                        className="uppercase"
                        style={{ fontSize: 'var(--type-caption-size)', letterSpacing: '0.15em', color: 'var(--text-secondary)', opacity: 0.8 }}
                      >
                        Download
                      </div>
                    </div>
                  )}
                </div>
                <SeparateSeriesPills
                  rightSelected={topAppsBlocked}
                  onSelectLeft={() => {
                    setTopAppsBlocked(false);
                    setSelectedBarIdx(-1);
                  }}
                  onSelectRight={() => {
                    setTopAppsBlocked(true);
                    setSelectedBarIdx(-1);
                  }}
                />
              </div>

              <div className="mt-3 mb-4">
                <TopAppsHistogram
                  entries={topAppsEntries}
                  blocked={topAppsBlocked}
                  selectedIndex={selectedBarIdx}
                  onSelect={setSelectedBarIdx}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span
                  className="uppercase truncate"
                  style={{ fontSize: 'var(--type-caption-size)', letterSpacing: '0.08em', color: 'var(--text-secondary)', opacity: 0.8 }}
                >
                  {selectedAppEntry ? selectedAppEntry.name : 'Last 24 hours'}
                </span>
                <div className="flex items-center gap-2 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  <Icon name="ic_firewall_wifi_on" size={12} />
                  <Icon name="ic_firewall_data_on" size={12} />
                </div>
              </div>
            </div>
          )}

          {logsPage === logsPageCount - 1 && (
            <div className="flex-1 flex flex-col justify-between" style={{ minHeight: 190 }}>
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <div className="flex items-baseline gap-4">
                  <div>
                    <div className="font-mono-num font-medium" style={{ fontSize: 20, color: 'var(--accent-warning)' }}>
                      ↑ {formatBytes(totalUpload)}
                    </div>
                    <div className="uppercase" style={{ fontSize: 'var(--type-caption-size)', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>
                      Upload
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-num font-medium" style={{ fontSize: 20, color: 'var(--accent)' }}>
                      ↓ {formatBytes(totalDownload)}
                    </div>
                    <div className="uppercase" style={{ fontSize: 'var(--type-caption-size)', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>
                      Download
                    </div>
                  </div>
                </div>
                <span className="uppercase" style={{ fontSize: 'var(--type-caption-size)', letterSpacing: '0.08em', color: 'var(--text-secondary)', opacity: 0.75 }}>
                  Last 24h
                </span>
              </div>
              <TrafficSplineChart history={recentHistory} />
            </div>
          )}


        </div>
        <div className="flex justify-center mt-2">
          <button
            type="button"
            aria-label={chartLogsLabel}
            onClick={openChartLogs}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer active:opacity-75 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ color: 'var(--accent)', backgroundColor: 'var(--chip-bg-highlight)' }}
          >
            <span>{chartLogsLabel}</span>
            <Icon name="ic_right_arrow_white" size={14} />
          </button>
        </div>
        <div className="flex justify-center gap-1 mt-3">
          {(firewallActive ? ['Activity', 'Top apps', 'Traffic'] : ['Activity', 'Traffic']).map((label, i) => (
            <button key={label} className="px-4 py-3 rounded-full cursor-pointer text-sm"
              style={{ background: logsPage === i ? 'var(--surface-variant)' : undefined }}
              aria-pressed={i === logsPage} onClick={() => setLogsPage(i)}>{label}</button>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
