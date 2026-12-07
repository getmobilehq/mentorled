# Banner

A message about the state of the page or the result of an action.

**You provide** `tone` (`info` | `success` | `warning` | `danger`), `title` and optionally a sentence as children, an `action`, `onClose`, and `floating` (a toast: raised, for the corner of the screen).

- Say what happened and what to do next: "31 evaluated. 1 failed: the portfolio link could not be opened."
- Inline banners sit above the content they describe. A `floating` banner confirms an action and leaves by itself.
- Each tone has its own icon, so the tone is not carried by colour alone.
