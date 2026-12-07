# Calendar

A month of daily activities.

**You provide** `events` (`[{ date: 'YYYY-MM-DD', title, time?, tone? }]`, tone: `neutral` | `info` | `warning` | `success` | `danger`), `today` and `selected` (ISO dates) with `onSelect(date)`; optionally `month` (`'YYYY-MM'`) with `onMonthChange` (without it the calendar pages by itself), `legend` (`[{ label, tone }]`) and `maxPerDay` (default 2).

- Tone is the kind of activity, and the legend says so in words: routine (`neutral`), a session with a person (`info`), a deadline (`warning`), a demo (`success`). Keep to four kinds.
- Today is the day number on `bg-brand`. The selected day has an `fg1` outline. They can be the same day.
- Pair it with an `Agenda` for the selected day; the cell shows titles, the agenda shows times and detail.
- Below 560px of its own width the titles become dots and the agenda carries the detail.
- Weeks start on Monday. Dates are handled in UTC; pass dates already converted to the programme's time zone and say which zone on the page.
