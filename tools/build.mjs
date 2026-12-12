// build.mjs: writes the static pages of the site (home, case studies, resume, and the two replica shells).
// Run:  node tools/build.mjs      The output is committed, so GitHub Pages needs no build step.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/content.json'), 'utf8'));
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NAV = [['index.html', 'Home'], ['enforcement-hub.html', 'Enforcement Hub'], ['hub-report.html', 'Hub report'], ['hub-app.html', 'Hub app'], ['lead-and-copper.html', 'Lead and Copper generator'], ['shared-inbox.html', 'Shared inbox filing'], ['resume.html', 'Resume']];
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230B4A8A'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='Arial' font-weight='700' font-size='15' fill='%23fff'%3ENH%3C/text%3E%3C/svg%3E";
const EMAIL = 'naomithuff@gmail.com', LINKEDIN = 'https://www.linkedin.com/in/naomithuff';

const page = ({ file, title, desc, theme = 'hub', wide = false, css = [], scripts = [], main }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<meta name="robots" content="noindex">
<link rel="icon" href="${ICON}">
<link rel="stylesheet" href="assets/css/site.css">
${css.map((c) => `<link rel="stylesheet" href="assets/css/${c}">`).join('\n')}
</head>
<body data-theme="${theme}">
<a class="skip" href="#main">Skip to the page content</a>
<header class="site-head${wide ? ' wide' : ''}">
<div class="in">
<a class="brand" href="index.html">Naomi Huff <span>· Power Platform portfolio</span></a>
<nav class="nav" aria-label="Site">
${NAV.map(([href, label]) => `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${e(label)}</a>`).join('\n')}
</nav>
</div>
</header>
${main}
<footer class="site-foot${wide ? ' wide' : ''}">
<div class="in">All demo data is fictional. Naomi Huff · Chicago, IL · <a href="mailto:${EMAIL}">${EMAIL}</a> · LinkedIn: <a href="${LINKEDIN}" rel="noopener">www.linkedin.com/in/naomithuff</a></div>
</footer>
${scripts.map((s) => `<script defer src="assets/js/${s}"></script>`).join('\n')}
</body>
</html>
`;

/* ---------- Home ---------- */
// Step 5 keeps the approved sentence and adds, in brackets, what the two tools are.
const steps = C.steps.map((s) => s.n.startsWith('5.') ? { ...s, d: 'I package each release as a Dataverse solution, keep it in GitHub with a rollback point, and promote it from Development to Test to Production with the pac CLI (Microsoft’s command-line tool for exporting and importing solutions) and deployment pipelines (the built-in tool that moves a solution from one environment to the next).' } : s);
const home = `<main class="wrap home" id="main">

<section class="lead-block" style="max-width: 820px">
<div class="kicker">Microsoft Power Platform · PL-400 certified</div>
<h1 class="big">I turn how a team really works into tools the whole team uses.</h1>
<p class="lead">I’m an enforcement case manager who builds on the Microsoft Power Platform. Because I do the casework alongside my colleagues, I see where the time goes and what gets missed. I write those needs down, build the solution with Power Apps, Power Automate, Power BI and Dataverse, bring people along with demos and training, and then measure what it gave back.</p>
<p class="note">Everything you can click on this site runs on invented data. The designs are faithful rebuilds of tools I built for a federal drinking water enforcement branch.</p>
</section>

<section class="stack">
<h2>How I work, start to finish</h2>
<div class="grid g300">
${steps.map((s) => `<div class="card"><div class="n">${e(s.n)}</div><div class="t">${e(s.t)}</div><div class="d">${e(s.d)}</div></div>`).join('\n')}
</div>
</section>

<section class="stack">
<h2>Case studies</h2>
<div class="grid g300">

<div class="card pad case-card" style="--c: #0B4A8A; --a: #1277D5">
<div class="tools">Model-driven Power App · Power BI · Power Automate</div>
<h3>Drinking Water Enforcement Hub</h3>
<p>One place for a region's whole drinking water enforcement picture: about 800 water systems, a 13-page report, and a quarterly package built in one click.</p>
<div class="win">A quarterly package that took a week to build now takes one click.</div>
<div class="links">
<a class="btn" style="--main: #0B4A8A" href="enforcement-hub.html">Read the case study and try the demo</a>
<a class="btn ghost" style="--main: #0B4A8A" href="hub-report.html">Open the report</a>
<a class="btn ghost" style="--main: #0B4A8A" href="hub-app.html">Open the app</a>
</div>
</div>

<div class="card pad case-card" style="--c: #0D6468; --a: #1B8A8F">
<div class="tools">Power Automate · Excel · Word · SharePoint</div>
<h3>Lead and Copper order package generator</h3>
<p>Two flows turn one tracker row into four finished Word documents per case: the order, cover letter, memo and record index.</p>
<div class="win">1,200+ documents across 300+ cases. Up to 9,500 hours of drafting removed.</div>
<div class="links"><a class="btn" style="--main: #0D6468" href="lead-and-copper.html">Read the case study and try the demo</a></div>
</div>

<div class="card pad case-card" style="--c: #3B3F8C; --a: #6059C9">
<div class="tools">Power Automate · Outlook · SharePoint</div>
<h3>Shared inbox to case file</h3>
<p>Six flows read each email in the branch mailbox, find the system ID, and file the message and attachments in the right case folder across four programs.</p>
<div class="win">800+ emails filed with no one sorting them by hand.</div>
<div class="links"><a class="btn" style="--main: #3B3F8C" href="shared-inbox.html">Read the case study and try the demo</a></div>
</div>

</div>
</section>
</main>`;

/* ---------- Enforcement Hub case study ---------- */
const hub = `<main class="wrap" id="main">

<section class="lead-block" style="gap: 14px">
<div class="kicker">Case study</div>
<h1>Drinking Water Enforcement Hub</h1>
<p class="lead">I designed and built this with a model-driven Power App on Dataverse, a 13-page Power BI report, and 11 Power Automate cloud flows. Together they bring violations, enforcement actions, inspections, state surveys and priority scores for about 800 public water systems into one place.</p>
<p class="note">My role: I’m a working case manager on the team, and I also served as product owner, business analyst and sole developer. I worked closely with fellow case managers, the data team, expert reviewers and management. Next up are custom pages for the review screens, which draw on my canvas app experience.</p>
<div class="btn-row"><a class="btn" href="hub-report.html">Open the working report</a><a class="btn" href="hub-app.html">Open the working app</a></div>
</section>

<section class="grid g300">
<div class="card pad" style="gap: 10px">
<h2 class="sub">Before</h2>
<ul>
<li>A water system’s history was spread across three national databases, each with its own sign-in.</li>
<li>We built the quarterly priority-system package by hand in Excel. It took about a week.</li>
<li>To record a federal action, the data team opened each notice or order, read the citations, and matched them by hand to violations in the national database. Each one took about 20 minutes, so entry happened only once a quarter.</li>
<li>When managers needed counts, staff needed a day or two to gather the data, check it and build a report.</li>
</ul>
</div>
<div class="card pad" style="gap: 10px">
<h2 class="sub">After</h2>
<ul>
<li>Power Automate flows refresh each system’s record from official sources on a schedule, so every system has one current page in the app.</li>
<li>The quarterly package, with 21 state and Tribal copies and the letters, now builds in one click.</li>
<li>A Power Automate flow reads each notice and order, and the citations are compared with the national database. The data team gets an exact entry list in Power BI.</li>
<li>Managers open one Power BI page for current status, and a How To page explains every number.</li>
</ul>
</div>
</section>

<section class="stack">
<h2>Who it was for, and what each group got back</h2>
<div class="grid g250">
${C.groups.map((g) => `<div class="card"><div class="t">${e(g.who)}</div><div class="lbl">What they needed</div><div class="txt">${e(g.need)}</div><div class="lbl">What they got back</div><div class="txt">${e(g.got)}</div></div>`).join('\n')}
</div>
</section>

<section class="stack">
<h2>How the work happened</h2>
<div class="stack tight">
${C.timeline.map((t) => `<div class="row"><div class="k">${e(t.phase)}</div><div class="v">${e(t.what)}</div></div>`).join('\n')}
</div>
</section>

<section class="try">
<h2>Try it: the full 13-page report</h2>
<p>Every page of the Power BI report is rebuilt here with invented data: the summary, results, system profiles, violations and enforcement, inspections and surveys, survey follow-up, inspection targeting, two one-system background reports, the violation comparison, the watch list, the data entry list, and the how-to page. The filter pane works across all of them, as it does in the real report.</p>
<a class="btn" href="hub-report.html">Open the working report</a>
</section>

<section class="try">
<h2>Try it: the model-driven app</h2>
<p>The Power App is rebuilt here too, from the solution files: the same menu, lists, forms, tabs and field help, running on the same invented water systems as the report. Open a water system to see its violations, enforcement actions, inspections and case files on one page. Then open Case file review and decide a reading the way a case manager does.</p>
<a class="btn" href="hub-app.html">Open the working app</a>
</section>

<section class="stack tight">
<h2>How I know the numbers are right</h2>
<ul class="checks">
<li>Records are matched on IDs, never on names.</li>
<li>Priority-system totals matched the signed quarterly letters before anyone else saw the report.</li>
<li>A sample of 98 violations was checked against a second source. All 98 were there.</li>
<li>Comparison rules were tested on made-up cases with known answers before they ran on real records.</li>
<li>People stay in the loop: the hub compares and lists, and a named person approves anything sent to a state.</li>
</ul>
</section>

<a class="btn ghost" href="index.html">Back to all case studies</a>
</main>`;

/* ---------- Lead and Copper, and shared inbox ---------- */
const caseStudy = (cs, demo) => `<main class="wrap" id="main">

<section class="hero">
<div class="kicker">${e(cs.tools)}</div>
<h1>${e(cs.title)}</h1>
<p class="lead">${e(cs.lead)}</p>
<p class="note">${e(cs.role)}</p>
<div class="stats">
${cs.stats.map((s) => `<div class="stat"><b>${e(s.v)}</b><span>${e(s.l)}</span></div>`).join('\n')}
</div>
</section>

<section class="grid g300">
<div class="ba">
<h2 class="sub">Before</h2>
${cs.before.map((t) => `<div>${e(t)}</div>`).join('\n')}
</div>
<div class="ba after">
<h2 class="sub">After</h2>
${cs.after.map((t) => `<div>${e(t)}</div>`).join('\n')}
</div>
</section>

<section class="stack">
<h2>Who it was for, and what each group got back</h2>
<div class="grid g250">
${cs.groups.map((g) => `<div class="card who"><div class="t">${e(g.who)}</div><div class="txt" style="line-height: 1.6">${e(g.got)}</div></div>`).join('\n')}
</div>
</section>

<section class="stack">
<h2>How it works, step by step</h2>
<div class="stack tight">
${cs.steps.map((t) => `<div class="row base"><div class="k tool">${e(t.tool)}</div><div class="v">${e(t.what)}</div></div>`).join('\n')}
</div>
</section>

<section class="stack" style="gap: 16px">
<h2>Try it</h2>
<p class="note" style="color: var(--ink); max-width: 820px">${e(cs.demoIntro)}</p>
<div class="demo" id="demo" data-demo="${demo}" data-title="${e(cs.demoTitle)}">
<div class="bar">${e(cs.demoTitle)}</div>
<div class="in"><noscript><p>This working demo needs JavaScript turned on in your browser.</p></noscript></div>
</div>
</section>

<section class="stack tight work">
<h2>How I ran the work</h2>
${cs.work.map((x) => `<p><strong>${e(x.b)}</strong> ${e(x.t)}</p>`).join('\n')}
</section>

<a class="btn ghost" href="index.html">Back to all case studies</a>
</main>`;

/* ---------- Resume ---------- */
const R = C.resume;
const resume = `<main class="wrap narrow" id="main">
<section class="stack" style="gap: 10px">
<div class="kicker">Resume</div>
<h1>Naomi T. Huff</h1>
<p class="body" style="font-size: 16px">Chicago, IL · <a href="mailto:${EMAIL}">${EMAIL}</a> · <a href="${LINKEDIN}" rel="noopener">linkedin.com/in/naomithuff</a></p>
<p class="body" style="max-width: 820px; color: var(--soft)">The case studies on this site cover three of my projects in depth. This page is my full record, including the work those pages do not reach: other Power Platform systems, IT support, security and governance, AI integration, and data analysis.</p>
<a class="btn" href="assets/docs/Naomi-Huff-Resume.pdf" download>Download PDF</a>
</section>
<section class="stack" style="gap: 16px">
<h2>Experience</h2>
${R.jobs.map((j) => `<div class="job">
<div class="title">${e(j.title)}</div>
<div class="meta">${e(j.meta)}</div>
${j.b.map((x) => `<div class="b${x.sub ? ' sub' : ''}">${e(x.t)}</div>`).join('\n')}
</div>`).join('\n')}
</section>
<section class="grid g300">
<div class="box">
<h2>Education</h2>
${R.edu.map((x) => `<p><strong>${e(x.b)}</strong><br>${e(x.t)}</p>`).join('\n')}
</div>
<div class="box">
<h2>Training and skills</h2>
${R.skills.map((x) => `<p><strong>${e(x.b)}</strong> ${e(x.t)}</p>`).join('\n')}
</div>
</section>
<a class="btn ghost" href="index.html">Back to all case studies</a>
</main>`;

/* ---------- The two replicas: the page is a shell, the scripts draw the rest ---------- */
const NOJS = '<noscript><p>This working rebuild needs JavaScript turned on in your browser.</p></noscript>';
const report = `<main class="wrap wide" id="main">
<div class="lead-block" style="max-width: 900px; gap: 8px">
<div class="kicker">Working rebuild · Power BI report · 13 pages</div>
<h1 class="small">The Enforcement Hub report, page by page</h1>
<p class="body">I designed and built every page of this report in Power BI: the layout, the shared filter pane, the DAX measures behind each card, and the plain-language text that tells staff what they are looking at. Every water system, person, date and count here is invented. Each page is rebuilt to the exact size, position and color of every visual in the Power BI report file, and every filter works. Click a row in a table to select a system, the way you would in Power BI.</p>
</div>
<div class="tips">
<div><b>Filter everything</b>Pick a state in the filter pane on the left. The pick follows you to every page.</div>
<div><b>Drill into one system</b>On Inspection Targeting, click a system’s row, then the Inspection Background button.</div>
<div><b>Find the gaps</b>On Violation Comparison, set SDWIS Comparison to Missing. Those are violations EPA cited that the national database does not hold.</div>
</div>
<div class="frame-bar"><button type="button" class="btn ghost" id="fs" aria-pressed="false">Open full screen</button></div>
<div class="frame" id="report">${NOJS}</div>
<p class="note" style="max-width: 900px">In this copy, links to outside systems are switched off because the water systems are invented. An Open In Hub link opens the same system in the <a href="hub-app.html">app rebuild</a>.</p>
<a class="btn ghost" href="enforcement-hub.html">Back to the case study</a>
</main>`;

const app = `<main class="wrap wide" id="main">
<div class="lead-block" style="max-width: 900px; gap: 8px">
<div class="kicker">Working rebuild · Model-driven Power App on Dataverse</div>
<h1 class="small">The Enforcement Hub app, screen by screen</h1>
<p class="body">I built this model-driven app in Power Apps on Dataverse: the tables and how they relate, the menu, every list and its filter, and the forms staff use to look up a water system and to review what the hub read in a case file. This copy is rebuilt from the solution files, so the menu, lists, columns, tabs, sections and field help are the ones in the real app. Every water system, person and record is invented, and it is the same invented data the report uses. You are signed in as Case Manager A. Open a reading under Case file review, pick an outcome and save it, and it leaves your list the way it does for staff.</p>
</div>
<div class="tips">
<div><b>Look up a water system</b>Open any system under Water systems. Its violations, enforcement actions, inspections and case files are one tab away.</div>
<div><b>Review a reading</b>Under Case file review, open a reading, set the outcome to Confirmed and press Save. It leaves your list.</div>
<div><b>Decide a code once</b>Under Citation map, open 40 CFR 141.132(b)(1)(i), set How sure the map is to High and press Save. Every reading that cites it is accepted automatically.</div>
</div>
<div class="frame-bar"><button type="button" class="btn ghost" id="fs" aria-pressed="false">Open full screen</button></div>
<div class="frame" id="app">${NOJS}</div>
<p class="note" style="max-width: 900px">The Microsoft frame around the app (the top bar, the menu and the buttons) is drawn to match the standard look of a model-driven app. Anything you change stays in your browser and resets when you reload the page.</p>
<a class="btn ghost" href="enforcement-hub.html">Back to the case study</a>
</main>`;

const V = 'htm-preact.umd.js';
const PAGES = [
  { file: 'index.html', title: 'Naomi Huff · Power Platform portfolio', desc: 'Power Platform case studies by Naomi Huff, with working rebuilds of a Power BI report and a model-driven Power App on invented data.', main: home },
  { file: 'enforcement-hub.html', title: 'Drinking Water Enforcement Hub · Naomi Huff', desc: 'Case study: a model-driven Power App on Dataverse, a 13-page Power BI report and 11 Power Automate flows for drinking water enforcement.', main: hub },
  { file: 'hub-report.html', title: 'Enforcement Hub report, working rebuild · Naomi Huff', desc: 'All 13 pages of the Enforcement Hub Power BI report, rebuilt with invented data and working filters.', wide: true, css: ['report.css'], scripts: ['vendor/' + V, 'app-refdata.js', 'data.js', 'report-layout.js', 'report.js', 'site.js'], main: report },
  { file: 'hub-app.html', title: 'Enforcement Hub app, working rebuild · Naomi Huff', desc: 'The Enforcement Hub model-driven Power App, rebuilt from its solution files with invented data.', wide: true, css: ['app.css'], scripts: ['vendor/' + V, 'app-refdata.js', 'data.js', 'app-meta.js', 'app.js', 'site.js'], main: app },
  { file: 'lead-and-copper.html', title: 'Lead and Copper order package generator · Naomi Huff', desc: 'Case study: two Power Automate flows that turn one tracker row into four finished Word documents per case.', theme: 'lcrr', scripts: ['vendor/' + V, 'demos.js'], main: caseStudy(C.lcrr, 'lcrr') },
  { file: 'shared-inbox.html', title: 'Shared inbox to case file · Naomi Huff', desc: 'Case study: six Power Automate flows that file shared mailbox email into the right case folder across four programs.', theme: 'mail', scripts: ['vendor/' + V, 'demos.js'], main: caseStudy(C.mail, 'mail') },
  { file: 'resume.html', title: 'Resume · Naomi Huff', desc: 'Resume of Naomi T. Huff: Power Platform developer and enforcement case manager.', main: resume }
];
for (const p of PAGES) { fs.writeFileSync(path.join(ROOT, p.file), page(p)); console.log('wrote', p.file); }
