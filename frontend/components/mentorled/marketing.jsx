'use client';
/* Mentorled marketing patterns: the public site pieces. */
import React from 'react';
import { cx, Icon, Logo, Button } from './primitives.jsx';

export function Nav({ logoSrc, logoSrcDark, links = [], actions, sticky = true, className, ...rest }) {
  return (
    <header {...rest} className={cx('ml-nav', sticky && 'ml-nav--sticky', className)}>
      <div className="ml-nav__inner">
        <a className="ml-nav__logo" href="#"><Logo src={logoSrc} height={26} className={logoSrcDark ? 'ml-logo-light' : undefined} />{logoSrcDark ? <Logo src={logoSrcDark} height={26} className="ml-logo-dark" /> : null}</a>
        <nav className="ml-nav__links" aria-label="Primary">
          {links.map((l) => <a key={l.label} href={l.href || '#'}>{l.label}</a>)}
        </nav>
        {actions ? <div className="ml-nav__cta">{actions}</div> : null}
      </div>
    </header>
  );
}

export function Hero({ eyebrow, title, roles = [], interval = 2200, lead, actions, media, className, ...rest }) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (roles.length < 2) return undefined;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % roles.length), interval);
    return () => clearInterval(t);
  }, [roles.length, interval]);
  return (
    <section {...rest} className={cx('ml-hero', className)}>
      <div className="ml-hero__inner">
        <div className="ml-hero__copy">
          {eyebrow ? <div className="ml-eyebrow">{eyebrow}</div> : null}
          <h1 className="ml-hero__title">
            {title}{roles.length ? <> <span className="ml-hero__roll" key={i}>{roles[i]}</span></> : null}
          </h1>
          {lead ? <p className="ml-lead">{lead}</p> : null}
          {actions ? <div className="ml-hero__cta">{actions}</div> : null}
        </div>
        {media ? <div className="ml-hero__media">{media}</div> : null}
      </div>
    </section>
  );
}

export function FeatureCard({ media, title, action, className, children, ...rest }) {
  return (
    <article {...rest} className={cx('ml-card ml-feature', className)}>
      {media ? <div className="ml-feature__media">{media}</div> : null}
      <h3 className="ml-feature__title">{title}</h3>
      <p className="ml-card__text">{children}</p>
      {action}
    </article>
  );
}

export function StepCard({ n, title, className, children, ...rest }) {
  return (
    <article {...rest} className={cx('ml-step', className)}>
      <div className="ml-step__n">{n}</div>
      <h3 className="ml-step__title">{title}</h3>
      <p className="ml-card__text">{children}</p>
    </article>
  );
}

export function FAQ({ items = [], defaultOpen = 0, className, ...rest }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div {...rest} className={cx('ml-faq', className)}>
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div className={cx('ml-faq__item', isOpen && 'is-open')} key={f.q}>
            <button type="button" className="ml-faq__q" aria-expanded={isOpen} aria-controls={'ml-faq-a' + i} onClick={() => setOpen(isOpen ? -1 : i)}>
              <span>{f.q}</span>
              <Icon name={isOpen ? 'minus' : 'plus'} size={20} strokeWidth={2} />
            </button>
            {isOpen ? <div className="ml-faq__a" id={'ml-faq-a' + i}>{f.a}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

export function Footer({ logoSrc, tagline, columns = [], social = [], legal, locale, className, ...rest }) {
  return (
    <footer {...rest} className={cx('ml-footer', className)}>
      <div className="ml-footer__inner">
        <div className="ml-footer__brand">
          {logoSrc ? <Logo src={logoSrc} height={28} /> : null}
          {tagline ? <p>{tagline}</p> : null}
          {social.length ? (
            <div className="ml-footer__social">
              {social.map((s) => <a key={s.label} href={s.href || '#'}>{s.label}</a>)}
            </div>
          ) : null}
        </div>
        <div className="ml-footer__cols" style={{ gridTemplateColumns: 'repeat(' + Math.max(1, columns.length) + ', minmax(0, 1fr))' }}>
          {columns.map((c) => (
            <div className="ml-footer__col" key={c.title}>
              <h4>{c.title}</h4>
              {c.links.map((l) => {
                const link = typeof l === 'string' ? { label: l } : l;
                return <a key={link.label} href={link.href || '#'}>{link.label}</a>;
              })}
            </div>
          ))}
        </div>
      </div>
      {legal || locale ? <div className="ml-footer__bottom"><span>{legal}</span><span>{locale}</span></div> : null}
    </footer>
  );
}
