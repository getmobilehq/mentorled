'use client';
/* Mentorled primitives. React is read from window.React by the build shim. */
import React from 'react';

export const cx = (...a) => a.filter(Boolean).join(' ');

/* Line icons, 24 box, round caps. Paths are the ones the UI kits already used. */
const ICONS = {
  'arrow-right': 'M5 12h14m-6-6 6 6-6 6',
  check: 'M4 12l6 6L20 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: 'M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM21 21l-4.3-4.3',
  home: 'M3 12L12 4l9 8v8a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  list: 'M4 6h16M4 12h10M4 18h16',
  user: 'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zm6 10a8 8 0 0 0-20 0',
  briefcase: 'M3 7h18v12H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  message: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  grid: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  clipboard: 'M8 5H6v15h12V5h-2M9 3h6v4H9zM9 13l2 2 4-4',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
  flag: 'M5 21V4h13l-2.5 4.5L18 13H5',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  trending: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  repeat: 'M17 3l4 4-4 4M3 11V9a2 2 0 0 1 2-2h16M7 21l-4-4 4-4M21 13v2a2 2 0 0 1-2 2H3',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  alert: 'M12 3 2.5 20h19zM12 10v4M12 17h.01',
  shield: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z',
  chart: 'M4 20V4M4 20h16M9 20v-7M14 20V8M19 20v-4',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5',
  bell: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  download: 'M12 4v12m-5-5 5 5 5-5M4 20h16',
  upload: 'M12 20V8m-5 5 5-5 5 5M4 4h16',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  x: 'M6 6l12 12M18 6 6 18',
  'arrow-up': 'M12 19V5m-6 6 6-6 6 6',
  'arrow-down': 'M12 5v14m-6-6 6 6 6-6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M6 15l6-6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  play: 'M7 4l12 8-12 8z',
  sort: 'M8 4v16m0 0-3-3m3 3 3-3M16 20V4m0 0-3 3m3-3 3 3',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  pen: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
  folder: 'M3 6h6l2 2h10v11H3z',
  table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  zap: 'M13 3 4 14h7l-1 7 9-11h-7z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  logout: 'M15 4h4v16h-4M10 17l5-5-5-5M15 12H3',
  'check-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  'x-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
};
export const iconNames = Object.keys(ICONS);

