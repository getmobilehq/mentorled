# WeekReport

One week's report for one learner.

**You provide** `week`; optionally `range`, `status` (a StatusBadge status: `due`, `submitted`, `reviewed`, `late`), `summary` (one line on what happened), `stats` (`[{ label, value, delta?, good? }]`), `note` with `author` (the mentor's words) and `action` (Buttons).

- The summary is what was shipped or what slipped, not a mood.
- Three or four stats: tasks closed, attendance, review score. A `delta` compares with the week before.
- The mentor's note is quoted as written and signed.
- `Delta` is exported for use on its own: an arrow, the change and what it is compared with. It is green when the change is good, which is not always "up" (`good: false`).
