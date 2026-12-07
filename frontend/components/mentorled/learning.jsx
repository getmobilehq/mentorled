'use client';
/* Mentorled progress tracking: calendar, agenda, the twelve weeks, trends and weekly reports. */
import React from 'react';
import { cx, Icon } from './primitives.jsx';
import { IconButton, StatusBadge } from './platform.jsx';

const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Calendar({ month, events = [], selected, onSelect, today, onMonthChange, legend = [], maxPerDay = 2, className, ...rest }) {
  const init = month || (today || '').slice(0, 7) || new Date().toISOString().slice(0, 7);
  const [own, setOwn] = React.useState(init);
  const ym = onMonthChange ? month || init : own;
  const y = parseInt(ym.slice(0, 4), 10), m = parseInt(ym.slice(5, 7), 10) - 1;
  const move = (d) => () => {
    const n = new Date(Date.UTC(y, m + d, 1));
    const next = n.getUTCFullYear() + '-' + pad(n.getUTCMonth() + 1);
    if (onMonthChange) onMonthChange(next); else setOwn(next);
  };
  const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= count; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  const byDay = {};
  events.forEach((e) => { (byDay[e.date] = byDay[e.date] || []).push(e); });
  return (
    <div {...rest} className={cx('ml-cal', className)}>
      <div className="ml-cal__head">
        <h3 className="ml-cal__title">{MONTHS[m]} {y}</h3>
        <span className="ml-cal__nav">
          <IconButton icon="chevron-left" label="Previous month" size="sm" onClick={move(-1)} />
          <IconButton icon="chevron-right" label="Next month" size="sm" onClick={move(1)} />
        </span>
      </div>
      <div className="ml-cal__grid" role="grid" aria-label={MONTHS[m] + ' ' + y}>
        {DAYS.map((d) => <div key={d} className="ml-cal__dow" role="columnheader">{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={'e' + i} className="ml-cal__cell is-empty" />;
          const key = iso(y, m, d), list = byDay[key] || [];
          return (
            <button type="button" key={key} className={cx('ml-cal__cell', key === today && 'is-today', key === selected && 'is-selected', (i % 7) > 4 && 'is-weekend')}
              aria-pressed={key === selected} aria-label={d + ' ' + MONTHS[m] + (list.length ? ', ' + list.length + (list.length === 1 ? ' activity' : ' activities') : '')}
              onClick={onSelect ? () => onSelect(key) : undefined}>
              <span className="ml-cal__num">{d}</span>
              <span className="ml-cal__events">
                {list.slice(0, maxPerDay).map((e, j) => <span key={j} className={cx('ml-cal__event', 'is-' + (e.tone || 'neutral'))}><i />{e.title}</span>)}
                {list.length > maxPerDay ? <span className="ml-cal__more">+{list.length - maxPerDay} more</span> : null}
              </span>
              <span className="ml-cal__dots" aria-hidden="true">{list.slice(0, 4).map((e, j) => <i key={j} className={'is-' + (e.tone || 'neutral')} />)}</span>
            </button>
          );
        })}
      </div>
      {legend.length ? <div className="ml-cal__legend">{legend.map((l) => <span key={l.label} className={'is-' + (l.tone || 'neutral')}><i />{l.label}</span>)}</div> : null}
    </div>
  );
}

export function Agenda({ title, items = [], empty = 'Nothing scheduled.', className, ...rest }) {
  return (
    <div {...rest} className={cx('ml-agenda', className)}>
      {title ? <h3 className="ml-agenda__title">{title}</h3> : null}
      {items.length ? (
        <ol className="ml-agenda__list">
          {items.map((it, i) => (
            <li key={i} className={cx('ml-agenda__item', 'is-' + (it.tone || 'neutral'), it.done && 'is-done')}>
              <time className="ml-agenda__time">{it.time || 'All day'}</time>
              <span className="ml-agenda__bar" aria-hidden="true" />
              <div className="ml-agenda__body">
                <div className="ml-agenda__name">{it.title}{it.done ? <Icon name="check" size={14} strokeWidth={2.5} title="Done" /> : null}</div>
                {it.meta ? <div className="ml-agenda__meta">{it.meta}</div> : null}
              </div>
              {it.action}
            </li>
          ))}
        </ol>
      ) : <p className="ml-agenda__empty">{empty}</p>}
    </div>
  );
}

