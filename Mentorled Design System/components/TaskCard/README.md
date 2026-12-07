# TaskCard

One task on the sprint board.

**You provide** `id`, `title` and optionally `tags` (strings or `{ label, tone }` using Badge tones) and `assignee` (Avatar props).

- The id is set in mono; the title is a short imperative.
- Two tags at most. Tone carries state (`success` for done, `warning` for mentor review); discipline tags stay neutral.
