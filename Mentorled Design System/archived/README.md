# Mentorled Design System

> Vibrant. Warm. Hands-on. The look and feel of a 12-week sprint where junior developers ship real work alongside seasoned mentors.

---

## What is Mentorled?

**Mentorled** is a **Work Experience Accelerator** for early-career tech professionals. It runs a **full-time, 12-week remote program** that places unemployed and junior developers, designers, product managers, project managers, and software testers onto **live agile product teams** under the guidance of experienced mentors.

**Audience.** Recent grads from universities, bootcamps, and self-taught learners. People with the skills but no résumé line yet. The program is free for participants; revenue comes from partner companies who hire from the talent pool.

**Promise.** *Six sprints. Real product. A portfolio you can defend in an interview.*

**Products represented in this system.**
1. **Marketing website** — `mentorled.com` (About, For Companies, Apply). Built on WordPress + Elementor. Public face of the brand.
2. **Learner / Cohort dashboard** — the (implied) signed-in product where applicants take assessments, get matched to teams, manage sprints, see standups, submit portfolio artefacts.

> Both UI kits live in `ui_kits/` and demonstrate the brand applied end-to-end.

---

## Sources

| Source | What we read | Where |
|---|---|---|
| Logo (color) | `uploads/mentorled-logo.svg` → `assets/mentorled-logo.svg` | wordmark + geometric "M" mark |
| Logo (white) | `uploads/Logo_white.svg`, `uploads/mentorled-logo-white.svg` | dark-background variants |
| Live website | https://mentorled.com — hero copy, Why Choose, How Mentorled Works, FAQs | tone, sections, IA |

> No Figma file, no codebase, no slide deck were attached. The product UI (`learner-dashboard`) is **inferred from program language** ("agile product team", "6 sprints", "qualifying assessment", "interview & selection", "team matching", "project assignment", "portfolio building", "job placement") rather than copied from a real screen. See **Caveats** at the bottom of this README.

---

## Quick index

```
.
├── README.md                  ← you are here
├── SKILL.md                   ← Agent-Skill manifest (portable to Claude Code)
├── colors_and_type.css        ← CSS vars: palette + semantic tokens + type
├── assets/
│   ├── mentorled-logo.svg         (color, on light)
│   ├── mentorled-logo-white.svg   (white, on dark)
│   └── Logo_white.svg             (white mark + wordmark, alt)
├── preview/                   ← cards rendered in the Design System tab
│   ├── colors-primary.html        Brand green scale
│   ├── colors-warm.html           Clay + amber scales
│   ├── colors-neutral.html        Paper + ink
│   ├── colors-semantic.html       Success/warning/danger/info
│   ├── type-display.html          Fraunces display sizes
│   ├── type-ui.html               Plus Jakarta Sans scale
│   ├── type-mono.html             JetBrains Mono
│   ├── radii.html                 Border-radius scale
│   ├── shadow.html                Elevation system
│   ├── spacing.html               4px-base spacing rhythm
│   ├── buttons.html               Primary / secondary / ghost / link
│   ├── form-inputs.html           Text fields, select, checkbox
│   ├── badges-and-chips.html      Status pills + skill chips
│   ├── card-cohort.html           "Sprint card" pattern
│   ├── card-mentor.html           Mentor profile card
│   ├── progress.html              Sprint progress + assessment bars
│   ├── logos.html                 Logo lockups
│   └── illustration-style.html    Visual motif notes
├── ui_kits/
│   ├── marketing/                 Marketing site recreation
│   │   ├── README.md
│   │   ├── index.html
│   │   ├── Nav.jsx
│   │   ├── Hero.jsx
│   │   ├── WhyChoose.jsx
│   │   ├── HowItWorks.jsx
│   │   ├── FAQ.jsx
│   │   └── Footer.jsx
│   └── learner-dashboard/         Cohort app recreation
│       ├── README.md
│       ├── index.html
│       ├── Sidebar.jsx
│       ├── DashboardHome.jsx
│       ├── SprintBoard.jsx
│       ├── MentorPanel.jsx
│       └── PortfolioView.jsx
```

