# DonutChart

Parts of one whole, when the parts are states.

**You provide** `segments` (`[{ label, value, tone }]`, tone: `success` | `info` | `warning` | `danger` | `neutral` | `brand` | `ink`); optionally `centerValue`, `centerLabel`, `size`, `thickness`.

- Five segments at most. The legend is a table with the count and the share for each, so the chart is never the only way to read the numbers.
- Tones are the status tokens: the colour means the state everywhere else too.
- "Not selected" is `neutral`, not red. Red is for something that needs action.
