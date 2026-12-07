/* global React */
const { useState } = React;

const FAQS = [
  {
    q: "What is the MentorLed Work-Experience Accelerator?",
    a: "The Mentorled Work-Experience Accelerator is a full-time, 12-week remote program designed to give unemployed or junior tech professionals real-world experience by working on live projects under the guidance of experienced mentors.",
  },
  {
    q: "Who is eligible to apply?",
    a: "Unemployed or junior developers, designers, software testers, project managers, or product managers. Recent graduates from bootcamps, self-learning programs, or universities. Individuals committed to full-time participation for 12 weeks.",
  },
  {
    q: "Is this a paid program?",
    a: "No, this is not a paid program — but it provides real-world experience that will significantly boost your employability. Many past participants have secured jobs based on their work during the program.",
  },
];

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section className="faq" id="faq">
      <div className="faq__head">
        <div className="eyebrow">FAQ</div>
        <h2 className="h2">Find all the answers you need here.</h2>
        <button className="btn btn--secondary">View All</button>
      </div>
      <div className="faq__list">
        {FAQS.map((f, i) => (
          <div className={"faq__item " + (open === i ? "is-open" : "")} key={i}>
            <button className="faq__q" onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{f.q}</span>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d={open === i ? "M5 12h14" : "M12 5v14M5 12h14"} />
              </svg>
            </button>
            {open === i && <div className="faq__a">{f.a}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

window.FAQ = FAQ;
