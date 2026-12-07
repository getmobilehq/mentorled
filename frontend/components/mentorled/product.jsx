'use client';
/* Mentorled product patterns: the learner dashboard pieces. */
import React from 'react';
import { cx, Icon, Logo, Button, Badge, Chip, Avatar, AvatarGroup, ProgressBar, ImageSlot } from './primitives.jsx';

export function SprintCard({ kicker, title, id, description, progress, progressLabel, meta, members = [], action, className, ...rest }) {
  return (
    <article {...rest} className={cx('ml-card ml-sprintcard', className)}>
      <header className="ml-sprintcard__top">
        <div>
          {kicker ? <div className="ml-kicker">{kicker}</div> : null}
          <h3 className="ml-card__title">{title}</h3>
        </div>
        {id ? <Badge tone="solid" mono>{id}</Badge> : null}
      </header>
      {description ? <p className="ml-card__text">{description}</p> : null}
      {typeof progress === 'number' ? (
        <div>
          <ProgressBar value={progress} size="sm" label={title + ' progress'} className="ml-progress--bare" />
          <div className="ml-sprintcard__meta"><span>{progressLabel}</span><span>{meta}</span></div>
        </div>
      ) : null}
      {members.length || action ? (
        <footer className="ml-sprintcard__foot">
          <AvatarGroup>{members.map((m) => <Avatar key={m.initials || m.name} size={28} {...m} />)}</AvatarGroup>
          {action}
        </footer>
      ) : null}
    </article>
  );
}

