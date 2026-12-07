# Badge

A short status or category label.

**You provide** the word as children and optionally `tone` (`neutral` | `success` | `warning` | `danger` | `brand` | `solid`), `dot` (adds a status dot) and `mono` (for ids such as `SPR-0034`).

- A badge always carries a word. The colour and dot support the word; they never replace it.
- `success`, `warning`, `danger` are for state only: Active, In review, Blocked.
- `solid` is for identifiers and counters; `brand` marks one highlighted thing per view.
- Badges are rectangles with `radius-sm`. Don't make them pills.
