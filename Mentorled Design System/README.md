Mentorled is a work experience accelerator: a full-time, 12-week remote program that puts junior developers, designers, product managers, project managers and software testers on live agile product teams with experienced mentors. Three surfaces use this system: the marketing site (mentorled.com), the operations platform the programme team runs admissions and cohorts on, and the learner dashboard, where each fellow follows their own twelve weeks.

The system is built from the two things the brand has supplied: the logo and the live site's copy. It is ink, white and one green. Start every piece of work from those three.

## Content fundamentals

- Write to the learner in the second person, present tense, in short sentences: "You'll be assigned to a team that suits your skills and aspirations."
- Say what happens next. "Take our qualifying assessment to gauge your skills and potential."
- Answer the awkward question directly. "No, this is not a paid program, but it provides real-world experience…"
- Section headings and buttons are Title Case: "Why Choose Mentorled", "How Mentorled Works", "Register", "Get Started", "View All", "Join Us and Accelerate Your Career". Body copy is sentence case.
- An eyebrow is one short Title Case line above a heading ("Top Class Experience"). Set it in `eyebrow`. Never all-caps, never letter-spaced.
- Use real copy from the site before writing new copy. Don't invent statistics, placement rates, ratings or mentor employers; a number appears only with a source.
- Don't write in threes for rhythm ("Real projects. Real mentors. Real outcomes."), and don't use "empowering", "unleash", "next-gen", "10x", "ninja" or "rockstar".
- No emoji. No Unicode arrows or stars standing in for icons.

## Visual foundations

### Colour

- The page is `bg` (white). Text is `fg1`; secondary text is `fg2`; captions and metadata are `fg3`.
- `mtl-green-400` is the logo green. Use it only as a fill (`bg-brand`) with `fg-on-brand` (ink) on top: the primary button, the active sidebar item, the rotating role in the hero. White text on this green fails contrast; don't use it.
- Green text on a light surface is `link` (`mtl-green-700`). A green mark that carries meaning on a light surface (progress fill, success dot) is `success-mark` (`mtl-green-600`).
- `bg-inverse` (the logo ink) is the footer and the dashboard sidebar. On it, text is `fg-inverse` and `fg-inverse-2`.
- Amber and red exist only as states: `warning`, `danger` and their `-bg` and `-mark` tokens. They are never decoration. Every state shows a word; colour alone never carries it.
- One green fill per view is enough. If two things are green, one of them is wrong.
- No gradients, glows, tinted washes or pastel avatar colours.
- Blue exists only as the `info` state (shortlisted, in screening). It is never a button colour.

### Themes

- There are two themes, `light` and `dark`, switched with `data-theme` on the root element. Build with the semantic tokens (`bg`, `bg-raised`, `bg-muted`, `fg1`, `border`, `link`, `success`…) and both themes follow; the `mtl-*` palette tokens are fixed values and don't change with the theme.
- `bg-brand` and `fg-on-brand` are the same in both themes: the logo green with ink text.
- `bg-inverse` is dark in both themes, so `Logo_white.svg` always works on it. Where a logo sits on `bg` (Nav, AppShell), pass both `logoSrc` and `logoSrcDark`.
- Check a new screen in both themes before it ships; the `Themes` page shows the same components side by side.

### Type

- Headings are Host Grotesk (`h-display`, `h1`, `h2`, `h3`): weight 600 to 650, tight tracking, `text-wrap: balance`.
- Everything else is Hanken Grotesk (`h4`, `lead`, `body`, `small`, `caption`, `label`, `eyebrow`).
- IBM Plex Mono (`code`, `code-sm`) is for identifiers, sprint counters and timestamps: `SPR-0034`, `03 / 06`, `9:02`. Don't use mono for labels or as decoration.
- `h-display` appears once per page.

### Space, shape and depth

- Spacing is the 4px scale, `space-1` to `space-24`. Cards pad `space-6`; marketing sections pad `space-20` to `space-24`; dashboard sections are `space-6` to `space-8` apart.
- Radii are small because the mark's corners are: `radius-md` for buttons and inputs, `radius-lg` for cards, `radius-xl` for hero media. `radius-pill` is only for avatars, dots and progress tracks.
- Depth is a hairline. A card is `bg-raised` with a 1px `border` and no shadow. `shadow-raised` and `shadow-overlay` are for things that float over the page (menus, dialogs) and nothing else.
- Controls are outlined in `border-strong` so they read without relying on a fill.
- Don't give a card a coloured left edge, a hover lift or a tinted icon tile.

### States and motion

- Hover changes one property by one step: a fill darkens (`mtl-green-400` to `mtl-green-500`), a ghost button fills with `bg-sunken`, a link darkens to `link-hover`. Nothing moves, lifts or scales.
- Focus is a 2px solid `focus` ring with a 2px offset on every interactive element; on `bg-inverse` it is `focus-inverse`.
- Every control has the states shown on `ComponentStates`: default, hover, focus, pressed, loading, disabled; fields add filled and error. Loading keeps the label and adds a spinner.
- Motion is a fade of 120 to 320ms on `--ease-out` (declared in `components/bundle.css`). Honour `prefers-reduced-motion`.

### Layout

