import { AppTopBar } from './Controls';
import { TemporaryAction } from './TemporaryAction';
import type { ScreenRoute } from '../types';
import { useMemo, useRef, useState } from 'react';
import type { HistoryEvent } from '../types';
import { useApp } from '../store/useAppState';
import { AppIconBadge } from './AppBadge';

const categories = ['Apps', 'Domain', 'Network', 'DNS'] as const;
type Category = (typeof categories)[number];
const decisions = ['allowed', 'blocked'] as const;
const ranges = [
  { label: '10m', minutes: 10, buckets: 10, ticks: 5 },
  { label: '1h', minutes: 60, buckets: 12, ticks: 6 },
  { label: '24h', minutes: 1440, buckets: 24, ticks: 6 },
  { label: '1w', minutes: 10080, buckets: 14, ticks: 7 },
] as const;

type RangeDef = (typeof ranges)[number];

function group(events: HistoryEvent[], category: Category) {
  const groups = new Map<string, HistoryEvent[]>();
  for (const event of events) {
    if (category === 'Network' && event.kind !== 'connection') continue;
    if (category === 'DNS' && event.kind !== 'dns') continue;
    const key = category === 'Apps' ? String(event.app) : category === 'Domain' ? event.host : event.id;
    const entries = groups.get(key);
    if (entries) entries.push(event);
    else groups.set(key, [event]);
  }
  return groups;
}

function buildSeries(events: HistoryEvent[], category: Category, range: RangeDef) {
  const { minutes, buckets } = range;
  const inWindow = events.filter((e) => e.minutesAgo >= 0 && e.minutesAgo < minutes);
  const values = Array.from({ length: buckets }, () => [] as HistoryEvent[]);
  for (const event of inWindow) {
    const idx = Math.max(0, Math.min(buckets - 1, buckets - 1 - Math.floor((event.minutesAgo * buckets) / minutes)));
    values[idx].push(event);
  }
  // A single app or domain may appear in multiple buckets; count it once in total.
  return { total: group(inWindow, category).size, points: values.map((bucket) => group(bucket, category).size) };
}

function ago(minutes: number) {
  return minutes === 0
    ? 'Now'
    : minutes >= 1440
    ? `${Math.floor(minutes / 1440)}d`
    : minutes >= 60
    ? `${Math.floor(minutes / 60)}h`
    : `${Math.floor(minutes)}m`;
}

