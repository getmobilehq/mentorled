# TextField

A labelled single-line input with helper or error text.

**You provide** `label`, the input attributes (`value`, `onChange`, `type`, `placeholder`…) and optionally `help` or `error` (a string; when set it replaces `help`, turns the border to `danger` and is announced with the field).

- Every field has a visible label. A placeholder is an example, not a label.
- Error text says what to fix: "That doesn't look like a URL."
- The border is `border-strong` so the field is visible without relying on its fill.
