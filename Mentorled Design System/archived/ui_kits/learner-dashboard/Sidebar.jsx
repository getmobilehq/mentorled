/* global React */
const { useState } = React;

const NAV = [
  { id: "home", label: "Dashboard", icon: "M3 12L12 4l9 8v8a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" },
  { id: "sprint", label: "Sprint board", icon: "M4 6h16M4 12h10M4 18h16" },
  { id: "mentors", label: "Mentors", icon: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zm6 10a8 8 0 0 0-20 0" },
  { id: "portfolio", label: "Portfolio", icon: "M3 7h18v12H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" },
  { id: "messages", label: "Messages", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { id: "settings", label: "Settings", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" },
];

function Sidebar({ view, setView }) {
  return (
    <aside className="side">
      <div className="side__brand">
        <img src="../../assets/Logo_white.svg" alt="Mentorled" />
      </div>
      <div className="side__cohort">
        <div className="kicker">Cohort 12 · Sprint 3 / 6</div>
        <div className="name">Booking flow</div>
        <div className="side__bar"><i style={{ width: "62%" }} /></div>
        <div className="meta"><span>62% complete</span><span>4d left</span></div>
      </div>
      <nav className="side__nav">
        {NAV.map((n) => (
          <button key={n.id} className={view === n.id ? "is-active" : ""} onClick={() => setView(n.id)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={n.icon} /></svg>
            {n.label}
          </button>
        ))}
      </nav>
      <div className="side__mentor">
        <div className="av">AO</div>
        <div>
          <div className="label">Your mentor</div>
          <div className="name">Adaeze Okonkwo</div>
          <div className="role">Senior Engineer</div>
          <div className="next">Next call · Thu 3:00 PM</div>
        </div>
      </div>
    </aside>
  );
}

window.Sidebar = Sidebar;
