import React, { useMemo, useState } from 'react';
import type { HistoryEvent, AppRecord } from '../types';
import { formatBytes } from '../store/scenarios';

export interface HeatmapInterval {
  index: number;
  allowed: number;
  blocked: number;
  hoursAgoStart: number;
  hoursAgoEnd: number;
}

export function buildHeatmapIntervals(history: HistoryEvent[]): HeatmapInterval[] {
  // 24 columns x 6 rows = 144 intervals of 10 minutes across 24 hours
  const buckets: HeatmapInterval[] = Array.from({ length: 144 }, (_, i) => ({
    index: i,
    allowed: 0,
    blocked: 0,
    hoursAgoStart: (144 - i) / 6,
    hoursAgoEnd: (143 - i) / 6,
  }));
  for (const evt of history) {
    if (evt.minutesAgo < 0 || evt.minutesAgo >= 1440) continue;
    const min = evt.minutesAgo;
    const idxFromNow = Math.floor(min / 10);
    const colIdx = Math.max(0, Math.min(143, 143 - idxFromNow));
    if (evt.decision === 'blocked') buckets[colIdx].blocked += 1;
    else buckets[colIdx].allowed += 1;
  }
  return buckets;
}

export const ActivityHeatmap: React.FC<{
  intervals: HeatmapInterval[];
  blocked: boolean;
  light: boolean;
  onCellClick: (intervalIndex: number) => void;
}> = ({ intervals, blocked, light, onCellClick }) => {
  const alphas = light ? [0, 0.58, 0.74, 0.88, 1] : [0, 0.55, 0.72, 0.88, 1];
  const fractions = [0.34, 0.78, 0.88, 0.97, 1.06];
  const cols = 24;
  const rows = 6;
  const width = 320;
  const height = 92;
  const cellW = width / cols;
  const cellH = height / rows;
  const baseRadius = 4.7;
  const activeColor = blocked ? 'var(--accent-bad)' : 'var(--accent)';
  const emptyColor = light ? 'rgba(75, 80, 91, 0.30)' : 'rgba(138, 145, 156, 0.14)';

  const [focusedInterval, setFocusedInterval] = useState<number>(143);
  const [hasFocus, setHasFocus] = useState(false);

  const focusedData = intervals[focusedInterval];
  const focusedCount = focusedData ? (blocked ? focusedData.blocked : focusedData.allowed) : 0;
  const focusedLabel = focusedData
    ? `${focusedData.hoursAgoStart.toFixed(1)}h to ${focusedData.hoursAgoEnd.toFixed(1)}h ago: ${focusedCount} ${blocked ? 'blocked' : 'allowed'}`
    : '';

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[92px] mt-1 cursor-pointer select-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        role="img"
        tabIndex={0}
        aria-label="Activity grid. Use arrow keys to select a time interval; press Enter or Space to view details."
        onFocus={() => setHasFocus(true)}
        onBlur={() => setHasFocus(false)}
        onKeyDown={(e) => {
          const col = Math.floor(focusedInterval / rows);
          const row = focusedInterval % rows;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
            setFocusedInterval(Math.min(cols - 1, col + 1) * rows + row);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            e.stopPropagation();
            setFocusedInterval(Math.max(0, col - 1) * rows + row);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            setFocusedInterval(col * rows + Math.min(rows - 1, row + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            setFocusedInterval(col * rows + Math.max(0, row - 1));
          } else if (e.key === 'Home') {
            e.preventDefault();
            e.stopPropagation();
            setFocusedInterval(0);
          } else if (e.key === 'End') {
            e.preventDefault();
            e.stopPropagation();
            setFocusedInterval(cols * rows - 1);
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            onCellClick(focusedInterval);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          const rx = (e.clientX - rect.left) / Math.max(1, rect.width);
          const ry = (e.clientY - rect.top) / Math.max(1, rect.height);
          const col = Math.max(0, Math.min(cols - 1, Math.floor(rx * cols)));
          const row = Math.max(0, Math.min(rows - 1, Math.floor(ry * rows)));
          const idx = col * rows + row;
          setFocusedInterval(idx);
          onCellClick(idx);
        }}
      >
        {Array.from({ length: rows }).map((_, row) =>
          Array.from({ length: cols }).map((__, col) => {
            const idx = col * rows + row;
            const interval = intervals[idx];
            const count = interval ? (blocked ? interval.blocked : interval.allowed) : 0;
            const level = count <= 0 ? 0 : Math.min(4, Math.floor(Math.log10(count)) + 1);
            const alpha = alphas[level];
            const r = baseRadius * fractions[level];
            const isFocused = hasFocus && idx === focusedInterval;
            return (
              <circle
                key={`${col}-${row}`}
                cx={(col + 0.5) * cellW}
                cy={(row + 0.5) * cellH}
                r={r}
                fill={level === 0 ? emptyColor : activeColor}
                fillOpacity={level === 0 ? 1 : alpha}
                stroke={isFocused ? 'var(--text-primary)' : undefined}
                strokeWidth={isFocused ? 1.5 : undefined}
              />
            );
          })
        )}
      </svg>
      {hasFocus && focusedLabel && (
        <span className="sr-only" aria-live="polite" role="status">
          {focusedLabel}
        </span>
      )}
    </div>
  );
};

export interface TopAppEntry {
  appId: number;
  name: string;
  wifiUpload: number;
  mobileUpload: number;
  wifiDownload: number;
  mobileDownload: number;
  blockedCount: number;
}

export function buildTopAppsEntries(
  history: HistoryEvent[],
  apps: AppRecord[],
  blocked: boolean
): TopAppEntry[] {
  const map = new Map<number, TopAppEntry>();
  for (const evt of history) {
    const app = apps.find((a) => a.id === evt.app);
    if (!app) continue;
    let entry = map.get(evt.app);
    if (!entry) {
      entry = {
        appId: app.id,
        name: app.name,
        wifiUpload: 0,
        mobileUpload: 0,
        wifiDownload: 0,
        mobileDownload: 0,
        blockedCount: 0,
      };
      map.set(evt.app, entry);
    }
    if (evt.decision === 'blocked') {
      entry.blockedCount += 1;
    } else if (evt.kind === 'connection') {
      if (evt.network === 'wifi') {
        entry.wifiUpload += evt.upload || 0;
        entry.wifiDownload += evt.download || 0;
      } else {
        entry.mobileUpload += evt.upload || 0;
        entry.mobileDownload += evt.download || 0;
      }
    }
  }
  const list = Array.from(map.values());
  if (blocked) {
    return list
      .filter((e) => e.blockedCount > 0)
      .sort((a, b) => b.blockedCount - a.blockedCount)
      .slice(0, 8);
  }
  return list
    .filter((e) => e.wifiUpload + e.mobileUpload + e.wifiDownload + e.mobileDownload > 0)
    .sort(
      (a, b) =>
        b.wifiUpload + b.mobileUpload + b.wifiDownload + b.mobileDownload -
        (a.wifiUpload + a.mobileUpload + a.wifiDownload + a.mobileDownload)
    )
    .slice(0, 8);
}

export const TopAppsHistogram: React.FC<{
  entries: TopAppEntry[];
  blocked: boolean;
  selectedIndex: number;
  onSelect: (index: number) => void;
}> = ({ entries, blocked, selectedIndex, onSelect }) => {
  const maxVal = useMemo(() => {
    if (entries.length === 0) return 1;
    if (blocked) return Math.max(1, ...entries.map((e) => e.blockedCount));
    return Math.max(
      1,
      ...entries.map((e) => Math.max(e.wifiUpload + e.mobileUpload, e.wifiDownload + e.mobileDownload))
    );
  }, [entries, blocked]);

  if (entries.length === 0) {
    return (
      <div
        className="w-full h-[80px] flex items-center justify-center text-xs"
        style={{ color: 'var(--text-secondary)', opacity: 0.7 }}
      >
        Nothing to show yet
      </div>
    );
  }

  return (
    <div
      className="w-full h-[80px] flex items-end justify-center gap-2 rounded-lg px-2 py-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.08)' }}
      onClick={(e) => e.stopPropagation()}
    >
      {entries.map((entry, idx) => {
        const upTotal = entry.wifiUpload + entry.mobileUpload;
        const downTotal = entry.wifiDownload + entry.mobileDownload;
        const selected = idx === selectedIndex;
        return (
          <button
            key={entry.appId}
            type="button"
            onClick={() => onSelect(idx === selectedIndex ? -1 : idx)}
            aria-label={entry.name}
            className="flex flex-col items-center justify-end h-full px-1.5 rounded-md cursor-pointer transition-colors"
            style={{
              width: 36,
              backgroundColor: selected ? 'rgba(128,128,128,0.16)' : 'transparent',
            }}
          >
            <div
              className="w-[14px] h-[14px] rounded-full flex items-center justify-center text-[8px] font-bold mb-1 shrink-0"
              style={{
                backgroundColor: 'var(--surface-variant)',
                color: 'var(--text-primary)',
                opacity: 0.9,
              }}
            >
              {entry.name.charAt(0)}
            </div>
            {blocked ? (
              <div className="w-[10px] flex-1 rounded-full overflow-hidden flex flex-col justify-end" style={{ backgroundColor: 'rgba(168,176,188,0.14)' }}>
                <div
                  className="w-full rounded-b-full"
                  style={{
                    height: `${Math.max(8, (entry.blockedCount / maxVal) * 100)}%`,
                    backgroundColor: 'var(--accent-bad)',
                  }}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-[2px] flex-1 w-[10px]">
                <div className="flex-1 rounded-t-full overflow-hidden flex flex-col justify-end" style={{ backgroundColor: 'rgba(168,176,188,0.14)' }}>
                  <div
                    className="w-full"
                    style={{
                      height: `${Math.max(upTotal > 0 ? 10 : 0, (upTotal / maxVal) * 100)}%`,
                      backgroundColor: 'var(--accent-warning)',
                    }}
                  />
                </div>
                <div className="flex-1 rounded-b-full overflow-hidden flex flex-col justify-start" style={{ backgroundColor: 'rgba(168,176,188,0.14)' }}>
                  <div
                    className="w-full"
                    style={{
                      height: `${Math.max(downTotal > 0 ? 10 : 0, (downTotal / maxVal) * 100)}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export const TrafficSplineChart: React.FC<{
  history: HistoryEvent[];
  onCardClick?: () => void;
}> = ({ history, onCardClick }) => {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const slots = useMemo(() => {
    const count = 24;
    const arr = Array.from({ length: count }, (_, i) => ({
      hourLabel: `${count - i}h`,
      upload: 0,
      download: 0,
    }));
    for (const e of history) {
      if (e.decision !== 'allowed') continue;
      const hoursAgo = Math.max(0, Math.min(23, Math.floor(e.minutesAgo / 60)));
      const idx = count - 1 - hoursAgo;
      arr[idx].upload += e.upload || 0;
      arr[idx].download += e.download || 0;
    }
    return arr;
  }, [history]);

  const maxVal = useMemo(
    () => Math.max(1024, ...slots.map((s) => Math.max(s.upload, s.download))),
    [slots]
  );

  const hasTraffic = slots.some((s) => s.upload > 0 || s.download > 0);
  const w = 320;
  const h = 112;
  const mid = h / 2;
  const amp = h / 2 - 12;

  const buildPath = (key: 'upload' | 'download', sign: number) => {
    const pts = slots.map((s, i) => ({
      x: (i / Math.max(1, slots.length - 1)) * w,
      y: mid + sign * (s[key] / maxVal) * amp,
    }));
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
    return d;
  };

  const buildArea = (key: 'upload' | 'download', sign: number) =>
    `${buildPath(key, sign)} L ${w} ${mid} L 0 ${mid} Z`;

  return (
    <div className="flex flex-col w-full h-full justify-between" onClick={onCardClick}>
      <div className="relative flex-1 min-h-[100px] mt-[2px] flex items-center justify-center">
        {!hasTraffic ? (
          <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            Nothing to show yet
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-full min-h-[100px] cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            preserveAspectRatio="none"
            tabIndex={0}
            role="slider"
            aria-label="Device-wide upload and download over the last 24 hours"
            aria-valuemin={1}
            aria-valuemax={slots.length}
            aria-valuenow={(selectedSlot ?? slots.length - 1) + 1}
            aria-valuetext={
              selectedSlot !== null
                ? `${slots[selectedSlot].hourLabel} ago, upload ${formatBytes(slots[selectedSlot].upload)}, download ${formatBytes(slots[selectedSlot].download)}`
                : 'Select an hour with arrow keys'
            }
            onFocus={() => {
              setSelectedSlot((prev) => (prev === null ? slots.length - 1 : prev));
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSlot((prev) => Math.max(0, (prev ?? slots.length - 1) - 1));
              } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSlot((prev) => Math.min(slots.length - 1, (prev ?? 0) + 1));
              } else if (e.key === 'Home') {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSlot(0);
              } else if (e.key === 'End') {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSlot(slots.length - 1);
              } else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSlot((prev) => (prev === null ? slots.length - 1 : null));
              } else if (e.key === 'Escape' && selectedSlot !== null) {
                e.preventDefault();
                e.stopPropagation();
                setSelectedSlot(null);
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const idx = Math.max(0, Math.min(slots.length - 1, Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * slots.length)));
              setSelectedSlot((prev) => (prev === idx ? null : idx));
            }}
          >
            <line x1="0" y1={mid} x2={w} y2={mid} stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
            <path d={buildArea('upload', -1)} fill="var(--accent-warning)" fillOpacity="0.24" />
            <path d={buildPath('upload', -1)} fill="none" stroke="var(--accent-warning)" strokeWidth="2" />
            <path d={buildArea('download', 1)} fill="var(--accent)" fillOpacity="0.24" />
            <path d={buildPath('download', 1)} fill="none" stroke="var(--accent)" strokeWidth="2" />
            {selectedSlot !== null && (
              <line
                x1={(selectedSlot / (slots.length - 1)) * w}
                y1="0"
                x2={(selectedSlot / (slots.length - 1)) * w}
                y2={h}
                stroke="var(--text-primary)"
                strokeOpacity="0.35"
                strokeDasharray="3 3"
              />
            )}
          </svg>
        )}
        {hasTraffic && selectedSlot !== null && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute top-1 left-1 px-2 py-0.5 rounded font-mono-num text-[10px]"
            style={{ backgroundColor: 'var(--surface-variant)', color: 'var(--text-primary)' }}
          >
            {slots[selectedSlot].hourLabel} · ↑ {formatBytes(slots[selectedSlot].upload)} · ↓ {formatBytes(slots[selectedSlot].download)}
          </div>
        )}
      </div>
      <div
        className="flex items-center mt-1.5 font-mono-num"
        style={{ fontSize: 10.5, color: 'var(--text-secondary)', opacity: 0.78, letterSpacing: '0.04em' }}
      >
        <span className="ml-[4px] text-left" style={{ flex: 1 }}>24h</span>
        <span className="text-center" style={{ flex: 2 }}>18h</span>
        <span className="text-center" style={{ flex: 2 }}>12h</span>
        <span className="text-center" style={{ flex: 2 }}>6h</span>
        <span className="mr-[4px] text-right" style={{ flex: 1 }}>now</span>
      </div>
    </div>
  );
};

export const DonutChart: React.FC<{
  segments: { label: string; value: number; color: string }[];
  size?: number;
  centerLabel?: string;
  centerSub?: string;
}> = ({ segments, size = 140, centerLabel, centerSub }) => {
  const total = Math.max(1, segments.reduce((s, x) => s + x.value, 0));
  const r = size / 2 - 14;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-variant)" strokeWidth="14" />
        {segments.map((seg, i) => {
          const frac = seg.value / total;
          const dash = frac * circ;
          const currentOffset = offset;
          offset += dash;
          if (seg.value <= 0) return null;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-currentOffset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      {(centerLabel || centerSub) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          {centerLabel && <div className="font-mono-num font-bold text-lg" style={{ color: 'var(--text-primary)' }}>{centerLabel}</div>}
          {centerSub && <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{centerSub}</div>}
        </div>
      )}
    </div>
  );
};

