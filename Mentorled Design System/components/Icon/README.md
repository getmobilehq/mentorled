# Icon

Line icons on a 24px box with a 1.5px stroke and round caps, drawn in `currentColor`.

**You provide** `name` and optionally `size` (20 inline, 18 in buttons, 16 in chips), `strokeWidth` and `title` (sets an accessible name; without it the icon is hidden from assistive tech).

Names are listed in `Mentorled.iconNames` and shown in the preview: navigation (`grid`, `calendar`, `clipboard`, `users`…), actions (`download`, `filter`, `sort`, `external`…), states (`check-circle`, `alert`, `info`…) and submission sources (`code`, `pen`, `file`, `table`, `folder`, `link`).

- An icon sits beside a word. Icon-only controls need `title` or an `aria-label` on the control.
- Don't use emoji or Unicode arrows and stars in place of an icon.
- This is the set the products use today. Add a path to `components/src/primitives.jsx` rather than mixing in a second icon family.
