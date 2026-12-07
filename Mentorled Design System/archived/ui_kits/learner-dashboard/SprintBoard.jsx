/* global React */
const COLS = [
  { name: "Backlog", n: 6, tasks: [
    { id: "SPR-041", title: "Add card-number masking", tags: [{ t: "FE", c: "" }], av: "CA", avBg: "#FAD9CE" },
    { id: "SPR-042", title: "Retry CTA on failed payment", tags: [{ t: "FE", c: "" }, { t: "Mentor", c: "amber" }], av: "CA", avBg: "#FAD9CE" },
    { id: "SPR-043", title: "Address autocomplete fallback", tags: [{ t: "Stretch", c: "clay" }], av: "TO", avBg: "#FCD583" },
  ]},
  { name: "In progress", n: 4, tasks: [
    { id: "SPR-034", title: "Review step — single screen", tags: [{ t: "FE", c: "" }, { t: "Pair", c: "green" }], av: "CA", avBg: "#FAD9CE" },
    { id: "SPR-035", title: "Toast for inline validation errors", tags: [{ t: "FE", c: "" }], av: "RM", avBg: "#ADB6E5" },
  ]},
  { name: "In review", n: 3, tasks: [
    { id: "SPR-029", title: "Address step validation rules", tags: [{ t: "FE", c: "" }, { t: "Mentor", c: "amber" }], av: "CA", avBg: "#FAD9CE" },
    { id: "SPR-031", title: "Empty cart copy + illustration", tags: [{ t: "Copy", c: "clay" }], av: "TO", avBg: "#FCD583" },
  ]},
  { name: "Shipped", n: 17, tasks: [
    { id: "SPR-022", title: "Cart drawer redesign", tags: [{ t: "FE", c: "" }, { t: "Done", c: "green" }], av: "CA", avBg: "#FAD9CE" },
    { id: "SPR-024", title: "Sticky checkout summary", tags: [{ t: "FE", c: "" }, { t: "Done", c: "green" }], av: "RM", avBg: "#ADB6E5" },
  ]},
];

function SprintBoard() {
  return (
    <>
      <div className="sprint-head">
        <div>
          <div className="kicker">Sprint 3 of 6 · Booking flow</div>
          <h2>Sprint board</h2>
          <div className="tags"><span className="tag">14-day sprint</span><span className="tag">Demo: Fri 4 PM</span></div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="bar"><i style={{ width: "62%" }} /></div>
          <div className="pct">62% · 17 of 28 tasks closed</div>
        </div>
      </div>
      <div className="kanban">
        {COLS.map((c) => (
          <div className="col" key={c.name}>
            <div className="col__head"><h4>{c.name}</h4><span className="n">{c.n}</span></div>
            {c.tasks.map((t) => (
              <div className="task" key={t.id}>
                <div className="task__id">{t.id}</div>
                <div className="task__title">{t.title}</div>
                <div className="task__row">
                  <div className="task__tags">{t.tags.map((x, i) => <span key={i} className={"task__tag " + (x.c || "")}>{x.t}</span>)}</div>
                  <div className="task__av" style={{ background: t.avBg, color: "#1B2226" }}>{t.av}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

window.SprintBoard = SprintBoard;
