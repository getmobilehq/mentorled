# ProgressBar

A single measure of completion.

**You provide** `value` and optionally `max` (default 100), `label`, `valueLabel` (the number in words: "62%", "84 / 100"), `name` (an accessible name when there is no visible label) and `size` (`sm` | `md`).

- Always show the number beside the bar; the bar alone is not the value.
- The fill is one flat colour, `success-mark`. No gradients, no second colour for a different metric.
- For the six sprints, use SprintSteps.
