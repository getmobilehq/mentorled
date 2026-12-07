# Sidebar

The dashboard's navigation, on ink.

**You provide** `items` (`[{ id, label, icon }]`), `active` and `onSelect(id)`; optionally `logoSrc` (use `Logo_white.svg`), `cohort` (`{ kicker, name, progress, meta: [left, right] }`) and `mentor` (`{ name, role, next, initials? }`).

- 260px wide, full height. The active item is `bg-brand` with `fg-on-brand`.
- Six items at most. The mentor block sits at the bottom.
