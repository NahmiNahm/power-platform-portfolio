# Power Platform portfolio

This is the source of my portfolio site. It holds three case studies, a working rebuild of a 13-page Power BI report, a working rebuild of a model-driven Power App, and my resume.

**All data on the site is invented.** The water systems, people, documents, dates and counts are fictional. The designs are real: each one is rebuilt from my own project files, with the page layouts taken from the Power BI project files and the menu, lists and forms taken from the Dataverse solution file.

## Pages

| Page | File | What it shows |
| --- | --- | --- |
| Home | `index.html` | How I work, start to finish, and the three case studies |
| Enforcement Hub | `enforcement-hub.html` | Case study: a model-driven Power App on Dataverse, a Power BI report and 11 Power Automate flows |
| Hub report | `hub-report.html` | All 13 report pages, with a working filter pane, slicers, sorting, row selection and drill-through |
| Hub app | `hub-app.html` | The app's menu, lists and forms. You can review a case file reading and see the lists update |
| Lead and Copper generator | `lead-and-copper.html` | Case study: two flows that fill Word templates from a tracker, with a small demo |
| Shared inbox filing | `shared-inbox.html` | Case study: six flows that file shared mailbox email to case folders, with a small demo |
| Resume | `resume.html` | My full record, with a PDF to download |

## How it is built

The site is plain HTML, CSS and JavaScript. GitHub Pages serves the files as they are, so there is no server and nothing to install.

- `tools/build.mjs` writes the seven HTML pages from the page text in `tools/content.json`. After changing either file, run `node tools/build.mjs` from the repository root.
- `assets/js/data.js` makes the invented data in the browser from a fixed seed, so the report and the app always show the same water systems.
- `assets/js/report-layout.js` holds the position, size and colors of every visual on the 13 report pages. `assets/js/report.js` draws them and works out each card, chart and table from the invented data.
- `assets/js/app-meta.js` holds the app's menu, tables, columns, lists and forms. `assets/js/app.js` draws them and stands in for the flows that run when a record is saved.
- `assets/js/app-refdata.js` holds public reference lists: SDWIS codes and a sample of 40 CFR Part 141 citations with the regulation text.
- `assets/js/demos.js` runs the two small demos on the Lead and Copper and shared inbox pages.

## What is left out

The real tools run inside a government tenant. This copy has no real records, no names of colleagues, no internal links and no environment or connection identifiers. Links that open outside systems in the real report are switched off here because the water systems are invented.

## Search engines

Every page carries a `noindex` tag, so the site is shared by link and is not listed by search engines. To change that, remove the `robots` line in `tools/build.mjs` and run the build again.

## Credits

Open-source work used on this site is listed in `THIRD-PARTY-NOTICES.md`.
