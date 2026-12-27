import { useMemo, useRef, useState } from 'react';
import type { HistoryEvent } from '../types';
import { useApp } from '../store/useAppState';
import { AppIconBadge } from './AppBadge';

const categories = ['Apps', 'Domain', 'Network', 'DNS'] as const;
type Category = typeof categories[number];
const decisions = ['allowed', 'blocked'] as const;
const ranges = [
  { label: '10m', minutes: 10, buckets: 10, ticks: 5 },
  { label: '1h', minutes: 60, buckets: 12, ticks: 6 },
  { label: '24h', minutes: 1440, buckets: 24, ticks: 6 },
  { label: '1w', minutes: 10080, buckets: 14, ticks: 7 },
];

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

function series(events: HistoryEvent[], category: Category, range: typeof ranges[number]) {
  const { minutes, buckets } = range;
  const window = events.filter(e => e.minutesAgo < minutes);
  const values = Array.from({ length: buckets }, () => [] as HistoryEvent[]);
  for (const event of window) {
    values[buckets - 1 - Math.floor(event.minutesAgo * buckets / minutes)].push(event);
  }
  // A single app or domain may be present in multiple buckets. Count it once in the total.
  return { total: group(window, category).size, points: values.map(bucket => group(bucket, category).size) };
}

function ago(minutes: number) {
  return minutes === 0 ? 'Now' : minutes >= 1440 ? minutes/1440+'d' : minutes >= 60 ? minutes/60+'h' : minutes+'m';
}

