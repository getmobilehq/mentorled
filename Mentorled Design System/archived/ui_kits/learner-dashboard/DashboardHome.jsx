/* global React */
const { useState } = React;

const SEED_MSGS = [
  { name: "Chinonso A.", initials: "CA", color: "#FAD9CE", text: "Finished the address validation. Picking up the review step next.", time: "9:02" },
  { name: "Tola O.", initials: "TO", color: "#FCD583", text: "Stakeholder review at 2. I'll share Loom by EOD.", time: "9:04" },
  { name: "Adaeze O.", initials: "AO", color: "#A6E5B1", text: "Nice work on the empty-state copy. One small ask — can we add a retry CTA?", time: "9:11" },
];

function DashboardHome() {
  const [msgs, setMsgs] = useState(SEED_MSGS);
  const [draft, setDraft] = useState("");
  const send = () => {
    if (!draft.trim()) return;
    setMsgs([...msgs, { name: "You", initials: "YO", color: "#ADB6E5", text: draft, time: "now" }]);
    setDraft("");
  };
  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="label">Sprint velocity</div><div className="v">42</div><div className="delta">+6 from last sprint</div></div>
        <div className="kpi warm"><div className="label">Days remaining</div><div className="v">04</div><div className="delta" style={{ color: "var(--mtl-clay-600)" }}>of 14</div></div>
        <div className="kpi"><div className="label">Tasks closed</div><div className="v">17 / 28</div><div className="delta">on track</div></div>
        <div className="kpi green"><div className="label">Mentor rating</div><div className="v">4.9</div><div className="delta">last review</div></div>
      </div>

      <div className="sprint-head">
        <div>
          <div className="kicker">Sprint 3 of 6 · Build phase</div>
          <h2>Booking flow — checkout polish</h2>
          <div className="tags">
            <span className="tag">React</span>
            <span className="tag">TypeScript</span>
            <span className="tag">Stripe</span>
            <span className="tag">Pair: Tola, Adaeze</span>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="bar"><i style={{ width: "62%" }} /></div>
          <div className="pct">62% · 17 of 28 tasks closed</div>
        </div>
      </div>

      <div className="cols">
        <div className="card">
          <h3>Today's standup <span className="small">3 updates · 8:55 AM WAT</span></h3>
          {msgs.map((m, i) => (
            <div className="standup__msg" key={i}>
              <div className="standup__av" style={{ background: m.color, color: "#1B2226" }}>{m.initials}</div>
              <div style={{ flex: 1 }}>
                <div className="standup__top">
                  <span className="standup__name">{m.name}</span>
                  <span className="standup__time">{m.time}</span>
                </div>
                <p className="standup__text">{m.text}</p>
              </div>
            </div>
          ))}
          <div className="standup__compose">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="What did you ship today?" onKeyDown={(e) => e.key === "Enter" && send()} />
            <button className="btn-send" onClick={send}>Send</button>
          </div>
        </div>

        <div className="card">
          <h3>Mentor pings <span className="small">2 new</span></h3>
          <div className="ping">
            <div className="ping__av">AO</div>
            <div style={{ flex: 1 }}>
              <div className="ping__top"><span className="ping__name">Adaeze Okonkwo</span><span className="ping__role">Engineering</span></div>
              <p className="ping__text">Pushed comments on PR #142. Mostly nits, one architectural ask.</p>
              <div className="ping__time">12 min ago</div>
            </div>
          </div>
          <div className="ping">
            <div className="ping__av" style={{ background: "var(--mtl-green-100)", color: "var(--mtl-green-700)" }}>JO</div>
            <div style={{ flex: 1 }}>
              <div className="ping__top"><span className="ping__name">James Otieno</span><span className="ping__role">Product</span></div>
              <p className="ping__text">Heads up — Friday demo moved to 4 PM. Bring the Loom.</p>
              <div className="ping__time">1h ago</div>
            </div>
          </div>
          <div className="ping">
            <div className="ping__av" style={{ background: "var(--mtl-clay-100)", color: "var(--mtl-clay-700)" }}>RM</div>
            <div style={{ flex: 1 }}>
              <div className="ping__top"><span className="ping__name">Rita Mensah</span><span className="ping__role">Design</span></div>
              <p className="ping__text">New empty states are in Figma. Page 4, frame 12.</p>
              <div className="ping__time">3h ago</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

window.DashboardHome = DashboardHome;
