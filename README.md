# Bubble

Print reusable bubble sheets, scan student responses, review uncertain marks and export grades, item statistics and compact marked images.

## On a Mac

Run **Open Bubble.command** with the Xcode command line tools installed. Keep the terminal open and use http://127.0.0.1:8742 in the same browser each time. The local helper uses Apple Vision for names and PDFKit for PDF imports.

## On Netlify

Import this repository in Netlify. The included configuration publishes only browser files. Camera and image grading run in the browser. Enter names manually and use images instead of PDFs on the hosted version.

## Data

Tests and grades use localStorage. Scans use IndexedDB. Each device, browser profile and site address has separate data. Clearing browser storage deletes that copy. Keep exports private and outside the repository.

## Importing the original grader

Open the update at the exact same site address in the same phone browser and profile that saved the tests. On first load with original data, Bubble imports tests, rosters and results from `bsg1` alongside any existing Bubble tests. Photos are read from the original local stores to avoid duplicating large files. The original records remain on the device, even if you later delete a migrated test in Bubble. The import does not upload or sync records between browsers.

Print new templates for future scans. Older paper lacks the layout code. When using an imported multi-answer key, verify the individual marks during review.

Use **New / Old** in the upper-right corner to switch graders. Each original test is copied to New once. Later edits and results stay in the version in which they were made. Use Old for previously printed original sheets.

## Publishing

The Deploy Bubble workflow checks the production revision after pushes to main. Without a token, publication depends on Netlify accepting the commit author. Use a commit from the connected owner for a native deployment.

Optional direct uploads require a repository Actions secret named NETLIFY_AUTH_TOKEN authorized by the Netlify account owner. When configured, the workflow uploads the static site ZIP to mmebubblemarker and verifies the published version. Run Deploy Bubble on main to publish without a new commit. The token may grant broader account permissions. Only allow trusted users to change workflows, and never commit the token.