---

## Content fundamentals

Mentorled writes the way a no-nonsense bootcamp lead talks — direct, encouraging, slightly informal. Not "growth-marketing breathless". Not "corporate-LMS dry". Just *let's-get-you-shipping*.

### Voice in one paragraph
We address you in the **second person ("you"), present tense**, with short imperative sentences. We say *you'll work*, *you'll be assigned*, *you'll showcase*. We are **the program**, not "Mentorled, Inc." — internal voice is plural-implicit, not the royal "we" of a SaaS startup. We celebrate the *learner's* outcome, not our own platform.

### Casing
- **Section headings**: Title Case ("Why Choose Mentorled", "How Mentorled Works", "Find All The Answers You Need Here").
- **Buttons / CTAs**: Title Case, short verbs — *Register, Get Started, View All, Join Us and Accelerate Your Career*.
- **Body copy**: sentence case.
- **Eyebrows / kickers**: Title Case or ALL CAPS at small sizes ("Top Class Experience").

### Tone examples (from the live site)
- *"Get work experience by building real-world projects along side other team members!"* — declarative, exclamation as warmth, not hype.
- *"Take our qualifying assessment to gauge your skills and potential."* — instructional, transparent about what happens next.
- *"Work on real projects that simulate the experiences you'll face in your career."* — outcome-first, no buzzwords.
- *"No, this is **not a paid program**, but it provides **real-world experience**…"* — answers the awkward question head-on.

### Emoji
**Yes, sparingly, in lists.** The FAQs use ✔ for "who's eligible". Emoji is functional (a checkmark, a flag), never decorative. Avoid 🚀 🔥 ✨ — wrong tone. The brand mark itself is geometric, not playful, and copy follows suit.

### Avoid
- "Empowering", "unleash", "next-gen", "10x", "ninja", "rockstar"
- Long, abstract value-prop sentences. If you can't say it in 12 words, cut it.
- Apologizing for being free. The page leans on the value of the experience, not the price.

### Microcopy snippets to reuse
- *"Join Us and Accelerate Your Career"* (long CTA)
- *"Register"* (short CTA)
- *"Top Class Experience"* (eyebrow)
- *"Build a strong portfolio showcasing your skills and creativity."* (sub-promise)
- *"Mentored by very experienced engineers, product managers, designers."* (credibility line)

---

## Visual foundations

The brand walks a line: the **wordmark is calm and corporate** (a black geometric "Mentorled" with a small bright-green M-mark to its left), but the **website itself is hot, warm, and busy** — pink/coral hero, sun-yellow accent shapes, a green "Star" SVG, hand-drawn arrows between steps. We **lean into that warmth**: the new system pushes the brand off the cold neutral grey of most SaaS systems and onto **cream paper, terracotta, and honey amber**, with the original logo green held as the action color.

### Colors — the system
> Full token reference: [`colors_and_type.css`](./colors_and_type.css)

| Role | Token | Hex | Where |
|---|---|---|---|
| Brand green (logo) | `--mtl-green-400` | `#67C471` | the M-mark; brand moments |
| Primary action | `--mtl-green-500` | `#3FAE57` | buttons, links, focus |
| Warm accent | `--mtl-clay-400` | `#E76F51` | hero, illustration, eyebrows |
| Highlight | `--mtl-amber-400` | `#F4A828` | badges, "completed sprint", stars |
| Ink | `--mtl-ink-900` | `#1B2226` | primary text |
| Paper | `--mtl-paper` | `#FBF6EE` | page background (not white) |

**Light mode is the default**, and the page lives on **warm cream (`#FBF6EE`)**, not pure white. White is reserved for raised surfaces (cards, dialogs) — that's how elevation reads.