export function MentorCard({ name, role, initials, src, skills = [], meta, slots = [], onSelectSlot, className, ...rest }) {
  return (
    <article {...rest} className={cx('ml-card ml-mentor', className)}>
      <div className="ml-mentor__top">
        <Avatar name={name} initials={initials} src={src} size={48} tone="brand" />
        <div>
          <div className="ml-mentor__name">{name}</div>
          {role ? <div className="ml-mentor__role">{role}</div> : null}
          {meta ? <div className="ml-mentor__meta">{meta}</div> : null}
        </div>
      </div>
      {skills.length ? <div className="ml-tags">{skills.map((s) => <Badge key={s}>{s}</Badge>)}</div> : null}
      {slots.length ? (
        <div className="ml-mentor__slots" role="group" aria-label={'Book a session with ' + name}>
          {slots.map((s) => (
            <button type="button" key={s} className="ml-slotbtn" onClick={onSelectSlot ? () => onSelectSlot(s) : undefined}>{s}</button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function StatTile({ label, value, note, tone = 'default', className, ...rest }) {
  return (
    <div {...rest} className={cx('ml-stat', tone === 'inverse' && 'ml-stat--inverse', className)}>
      <div className="ml-stat__label">{label}</div>
      <div className="ml-stat__value">{value}</div>
      {note ? <div className="ml-stat__note">{note}</div> : null}
    </div>
  );
}

export function TaskCard({ id, title, tags = [], assignee, className, ...rest }) {
  return (
    <article {...rest} className={cx('ml-task', className)}>
      <div className="ml-task__id">{id}</div>
      <div className="ml-task__title">{title}</div>
      <div className="ml-task__row">
        <div className="ml-tags ml-tags--tight">
          {tags.map((t) => {
            const tag = typeof t === 'string' ? { label: t } : t;
            return <Badge key={tag.label} tone={tag.tone || 'neutral'}>{tag.label}</Badge>;
          })}
        </div>
        {assignee ? <Avatar size={22} {...assignee} /> : null}
      </div>
    </article>
  );
}

export function Kanban({ columns = [], className, ...rest }) {
  return (
    <div {...rest} className={cx('ml-kanban', className)} style={{ gridTemplateColumns: 'repeat(' + columns.length + ', minmax(0, 1fr))', ...(rest.style || {}) }}>
      {columns.map((c) => (
        <section className="ml-kanban__col" key={c.name} aria-label={c.name}>
          <header className="ml-kanban__head">
            <h4>{c.name}</h4>
            <span className="ml-kanban__n">{c.count != null ? c.count : c.tasks.length}</span>
          </header>
          {c.tasks.map((t) => <TaskCard key={t.id} {...t} />)}
        </section>
      ))}
    </div>
  );
}

export function ArtefactCard({ sprint, title, role, src, alt, className, ...rest }) {
  return (
    <article {...rest} className={cx('ml-card ml-artefact', className)}>
      <ImageSlot src={src} alt={alt || title} label="Artefact preview" ratio="3 / 2" />
      <div className="ml-artefact__body">
        {sprint ? <div className="ml-mono-sm">{sprint}</div> : null}
        <div className="ml-artefact__title">{title}</div>
        {role ? <div className="ml-artefact__role">{role}</div> : null}
      </div>
    </article>
  );
}

export function PingItem({ name, role, text, time, initials, src, className, ...rest }) {
  return (
    <div {...rest} className={cx('ml-ping', className)}>
      <Avatar name={name} initials={initials} src={src} size={36} />
      <div className="ml-ping__body">
        <div className="ml-ping__top"><span className="ml-ping__name">{name}</span>{role ? <span className="ml-ping__role">{role}</span> : null}</div>
        <p className="ml-ping__text">{text}</p>
        {time ? <div className="ml-mono-sm">{time}</div> : null}
      </div>
    </div>
  );
}

export function StandupFeed({ title = "Today's standup", meta, messages = [], onSend, placeholder = 'What did you ship today?', sendLabel = 'Send', className, ...rest }) {
  const [draft, setDraft] = React.useState('');
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    if (onSend) onSend(text);
    setDraft('');
  };
  return (
    <section {...rest} className={cx('ml-card ml-standup', className)}>
      <header className="ml-panelhead"><h3>{title}</h3>{meta ? <span className="ml-mono-sm">{meta}</span> : null}</header>
      <ul className="ml-standup__list">
        {messages.map((m, i) => (
          <li key={i} className="ml-standup__msg">
            <Avatar name={m.name} initials={m.initials} size={32} />
            <div className="ml-ping__body">
              <div className="ml-ping__top"><span className="ml-ping__name">{m.name}</span><span className="ml-mono-sm">{m.time}</span></div>
              <p className="ml-ping__text">{m.text}</p>
            </div>
          </li>
        ))}
      </ul>
      {onSend ? (
        <form className="ml-standup__compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input className="ml-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
          <Button type="submit">{sendLabel}</Button>
        </form>
      ) : null}
    </section>
  );
}

export function SprintHeader({ kicker, title, tags = [], progress, progressLabel, action, className, ...rest }) {
  return (
    <header {...rest} className={cx('ml-card ml-sprinthead', className)}>
      <div>
        {kicker ? <div className="ml-kicker">{kicker}</div> : null}
        <h2 className="ml-sprinthead__title">{title}</h2>
        {tags.length ? <div className="ml-tags">{tags.map((t) => <Badge key={t}>{t}</Badge>)}</div> : null}
      </div>
      {typeof progress === 'number' ? (
        <div className="ml-sprinthead__side">
          <ProgressBar value={progress} label={title + ' progress'} className="ml-progress--bare" />
          {progressLabel ? <div className="ml-mono-sm">{progressLabel}</div> : null}
        </div>
      ) : action ? <div className="ml-sprinthead__side">{action}</div> : null}
    </header>
  );
}

export function Sidebar({ logoSrc, cohort, items = [], active, onSelect, mentor, className, ...rest }) {
  return (
    <aside {...rest} className={cx('ml-side', className)}>
      {logoSrc ? <div className="ml-side__brand"><Logo src={logoSrc} height={22} /></div> : null}
      {cohort ? (
        <div className="ml-side__cohort">
          <div className="ml-side__kicker">{cohort.kicker}</div>
          <div className="ml-side__name">{cohort.name}</div>
          {typeof cohort.progress === 'number' ? <ProgressBar value={cohort.progress} size="sm" label="Sprint progress" className="ml-progress--bare ml-progress--inverse" /> : null}
          {cohort.meta ? <div className="ml-side__meta">{cohort.meta.map((m) => <span key={m}>{m}</span>)}</div> : null}
        </div>
      ) : null}
      <nav className="ml-side__nav" aria-label="Dashboard">
        {items.map((n) => (
          <button type="button" key={n.id} className={active === n.id ? 'is-active' : undefined} aria-current={active === n.id ? 'page' : undefined} onClick={onSelect ? () => onSelect(n.id) : undefined}>
            {n.icon ? <Icon name={n.icon} size={18} /> : null}
            {n.label}
          </button>
        ))}
      </nav>
      {mentor ? (
        <div className="ml-side__mentor">
          <Avatar name={mentor.name} initials={mentor.initials} size={36} tone="brand" />
          <div>
            <div className="ml-side__label">{mentor.label || 'Your mentor'}</div>
            <div className="ml-side__mname">{mentor.name}</div>
            {mentor.role ? <div className="ml-side__role">{mentor.role}</div> : null}
            {mentor.next ? <div className="ml-side__next">{mentor.next}</div> : null}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
