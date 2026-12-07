/* global React */
const STEPS = [
  { n: "01", title: "Assessment", body: "Take our qualifying assessment to gauge your skills and potential." },
  { n: "02", title: "Interview & Selection", body: "Based on your assessment, you'll be interviewed and selected for a cohort." },
  { n: "03", title: "Team Matching", body: "You'll be assigned to a team that suits your skills and aspirations." },
  { n: "04", title: "Project Assignment", body: "Work on real product tasks supervised by an experienced project manager." },
  { n: "05", title: "Portfolio Building", body: "Showcase your completed project, demonstrating real-world results." },
  { n: "06", title: "Job Placement", body: "We connect you with potential employers looking for your skills." },
];

function HowItWorks() {
  return (
    <section className="how" id="how">
      <div className="how__head">
        <div className="eyebrow" style={{ color: "#F4A828" }}>The Path</div>
        <h2 className="h2">How Mentorled works.</h2>
        <p className="lead">A full-time, 12-week remote program. Six sprints. One real product.</p>
      </div>
      <div className="how__grid">
        {STEPS.map((s, i) => (
          <div className="step" key={s.n}>
            <div className="step__n">{s.n}</div>
            <h3 className="step__title">{s.title}</h3>
            <p className="step__body">{s.body}</p>
            {i < STEPS.length - 1 && (
              <svg className="step__arrow" viewBox="0 0 40 24" aria-hidden="true">
                <path d="M2 12h32m-6-6 6 6-6 6" stroke="#E76F51" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </svg>
            )}
          </div>
        ))}
      </div>
      <div className="how__cta">
        <button className="btn btn--primary btn--lg">
          Join Us and Accelerate Your Career
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  );
}

window.HowItWorks = HowItWorks;
