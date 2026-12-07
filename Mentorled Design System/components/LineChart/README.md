# LineChart

A measure week on week.

**You provide** `labels` and `series` (`[{ name, values, tone?, dashed? }]`); optionally `height`, `min`, `max`, `ticks`, `format(n)` and `label`.

- Two series at most: the first is `chart-1`, the second `chart-2`, which differs by lightness. Use `dashed` for a target or a cohort average.
- Every point is focusable and announces its series, week and value.
- Start the axis at zero for shares and counts. Leave a week's value `null` if it has not happened; don't draw it as zero.