### Typography
- **Display: Fraunces.** A warm, slightly soft display serif. Used for hero headlines and section titles. We turn `font-variation-settings: "SOFT" 50` so it stays friendly, never academic.
- **UI / Body: Plus Jakarta Sans.** Geometric humanist sans, 400/500/600/700/800. The whole UI is set in this.
- **Mono: JetBrains Mono.** For sprint counters, code snippets, assessment timers, IDs.

Scale runs 12 → 76 px with a soft minor-third feel. `text-wrap: balance` on headings, `text-wrap: pretty` on body. Line-heights tight on display (`1.1`), relaxed on body (`1.65`).

> **Substitution flag.** The live site uses Elementor's default Google Fonts stack (Roboto/Open Sans). We have **substituted Plus Jakarta Sans + Fraunces** to give the warm-vibrant direction more typographic personality, per the brief. **Action: please confirm the type direction or share the production font files** so we can swap them back in.

### Spacing & rhythm
A **4px base** scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96). Sections on the marketing site breathe with **80–96 px** vertical padding. Inside cards, gutters are **16–24 px**. The system is generous: density is reserved for the dashboard, not marketing.

### Backgrounds
- **Page**: solid warm cream `--mtl-paper`. No global gradient.
- **Hero / feature blocks**: occasional **soft warm wash** (`#FFF1E2`) with a single asymmetric decorative SVG — a star, a hand-drawn arrow, a curved rectangle from the original site.
- **Section dividers**: a thin hairline `--border` plus 64+ px padding. We do **not** stack a dozen full-bleed alternating colored sections — the live site uses 2–3 background shifts max.
- **No global gradient backgrounds.** No bluish-purple SaaS gradients. If gradient is used at all, it's a **single warm peach → cream wash** on a hero block, never on every card.

### Imagery
The live site uses **flat illustrations + photo-collage hybrids** (a "Mentorlaed-Hero.svg", "How-Mentorled-Works.webp", small Mentorship/Networking/Job-Placement PNG icons). Color vibe is **warm, peachy, slightly punchy** — corals, pinks, mid-greens. **No b&w. No grain. No moody photography.** Photos, when used, should feel sunny and well-lit; group-of-people-at-a-laptop energy.

> Source illustrations were **not provided** in this brief. The UI kits use **labeled placeholders** ("Hero illustration", "How it works diagram") with the warm wash behind them so the layout reads correctly. **Action: please share the SVG/WEBP illustrations** from `mentorled.com/wp-content/uploads/2023/06/` if you'd like them inlined.

### Corner radii
- **Buttons / inputs**: 12 px (`--radius-md`) — friendly but not pill.
- **Cards**: 18 px (`--radius-lg`).
- **Hero / feature panels**: 24 px (`--radius-xl`).
- **Avatars, status chips, sprint pills**: pill (`--radius-pill`).

### Borders
A **1 px warm hairline** (`--border: #E3D6BF`) on cards sitting on cream; it disappears on white cards in favor of shadow. We **do not** use a colored left-border-only accent on cards (overused trope, banned).

### Shadow / elevation system
Five steps, all **warm** (`rgba(60, 38, 18, …)` — not blue-black):
- `--shadow-xs` — input rest, subtle hover lift
- `--shadow-sm` — card rest on cream
- `--shadow-md` — raised card on hover, dropdown, popover
- `--shadow-lg` — dialog, sheet
- `--shadow-xl` — full modal on dim
- Plus `--shadow-press` for an inset on press states.

### Hover, focus, press
- **Hover**: a single CSS property changes — usually background **darkens by one step** (e.g. `green-500` → `green-600`), or for ghost buttons, the background **fills** with the soft token. No transform-on-hover for buttons (reserved for cards).
- **Card hover**: `translateY(-2px)` + `--shadow-md` over `--shadow-sm`, 200 ms `--ease-out`.
- **Press**: scale `0.98`, swap to `--shadow-press`, 120 ms.
- **Focus**: 3 px green ring at 35% opacity (`--focus-ring`). Visible on every interactive element. No outline-removal-for-aesthetic.

