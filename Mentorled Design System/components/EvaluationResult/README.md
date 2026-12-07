# EvaluationResult

An assisted evaluation of one application: the score, how it was reached, and a suggestion a person confirms.

**You provide** `score`; optionally `max` (default 100), `threshold`, `outcome` (a StatusBadge status), `criteria` (`[{ label, value, max? }]`), `reasoning`, `recommendation`, `confidence` (a percentage), `evaluator` and children (shown before the suggestion: put the SubmissionLinks here).

- The suggestion is not the decision. Label it "Suggested decision", say who produced it, and keep "A person makes the final decision" on screen.
- Show the threshold beside the score so 42.25 means something.
- In the dialog's footer, the action that agrees with the suggestion is `primary`, the one that overrides it is `secondary`, and "Decide Later" is `ghost`. Don't offer a red "Reject" beside a blue "Approve" as equal one-click choices.
- Write the reasoning as what is missing and what would change the outcome, in sentences a rejected applicant could be shown.
- `ScoreBar` is exported for a single criterion.
