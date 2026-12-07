# AI-slop audit — Mentorled Design System

Audit of the system as migrated on 2026-10-11, made on 2026-11-26 before the refresh. Each row: what was found, where, and what the refresh did. The original files are kept under `archived/`.

## Invented brand, not derived from the source

| # | Finding | Where | Refresh |
|---|---|---|---|
| 1 | Fraunces (SOFT axis) + Plus Jakarta Sans + JetBrains Mono: the stock "warm editorial" trio. None comes from the brand; the README itself calls it a substitution. | `colors_and_type.css`, all cards | Host Grotesk, Hanken Grotesk, IBM Plex Mono, as real font files in `fonts/`. |
| 2 | Cream paper + terracotta "Sunset Clay" + "Honey Amber" palette. The logo is ink and green; the README says the live site is navy, green and pink. The warm palette was invented. | `colors_and_type.css`, `colors-warm.html`, `colors-neutral.html` | Palette rebuilt from the logo's two colours: `mtl-ink-900` #23292E and `mtl-green-400` #67C471, on white. |
| 3 | "Slate Indigo" scale: a blue-purple family with no brand reason. | `colors_and_type.css` | Removed. Neutral states use ink. |
| 4 | The logo green was darkened to #3FAE57 for buttons, and the logo ink to #1B2226 for text: near-misses of the two real brand colours. | tokens | Both are now the exact logo values. |
| 5 | A whole product (the learner dashboard) presented with the same confidence as the real site. | `ui_kits/learner-dashboard/` | Kept as components and a showcase page, and labelled a proposal in the brand book. |

## Decoration with no job

| # | Finding | Where | Refresh |
|---|---|---|---|
| 6 | Gradient progress fills (green to light green). | `progress.html`, `card-cohort.html`, both kits | One flat fill, `success-mark`. |
| 7 | Radial amber and clay glow blobs behind content. | `illustration-style.html`, marketing hero and "how" section | Removed. |
| 8 | Diagonal-striped gradient placeholders standing in for images. | hero, portfolio, illustration card | `ImageSlot`: a plain, dashed, labelled empty slot. |
| 9 | Rotated sparkle glyph and a four-point star SVG as ornament; star glyphs in ratings and badges; arrow characters typed into button labels. | hero, `card-mentor.html`, `badges-and-chips.html`, buttons | Removed. Arrows are `Icon name="arrow-right"`. |
| 10 | A pointing-hand emoji in the README's "Clear ask", against the README's own emoji rule. | `README.md` | The brand book has no emoji. |
| 11 | Uppercase, letter-spaced clay eyebrow above every heading ("THE PATH", "FAQ"). | both kits, cards | `eyebrow` is Title Case, 14px, green text, once per section at most. |
| 12 | Mono type as texture: labels, captions and footnotes set in JetBrains Mono. | every card | Mono only for identifiers, counters and timestamps. |
| 13 | Glass nav: `backdrop-filter: blur(12px) saturate(140%)` on scroll. | marketing `Nav` | Solid `bg` with a hairline. |
| 14 | Dashed row dividers. | type cards, standup, pings | Solid `border-soft` hairlines. |

## Template layout habits

| # | Finding | Where | Refresh |
|---|---|---|---|
| 15 | Everything is a white 18px-radius card with a soft warm shadow, and cards lift 2 to 3px on hover. | both kits | Flat cards: 12px radius, 1px `border`, no shadow, no lift. |
| 16 | Pills everywhere: chips, tags, ids, search field and status labels at 999px. | cards, kits | `radius-pill` only for avatars, dots and tracks. Badges and chips are `radius-sm`. |
| 17 | Three feature cards, each with an icon in a tinted rounded square. | `WhyChoose.jsx` | `FeatureCard` takes the brand's own illustration; no tinted tile. |
| 18 | Row of four KPI tiles, one cream and one inverted for visual variety. | `DashboardHome.jsx` | `StatTile`: default, plus at most one `inverse`. |
| 19 | Six boxed step cards with hidden arrow SVGs between them. | `HowItWorks.jsx` | `StepCard`: a rule, a number and text. |
| 20 | Overlapping avatar stack with a different pastel per person. | hero, sprint card, mentor cards | Avatars are neutral; the `brand` tone marks a mentor. |
| 21 | Floating "Sprint 3 / 6" mini-card overlapping the hero art. | `Hero.jsx` | Removed. |
| 22 | Six shadow steps and seven radius steps for a system with two surfaces. | tokens | Two shadows, six radii. |