function ActivityGraph({ category, events }: { category: Category; events: HistoryEvent[] }) {
  const { openOverlay } = useApp();
  const [range, setRange] = useState(ranges[1]);
  const data = useMemo(() => decisions.map(decision =>
    series(events.filter(event => event.decision === decision), category, range)), [category, events, range]);
  const max = Math.max(1, ...data.flatMap(s => s.points));
  const steps = Math.min(4, max);
  const ceiling = Math.ceil(max / steps) * steps;
  const ticks = Array.from({length: steps+1}, (_, i) => i * ceiling / steps);
  const x = (i: number) => (i + 0.5) / range.buckets * 100;
  const y = (value: number) => 100 - value / ceiling * 100;
  return <>
    <div className="activity-columns graph-head">
      <div className="activity-totals" aria-live="polite">
        {data.map(({total}, i) => <strong key={i} className={decisions[i]}>{total}</strong>)}
      </div>
      <div role="group" aria-label="Graph time range" className="activity-segments activity-range">
        {ranges.map(r => <button key={r.label} aria-pressed={range === r}
          onClick={() => setRange(r)}>{r.label}</button>)}
      </div>
    </div>
    <button className="activity-plot" onClick={() => openOverlay({type: 'activityDetails'})}
      title="Open 24-hour activity, top apps and traffic"
      aria-label={category+' over '+range.label+', '+data[0].total+' allowed, '+data[1].total+' blocked. Open 24-hour charts'}>
      <span className="plot-area" aria-hidden="true">
        {ticks.map(n => <span className="plot-grid" key={n} style={{top: y(n)+'%'}}><span>{n}</span></span>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {data.map(({points}, i) => <polyline key={i} className={decisions[i]} stroke="currentColor"
            strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
            fill="none" points={points.map((p,j) => x(j)+','+y(p)).join(' ')} />)}
        </svg>
        {data.map(({points}, i) => points.map((p,j) => (
          <span key={i+'-'+j} className={'plot-marker '+decisions[i]} style={{left:x(j)+'%', top:y(p)+'%'}} />
        )))}
        {Array.from({length:range.ticks+1}, (_,i) =>
          <span className="plot-time" key={i} style={{left:i/range.ticks*100+'%'}}>
            {ago(range.minutes*(range.ticks-i)/range.ticks)}
          </span>)}
      </span>
    </button>
  </>;
}

function ActivityRow({ entries, category }: { entries: HistoryEvent[]; category: Category }) {
  const { state, updateState, pushRoute, openOverlay } = useApp();
  const event = entries[0];
  const { app, host, decision, minutesAgo } = event;
  const appName = state.apps.find(a => a.id === app)?.name ?? 'Unknown app';
  const isApp = category === 'Apps';
  const appCount = new Set(entries.map(e => e.app)).size;
  const name = isApp ? appName : category === 'Network' ? event.ip : host;
  const source = entries.some(e => e.kind !== event.kind) ? 'DNS + Network' : event.kind === 'dns' ? 'DNS' : 'Network';
  const context = isApp ? source : appCount > 1 ? appCount+' apps' : appName;
  const activeAllow = (state.temporaryAllows?.[app] ?? 0) > Date.now();
  const activeBlock = (state.temporaryBlocks?.[app] ?? 0) > Date.now();
  const active = activeAllow || activeBlock;
  const allow = decision === 'blocked';
  const action = active ? (activeAllow ? 'Revoke allow' : 'Undo block') : allow ? 'Allow (15 min)' : 'Block (15 min)';
  function toggle() {
    const until = active ? 0 : Date.now() + 900000;
    updateState(prev => ({...prev,
      temporaryAllows: {...prev.temporaryAllows, [app]:allow ? until : 0},
      temporaryBlocks: {...prev.temporaryBlocks, [app]:allow ? 0 : until},
    }));
  }
  function inspect() {
    if (isApp) pushRoute({name:'appInfo', appId:app});
    else openOverlay({type:'connTrackerSheet', eventId:event.id});
  }
  return <div className="activity-row">
    <button className="activity-entry" onClick={inspect} title={isApp ? appName : 'Latest event for '+name}>
      <AppIconBadge name={appName} appId={app} size={36} />
      <span>
        <strong>{name}</strong>
        <small>{entries.length} {decision} · {context} · {minutesAgo ? ago(minutesAgo)+' ago' : 'Just now'}</small>
      </span>
    </button>
    {isApp ? <button className={'activity-action '+(active ? 'undo' : allow ? 'allowed' : 'blocked')}
      onClick={toggle} title={action+' · '+appName}>{action}</button> :
      <button className="activity-detail" onClick={inspect} aria-label={'Inspect '+name}>›</button>}
  </div>;
}

export function HomeActivity() {
  const { state, pushRoute, openOverlay } = useApp();
  const [graph, setGraph] = useState(() => new URLSearchParams(location.search).get('view') === 'graph');
  const [mode, setMode] = useState<HistoryEvent['decision']>('blocked');
  const [category, setCategory] = useState<Category>('Apps');
  const start = useRef<{x:number; y:number; id:number} | null>(null);
  const swiped = useRef(false);
  const events = useMemo(() => [...state.history].sort((a,b) => a.minutesAgo-b.minutesAgo), [state.history]);
  const lists = useMemo(() => {
    const recent = events.filter(e => e.decision === mode && e.minutesAgo < 60);
    return categories.map(c => group(recent,c));
  }, [events, mode]);
  const rows = lists[categories.indexOf(category)];
  function select(next: Category) {
    if (next !== category) return setCategory(next);
    if (graph) return openOverlay({type:'activityDetails'});
    if (mode === 'blocked' && (category === 'Apps' || category === 'Domain')) {
      openOverlay({type:'firewallAssistSheet', initialTab:category === 'Apps' ? 'apps' : 'domains'});
    } else if (category === 'Apps') pushRoute({name:'apps'});
    else pushRoute({name:'networkLogs',tab:category === 'Network' ? 'network' : 'dns',filterDecision:mode});
  }
  return <section className={'home-activity '+mode+(graph ? ' is-graph' : '')} aria-label="Activity"
    onKeyDown={e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setGraph(e.key === 'ArrowRight');
      }
    }}>
    <div className="activity-columns">
      <div className="activity-segments activity-modes" role="group"
        aria-label={graph ? 'Activity series' : 'Activity in the last hour'}>
        {decisions.map(d => <button key={d} className={d} disabled={graph} aria-pressed={graph || mode === d}
          onClick={() => setMode(d)}>{d === 'allowed' ? 'Allowed' : 'Blocked'}</button>)}
      </div>
      <div role="group" aria-label="Activity category" className="activity-segments activity-categories">
        {categories.map((c,i) => <button key={c} aria-pressed={category === c} aria-label={c}
          title={category === c ? 'Open '+c+' details' : c} onClick={() => select(c)}>
          {!graph && <b>{lists[i].size}</b>}
          <span>{c}{!graph && c === category && <span aria-hidden="true"> ›</span>}</span>
        </button>)}
      </div>
    </div>
    <div className="activity-pager">
      {['List','Graph'].map((label,i) => <button key={label} title={label} aria-label={label+' view'}
        aria-pressed={graph === Boolean(i)} onClick={() => setGraph(Boolean(i))}><span /></button>)}
    </div>
    <div className="activity-panel" tabIndex={0} role="region" aria-label={graph ? 'Activity graph' : 'Last hour of activity'}
      onPointerDown={e => {
        swiped.current = false;
        if (!e.isPrimary || e.clientX < 18) return;
        start.current = {x:e.clientX,y:e.clientY,id:e.pointerId};
      }}
      onPointerCancel={() => { start.current = null; }}
      onPointerUp={e => {
        const point = start.current;
        if (!point || e.pointerId !== point.id) return;
        start.current = null;
        const dx = e.clientX - point.x;
        if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(e.clientY-point.y)*1.25) {
          swiped.current = true;
          setGraph(dx < 0);
        }
      }}
      onClickCapture={e => {
        if (swiped.current && e.detail) {e.stopPropagation(); e.preventDefault();}
        swiped.current = false;
      }}>
      <div hidden={!graph} className="activity-graph">
        <ActivityGraph category={category} events={events} />
      </div>
      {!graph && <div key={category+mode} className="activity-list rethink-scroll">
        {Array.from(rows, ([key,entries]) => <ActivityRow key={key} entries={entries} category={category} />)}
        {!rows.size && <p role="status">No {mode} activity in the last hour</p>}
      </div>}
    </div>
  </section>;
}
