'use client';
/* Mentorled operations platform: shell, navigation, tables, charts, overlays, screening. */
import React from 'react';
import { cx, Icon, Button, Badge, Avatar, SearchField } from './primitives.jsx';

const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);
const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('en-GB') : n);

/* ---------- small controls ---------- */
export function IconButton({ icon, label, size = 'md', badge, className, ...rest }) {
  return (
    <button type="button" {...rest} aria-label={label} title={label} className={cx('ml-iconbtn', 'ml-iconbtn--' + size, className)}>
      <Icon name={icon} size={size === 'sm' ? 16 : 20} />
      {badge ? <span className="ml-iconbtn__badge" aria-hidden="true" /> : null}
    </button>
  );
}

const ANIM = { loader: null, check: 'check', live: null, bell: 'bell', download: 'download', refresh: 'repeat', arrow: 'arrow-right' };
export const animatedIconNames = Object.keys(ANIM);
export function AnimatedIcon({ name = 'loader', size = 20, label, play = true, className, ...rest }) {
  const cls = cx('ml-anim', 'ml-anim--' + name, play && 'is-playing', className);
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  if (name === 'loader') return <span {...rest} {...a11y} className={cls} style={{ width: size, height: size }}><span className="ml-spinner" style={{ width: size, height: size }} /></span>;
  if (name === 'live') return <span {...rest} {...a11y} className={cls} style={{ width: size, height: size }}><i /><i /></span>;
  if (name === 'check') {
    return (
      <span {...rest} {...a11y} className={cls} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" pathLength="1" /><path d="M8 12l3 3 5-6" pathLength="1" />
        </svg>
      </span>
    );
  }
  return <span {...rest} {...a11y} className={cls} style={{ width: size, height: size }}><Icon name={ANIM[name]} size={size} /></span>;
}