## Fabricated content

| # | Finding | Where | Refresh |
|---|---|---|---|
| 23 | "1,200+ developers shipped · 74% placed in 6 months": statistics with no source. | `Hero.jsx` | Removed. The brand book forbids unsourced numbers. |
| 24 | Fictional mentors credited with real employers: "ex-Stripe, ex-Paystack", "Flutterwave", "Andela alum", "Paystack". | `card-mentor.html`, `MentorPanel.jsx` | Roles only. `MentorCard` guidance: name an employer only with consent. |
| 25 | Star ratings and counts: "4.9 · 28 mentees · 6 cohorts", "Mentor rating 4.9". | mentor cards, KPI tile | Removed; `meta` holds one sourced fact. |
| 26 | Invented taglines in the brand's voice: "Vibrant. Warm. Hands-on.", "Built for the long climb.", "Real projects. Real mentors. Real outcomes.", "Three reasons our graduates ship faster.", "Six sprints. Real product. A portfolio you can defend in an interview." | README, CSS header, footer, kits | Previews use the site's own copy. The brand book bans the three-beat pattern. |
| 27 | Hand-drawn "illustrated icons" approximating the site's Mentorship, Networking and Job Placement images. | `WhyChoose.jsx` | Removed; empty `ImageSlot` until the real files arrive. |
| 28 | Twitter, LinkedIn and GitHub logos redrawn by hand as SVG paths. | `Footer.jsx` | Footer social links are words. |
| 29 | "Lagos · Remote-first" stated as the brand's location line. | `Footer.jsx` | Preview shows "Remote-first" only; confirm the location line. |

## Craft defects found on the way

| # | Finding | Measured | Refresh |
|---|---|---|---|
| 30 | White text on the primary button green #3FAE57. | 2.84:1 (needs 4.5) | Ink on logo green: 6.8:1. |
| 31 | White text on clay #E76F51 and on amber #F4A828. | 3.09:1 and 2.0:1 | Both fills removed. |
| 32 | Clay eyebrow #D8543A on cream. | 3.72:1 | Green `link` on white: 6.5:1. |
| 33 | Tertiary text #6F7780 on cream and on paper-2, at 10 to 12px. | 4.22:1 and 3.87:1 | `fg3` #5E6870 passes 4.5:1 on all three light grounds. |
| 34 | Link green #2E8F43 on cream. | 3.81:1 | `link` #1F6B32. |
| 35 | Input border #E3D6BF on white. | 1.43:1 (needs 3) | `border-strong` #7F8990: 3.6:1. |
| 36 | Focus ring: 3px green at 35% opacity. | under 3:1 | 2px solid `focus`. |
| 37 | Cards hard-code hex values instead of using the tokens beside them. | every `preview/*.html` | Components read tokens only. |
| 38 | `https://unpkg.com/lucide@latest`: an unpinned CDN script in the README's instructions. | README | Icons are in the bundle. |

## Open questions for the brand owner