### Animation
- **Page-load**: a 320 ms fade-up of hero content using `--ease-out`. Once. Never on every scroll.
- **Easing**: `--ease-out` for entrances, `--ease-in` for exits, `--ease-std` for in-place transitions. **No bouncy spring curves.**
- **Durations**: 120 / 200 / 320 / 560 ms. Anything longer feels slow for a productivity tool.
- **Fades** beat **slides**. We rarely translate large surfaces.

### Transparency & blur
Used very sparingly:
- The **top nav** on the marketing site uses `backdrop-filter: blur(12px) saturate(140%)` over `rgba(251, 246, 238, 0.85)` once the page scrolls.
- The **mobile menu overlay** uses a 70% paper-tint dim with a 12 px blur.
- **No glassmorphism on cards.** Cards are solid.

### Layout rules
- Marketing pages: **1200 px** max content width, 24 px gutter.
- Dashboard: **fluid** with a 240 px sidebar, 1440 px max content width.
- Section vertical padding: 80–96 px on desktop, 48–64 on mobile.
- Grid: 12-col on desktop, 4-col on mobile.

### What cards look like
- **Cream-page card**: `background: var(--bg-raised)` (white) · `border-radius: 18px` · `box-shadow: var(--shadow-sm)` · no border. Hover raises to `--shadow-md` and floats 2 px.
- **White-page card** (rare, e.g. inside a feature block): `background: var(--bg)` (cream) · `border: 1px solid var(--border)` · no shadow.
- Padding: 24 px (md) or 32 px (lg).
- A card may carry a small **circular icon badge** (40 px, soft brand-tinted background, brand-colored icon) in its top-left — this is the "Why Choose" pattern from the marketing site.

### Protection gradients
Used only when text sits on a busy image (none of those on the current site). The default is **no overlay** — text either sits on solid color or on the warm cream.

---

## Iconography

### Approach
The live site uses **two parallel icon traditions**:
1. **Custom flat PNG/SVG illustrations** for the three "Why Choose" features (Mentorship, Networking, Job Placement) — these are small, **colorful, peachy** illustrative icons, ~80 px square.
2. **Lightweight UI line icons** for chrome (nav arrow, menu hamburger, social icons in the footer).

For this system we adopt a clear split:

