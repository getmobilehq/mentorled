# Button

The action control: one primary per view, in the logo green with ink text.

**You provide** the label as children, and optionally `variant` (`primary` | `secondary` | `ghost` | `link` | `danger`), `loading`, `size` (`sm` | `md` | `lg`), `iconLeft` / `iconRight` (an Icon name), `href` (renders a link) and any button attribute.

- Labels are Title Case and start with a verb: "Register", "Get Started", "View All".
- `primary` is `bg-brand` with `fg-on-brand`. Never put white text on the green.
- `secondary` for the alternative action, `ghost` for navigation-weight actions, `link` inline in copy.
- Hover changes the fill one step. Buttons don't lift or scale.
- `loading` shows a spinner, keeps the label and blocks a second click.
- `danger` only inside a confirming Dialog, with a label that names the thing: "Delete Applicant".
- Use `iconRight="arrow-right"` for a forward action. Don't type an arrow character into the label.
