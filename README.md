# Bubble

Create reusable answer sheets, grade photos or PDFs and review marks in a browser. The New and Old buttons switch between graders.

## Set up a test

Choose the printable sheet capacity and the number of assigned questions separately. You can save before filling in the key. Only keyed rows affect the score. Paste a key such as `AB(AC)D` for four questions with both A and C required on question 3. A dash skips a row. Applying a pasted key sets the assigned question count to the number of rows pasted.

Print one or two sheets per page. For uncut pairs, enable **Two sheets side by side** and photograph the page in landscape orientation. Leave the option off after cutting the page.

## Scan and review

Images and PDFs are processed locally. Choose the correct test, especially for original paper without a layout code. Imported tests try the older paper format automatically. For other tests select **Original paper without a code**. Keep old sheets upright. Use higher sensitivity for lighter pencil marks.

Optionally paste a class list, one name per line, in scan order. Automatic saving is off by default. When enabled it pauses for flagged answers or roster mismatches. Without a roster, unnamed papers receive student numbers. Tap a question on a scanned sheet to inspect and correct its marks. Check names and scores against the paper before using the grades.

## Previous tests

Use the same address, phone, browser and profile that saved the original data. New imports original tests and results from bsg1 while preserving the originals. It adds later students to the corresponding test when the keys still match. Existing corrections stay separate. To see later edits or recover a removed test, open Tests → Original tests → Import copy. Changes made in New do not write back to Old. The original scans remain in their original local store, so clearing those images in Old can remove access to them in New.

## Storage and deployment

Tests and grades use localStorage and scan images use IndexedDB. Clearing browser data deletes that device's records. Export reports before switching devices. Keep student exports private.

On Netlify, publish main using the included netlify.toml. The browser loads the bundled PDF.js files only for PDF imports. For the Mac version, install the Xcode command line tools and run Open Bubble.command. Keep the terminal open and use http://127.0.0.1:8742 in the same browser. Apple Vision for automatic name suggestions is available only with the Mac helper.

## Verification

With Playwright and Chrome installed, run `node tests/grading.cjs`. This uses a fresh browser profile and synthetic names to check PDF grading, legacy forms, imports, saved corrections and batch controls. Browser assets are served from this checkout. The PDF reader uses the legacy browser build of pdfjs-dist 4.10.38 under the included Apache license.