export function WeekTrack({ weeks = [], current, selected, onSelect, label = 'Programme weeks', className, ...rest }) {
  return (
    <ol {...rest} className={cx('ml-weeks', className)} aria-label={label}>
      {weeks.map((w, i) => {
        const n = i + 1, state = n < current ? 'done' : n === current ? 'now' : 'next';
        const v = w.value == null ? null : Math.max(0, Math.min(100, w.value));
        const inner = (
          <>
            <span className="ml-weeks__bar" aria-hidden="true"><i style={{ height: (v || 0) + '%' }} /></span>
            <span className="ml-weeks__n">W{n}</span>
            <span className="ml-weeks__v">{v == null ? '–' : v + '%'}</span>
          </>
        );
        const cls = cx('ml-weeks__week', 'is-' + state, w.flag && 'is-flag', selected === n && 'is-selected');
        const name = 'Week ' + n + (v == null ? ', not started' : ', ' + v + '% complete') + (state === 'now' ? ', current week' : '') + (w.flag ? ', ' + w.flag : '');
        return (
          <li key={n}>
            {onSelect ? <button type="button" className={cls} aria-label={name} aria-current={state === 'now' ? 'step' : undefined} onClick={() => onSelect(n)}>{inner}</button>
              : <span className={cls} role="img" aria-label={name}>{inner}</span>}
          </li>
        );
      })}
    </ol>
  );
}

const LTONE = { brand: 'var(--chart-1)', ink: 'var(--chart-2)', info: 'var(--info-mark)', warning: 'var(--warning-mark)', danger: 'var(--danger)', neutral: 'var(--neutral-mark)' };
export function LineChart({ labels = [], series = [], height = 200, max, min = 0, ticks = 4, format = (n) => n, label = 'Line chart', className, ...rest }) {
  const all = series.reduce((a, s) => a.concat(s.values.filter((v) => v != null)), []);
  const top = max != null ? max : Math.max.apply(null, all.concat([1]));
  const span = top - min || 1;
  const n = Math.max(1, labels.length - 1);
  const x = (i) => (i / n) * 100, yv = (v) => 100 - ((v - min) / span) * 100;
  const lines = Array.from({ length: ticks + 1 }, (_, i) => min + (span / ticks) * (ticks - i));
  return (
    <figure {...rest} className={cx('ml-line', className)} role="group" aria-label={label}>
      <div className="ml-line__plot" style={{ height }}>
        <div className="ml-bars__grid" aria-hidden="true">{lines.map((v) => <div key={v}><span>{format(Math.round(v * 10) / 10)}</span></div>)}</div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {series.map((s, si) => (
            <polyline key={s.name} fill="none" stroke={LTONE[s.tone] || (si ? LTONE.ink : LTONE.brand)} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"
              strokeDasharray={s.dashed ? '5 4' : undefined} points={s.values.map((v, i) => (v == null ? null : x(i) + ',' + yv(v))).filter(Boolean).join(' ')} />
          ))}
        </svg>
        {series.map((s, si) => s.values.map((v, i) => (v == null ? null : (
          <span key={s.name + i} className="ml-line__pt" tabIndex={0} aria-label={s.name + ', ' + labels[i] + ': ' + format(v)} title={s.name + ' · ' + labels[i] + ': ' + format(v)}
            style={{ left: x(i) + '%', top: yv(v) + '%', background: LTONE[s.tone] || (si ? LTONE.ink : LTONE.brand) }} />
        ))))}
      </div>
      <div className="ml-line__labels" aria-hidden="true">{labels.map((l) => <span key={l}>{l}</span>)}</div>
      {series.length > 1 ? <figcaption className="ml-legend">{series.map((s, si) => <span key={s.name}><i className="ml-legend__k" style={{ background: LTONE[s.tone] || (si ? LTONE.ink : LTONE.brand) }} />{s.name}</span>)}</figcaption> : null}
    </figure>
  );
}

export function Delta({ value, dir, good, label, className, ...rest }) {
  const d = dir || (String(value).trim().charAt(0) === '-' || String(value).trim().charAt(0) === '−' ? 'down' : /^[+]?0(\D|$)/.test(String(value).trim()) ? 'flat' : 'up');
  const ok = good != null ? good : d === 'up';
  return (
    <span {...rest} className={cx('ml-delta', d === 'flat' ? 'is-flat' : ok ? 'is-good' : 'is-bad', className)}>
      {d === 'flat' ? <Icon name="minus" size={14} strokeWidth={2} /> : <Icon name={d === 'up' ? 'arrow-up' : 'arrow-down'} size={14} strokeWidth={2} />}
      <b>{value}</b>{label ? <span>{label}</span> : null}
    </span>
  );
}

export function WeekReport({ week, range, status, summary, stats = [], note, author, action, className, children, ...rest }) {
  return (
    <article {...rest} className={cx('ml-report', className)}>
      <header className="ml-report__head">
        <div>
          <div className="ml-report__week">Week {week}{range ? <span> · {range}</span> : null}</div>
          {summary ? <h3 className="ml-report__title">{summary}</h3> : null}
        </div>
        {status ? <StatusBadge status={status} /> : null}
      </header>
      {stats.length ? (
        <dl className="ml-report__stats">
          {stats.map((s) => (
            <div key={s.label}><dt>{s.label}</dt><dd>{s.value}{s.delta ? <Delta value={s.delta} good={s.good} /> : null}</dd></div>
          ))}
        </dl>
      ) : null}
      {children}
      {note ? <blockquote className="ml-report__note"><p>{note}</p>{author ? <footer>{author}</footer> : null}</blockquote> : null}
      {action ? <footer className="ml-report__foot">{action}</footer> : null}
    </article>
  );
}