- Marketing pages: 1200px content width, `space-6` gutter, three columns for features and steps.
- Operations platform: `AppShell` (a 248px grouped sidebar on `bg`, a 60px top bar) with the page on `bg-sunken`, built from `PageHeader`, `Metric` and `Section` in a `ml-grid` or `ml-stack`. Content is capped at 1200px.
- Mobile web: components respond to the width of their container, not the screen. Under 900px `AppShell` turns the sidebar into a drawer and dialogs into bottom sheets; under 560px a `DataTable` turns each row into a card. `MobileViews` shows three screens at 390px. Don't design a separate mobile layout; check the same screen narrow.
- Learner dashboard: the same `AppShell`, with the learner's own navigation. It opens on the current week (`WeekTrack`, this week's `Metric`s with a `Delta`, today's `Agenda`, what is due, the latest `WeekReport`), with a `Calendar` page and a Reports page behind it.
- Sections are separated by space and, at most, one `bg-sunken` band. Don't alternate coloured sections.

### Imagery

- The site's illustrations were not supplied (`Mentorlaed-Hero.svg`, `How-Mentorled-Works.webp`, `Mentorship.png`, `Networking.png`, `Frame-427320613-1.png`). Use `ImageSlot` with the file's name until they are; don't draw stand-ins.
- Photos are well-lit and show people working together. No black and white, no grain.

## Data

- Lead a dashboard with work that is waiting ("32 applications are waiting to be evaluated"), then the headline numbers, then the charts.
- A number is `fg1`. Colour belongs to state, through `StatusBadge` and the status tokens; don't colour a number or a tile by category.
- A chart is one colour, `chart-1`, unless the colour is the data (`DonutChart` segments by status). A comparison series is `chart-2`, which differs by lightness. Every bar and segment carries its value in text.
- Show stored values as words: "Not eligible", "WEA 2025 · Batch 1", "Project Management", never `not_eligible`, `Wea_2025_batch1` or `Project_manager`. Write names in the case the person would.
- A table has search, sort and "Export CSV" through `DataTable`; the export follows the search and the selection.
- Leave out a metric that is zero because a feature is unused. An empty panel uses `EmptyState` and says why.

## Progress, week on week

- The programme is twelve weeks. Show where someone is with `WeekTrack`, never a single overall percentage.
- Compare a number with the week before using `Delta`, and say what it is compared with: "+2 on this day last week", "against week 5". A change is green when it is good, which is not always up.
- Trends are a `LineChart` of at most two series, weeks on the axis. A week that has not happened is left blank, not drawn as zero.
- Daily activities live in the `Calendar`, in four kinds with a legend: routine, session, deadline, demo. The selected day's detail is an `Agenda` beside it. State the time zone on the page.
- One `WeekReport` per learner per week: what was closed, attendance, the review score and the mentor's note as written. Reports can be downloaded one at a time or exported as a table.
- Risk has three levels, in words: On track, Watch, At risk. Every flag states its reason and who is following up; publish the rule that sets the level beside the list.

## Screening and submissions

- Applicants and fellows submit links: GitHub repositories, Figma files, Google Docs, Sheets and Drive folders. Show each with `SubmissionLink`, which names the source and whether reviewers can open it.
- The eligibility threshold is a setting of the cohort, not a constant: show it wherever a score appears. A score within five points of it is borderline; `EvaluationResult` says so, and borderline applications are decided one at a time, never in a batch.
- An assisted evaluation is a suggestion. `EvaluationResult` labels it "Suggested decision", shows the threshold and the reasoning, and says a person makes the final decision.
- In a decision dialog the action that agrees with the suggestion is `primary`, the override is `secondary`, and "Decide Later" is `ghost`. `danger` is only for deleting, after a confirm.
- Describe what a page lets a person do. Don't label features "AI-powered".
- Record every step in a `Timeline` with who or what did it.

## Iconography

- Use `Icon`: line icons on a 24px box, 1.5px stroke, round caps, in `currentColor`. Sizes: 20 inline, 18 in buttons, 16 in chips.
- The set is listed in `Mentorled.iconNames`. Add to it in `components/src/primitives.jsx` rather than loading a second family.
- Submission sources use plain icons (`code`, `pen`, `file`, `table`, `folder`) with the source named in words; don't add other companies' logos.
- `AnimatedIcon` has seven icons that move, each for one change of state (loading, success, live data, a new notification, an export, a refresh, a hovered call to action). Don't animate an icon for decoration.
- An icon accompanies a word. Social links in the footer are words, not other companies' logos.

## Logo

- Use the files in `assets/Logos/` through `Logo`; never redraw or recolour the mark.
- `mentorled-logo.svg` on `bg` and `bg-sunken`; `Logo_white.svg` or `mentorled-logo-white.svg` on `bg-inverse`.
- Keep one mark-height of clear space. Never place the logo on `bg-brand`.

## Building with the system

- Compose pages from the components. `AdminDashboard`, `ScreeningQueue`, `ScreeningDecision` and `AnalyticsOverview` show the operations platform; `Applicants`, `ApplicantJourney`, `Fellows` and `RiskDashboard` the rest of it; `LearnerDashboard`, `LearnerCalendar` and `LearnerReports` the learner's side; `MobileViews` and `LearnerMobile` both at 390px; `MarketingHome` the site.
- Sample people in the previews are invented. Don't paste real applicants' names or emails into a design.
- Use tokens by name. If a value isn't a token, it doesn't belong in the design.
- The learner dashboard, Fellows and Risk pages are designs, not records of shipped screens. Their people, teams and figures are examples.
