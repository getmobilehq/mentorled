/* global React */
const MENTORS = [
  { name: "Adaeze Okonkwo", role: "Senior Engineer · ex-Stripe", initials: "AO", bg: "#A6E5B1", fg: "#154822", stars: "★ 4.9 · 28 mentees · 6 cohorts", slots: ["Tue 10:00", "Thu 15:00", "Fri 09:30"] },
  { name: "James Otieno", role: "Product Manager · Flutterwave", initials: "JO", bg: "#FAD9CE", fg: "#862C1B", stars: "★ 4.8 · 22 mentees · 4 cohorts", slots: ["Mon 14:00", "Wed 11:00"] },
  { name: "Rita Mensah", role: "Staff Designer · Andela alum", initials: "RM", bg: "#ADB6E5", fg: "#1F2657", stars: "★ 4.9 · 19 mentees · 5 cohorts", slots: ["Tue 13:00", "Fri 11:00", "Fri 16:00"] },
  { name: "Bayo Adeyemi", role: "QA Lead · Paystack", initials: "BA", bg: "#FCD583", fg: "#71430A", stars: "★ 4.7 · 12 mentees · 3 cohorts", slots: ["Wed 10:00", "Thu 09:00"] },
];

function MentorPanel() {
  return (
    <>
      <div className="sprint-head">
        <div>
          <div className="kicker">Cohort 12 · Available this week</div>
          <h2>Mentors</h2>
          <div className="tags"><span className="tag">12 active</span><span className="tag">All time zones: WAT</span></div>
        </div>
        <div style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg3)" }}>3 of 5 weekly sessions used</div>
      </div>
      <div className="mentor-grid">
        {MENTORS.map((m) => (
          <div className="mentor" key={m.name}>
            <div className="mentor__top">
              <div className="mentor__av" style={{ background: m.bg, color: m.fg }}>{m.initials}</div>
              <div>
                <div className="mentor__name">{m.name}</div>
                <div className="mentor__role">{m.role}</div>
                <div className="mentor__stat" style={{ color: "var(--mtl-amber-600)" }}>{m.stars}</div>
              </div>
            </div>
            <div className="mentor__slots">
              {m.slots.map((s) => <span className="slot" key={s}>{s}</span>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

window.MentorPanel = MentorPanel;
