# BarChart

Compare a quantity across a handful of categories.

**You provide** `data` (`[{ label, value, value2? }]`); optionally `series` (names for `value` and `value2`, shown as a legend), `height`, `max`, `ticks`, `format(n)` and `label` (the accessible name).

- One colour, `chart-1`. The categories are named on the axis, so a colour per bar adds nothing. A second series is `chart-2`, which differs by lightness.
- Every bar carries its value. No gradients, no rounded caps on both ends, no drop shadows.
- Sort by value unless the categories have a natural order.
- Bars are focusable and announce their value.
