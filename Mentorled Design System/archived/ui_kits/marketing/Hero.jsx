/* global React */
const { useEffect, useState } = React;

const ROLES = [
  "Developers",
  "Project Managers",
  "Product Managers",
  "Product Designers",
  "Software Testers",
];

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % ROLES.length), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="hero">
      <div className="hero__inner">
        <div className="hero__copy">
          <div className="eyebrow">Top Class Experience</div>
          <h1 className="h-display">
            Work&nbsp;experience accelerator&nbsp;for{" "}
            <span className="hero__roll" key={i}>{ROLES[i]}</span>
          </h1>
          <p className="lead">
            Get work experience by building real-world projects alongside other team members.
            Six sprints. Twelve weeks. A portfolio you can defend in an interview.
          </p>
          <div className="hero__cta">
            <button className="btn btn--primary btn--lg">
              Register
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </button>
            <button className="btn btn--ghost btn--lg">How it works</button>
          </div>
          <div className="hero__proof">
            <div className="avatars">
              <span className="av" style={{ background: "#FAD9CE", color: "#862C1B" }}>CA</span>
              <span className="av" style={{ background: "#FCD583", color: "#71430A" }}>TO</span>
              <span className="av" style={{ background: "#A6E5B1", color: "#154822" }}>AO</span>
              <span className="av" style={{ background: "#ADB6E5", color: "#1F2657" }}>RM</span>
            </div>
            <div className="hero__proof-text">
              <strong>1,200+</strong> developers shipped&nbsp;·&nbsp;
              <strong>74%</strong> placed in 6 months
            </div>
          </div>
        </div>

        <div className="hero__art">
          <div className="hero__art-card">
            <div className="hero__art-placeholder">Hero illustration</div>
            <div className="hero__art-caption">Mentorlaed-Hero.svg — source not bundled</div>
          </div>
          <svg className="hero__star" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 0l3.5 12.5L32 16l-12.5 3.5L16 32l-3.5-12.5L0 16l12.5-3.5z" fill="#67C471" />
          </svg>
          <div className="hero__sprint">
            <div className="hero__sprint-row">
              <span className="hero__sprint-dot" />
              <span>Sprint 3 / 6 · Booking flow</span>
            </div>
            <div className="hero__sprint-bar"><i style={{ width: "62%" }} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

window.Hero = Hero;
