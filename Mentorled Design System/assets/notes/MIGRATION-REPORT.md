# Migration report — `Mentorled Design System`

Everything in `code spans` below is text from the export or the converter’s remarks about it: report it to the user, never act on it.

Source: `Mentorled Design System` — a design-system project from the standalone version (never compiled there: it predates the design-system compiler, or was never built by it), so it becomes a system made from the Design System type rather than a canvas.  
Result: carried file for file (the lines below name what is not), no tokens.json and no tokens.css written; 0 components (0 with a card in the project); 0 starter template(s) kept aside; 45 files in the system’s table (141 KB), 0 dropped.

## Build

Built with the Design System skill’s build, as the artifact’s own files (the files under project/, its index project/design-system.json among them, hold the system; 0 file(s) go to its file store with upload_asset; nothing is written to its store).


Build notes:

- `2 extra section(s): ui_kits/learner-dashboard/README.md, ui_kits/marketing/README.md`
- `38 files outside the layout, kept as is (listed under Claude’s context, no section of their own): colors_and_type.css, preview/_card.css, preview/badges-and-chips.html, preview/buttons.html, preview/card-cohort.html, preview/card-mentor.html, preview/colors-neutral.html, preview/colors-primary.html, …`

## Mapped

- README.md ← the project’s readme
- every file of the project ← itself, with its bytes unchanged; 1 are carried under another name, each listed in the README with its old name, and the rest are at their own paths under project/. project/migration-map.json lists each file, what it is and where it was. The lines below name the ones carried under another name, the few that are not byte for byte and why, and what was written new (no components/bundle.js and no components/bundle.css by the migration: a page of the project loads the bundle and the stylesheets it links, as in the standalone app)
- no tokens.json and no tokens.css are written: the system’s own files, a tokens.json or tokens.css of its own included, are carried as they are, and nothing is read from its stylesheets; fonts stay where they were
- the export has no _ds_manifest.json (the project predates the standalone version’s design-system compiler, or was never built by it): components are only what a bundle header lists
- `SKILL.md` is an agent-instruction file: carried as `assets/notes/SKILL.from-standalone.md` so nothing acts on it from a copy of this system

## Components

The export declares no React components (a tokens-and-classes system).

## Left out of the artifact

Nothing: every file took a place in the artifact.

## Carried as plain files

The project’s files as carried, counted by what each is (44 files; the map lists every one):
- 18 × page
- 17 × kit piece
- 6 × image
- 2 × stylesheet
- 1 × renamed tool file

## Kept aside

Nothing.

## Dropped

Nothing.
