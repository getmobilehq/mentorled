/* global React */
const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="20" r="8" fill="#67C471" />
        <path d="M8 42c2-7 9-12 16-12s14 5 16 12" stroke="#23292E" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M34 14l4-4M40 18l4 0M36 22l3 2" stroke="#E76F51" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
    title: "Mentorship",
    body:
      "Work on real projects that simulate the experiences you'll face in your career. Build a strong portfolio showcasing your skills and creativity.",
    tint: "#ECFAEE",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="14" cy="14" r="6" fill="#F4A828" />
        <circle cx="34" cy="14" r="6" fill="#E76F51" />
        <circle cx="24" cy="34" r="6" fill="#67C471" />
        <path d="M14 14L24 34M34 14L24 34M14 14L34 14" stroke="#23292E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
    title: "Networking",
    body:
      "Join our community of like-minded peers and industry veterans. Build connections that will last throughout your career.",
    tint: "#FFF1E2",
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none">
        <rect x="8" y="14" width="32" height="24" rx="3" fill="#FCD583" />
        <rect x="18" y="10" width="12" height="6" rx="2" fill="#23292E" />
        <path d="M8 24h32M22 22h4v4h-4z" stroke="#23292E" strokeWidth="2.5" strokeLinecap="round" fill="#fff" />
      </svg>
    ),
    title: "Job Placement",
    body:
      "Leverage our partnerships with top tech companies for job placement opportunities. We connect you with employers looking for your skills.",
    tint: "#FFF6E6",
  },
];

function WhyChoose() {
  return (
    <section className="why" id="about">
      <div className="why__head">
        <div className="eyebrow">Why Choose Mentorled</div>
        <h2 className="h2">Three reasons our graduates ship&nbsp;faster.</h2>
      </div>
      <div className="why__grid">
        {FEATURES.map((f, i) => (
          <article className="feature" key={i}>
            <div className="feature__icon" style={{ background: f.tint }}>{f.icon}</div>
            <h3 className="h3">{f.title}</h3>
            <p>{f.body}</p>
            <button className="btn btn--link">Read more →</button>
          </article>
        ))}
      </div>
    </section>
  );
}

window.WhyChoose = WhyChoose;