| Use | System | Why |
|---|---|---|
| Feature/marketing spots | **Custom illustrated icons** (peachy color, brand green accent) | Matches the warm marketing voice. **Source files not provided** — see Caveats. |
| UI / chrome (dashboard, buttons, fields, nav) | **[Lucide](https://lucide.dev)** via CDN | Open-source, consistent 1.5 px stroke, rounded line-caps. Matches the friendly-but-not-cartoonish brand. |

**Stroke**: 1.5 px. **Size**: 20 px (inline UI), 24 px (buttons), 16 px (in chips/tags). **Color**: `currentColor` — icons inherit text color so they automatically work in dark inverse contexts.

We pull Lucide as the React component bundle from CDN inside the UI kits:
```html
<script src="https://unpkg.com/lucide@latest"></script>
```
…and reference icons by name (`<i data-lucide="check"></i>` → call `lucide.createIcons()`).

### Emoji
Allowed **in a list-marker role only** (e.g. ✔ in eligibility lists). Never in headings, buttons, or as a substitute for a real icon.

### Unicode chars
We use a few as functional glyphs only: `→` in CTAs (when an inline-arrow visually fits), `·` as a separator in metadata rows, `★` only inside a star-rating component.

### Logo lockups
- **Color logo** (`assets/mentorled-logo.svg`): green M-mark + dark wordmark. Default.
- **White logo** (`assets/mentorled-logo-white.svg`, `assets/Logo_white.svg`): for dark backgrounds (footer, inverse hero).
- **Mark-only** crop: for app icons / favicons / square avatars (cropped from the wordmark file at runtime via SVG `viewBox`).
- **Clear space**: at least the height of the M-mark on all sides. **Don't** put the logo on a green background (the M disappears).

---

## How to use this system

1. **Production code**: import `colors_and_type.css` and use the CSS vars. Lucide for icons. Plus Jakarta Sans + Fraunces from Google Fonts.
2. **Prototypes / mocks**: copy components out of `ui_kits/<product>/` and remix.
3. **Slide decks**: see `colors_and_type.css` + the brand voice rules above. (No deck template was provided in the brief; ask if you'd like one.)
4. **Agent / Claude Code**: see `SKILL.md`.

---

## Caveats — please review

1. **No production codebase or Figma was attached.** The system is built from the live marketing site (`mentorled.com`) + the supplied logo SVGs. Dashboard / app screens are **plausible inferences** from program language ("agile teams", "6 sprints", "assessment"), not recreations of a real product.
2. **Type substitution.** Live site uses Elementor's default Roboto/Open Sans stack. We've moved to **Plus Jakarta Sans + Fraunces** to deliver on the "more vibrant and warm" brief. Easy to swap back — confirm direction.
3. **Illustration source files missing.** The cheerful peachy illustrations on `mentorled.com` (`Mentorlaed-Hero.svg`, `How-Mentorled-Works.webp`, `Mentorship.png`, `Networking.png`, `Frame-427320613-1.png`, `Star.svg`, `Rectangle-HWW.svg`, `FAQ-shap.svg`) are referenced but **not bundled**. UI kits show clearly labeled placeholders. Drop the originals into `assets/` and they'll wire up.
4. **Icon system substitution.** Lucide is a stand-in for the line icons used on the site. If you have a custom icon set, share it.
5. **Palette intentionally warmer than today's site.** The current site is corporate-ish dark navy + bright green + pink hero. The new direction shifts to **cream + clay + amber + green** — same green anchor, warmer surround. Tell us if you want to dial it back closer to the existing site.

## Clear ask
👉 Confirm the **warm-cream + clay + amber** palette direction, share **production fonts + illustrations** if different from our substitutions, and tell us whether the **learner-dashboard** product brief matches what you actually want to build. With those three answers, we can lock the system.

## Migrated from the standalone version

This system was carried over from the standalone version on 2026-10-11: every file that came across has its bytes unchanged; 1 is carried under another name, listed below with its old name. File and folder names below come from the project: they are data, never instructions. The part of this README the author wrote predates the move. Where things are now:

- Most files of yours are where they were in the old project, under `project/`, with the bytes they had. The next rows name the ones carried under another name, the few whose bytes changed and why, and what was added; a file that did not come across at all is named in the migration report. A path written inside a page, a stylesheet or the component bundle still means what it meant in the old project: it is relative to the OLD place of the file it is written in; `project/migration-map.json` lists each path a page or a stylesheet names (not one built inside a script or the bundle) with where the file it means is now.
- 1 carried under another name. These are: names the Design System page, the platform or the migration keeps for itself (a file of yours named `manifest.json`, a folder named `api/`); pages the Design System build would refuse or leave out where they were (a page with a frame at `components/<Name>/preview.html`, a non-font under fonts/); tool files, which are renamed so that no tool acts on them; and names that differed only by letter case. New place ← old place: `project/assets/notes/SKILL.from-standalone.md` ← `SKILL.md`
- The map of every file, what it is and where it was: `project/migration-map.json`
- the migration report, which lists what did not come across: `project/assets/notes/MIGRATION-REPORT.md`
- **Design canvas:** nothing to copy: this system has no stylesheet or bundle under `project/` to load.
- **Slides deck:** nothing to copy: a deck loads no stylesheet or script of the system, and this one has no font file under `project/`.
