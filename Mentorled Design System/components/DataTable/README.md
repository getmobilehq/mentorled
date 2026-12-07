# DataTable

A searchable, sortable, exportable table that turns into cards on a phone.

**You provide** `columns` and `rows`. A column is `{ key, label, sortable?, render?(row), sortValue?(row), align?, width?, export? }`; `export: false` leaves it out of the CSV, a function supplies the CSV value; `actions: true` marks the action column. Optionally `title`, `rowKey` (default `id`), `search` and `searchPlaceholder`, `searchKeys`, `filters` (a row of Chips or Tabs), `toolbar`, `pageSize` (default 10), `selectable` with `bulkActions(keys)`, `exportName` (enables "Export CSV") or `onExport(csv, rows)`, `loading`, `empty` and `onRowClick(row)`.

- Export follows what is on screen: the current search, or the selected rows when any are selected.
- Search matches the text of the listed keys; sorting cycles ascending, descending, off.
- Show a person as a name with the email beneath. Normalise casing; never show a raw enum such as `not_eligible` (use StatusBadge).
- One action per row, as a `secondary` small Button. Destructive actions go in the row's detail, not the table.
- Below 640px of its own width each row becomes a card: the first column is the heading, the rest are label and value pairs.
- Some hosts block file downloads; pass `onExport` to deliver the CSV another way.
