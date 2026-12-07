# MentorCard

A mentor, their role and, in the dashboard, the session slots they have open.

**You provide** `name` and `role`; optionally `initials` or `src`, `skills` (strings), `meta` (one factual line) and `slots` with `onSelectSlot`.

- `role` is the mentor's discipline and seniority. Name an employer only with that mentor's consent.
- `meta` holds a fact you can source ("Mentoring since Cohort 9"). No star ratings.
- Slots are buttons; each calls `onSelectSlot(slot)`.