1. Is ink, white and logo green the right direction, or should a second brand colour come back (the live site's pink)?
2. Can you supply the site's illustrations and any real product screens?
3. Is the learner dashboard a product you intend to build? If so, which views are real?
4. Which claims can be sourced: placement outcomes, cohort counts, partner companies?

---

# Addendum — the operations platform as built (screenshots of 2026-11-26)

Audit of the five screenshots of the working admin platform, and what the platform components do instead.

## Slop

| # | Finding | Where | Now |
|---|---|---|---|
| P1 | Dark teal-to-green gradient greeting banner with a glow. | Dashboard | `PageHeader`: plain title, one sentence, a freshness line. |
| P2 | Gradient icon tiles (purple, teal, blue) in the corner of each stat card, with a tinted wash behind. | Dashboard, Analytics | `Metric`: label, number, the sentence that explains it. No tile. |
| P3 | A different gradient colour per bar (purple, pink, blue, orange, green, indigo), repeated as a colour key under bars that are already labelled. | Applications by track | `BarChart`: one colour, value on every bar. |
| P4 | Six-colour stripe under "Alumni" that encodes nothing readable. | Dashboard | Removed. |
| P5 | Numbers coloured by category: orange 32, blue 27, green 215, red 217. Red on "Not eligible" reads as an error. | Screening stats | Counts live on the filter chips in `fg1`; state colour only through `StatusBadge`. |
| P6 | Royal blue primary buttons and blue "Recommended Action" panel in a green brand. | Screening, Applicants, dialogs | Primary is `bg-brand`. Blue is only the `info` state. |
| P7 | Section headings with a decorative green icon beside each. | Dashboard | `Section` titles are text. |
| P8 | Each bar list in its own hue (blue for roles, purple for sources). | Analytics | `BarList`: `chart-1` everywhere. |
| P9 | "Review and evaluate applicants using AI-powered screening", "Comprehensive metrics and insights across the platform". | Page descriptions | Descriptions say what a person does on the page. |
| P10 | A pulsing green dot in the top bar with no label. | Top bar | `AnimatedIcon name="live"` sits beside the words "Live programme data". |

## Product and craft defects

| # | Finding | Where | Now |
|---|---|---|---|
| P11 | Stored values shown raw: `not_eligible`, `applied`, `Wea_2025_batch1`, `Project_manager`, `Univelcity_alumni_form`; names in mixed case ("IDIKA FAVOUR", "Uche kalu"). | Everywhere | `StatusBadge` and display names; guidance in the brand book. |
| P12 | "Reject" (red) and "Approve" (blue) as equal one-click buttons under an AI recommendation; the AI outcome is written into the journey as "Decision" by "system". | Evaluation dialog, Journey | `EvaluationResult` calls it a suggestion; a person confirms; the `Timeline` records who confirmed. |
| P13 | A score of 42.25 with no threshold, and four criteria as bare numbers. | Evaluation dialog | Threshold shown; criteria as `ScoreBar`s out of 100. |
| P14 | The decision reason is cut off mid-sentence ("no GitHub presence to"). | Journey | `Timeline` never truncates the reason. |
| P15 | Every submission is the same unlabeled external-link icon; nothing says whether it is GitHub, Figma or a private Drive folder until it is clicked. The evaluation shown failed for exactly that reason. | Tables | `SubmissionLink`: source named, access state shown. |
| P16 | Twenty flat navigation items. | Sidebar | `AppShell` groups them: Admissions, Programme, Insights, Admin, with counts on the queues. |
| P17 | The dashboard shows totals but not what needs doing. | Dashboard | "Waiting for you" leads the page. |
| P18 | Zero-value tiles ("AI Evaluations 0", "AI Cost (30d) $0.00") and "0%" conversion for cohorts with no decisions yet. | Analytics | Unused metrics left out; a cohort with no applicants shows a dash. |
| P19 | Three bare icons per row (Journey, edit, delete), with delete one click from the table. | Applicants | One labelled action per row; delete is in a confirming `Dialog`. |
| P20 | No table export on the lists, no sort, date as dd/mm/yyyy digits. | Screening, Applicants | `DataTable`: search, sort, selection, Export CSV, "11 Aug 2025". |
| P21 | The user menu, top bar and tables have no narrow layout. | All | Container-responsive shell, card rows, bottom-sheet dialogs. |
| P22 | Pale grey status pills with grey text ("applied") at low contrast. | Tables | Badge tones pass 4.5:1 in both themes. |

## A note on data

The screenshots show real applicants' names and email addresses. None of them were copied into this system; every person in the previews is invented and uses `example.com`. The counts (550, 59, 215…) are the programme's own totals.
