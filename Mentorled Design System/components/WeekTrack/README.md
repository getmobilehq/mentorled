# WeekTrack

The twelve weeks of the programme, each with how much of it was completed.

**You provide** `weeks` (`[{ value?: 0–100, flag?: string }]`, one per week; leave `value` out for weeks not started) and `current` (1-based); optionally `selected` and `onSelect(week)`.

- Past weeks fill in `success-mark`, the current week in `fg1` with an outline, future weeks are empty.
- `flag` marks a week that needs a look (a late submission, a missed check-in): the bar turns `warning-mark`, the percentage goes bold, and the reason is read out. Say the reason in text nearby too.
- Every week shows its percentage, so the bars are never the only way to read it.
- Inside a narrow AppShell it wraps to two rows of six.
