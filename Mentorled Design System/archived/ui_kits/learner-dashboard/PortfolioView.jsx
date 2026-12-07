/* global React */
const ARTEFACTS = [
  { sprint: "Sprint 02", title: "Cart drawer redesign", role: "Frontend · React", img: "green" },
  { sprint: "Sprint 02", title: "Empty cart illustration set", role: "Design · Figma", img: "" },
  { sprint: "Sprint 01", title: "Onboarding research synthesis", role: "Product · Notion", img: "amber" },
  { sprint: "Sprint 01", title: "Auth flow — magic link spec", role: "Product · Notion", img: "green" },
  { sprint: "Sprint 01", title: "Discovery interview clips", role: "Research · 12 calls", img: "" },
  { sprint: "Cohort 11", title: "Booking microservice API", role: "Backend · Node", img: "amber" },
];

function PortfolioView() {
  return (
    <>
      <div className="sprint-head">
        <div>
          <div className="kicker">Your portfolio · 6 artefacts</div>
          <h2>What you've shipped</h2>
          <div className="tags"><span className="tag">Public link enabled</span><span className="tag">PDF export ready</span></div>
        </div>
        <button className="btn-send">Share portfolio →</button>
      </div>
      <div className="portfolio">
        {ARTEFACTS.map((a, i) => (
          <article className="artefact" key={i}>
            <div className={"artefact__img " + a.img}>artefact preview</div>
            <div className="artefact__body">
              <div className="artefact__sprint">{a.sprint}</div>
              <div className="artefact__title">{a.title}</div>
              <div className="artefact__role">{a.role}</div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

window.PortfolioView = PortfolioView;
