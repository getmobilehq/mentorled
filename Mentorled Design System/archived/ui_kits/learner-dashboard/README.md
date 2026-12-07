# Learner dashboard UI kit

A plausible recreation of the **signed-in cohort dashboard** Mentorled would need to run its 12-week accelerator. Inferred from program language — *not* copied from an existing product. Flag any divergence with what's actually being built.

**Files.**
- `index.html` — interactive shell with sidebar + switchable views
- `Sidebar.jsx` — nav, cohort badge, mentor card
- `DashboardHome.jsx` — sprint header, KPI tiles, today's standup, mentor pings
- `SprintBoard.jsx` — kanban-lite for the current sprint
- `MentorPanel.jsx` — mentor matches + booking slots
- `PortfolioView.jsx` — completed sprint artefacts

**Interactive.** Sidebar items switch the main view. The composer at the bottom of the standup sends a fake message.
