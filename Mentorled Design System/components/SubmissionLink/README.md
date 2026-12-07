# SubmissionLink

A link an applicant or fellow submitted, recognised by where it points.

**You provide** `url`; optionally `title` (what the submission is: "Sprint 2 repository"), `access` (`ok` | `private` | `broken` | `unchecked`) and `compact` (a small chip for table cells).

- Recognised: GitHub (repository), Figma (design file), Google Docs, Google Sheets, Google Drive. Anything else shows its host. `Mentorled.detectSource(url)` returns the same result for your own logic.
- Each source has a plain icon and its name in words. Don't add the companies' logos.
- Set `access` from a server-side check. "No access" is the most common reason a submission cannot be screened; show it before a reviewer clicks.
- It opens in a new tab. An invalid URL is shown as invalid and is not a link.
- Lay several out in a `ml-sublinks` grid.
