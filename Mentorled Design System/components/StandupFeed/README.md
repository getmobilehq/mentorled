# StandupFeed

The day's standup: a list of updates and a composer.

**You provide** `messages` (`[{ name, initials?, text, time }]`) and `onSend(text)`; optionally `title`, `meta`, `placeholder` and `sendLabel`. Without `onSend` the composer is hidden.

- The component holds only the draft; you own the message list.
- The placeholder asks the standup question: "What did you ship today?"
