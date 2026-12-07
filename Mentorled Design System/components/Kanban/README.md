# Kanban

The sprint board: columns of TaskCards.

**You provide** `columns`: `[{ name, count?, tasks: [TaskCard props] }]`.

- Four columns: Backlog, In progress, In review, Shipped.
- Columns sit on `bg-sunken`; cards are `bg-raised` with a hairline.
- `count` is the column's real total when the list is truncated.
