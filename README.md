# Bubble

Print reusable bubble sheets, scan student responses, review uncertain marks and export grades, item statistics and compact marked images.

## On a Mac

Run **Open Bubble.command** with the Xcode command line tools installed. Keep the terminal open and use http://127.0.0.1:8742 in the same browser each time. The local helper uses Apple Vision for names and PDFKit for PDF imports.

## On Netlify

Import this repository in Netlify. The included configuration publishes only browser files. Camera and image grading run in the browser. Enter names manually and use images instead of PDFs on the hosted version.

## Data

Tests and grades use localStorage. Scans use IndexedDB. Each device, browser profile and site address has separate data. Clearing browser storage deletes that copy. Keep exports private and outside the repository.