const STATUS = {
  applied: ['neutral', 'Applied'], pending: ['warning', 'Pending'], screening: ['info', 'Screening'], in_review: ['info', 'In review'],
  eligible: ['info', 'Eligible'], shortlisted: ['info', 'Shortlisted'], not_eligible: ['neutral', 'Not eligible'], not_selected: ['neutral', 'Not selected'],
  accepted: ['success', 'Accepted'], rejected: ['danger', 'Rejected'], active: ['success', 'Active'], completed: ['neutral', 'Completed'],
  microship: ['warning', 'Microship'], draft: ['neutral', 'Draft'], at_risk: ['danger', 'At risk'],
  on_track: ['success', 'On track'], watch: ['warning', 'Watch'], critical: ['danger', 'Critical'], submitted: ['info', 'Submitted'], reviewed: ['success', 'Reviewed'], due: ['warning', 'Due'], late: ['danger', 'Late'], missing: ['danger', 'Missing'], upcoming: ['neutral', 'Upcoming'],
};
export const statusNames = Object.keys(STATUS);
export function StatusBadge({ status, label, ...rest }) {
  const s = STATUS[status] || ['neutral', String(status || '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())];
  return <Badge {...rest} tone={s[0]} dot>{label || s[1]}</Badge>;
}

export function Tabs({ tabs = [], active, onChange, label = 'Views', className, ...rest }) {
  return (
    <div {...rest} role="tablist" aria-label={label} className={cx('ml-tabs', className)}>
      {tabs.map((t) => {
        const tab = typeof t === 'string' ? { id: t, label: t } : t;
        const on = active === tab.id;
        return (
          <button type="button" role="tab" key={tab.id} aria-selected={on} tabIndex={on ? 0 : -1} className={cx('ml-tabs__tab', on && 'is-active')} onClick={onChange ? () => onChange(tab.id) : undefined}>
            {tab.label}{tab.count != null ? <span className="ml-tabs__n">{fmt(tab.count)}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function Banner({ tone = 'info', title, action, floating = false, onClose, className, children, ...rest }) {
  const icon = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'x-circle' }[tone] || 'info';
  return (
    <div {...rest} role={tone === 'danger' ? 'alert' : 'status'} className={cx('ml-banner', 'ml-banner--' + tone, floating && 'ml-banner--floating', className)}>
      <Icon name={icon} size={20} />
      <div className="ml-banner__body">
        {title ? <div className="ml-banner__title">{title}</div> : null}
        {children ? <div className="ml-banner__text">{children}</div> : null}
      </div>
      {action}
      {onClose ? <IconButton icon="x" label="Dismiss" size="sm" onClick={onClose} /> : null}
    </div>
  );
}

export function EmptyState({ icon = 'search', title, action, className, children, ...rest }) {
  return (
    <div {...rest} className={cx('ml-empty', className)}>
      <span className="ml-empty__icon"><Icon name={icon} size={22} /></span>
      <div className="ml-empty__title">{title}</div>
      {children ? <p className="ml-empty__text">{children}</p> : null}
      {action}
    </div>
  );
}

export function Skeleton({ width = '100%', height = 14, lines = 1, className, ...rest }) {
  return (
    <span {...rest} aria-hidden="true" className={cx('ml-skel-wrap', className)}>
      {Array.from({ length: lines }, (_, i) => <span key={i} className="ml-skel" style={{ width: lines > 1 && i === lines - 1 ? '60%' : width, height }} />)}
    </span>
  );
}

export function Pagination({ page = 1, pageCount = 1, onChange, summary, className, ...rest }) {
  const go = (p) => () => onChange && onChange(Math.max(1, Math.min(pageCount, p)));
  return (
    <nav {...rest} aria-label="Pagination" className={cx('ml-pager', className)}>
      <span className="ml-pager__sum">{summary}</span>
      <span className="ml-pager__ctl">
        <IconButton icon="chevron-left" label="Previous page" size="sm" disabled={page <= 1} onClick={go(page - 1)} />
        <span className="ml-pager__n">{page} / {pageCount}</span>
        <IconButton icon="chevron-right" label="Next page" size="sm" disabled={page >= pageCount} onClick={go(page + 1)} />
      </span>
    </nav>
  );
}

/* ---------- page furniture ---------- */
export function PageHeader({ title, description, meta, actions, className, ...rest }) {
  return (
    <header {...rest} className={cx('ml-pagehead', className)}>
      <div className="ml-pagehead__text">
        <h1 className="ml-pagehead__title">{title}</h1>
        {description ? <p className="ml-pagehead__desc">{description}</p> : null}
        {meta ? <div className="ml-pagehead__meta">{meta}</div> : null}
      </div>
      {actions ? <div className="ml-pagehead__actions">{actions}</div> : null}
    </header>
  );
}

export function Section({ title, description, action, flush = false, className, children, ...rest }) {
  return (
    <section {...rest} className={cx('ml-section', flush && 'ml-section--flush', className)}>
      {title || action ? (
        <header className="ml-section__head">
          <div>
            <h2 className="ml-section__title">{title}</h2>
            {description ? <p className="ml-section__desc">{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className="ml-section__body">{children}</div>
    </section>
  );
}

export function Metric({ label, value, unit, note, delta, className, children, ...rest }) {
  return (
    <div {...rest} className={cx('ml-metric', className)}>
      <div className="ml-metric__label">{label}</div>
      <div className="ml-metric__value">{fmt(value)}{unit ? <span className="ml-metric__unit">{unit}</span> : null}</div>
      {delta ? <div className="ml-metric__delta">{delta}</div> : null}
      {note ? <div className="ml-metric__note">{note}</div> : null}
      {children ? <div className="ml-metric__extra">{children}</div> : null}
    </div>
  );
}

/* ---------- app shell ---------- */
export function AppShell({ logoSrc, logoSrcDark, nav = [], active, onSelect, user, theme, onToggleTheme, notifications = 0, search, product, topActions, contained = false, className, children, ...rest }) {
  const [open, setOpen] = React.useState(false);
  const pick = (id) => () => { setOpen(false); if (onSelect) onSelect(id); };
  const logo = (
    <span className="ml-app__logo">
      <img className="ml-app__logo-light" src={logoSrc} alt="Mentorled" />
      <img className="ml-app__logo-dark" src={logoSrcDark || logoSrc} alt="Mentorled" />
    </span>
  );
  const side = (
    <nav className="ml-app__nav" aria-label="Main">
      {nav.map((g, gi) => (
        <div className="ml-app__group" key={g.title || gi}>
          {g.title ? <div className="ml-app__grouptitle">{g.title}</div> : null}
          {g.items.map((n) => (
            <button type="button" key={n.id} className={cx('ml-app__item', active === n.id && 'is-active')} aria-current={active === n.id ? 'page' : undefined} onClick={pick(n.id)}>
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
              {n.count != null ? <span className="ml-app__count">{fmt(n.count)}</span> : null}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
  return (
    <div {...rest} className={cx('ml-app', contained && 'ml-app--contained', open && 'is-open', className)}>
      <aside className="ml-app__side">
        <div className="ml-app__brand">{logo}</div>
        {side}
        {product ? <div className="ml-app__product">{product}</div> : null}
      </aside>
      <div className="ml-app__scrim" onClick={() => setOpen(false)} />
      <div className="ml-app__main">
        <header className="ml-app__top">
          <IconButton className="ml-app__menu" icon={open ? 'x' : 'menu'} label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)} />
          <span className="ml-app__toplogo">{logo}</span>
          {search ? <div className="ml-app__search">{search}</div> : <span className="ml-app__spacer" />}
          {onToggleTheme ? <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={onToggleTheme} /> : null}
          {topActions ? topActions : <IconButton icon="bell" label={notifications ? notifications + ' notifications' : 'Notifications'} badge={notifications > 0} />}
          {!topActions && user ? (
            <span className="ml-app__user">
              <Avatar name={user.name} size={32} tone="brand" />
              <span className="ml-app__usertext"><b>{user.name}</b><small>{user.role}</small></span>
            </span>
          ) : null}
        </header>
        <main className="ml-app__content">{children}</main>
      </div>
    </div>
  );
}

/* ---------- data table ---------- */
function toCsv(columns, rows) {
  const esc = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const cols = columns.filter((c) => c.export !== false && c.label);
  return [cols.map((c) => esc(c.label)).join(',')].concat(rows.map((r) => cols.map((c) => esc(typeof c.export === 'function' ? c.export(r) : r[c.key])).join(','))).join('\n');
}

export function DataTable({ columns = [], rows = [], rowKey = 'id', title, search = true, searchPlaceholder = 'Search', searchKeys, filters, toolbar, pageSize = 10, selectable = false, bulkActions, exportName, onExport, loading = false, empty, onRowClick, className, ...rest }) {
  const [q, setQ] = React.useState('');
  const [sort, setSort] = React.useState(null);
  const [page, setPage] = React.useState(1);
  const [sel, setSel] = React.useState({});
  const keyOf = (r) => (typeof rowKey === 'function' ? rowKey(r) : r[rowKey]);
  const keys = searchKeys || columns.filter((c) => c.key).map((c) => c.key);
  const filtered = React.useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = needle ? rows.filter((r) => keys.some((k) => String(r[k] == null ? '' : r[k]).toLowerCase().includes(needle))) : rows.slice();
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      const val = (r) => (col && col.sortValue ? col.sortValue(r) : r[sort.key]);
      out.sort((a, b) => { const x = val(a), y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * (sort.dir === 'asc' ? 1 : -1); });
    }
    return out;
  }, [rows, q, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pageCount);
  const view = filtered.slice((cur - 1) * pageSize, cur * pageSize);
  const selKeys = Object.keys(sel).filter((k) => sel[k]);
  const allOn = view.length > 0 && view.every((r) => sel[keyOf(r)]);
  const toggleAll = () => { const n = Object.assign({}, sel); view.forEach((r) => { n[keyOf(r)] = !allOn; }); setSel(n); };
  const doSort = (c) => () => setSort(sort && sort.key === c.key ? (sort.dir === 'asc' ? { key: c.key, dir: 'desc' } : null) : { key: c.key, dir: 'asc' });
  const doExport = () => {
    const picked = selKeys.length ? filtered.filter((r) => sel[keyOf(r)]) : filtered;
    const csv = toCsv(columns, picked);
    if (onExport) return onExport(csv, picked);
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = (exportName || 'export') + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { /* the host may refuse downloads; pass onExport to handle it */ }
    return undefined;
  };
  const first = filtered.length ? (cur - 1) * pageSize + 1 : 0;
  return (
    <div {...rest} className={cx('ml-table', className)}>
      <div className="ml-table__bar">
        {title ? <h3 className="ml-table__title">{title} {loading ? null : <span className="ml-table__total">{fmt(filtered.length)}</span>}</h3> : null}
        <div className="ml-table__tools">
          {search ? <SearchField placeholder={searchPlaceholder} label={searchPlaceholder} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /> : null}
          {toolbar}
          {exportName || onExport ? <Button variant="secondary" size="sm" iconLeft="download" onClick={doExport}>{selKeys.length ? 'Export ' + selKeys.length : 'Export CSV'}</Button> : null}
        </div>
      </div>
      {filters ? <div className="ml-table__filters">{filters}</div> : null}
      {selectable && selKeys.length ? (
        <div className="ml-table__bulk" role="status">
          <span>{selKeys.length} selected</span>
          {typeof bulkActions === 'function' ? bulkActions(selKeys) : bulkActions}
          <Button variant="link" size="sm" onClick={() => setSel({})}>Clear</Button>
        </div>
      ) : null}
      <div className="ml-table__scroll">
        <table>
          <thead>
            <tr>
              {selectable ? <th className="ml-table__check"><input type="checkbox" aria-label="Select all on this page" checked={allOn} onChange={toggleAll} /></th> : null}
              {columns.map((c) => {
                const on = sort && sort.key === c.key;
                return (
                  <th key={c.key || c.label} style={{ width: c.width, textAlign: c.align }} aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {c.sortable ? (
                      <button type="button" className={cx('ml-table__sort', on && 'is-on')} onClick={doSort(c)}>
                        {c.label}<Icon name={on ? (sort.dir === 'asc' ? 'chevron-up' : 'chevron-down') : 'sort'} size={14} />
                      </button>
                    ) : c.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({ length: Math.min(pageSize, 5) }, (_, i) => (
              <tr key={'s' + i} className="is-loading">{selectable ? <td /> : null}{columns.map((c, j) => <td key={j} data-label={c.label} className={j === 0 ? 'ml-table__lead' : undefined}><Skeleton width={j === 0 ? '70%' : '50%'} /></td>)}</tr>
            )) : view.map((r) => {
              const k = keyOf(r);
              return (
                <tr key={k} className={cx(sel[k] && 'is-selected', onRowClick && 'is-clickable')} onClick={onRowClick ? () => onRowClick(r) : undefined}>
                  {selectable ? <td className="ml-table__check"><input type="checkbox" aria-label="Select row" checked={!!sel[k]} onClick={(e) => e.stopPropagation()} onChange={() => setSel(Object.assign({}, sel, { [k]: !sel[k] }))} /></td> : null}
                  {columns.map((c, j) => <td key={c.key || j} data-label={c.label} className={cx(j === 0 && 'ml-table__lead', c.actions && 'ml-table__actions')} style={{ textAlign: c.align }}>{c.render ? c.render(r) : r[c.key]}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && !view.length ? (empty || <EmptyState title="Nothing matches" icon="search">Try a different search or clear the filters.</EmptyState>) : null}
      </div>
      <Pagination page={cur} pageCount={pageCount} onChange={setPage} summary={loading ? 'Loading' : filtered.length ? first + '–' + Math.min(cur * pageSize, filtered.length) + ' of ' + fmt(filtered.length) : 'No rows'} />
    </div>
  );
}

/* ---------- charts ---------- */
const niceMax = (m) => { if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))); const n = m / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };

export function BarChart({ data = [], series = [], height = 220, max, ticks = 4, format = fmt, label = 'Bar chart', className, ...rest }) {
  const two = data.some((d) => d.value2 != null);
  const top = max || niceMax(Math.max.apply(null, data.map((d) => Math.max(d.value || 0, d.value2 || 0)).concat([1])));
  const lines = Array.from({ length: ticks + 1 }, (_, i) => (top / ticks) * (ticks - i));
  return (
    <figure {...rest} className={cx('ml-bars', className)} role="group" aria-label={label}>
      <div className="ml-bars__plot" style={{ height }}>
        <div className="ml-bars__grid" aria-hidden="true">{lines.map((v) => <div key={v}><span>{format(v)}</span></div>)}</div>
        <div className="ml-bars__cols">
          {data.map((d) => (
            <div className="ml-bars__col" key={d.label} tabIndex={0} aria-label={d.label + ': ' + format(d.value) + (two ? ' ' + (series[0] || '') + ', ' + format(d.value2 || 0) + ' ' + (series[1] || '') : '')}>
              <div className="ml-bars__pair">
                <div className="ml-bars__bar" style={{ height: ((d.value || 0) / top) * 100 + '%' }}><b>{format(d.value)}</b></div>
                {two ? <div className="ml-bars__bar ml-bars__bar--2" style={{ height: ((d.value2 || 0) / top) * 100 + '%' }}><b>{format(d.value2 || 0)}</b></div> : null}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ml-bars__labels" aria-hidden="true">{data.map((d) => <span key={d.label}>{d.label}</span>)}</div>
      {series.length ? <figcaption className="ml-legend">{series.map((s, i) => <span key={s}><i className={i ? 'ml-legend__k ml-legend__k--2' : 'ml-legend__k'} />{s}</span>)}</figcaption> : null}
    </figure>
  );
}

export function BarList({ items = [], max, format = fmt, label = 'Ranked list', className, ...rest }) {
  const top = max || Math.max.apply(null, items.map((i) => i.value).concat([1]));
  return (
    <ul {...rest} className={cx('ml-barlist', className)} aria-label={label}>
      {items.map((it) => (
        <li key={it.label}>
          <span className="ml-barlist__label" title={it.label}>{it.label}</span>
          <span className="ml-barlist__track"><i style={{ width: (it.value / top) * 100 + '%' }} /></span>
          <span className="ml-barlist__value">{format(it.value)}</span>
        </li>
      ))}
    </ul>
  );
}

const TONE = { success: 'var(--success-mark)', info: 'var(--info-mark)', warning: 'var(--warning-mark)', danger: 'var(--danger)', neutral: 'var(--neutral-mark)', brand: 'var(--chart-1)', ink: 'var(--chart-2)' };
export function DonutChart({ segments = [], size = 168, thickness = 22, centerValue, centerLabel, label = 'Breakdown', className, ...rest }) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = (size - thickness) / 2, c = 2 * Math.PI * r, gap = segments.length > 1 ? 3 : 0;
  let off = 0;
  return (
    <figure {...rest} className={cx('ml-donut', className)} role="group" aria-label={label}>
      <div className="ml-donut__ring" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} aria-hidden="true">
          <g transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'}>
            {segments.map((s) => {
              const len = total ? (s.value / total) * c : 0;
              const el = <circle key={s.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={TONE[s.tone] || TONE.neutral} strokeWidth={thickness} strokeDasharray={Math.max(0, len - gap) + ' ' + (c - Math.max(0, len - gap))} strokeDashoffset={-off} />;
              off += len;
              return el;
            })}
          </g>
        </svg>
        <div className="ml-donut__center"><b>{centerValue != null ? centerValue : fmt(total)}</b>{centerLabel ? <span>{centerLabel}</span> : null}</div>
      </div>
      <table className="ml-donut__legend">
        <tbody>
          {segments.map((s) => (
            <tr key={s.label}><th scope="row"><i style={{ background: TONE[s.tone] || TONE.neutral }} />{s.label}</th><td>{fmt(s.value)}</td><td>{pct(s.value, total)}%</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function Sparkline({ values = [], width = 160, height = 40, label = 'Trend', className, ...rest }) {
  const max = Math.max.apply(null, values.concat([1])), min = Math.min.apply(null, values.concat([0]));
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * (width - 4) + 2, height - 3 - ((v - min) / (max - min || 1)) * (height - 6)]);
  return (
    <svg {...rest} className={cx('ml-spark', className)} width={width} height={height} viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label={label}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {pts.length ? <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3" /> : null}
    </svg>
  );
}

/* ---------- overlays ---------- */
export function Dialog({ open = true, title, description, onClose, footer, size = 'md', contained = false, className, children, ...rest }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    document.addEventListener('keydown', onKey);
    if (ref.current) ref.current.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className={cx('ml-dialog__wrap', contained && 'ml-dialog__wrap--contained')}>
      <div className="ml-dialog__scrim" onClick={onClose} />
      <div {...rest} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} className={cx('ml-dialog', 'ml-dialog--' + size, className)}>
        <header className="ml-dialog__head">
          <div><h2 className="ml-dialog__title">{title}</h2>{description ? <p className="ml-dialog__desc">{description}</p> : null}</div>
          {onClose ? <IconButton icon="x" label="Close" size="sm" onClick={onClose} /> : null}
        </header>
        <div className="ml-dialog__body">{children}</div>
        {footer ? <footer className="ml-dialog__foot">{footer}</footer> : null}
      </div>
    </div>
  );
}

/* ---------- submissions ---------- */
const SOURCES = [
  { id: 'github', label: 'GitHub', icon: 'code', kind: 'Repository', test: /(^|\.)github\.com$/ },
  { id: 'figma', label: 'Figma', icon: 'pen', kind: 'Design file', test: /(^|\.)figma\.com$/ },
  { id: 'gsheet', label: 'Google Sheets', icon: 'table', kind: 'Spreadsheet', test: /^docs\.google\.com$/, path: /^\/spreadsheets/ },
  { id: 'gdoc', label: 'Google Docs', icon: 'file', kind: 'Document', test: /^docs\.google\.com$/, path: /^\/document/ },
  { id: 'gdrive', label: 'Google Drive', icon: 'folder', kind: 'Folder or file', test: /^drive\.google\.com$/ },
];
export function detectSource(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    const s = SOURCES.find((x) => x.test.test(host) && (!x.path || x.path.test(u.pathname)));
    const path = u.pathname.replace(/\/$/, '');
    return Object.assign({ host, path }, s || { id: 'link', label: host, icon: 'link', kind: 'Link' });
  } catch (e) {
    return { id: 'invalid', label: 'Not a link', icon: 'alert', kind: 'Invalid', host: '', path: '' };
  }
}
const ACCESS = { ok: null, private: ['warning', 'No access'], broken: ['danger', 'Not found'], unchecked: ['neutral', 'Not checked'], invalid: ['danger', 'Invalid link'] };
export function SubmissionLink({ url, title, access = 'ok', compact = false, className, ...rest }) {
  const s = detectSource(url);
  const state = s.id === 'invalid' ? 'invalid' : access;
  const flag = ACCESS[state];
  const detail = s.id === 'github' ? s.path.replace(/^\//, '') : s.id === 'link' ? s.host + s.path : s.kind;
  if (compact) {
    return (
      <a {...rest} href={state === 'invalid' ? undefined : url} target="_blank" rel="noreferrer noopener" className={cx('ml-sublink ml-sublink--compact', 'is-' + state, className)} title={s.label + (flag ? ' · ' + flag[1] : '')}>
        <Icon name={s.icon} size={16} /><span>{s.label}</span>
      </a>
    );
  }
  return (
    <a {...rest} href={state === 'invalid' ? undefined : url} target="_blank" rel="noreferrer noopener" className={cx('ml-sublink', 'is-' + state, className)}>
      <span className="ml-sublink__icon"><Icon name={s.icon} size={18} /></span>
      <span className="ml-sublink__text">
        <span className="ml-sublink__title">{title || s.label}</span>
        <span className="ml-sublink__meta">{title ? s.label + ' · ' : ''}{detail}</span>
      </span>
      {flag ? <Badge tone={flag[0]}>{flag[1]}</Badge> : null}
      <Icon name="external" size={16} className="ml-sublink__go" />
    </a>
  );
}

/* ---------- screening ---------- */
export function ScoreBar({ label, value, max = 100, className, ...rest }) {
  return (
    <div {...rest} className={cx('ml-score', className)}>
      <div className="ml-score__head"><span>{label}</span><b>{value}<small> / {max}</small></b></div>
      <div className="ml-score__track" role="img" aria-label={label + ': ' + value + ' of ' + max}><i style={{ width: Math.max(0, Math.min(100, (value / max) * 100)) + '%' }} /></div>
    </div>
  );
}

export function EvaluationResult({ score, max = 100, threshold, reviewMargin = 5, outcome, criteria = [], reasoning, recommendation, confidence, evaluator = 'AI-assisted', className, children, ...rest }) {
  return (
    <div {...rest} className={cx('ml-eval', className)}>
      <div className="ml-eval__top">
        <div>
          <div className="ml-eval__label">Overall score</div>
          <div className="ml-eval__score">{score}<small> / {max}</small></div>
          {threshold != null ? <div className="ml-eval__note">Eligibility threshold: {threshold}</div> : null}
        </div>
        {outcome ? <StatusBadge status={outcome} /> : null}
      </div>
      {threshold != null && Math.abs(score - threshold) <= reviewMargin ? <Banner tone="warning" title={'Borderline: within ' + reviewMargin + ' points of the threshold'}>Open the submissions before deciding. Borderline applications are never decided in a batch.</Banner> : null}
      {criteria.length ? <div className="ml-eval__grid">{criteria.map((c) => <ScoreBar key={c.label} label={c.label} value={c.value} max={c.max || 100} />)}</div> : null}
      {reasoning ? <div className="ml-eval__block"><h4>Reasoning</h4><p>{reasoning}</p></div> : null}
      {children}
      {recommendation ? (
        <div className="ml-eval__rec">
          <div><div className="ml-eval__label">Suggested decision</div><div className="ml-eval__recval">{recommendation}</div></div>
          <div className="ml-eval__conf">{evaluator}{confidence != null ? ' · ' + confidence + '% confidence' : ''}<br />A person makes the final decision.</div>
        </div>
      ) : null}
    </div>
  );
}

export function Timeline({ items = [], className, ...rest }) {
  return (
    <ol {...rest} className={cx('ml-timeline', className)}>
      {items.map((it, i) => (
        <li key={i} className={cx('ml-timeline__item', it.tone && 'is-' + it.tone)}>
          <span className="ml-timeline__dot"><Icon name={it.icon || 'check'} size={14} strokeWidth={2} /></span>
          <div className="ml-timeline__body">
            <div className="ml-timeline__top"><span className="ml-timeline__title">{it.title}</span><time>{it.time}</time></div>
            {it.body ? <p>{it.body}</p> : null}
            {it.meta ? <div className="ml-timeline__meta">{it.meta}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
