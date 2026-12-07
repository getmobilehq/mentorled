# StatusBadge

A pipeline status as a word people read, mapped from the stored value.

**You provide** `status` (`applied`, `pending`, `screening`, `in_review`, `eligible`, `shortlisted`, `not_eligible`, `not_selected`, `accepted`, `rejected`, `active`, `completed`, `microship`, `draft`, `at_risk`); optionally `label` to override the word.

- Always use this for a status. It turns `not_eligible` into "Not eligible" and picks the tone, so the same status looks the same on every page.
- An unknown value is shown in sentence case with the neutral tone.
- "Not eligible" and "Not selected" are neutral. Only "Rejected" and "At risk" are `danger`.
