# AnimatedIcon

Seven icons that move, each for one meaning.

**You provide** `name`; optionally `size`, `play` (default true) and `label` (an accessible name; without it the icon is decorative).

- `loader`: work in progress. `check`: draws once when something succeeds. `live`: data is updating now. `bell`: rings twice for a new notification. `download`: an export is being prepared. `refresh`: reloading. `arrow`: nudges on a call to action being hovered.
- Motion marks a change of state. Don't loop an icon to decorate a heading or a card.
- All of them hold still under `prefers-reduced-motion`.
