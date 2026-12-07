# Dialog

A focused task over the page.

**You provide** `title`, the content as children, `onClose` and `footer` (Buttons, primary last); optionally `description`, `open`, `size` (`sm` | `md` | `lg`) and `contained` (stay inside a positioned parent).

- Use for one decision or one record. A long form is a page.
- Escape and the scrim close it. Focus moves into the dialog when it opens.
- Inside an AppShell narrower than 900px it becomes a bottom sheet and the footer buttons stack full width.
- One primary action. A destructive action uses the `danger` Button and names the thing: "Delete Applicant".
