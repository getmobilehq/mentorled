# AppShell

The frame of the operations platform: grouped navigation, a top bar, and the page.

**You provide** `nav` (`[{ title?, items: [{ id, label, icon, count? }] }]`), `active`, `onSelect(id)`, `logoSrc` (`mentorled-logo.svg`) and `logoSrcDark` (`Logo_white.svg`), `user` (`{ name, role }`), the page as children; optionally `search` (a SearchField), `theme` with `onToggleTheme`, `notifications` (a count) and `product` (a version line).

- Group the navigation. Twenty flat items is a list to read; five groups is a map: Admissions, Programme, Insights, Admin.
- `count` shows work waiting (32 to screen), not totals for their own sake.
- The active item is `bg-brand` with `fg-on-brand`.
- Under 900px of its own width the sidebar becomes a drawer behind a menu button, the search and user name fold away, and dialogs inside it become bottom sheets. It responds to its container, so it also works inside a panel.
- It fills the viewport; pass `contained` to fill a parent instead.