export function Icon({ name, size = 20, strokeWidth = 1.5, title, className, ...rest }) {
  const d = ICONS[name];
  if (!d) return null;
  return (
    <svg
      {...rest}
      className={cx('ml-icon', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={d} />
    </svg>
  );
}

export function Logo({ src, alt = 'Mentorled', height = 28, className, ...rest }) {
  return <img {...rest} className={cx('ml-logo', className)} src={src} alt={alt} style={{ height, ...(rest.style || {}) }} />;
}

export function Button({ variant = 'primary', size = 'md', iconLeft, iconRight, loading = false, href, className, children, ...rest }) {
  const cls = cx('ml-btn', 'ml-btn--' + variant, 'ml-btn--' + size, loading && 'is-loading', className);
  const isz = size === 'sm' ? 16 : 18;
  const inner = (
    <>
      {loading ? <span className="ml-spinner" aria-hidden="true" style={{ width: isz, height: isz }} /> : iconLeft ? <Icon name={iconLeft} size={isz} /> : null}
      <span>{children}</span>
      {iconRight ? <Icon name={iconRight} size={isz} /> : null}
    </>
  );
  if (href) return <a {...rest} href={href} className={cls}>{inner}</a>;
  return <button type="button" {...rest} disabled={rest.disabled || loading} aria-busy={loading || undefined} className={cls}>{inner}</button>;
}

let uid = 0;
const useId = (given) => {
  const ref = React.useRef(null);
  if (ref.current === null) ref.current = given || 'ml-f' + ++uid;
  return given || ref.current;
};

function FieldShell({ id, label, help, error, children }) {
  return (
    <div className={cx('ml-field', error && 'is-error')}>
      {label ? <label className="ml-field__label" htmlFor={id}>{label}</label> : null}
      {children}
      {error ? <div className="ml-field__help ml-field__help--error" id={id + '-msg'}>{error}</div>
        : help ? <div className="ml-field__help" id={id + '-msg'}>{help}</div> : null}
    </div>
  );
}

export function TextField({ label, help, error, id, className, ...rest }) {
  const fid = useId(id);
  return (
    <FieldShell id={fid} label={label} help={help} error={error}>
      <input
        {...rest}
        id={fid}
        className={cx('ml-input', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || help ? fid + '-msg' : undefined}
      />
    </FieldShell>
  );
}

export function Select({ label, help, error, id, options = [], className, children, ...rest }) {
  const fid = useId(id);
  return (
    <FieldShell id={fid} label={label} help={help} error={error}>
      <select {...rest} id={fid} className={cx('ml-input ml-select', className)} aria-invalid={error ? true : undefined}>
        {children || options.map((o) => {
          const v = typeof o === 'string' ? { value: o, label: o } : o;
          return <option key={v.value} value={v.value}>{v.label}</option>;
        })}
      </select>
    </FieldShell>
  );
}

export function Checkbox({ label, className, children, ...rest }) {
  return (
    <label className={cx('ml-check', className)}>
      <input type="checkbox" {...rest} />
      <span className="ml-check__box" aria-hidden="true"><Icon name="check" size={12} strokeWidth={3} /></span>
      <span>{label || children}</span>
    </label>
  );
}

export function SearchField({ className, label = 'Search', ...rest }) {
  return (
    <label className={cx('ml-search', className)}>
      <Icon name="search" size={16} />
      <input type="search" aria-label={label} {...rest} />
    </label>
  );
}

export function Badge({ tone = 'neutral', dot = false, mono = false, className, children, ...rest }) {
  return (
    <span {...rest} className={cx('ml-badge', 'ml-badge--' + tone, mono && 'ml-badge--mono', className)}>
      {dot ? <i className="ml-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function Chip({ selected = false, onClick, className, children, ...rest }) {
  if (onClick) {
    return (
      <button type="button" {...rest} onClick={onClick} aria-pressed={selected} className={cx('ml-chip', selected && 'is-selected', className)}>
        {children}
      </button>
    );
  }
  return <span {...rest} className={cx('ml-chip', selected && 'is-selected', className)}>{children}</span>;
}

export function Avatar({ initials, name, src, size = 32, tone = 'neutral', className, ...rest }) {
  const text = initials || (name ? name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() : '');
  return (
    <span
      {...rest}
      className={cx('ml-avatar', 'ml-avatar--' + tone, className)}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)), ...(rest.style || {}) }}
      title={name}
    >
      {src ? <img src={src} alt={name || ''} /> : text}
    </span>
  );
}

export function AvatarGroup({ className, children, ...rest }) {
  return <span {...rest} className={cx('ml-avatars', className)}>{children}</span>;
}

export function ProgressBar({ value = 0, max = 100, label, valueLabel, name, size = 'md', className, ...rest }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div {...rest} className={cx('ml-progress', 'ml-progress--' + size, className)}>
      {label || valueLabel ? (
        <div className="ml-progress__head">
          <span>{label}</span>
          <span className="ml-progress__value">{valueLabel}</span>
        </div>
      ) : null}
      <div className="ml-progress__track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={name || (typeof label === 'string' ? label : 'Progress')}>
        <i style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

export function SprintSteps({ total = 6, current = 1, labels = [], className, ...rest }) {
  const steps = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <ol {...rest} className={cx('ml-steps', className)} aria-label={'Sprint ' + current + ' of ' + total}>
      {steps.map((n) => (
        <li key={n} className={cx('ml-steps__step', n < current && 'is-done', n === current && 'is-now')} aria-current={n === current ? 'step' : undefined}>
          <i aria-hidden="true" />
          <span className="ml-steps__n">{String(n).padStart(2, '0')}</span>
          {labels[n - 1] ? <span className="ml-steps__label">{labels[n - 1]}</span> : null}
        </li>
      ))}
    </ol>
  );
}

export function ImageSlot({ src, alt = '', label = 'Image', note, ratio = '4 / 3', className, ...rest }) {
  return (
    <figure {...rest} className={cx('ml-slot', !src && 'is-empty', className)} style={{ aspectRatio: ratio, ...(rest.style || {}) }}>
      {src ? <img src={src} alt={alt} /> : (
        <figcaption>
          <span className="ml-slot__label">{label}</span>
          {note ? <span className="ml-slot__note">{note}</span> : null}
        </figcaption>
      )}
    </figure>
  );
}