function formatHistorySpan(oldestMinutes: number) {
  if (oldestMinutes >= 1440) {
    const days = Math.floor(oldestMinutes / 1440);
    const hours = Math.floor((oldestMinutes % 1440) / 60);
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (oldestMinutes >= 60) {
    const hours = Math.floor(oldestMinutes / 60);
    const mins = Math.floor(oldestMinutes % 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${Math.max(1, Math.floor(oldestMinutes))}m`;
}

function ActivityGraph({
  category,
  events,
  range,
  partialNote,
}: {
  category: Category;
  events: HistoryEvent[];
  range: RangeDef;
  partialNote: string | null;
}) {
  const { pushRoute } = useApp();
  const data = useMemo(
    () =>
      decisions.map((decision) =>
        buildSeries(
          events.filter((event) => event.decision === decision),
          category,
          range
        )
      ),
    [category, events, range]
  );
  const max = Math.max(1, ...data.flatMap((s) => s.points));
  const steps = Math.min(4, max);
  const ceiling = Math.ceil(max / steps) * steps;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => (i * ceiling) / steps);
  const x = (i: number) => (range.buckets > 1 ? (i / (range.buckets - 1)) * 100 : 50);
  const y = (value: number) => 100 - (value / ceiling) * 100;

  return (
    <button
      type="button"
      className="activity-plot"
      onClick={() => pushRoute({ name: 'activityScope', category, range: range.label })}
      title="Compare activity in this range"
      aria-label={`${category} over ${range.label}: ${data[0].total} allowed (solid line), ${data[1].total} blocked (dashed line)${partialNote ? `. ${partialNote}` : ''}. Compare this range`}
    >
      <span className="plot-area" aria-hidden="true">
        {ticks.map((n) => (
          <span className="plot-grid" key={n} style={{ top: `${y(n)}%` }}>
            <span>{n}</span>
          </span>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {data.map(({ points }, i) => {
            const isBlocked = decisions[i] === 'blocked';
            return (
              <polyline
                key={decisions[i]}
                className={decisions[i]}
                stroke="currentColor"
                strokeWidth={2.5}
                strokeDasharray={isBlocked ? '6 4' : undefined}
                strokeLinecap={isBlocked ? "butt" : "round"}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                fill="none"
                points={points.map((p, j) => `${x(j)},${y(p)}`).join(' ')}
              />
            );
          })}
        </svg>
        {Array.from({ length: range.ticks + 1 }, (_, i) => (
          <span className="plot-time" key={i} style={{ left: `${(i / range.ticks) * 100}%` }}>
            {ago((range.minutes * (range.ticks - i)) / range.ticks)}
          </span>
        ))}
      </span>
      {partialNote && <span className="activity-partial-note">{partialNote}</span>}
    </button>
  );
}

function ActivityRow({ entries, category, range }: { entries: HistoryEvent[]; category: Category; range: RangeDef }) {
  const { state, pushRoute } = useApp();
  const event = entries[0];
  const { app, host, decision, minutesAgo } = event;
  const appName = state.apps.find((a) => a.id === app)?.name ?? 'Unknown app';
  const isApp = category === 'Apps';
  const appCount = new Set(entries.map((e) => e.app)).size;
  const name = isApp ? appName : category === 'Network' ? event.ip : host;
  const source = entries.some((e) => e.kind !== event.kind)
    ? 'DNS + Network'
    : event.kind === 'dns'
    ? 'DNS'
    : 'Network';
  const context = isApp ? source : appCount > 1 ? `${appCount} apps` : appName;
  function inspect() {
    if (isApp || category === 'Domain') {
      pushRoute({ name: 'activityScope', category, range: range.label, decision,
        ...(isApp ? { appId: app } : { host }) });
    } else pushRoute({ name: 'connTracker', eventId: event.id });
  }

  return (
    <div className="activity-row">
      <button
        type="button"
        className="activity-entry"
        onClick={inspect}
        title={isApp ? appName : `Requests for ${name}`}
      >
        <AppIconBadge name={appName} appId={app} size={28} appearance="outline" />
        <span>
          <strong>{name}</strong>
          <small>
            {entries.length} {decision} · {context} · {minutesAgo ? `${ago(minutesAgo)} ago` : 'Just now'}
          </small>
        </span>
      </button>
      {isApp ? (
        <TemporaryAction app={app} allow={decision === 'blocked'} compact />
      ) : (
        <button
          type="button"
          className="activity-detail"
          onClick={inspect}
          aria-label={`Inspect ${name}`}
        >
          ›
        </button>
      )}
    </div>
  );
}

export function HomeActivity() {
  const { state, pushRoute } = useApp();
  const [graph, setGraph] = useState(() => new URLSearchParams(location.search).get('view') === 'graph');
  const [mode, setMode] = useState<HistoryEvent['decision']>('blocked');
  const [category, setCategory] = useState<Category>('Apps');
  const [range, setRange] = useState<RangeDef>(ranges[1]); // Default 1h
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false);

  const events = useMemo(
    () => [...state.history].sort((a, b) => a.minutesAgo - b.minutesAgo),
    [state.history]
  );

  const windowEvents = useMemo(
    () => events.filter((e) => e.minutesAgo >= 0 && e.minutesAgo < range.minutes),
    [events, range]
  );

  const allowedLists = useMemo(() => {
    const filtered = windowEvents.filter((e) => e.decision === 'allowed');
    return categories.map((c) => group(filtered, c));
  }, [windowEvents]);

  const blockedLists = useMemo(() => {
    const filtered = windowEvents.filter((e) => e.decision === 'blocked');
    return categories.map((c) => group(filtered, c));
  }, [windowEvents]);

  const activeLists = mode === 'allowed' ? allowedLists : blockedLists;
  const rows = activeLists[categories.indexOf(category)];

  const oldestMinutes = useMemo(
    () => (events.length ? Math.max(...events.map((e) => e.minutesAgo)) : 0),
    [events]
  );

  const partialNote =
    events.length > 0 && oldestMinutes < range.minutes
      ? `Partial history · covers ${formatHistorySpan(oldestMinutes)}`
      : null;

  function selectCategory(next: Category) {
    if (next !== category) return setCategory(next);
    if (graph) return pushRoute({ name: 'activityScope', category, range: range.label });
    if (category === 'Apps' || category === 'Domain') {
      pushRoute({ name: 'activityScope', category, range: range.label, decision: mode });
    } else {
      pushRoute({
        name: 'networkLogs',
        tab: category === 'Network' ? 'network' : 'dns',
        filterDecision: mode,
        minAgoStart: 0,
        minAgoEnd: range.minutes,
        windowLabel: range.label,
      });
    }
  }

  const emptyMessage =
    range.minutes === 60
      ? `No ${mode} activity in the last hour`
      : `No ${mode} activity in the last ${range.label}`;

  return (
    <section
      className={`home-activity ${mode}${graph ? ' is-graph' : ''}`}
      aria-label="Activity"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setGraph(e.key === 'ArrowRight');
        }
      }}
    >
      {/* Row 4: Allowed/Blocked + directly tappable time range presets */}
      <div className="activity-row-top">
        <div
          className="activity-segments activity-modes"
          role="group"
          aria-label={
            graph
              ? 'Activity series legend (allowed solid blue, blocked dashed pink; both shown in graph)'
              : `Activity decision in the last ${range.label}`
          }
        >
          {decisions.map((d) => {
            const selected = graph || mode === d;
            return (
              <button
                key={d}
                type="button"
                className={d}
                disabled={graph}
                aria-pressed={selected}
                aria-label={
                  graph
                    ? `${d === 'allowed' ? 'Allowed' : 'Blocked'} (${d === 'allowed' ? 'solid blue line' : 'dashed pink line'})`
                    : d === 'allowed'
                    ? 'Allowed'
                    : 'Blocked'
                }
                onClick={() => setMode(d)}
              >
                <span className="activity-mode-face">{d === 'allowed' ? 'Allowed' : 'Blocked'}</span>
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Activity time range" className="activity-segments activity-range">
          {ranges.map((r) => (
            <button
              key={r.label}
              type="button"
              aria-pressed={range.minutes === r.minutes}
              aria-label={r.label}
              onClick={() => setRange(r)}
            >
              <span>{r.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Row 5: Categories (left) + explicit List/Graph toggle (right) */}
      <div className="activity-row-bottom">
        <div role="group" aria-label="Activity category" className="activity-segments activity-categories"
          data-wide-counts={categories.some((_, i) =>
            String(allowedLists[i].size).length + String(blockedLists[i].size).length >= 6) ? 'true' : undefined}>
          {categories.map((c, i) => {
            const allowedCount = allowedLists[i].size;
            const blockedCount = blockedLists[i].size;
            const listCount = activeLists[i].size;
            const active = category === c;
            const srText = graph
              ? `${c}, ${allowedCount} allowed and ${blockedCount} blocked in last ${range.label}`
              : `${c}, ${listCount} ${mode} in last ${range.label}`;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                aria-label={srText + (active ? ", selected; activate to open details" : "")}
                title={active ? `Open ${c} details` : c}
                onClick={() => selectCategory(c)}
              >
                <span className="activity-cat-label" aria-hidden="true">
                  {c}
                  {active && (
                    <svg className="activity-category-chevron" width="7" height="12" viewBox="0 0 9 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m3 2 4 4-4 4" />
                    </svg>
                  )}
                </span>
                <span className="activity-cat-count" aria-hidden="true">
                  {graph ? (
                    <span className="activity-cat-pair">
                      <b className="allowed">{allowedCount}</b>
                      <span className="activity-cat-sep"> / </span>
                      <b className="blocked">{blockedCount}</b>
                    </span>
                  ) : (
                    <b>{listCount}</b>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Activity view" className="activity-segments activity-view-toggle">
          <button
            type="button"
            aria-label={graph ? 'List view' : 'Graph view'}
            aria-description={graph ? 'Graph selected. Switch to list.' : 'List selected. Switch to graph.'}
            title={graph ? 'Switch to list view' : 'Switch to graph view'}
            onClick={() => setGraph(!graph)}
          >
            <span className="activity-view-icon" data-current={!graph}>
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M9 5h16M9 14h16M9 23h16" />
                <circle cx="3" cy="5" r=".55" /><circle cx="3" cy="14" r=".55" /><circle cx="3" cy="23" r=".55" />
              </svg>
            </span>
            <span className="activity-view-icon" data-current={graph}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 2v20h20" />
                <polyline points="6 16 11 8 16 12 23 3" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {graph
          ? `${category} graph, ${range.label}: ${allowedLists[categories.indexOf(category)].size} allowed (solid line), ${blockedLists[categories.indexOf(category)].size} blocked (dashed line).`
          : `${category} list, ${mode}, ${range.label}: ${rows.size} entries.`}
      </span>

      <div
        className="activity-panel"
        tabIndex={0}
        role="region"
        aria-label={graph ? `Activity graph for last ${range.label}` : `Activity list for last ${range.label}`}
        onPointerDown={(e) => {
          swiped.current = false;
          if (!e.isPrimary || e.clientX < 18) return;
          start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          const point = start.current;
          if (!point || e.pointerId !== point.id) return;
          start.current = null;
          const dx = e.clientX - point.x;
          if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(e.clientY - point.y) * 1.25) {
            swiped.current = true;
            setGraph(dx < 0);
          }
        }}
        onClickCapture={(e) => {
          if (swiped.current && e.detail) {
            e.stopPropagation();
            e.preventDefault();
          }
          swiped.current = false;
        }}
      >
        <div hidden={!graph} className="activity-graph">
          <ActivityGraph category={category} events={events} range={range} partialNote={partialNote} />
        </div>
        {!graph && (
          <div key={`${category}-${mode}-${range.label}`} className="activity-list rethink-scroll">
            {Array.from(rows, ([key, entries]) => (
              <ActivityRow key={key} entries={entries} category={category} range={range} />
            ))}
            {!rows.size && <p role="status">{emptyMessage}</p>}
            {partialNote && rows.size > 0 && (
              <div className="activity-partial-note activity-partial-list">{partialNote}</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

type Scope = Extract<ScreenRoute, { name: 'activityScope' }>;

export function ActivityScope({ route }: { route: Scope }) {
  const { state, popRoute, pushRoute } = useApp();
  const { category, decision, appId, host } = route;
  const range = ranges.find(r => r.label === route.range)!;
  const individual = appId !== undefined || host !== undefined;
  const title = appId !== undefined ? state.apps.find(a => a.id === appId)?.name ?? 'Unknown app' : host ?? category;
  const events = useMemo(() => state.history.filter(e =>
    e.minutesAgo >= 0 && e.minutesAgo < range.minutes &&
    (appId === undefined || e.app === appId) && (host === undefined || e.host === host)
  ).sort((a,b) => a.minutesAgo - b.minutesAgo), [state.history, range, appId, host]);
  const oldest = Math.max(0, ...state.history.map(e => e.minutesAgo));
  const link = 'min-h-12 px-3 text-sm font-medium text-[var(--accent)]';
  return (
    <div className="flex flex-col h-full bg-[var(--bg)] text-[var(--text-primary)]">
      <AppTopBar title={title} subtitle={{'10m':'Last 10 minutes','1h':'Last hour','24h':'Last 24 hours','1w':'Last week'}[range.label]} onBack={popRoute} />
      <div className="rethink-scroll flex-1 min-h-0 px-3 pb-5">
        {state.history.length > 0 && oldest < range.minutes &&
          <p className="text-xs text-[var(--text-secondary)]">Partial history · covers {formatHistorySpan(oldest)}</p>}
        {!decision && <button className={link} onClick={() => pushRoute({name:'activityDetails'})}>All activity · 24h charts</button>}
        {appId !== undefined && <button className={link} onClick={() => pushRoute({name:'appInfo', appId})}>App settings</button>}
        {decisions.filter(d => !decision || d === decision).map(d => {
          const matching = events.filter(e => e.decision === d);
          const groups = group(matching, category);
          const count = individual ? matching.length : groups.size;
          return (
            <section key={d} className="my-3" aria-label={d}>
              <h2 className="font-medium text-sm py-2">{d === 'allowed' ? 'Allowed' : 'Blocked'} · {count} {individual ? 'requests' : category === 'Domain' ? 'domains' : category === 'Apps' ? 'apps' : 'events'}</h2>
              {individual ? matching.map(e => (
                <button key={e.id} className="block text-left w-full py-3 min-h-12 border-b border-[var(--border)] [overflow-wrap:anywhere]"
                  onClick={() => pushRoute({name:'connTracker', eventId:e.id})}>
                  <span className="block text-sm">{e.host} · {e.ip}</span>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {state.apps.find(a => a.id === e.app)?.name ?? 'Unknown app'} · {e.kind === 'dns' ? 'DNS' : 'Network'} · {e.minutesAgo ? ago(e.minutesAgo) + ' ago' : 'Just now'}
                  </span>
                </button>
              )) : Array.from(groups, ([key, entries]) =>
                <ActivityRow key={key} entries={entries} category={category} range={range} />)}
            </section>
          );
        })}
        {!individual && decision === 'blocked' &&
          <button className={link} onClick={() => pushRoute({name:'firewallAssist', initialTab:category === 'Apps' ? 'apps' : 'domains'})}>Recently Blocked · 15 min</button>}
        {!individual && category === 'Apps' && decision === 'allowed' &&
          <button className={link} onClick={() => pushRoute({name:'apps'})}>All installed apps</button>}
      </div>
    </div>
  );
}
