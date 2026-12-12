/* report.js: the 13-page Power BI report, rebuilt for the browser.
   Each visual sits where it sits in the Power BI project file (report-layout.js). The numbers are worked out here
   from the invented systems in data.js, the same way the DAX measures work them out from the real tables. */
(function () {
  const { html, render, Component } = htmPreact;
  const LAYOUT = PF.reportLayout, PAGES = Object.keys(LAYOUT);
  const FONT = '"Segoe UI", "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif';
  const STS = ['IL', 'IN', 'MI', 'MN', 'OH', 'WI'];
  const AR = ['Source Water', 'Treatment', 'Distribution', 'Finished Water', 'Pumps', 'Data Verification', 'Management Operation', 'Compliance', 'Security', 'Financial', 'Other'];
  const LINKS = { 'ECHO Report Link': 'In the real report this opens the system’s page in ECHO. The systems here are invented, so the link is switched off.', 'News Search': 'In the real report this runs a news search for the system. The systems here are invented, so the link is switched off.', 'Document': 'In the real report this opens the signed notice or order in the case file library. This copy has no documents.' };
  const num = (n) => n.toLocaleString('en-US');
  const pageFromHash = () => { const p = decodeURIComponent((location.hash || '').replace(/^#\/?/, '')); return PAGES.includes(p) ? p : 'Summary'; };
  const sortVal = (x) => { if (x === null || x === undefined || x === '') return null; const t = String(x), m = t.match(/^(\d\d)\/(\d\d)\/(\d{4})$/); if (m) return +(m[3] + m[1] + m[2]); const n = Number(t.replace(/[$,%+]/g, '')); return isNaN(n) ? t.toLowerCase() : n; };
  const cmp = (i, dir) => (a, b) => { const x = sortVal(a[i]), y = sortVal(b[i]); if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; const r = typeof x === typeof y ? (x < y ? -1 : x > y ? 1 : 0) : (typeof x === 'number' ? -1 : 1); return dir === 'asc' ? r : -r; };
  const LinkIcon = html`<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M6.5 9.5l3-3M7 4.6l1.2-1.2a2.6 2.6 0 0 1 3.7 3.7L10.7 8.3M9 11.4l-1.2 1.2a2.6 2.6 0 0 1-3.7-3.7L5.3 7.7" /></svg>`;

  class Report extends Component {
    constructor(p) {
      super(p);
      this.db = PF.buildDb();
      try { PF.buildAppData(this.db); } catch (e) { /* only the links from a cited violation to its reading in the app need this */ }
      this.state = { page: pageFromHash(), fst: 'All', fty: 'All', ffac: 'All', ffrz: 'All', ffy: 'All', fcm: 'All', w: 1200, sl: {}, sel: null, selPage: null, selSrc: null, drill: null, mapHelp: false, sort: null, toast: '' };
    }
    componentDidMount() {
      this._rs = () => { if (this.base) this.setState({ w: this.base.clientWidth }); };
      this._hc = () => this.setState({ page: pageFromHash(), toast: '' });
      window.addEventListener('resize', this._rs); window.addEventListener('hashchange', this._hc); this._rs();
    }
    componentWillUnmount() { window.removeEventListener('resize', this._rs); window.removeEventListener('hashchange', this._hc); }
    go(page, extra) { this.setState({ page, toast: '', ...(extra || {}) }); if (pageFromHash() !== page) history.pushState(null, '', '#/' + encodeURIComponent(page)); }
    toast(t) { clearTimeout(this._tt); this.setState({ toast: t }); this._tt = setTimeout(() => this.setState({ toast: '' }), 6000); }

    /* Works out every card, chart and table of the current page. With restrict on, only the system whose row
       was clicked is counted: that is how a selection in one Power BI visual filters the others on its page. */
    calc(restrict) {
      const s = this.state, db = this.db, Q = db.Q;
      const F0 = db.sys.filter((x) => (s.fst === 'All' || x.st === s.fst) && (s.fty === 'All' || x.type === s.fty) && (s.ffac === 'All' || x.id === s.ffac) && (s.ffrz === 'All' || x.lastFreeze === s.ffrz));
      const F = restrict ? F0.filter((x) => x.id === s.sel) : F0;
      const flat = (key) => F.flatMap((x) => x[key].map((r) => ({ ...r, s: x }))).filter((r) => (s.ffy === 'All' || r.fy === undefined || String(r.fy) === s.ffy) && (s.fcm === 'All' || (key === 'cases' ? r.mgr === s.fcm : key === 'insp' ? r.lead === s.fcm : true)));
      const V = flat('viol').sort((a, b) => b.t - a.t), E = flat('enf'), FE = E.filter((e) => e.fed), I = flat('insp').sort((a, b) => b.t - a.t), SV = flat('surv').sort((a, b) => b.t - a.t), C = flat('cases'), CT = flat('cited');
      const openNo = (v) => !v.rtc && !v.enfLinked;
      const cards = (list) => ({ isCards: true, cards: list.map(([l, v]) => ({ l, v: typeof v === 'number' ? num(v) : v })) });
      const tbl = (title, cols, rows) => ({ isTable: true, title, rawCols: cols, rawRows: rows });
      const bar = (title, pairs) => ({ isBar: true, title, pairs });
      const line = (title, series, cats) => ({ isLine: true, title, raw: { series, cats } });
      const map = (title, list) => ({ isMap: true, title, raw: list });
      const SLREG = {}; const slicer = (title, opts) => { SLREG[title] = opts; return { cur: s.sl[title] || 'All' }; };
      const priByQ = (list) => Q.map((q, i) => list.filter((x) => x.hist[i] >= 11).length);
      const qCats = Q.map((q) => q.replace('FY20', 'FY'));
      const byState = (list) => STS.map((st) => [st, list.filter((x) => (x.s || x).st === st).length]);
      const pri = F.filter((x) => x.now >= 11);
      const one = F.find((x) => x.id === s.drill) || F[0];
      const histLine = (list) => line('ETT score by fiscal quarter', [{ name: 'Highest score', vals: Q.map((q, i) => Math.max(0, ...list.map((x) => x.hist[i]))) }], qCats);
      const P = {};

      P['Summary'] = () => { const vals = priByQ(F); return [
        cards([['Priority Systems Now', pri.length], ['Priority Systems Compared With Last Quarter', (vals[6] - vals[5] > 0 ? '+' : '') + (vals[6] - vals[5])], ['People Served By Priority Systems', pri.reduce((a, x) => a + x.pop, 0)], ['New On The List', F.filter((x) => x.changed === 'New on the priority list').length], ['Came Off The List', F.filter((x) => x.changed === 'Came off the priority list').length], ['In Priority 3+ Quarters In A Row', F.filter((x) => x.consec >= 3).length]]),
        bar('Priority Systems Now, By State', byState(pri)), line('Priority Systems By Quarter', [{ name: 'Priority systems', vals }], qCats),
        cards([['EPA Formal Cases', C.length], ['EPA Inspections Completed', I.filter((i) => i.fy >= 2020).length]]),
        cards([['Close To Priority And Rising', F.filter((x) => x.outlook === 'Close to priority and rising').length], ['Open Violations With No Enforcement Action', V.filter(openNo).length], ['Systems With A Known SDWIS Gap', F.filter((x) => x.gap).length]])]; };

      P['Results'] = () => { const W = F.filter((x) => x.cases.length); const off = W.filter((x) => x.after === 'Off the priority list now'), still = W.filter((x) => x.after === 'Still on the priority list'); const sl = slicer('Where It Stands Now', ['Off the priority list now', 'Still on the priority list', 'Never on the priority list']); const R = W.filter((x) => sl.cur === 'All' || x.after === sl.cur);
        return [
          cards([['Systems With An EPA Case', W.length], ['Off The List After An EPA Case', off.length], ['Still On The List After An EPA Case', still.length], ['Never On The Priority List', W.filter((x) => x.after === 'Never on the priority list').length], ['Share Off The List', off.length + still.length ? Math.round(off.length / (off.length + still.length) * 100) + '%' : 'n/a']]),
          bar('Off The Priority List After An EPA Case, By State', byState(off)),
          tbl('Systems With An EPA Formal Case', ['PWSID', 'Facility Name', 'State', 'EPA Cases (This System)', 'First EPA Case FY', 'After An EPA Case', 'ETT Score Now', 'Total Quarters in Priority', 'Current Consecutive Quarters in Priority', 'Population Served'], R.map((x) => [x.id, x.name, x.st, x.cases.length, x.cases[0].fy, x.after, x.now, x.totalQ, x.consec, num(x.pop)]))]; };

      P['Facilities'] = () => { const vt = {}; flat('visits').forEach((v) => { vt[v.type] = (vt[v.type] || 0) + 1; });
        return [
          cards([['Facilities in Hub', F.length], ['SDWIS Violations', V.length], ['Health-Based Violations', V.filter((v) => v.hb).length], ['Federal Enforcement Actions', FE.length], ['State Sanitary Surveys', SV.length], ['EPA Inspections Completed', I.length]]),
          tbl('Systems', ['PWSID', 'Facility Name', 'Address', 'Address Source', 'State', 'PWS Type', 'Current ETT Score', 'SDWIS Gap', 'Last Priority Freeze'], F.map((x) => [x.id, x.name, x.addr, x.si % 2 ? 'SDWIS mailing address' : 'ECHO location', x.st, x.type, x.now, x.gap, x.lastFreeze])),
          map('Systems in the hub', F), bar('Other Visits By Type (ECHO History)', Object.entries(vt).sort((a, b) => b[1] - a[1])), histLine(F)]; };

      P['Violations And Enforcement'] = () => { const sl = slicer('Federal Action Linked', ['Yes', 'No']); const R = V.filter((v) => sl.cur === 'All' || (v.fed ? 'Yes' : 'No') === sl.cur);
        return [
          cards([['SDWIS Violations', R.length], ['Health-Based Violations', R.filter((v) => v.hb).length], ['Open Violations With No Enforcement Action', R.filter(openNo).length], ['Federal Enforcement Actions', FE.length], ['EPA Formal Cases', C.length], ['Injunctive Relief (Cases)', '$' + num(C.reduce((a, c) => a + Number(c.ir.replace(/[$,]/g, '')), 0))]]),
          tbl('SDWIS violations', ['PWSID', 'Facility Name', 'State', 'Compliance Begin Date', 'Violation Code', 'Contaminant Code', 'Health Based', 'Returned to Compliance Date', 'Violation ID', 'Enforcement Linked', 'Federal Action Linked'], R.map((v) => [v.s.id, v.s.name, v.s.st, v.begin, v.code, v.cont, v.hb ? 'Yes' : 'No', v.rtc, v.vid, v.enfLinked ? 'Yes' : 'No', v.fed ? 'Yes' : 'No'])),
          tbl('Federal enforcement actions in SDWIS', ['PWSID', 'Facility Name', 'State', 'Action Date', 'Lead Agency', 'Enforcement Code', 'Enforcement ID'], FE.map((e) => [e.s.id, e.s.name, e.s.st, e.date, 'EPA', e.code, e.eid])),
          tbl('EPA Formal Cases In ICIS', ['PWSID', 'Facility Name', 'State', 'Case Number', 'Fiscal Year', 'Case Type', 'Case Name', 'Case Status', 'Status Date', 'Outcome', 'Penalty Assessed', 'Injunctive Relief', 'Case Manager'], C.map((c) => [c.s.id, c.s.name, c.s.st, c.num, c.fy, c.type, c.cname, c.status, c.sdate, c.outcome, c.pen, c.ir, c.mgr]))]; };

      P['Inspections And Surveys'] = () => { const sl = slicer('Desk Audit Or Request Type', ['Desk audit', 'Information request']); return [
        cards([['EPA Inspections Completed', I.length], ['Last EPA Inspection', I.length ? I[0].date : 'None'], ['State Sanitary Surveys', SV.length], ['Last State Sanitary Survey', SV.length ? SV[0].date : 'None']]),
        tbl('EPA inspections completed (inspection tracker and ICIS, one row per inspection)', ['PWSID', 'Facility Name', 'State', 'Inspection Date', 'Inspection FY', 'Inspection Type', 'Lead Inspector', 'Assistant Inspectors', 'First Next Action', 'Law Section', 'ICIS ID', 'OECA Priority (NECI)', 'Found In'], I.map((i) => [i.s.id, i.s.name, i.s.st, i.date, i.fy, i.type, i.lead, i.asst, i.next, i.law, i.icis, i.neci, i.found])),
        map('Where EPA Inspected', F.filter((x) => x.insp.length)),
        tbl('State sanitary surveys for systems in the hub (SFRS site visits and ECHO history, one row per survey)', ['PWSID', 'Facility Name', 'State', 'Visit Date', 'Agency Type', ...AR, 'NPM Candidate', 'Found In'], SV.map((v) => [v.s.id, v.s.name, v.s.st, v.date, v.agency, ...AR.map((a) => v.res[a]), v.npm, v.found])),
        tbl('EPA desk audits and information requests (ICIS, not counted as inspections)', ['PWSID', 'Facility Name', 'State', 'Activity Date', 'Fiscal Year', 'Type', 'Law Section', 'ICIS Activity ID'], flat('desk').filter((d) => sl.cur === 'All' || d.type === sl.cur).map((d) => [d.s.id, d.s.name, d.s.st, d.date, d.fy, d.type, d.law, d.aid]))]; };

      P['Survey Follow-Up'] = () => { const sl = slicer('Survey Status', ['Overdue', 'Due within 6 months', 'No survey on record', 'Current']); const R = F.filter((x) => sl.cur === 'All' || x.survStatus === sl.cur);
        return [
          cards([['Sanitary Surveys Overdue', F.filter((x) => x.survStatus === 'Overdue').length], ['Sanitary Surveys Due Within 6 Months', F.filter((x) => x.survStatus === 'Due within 6 months').length], ['No Sanitary Survey On Record', F.filter((x) => x.survStatus === 'No survey on record').length]]),
          tbl('Systems And Their Last State Sanitary Survey', ['PWSID', 'Facility Name', 'City', 'State', 'PWS Type', 'Last Sanitary Survey', 'Years Since Sanitary Survey', 'Survey Interval (Years)', 'Sanitary Survey Status', 'Current ETT Score', 'In Priority Now'], R.map((x) => [x.id, x.name, x.city, x.st, x.type, x.surv.length ? x.surv[0].date : '', x.surv.length ? x.survYrs.toFixed(1) : '', x.interval, x.survStatus, x.now, x.now >= 11 ? 'Yes' : 'No']))]; };

      P['Inspection Targeting'] = () => { const sl = slicer('Last EPA Inspection', ['Within 1 year', '1 to 3 years ago', '3 to 5 years ago', 'Over 5 years ago', 'No EPA inspection on record']); const R = F.filter((x) => sl.cur === 'All' || x.recency === sl.cur).sort((a, b) => b.now - a.now);
        return [
          cards([['Systems Listed', R.length], ['In Priority Now', R.filter((x) => x.now >= 11).length], ['No EPA Inspection On Record', R.filter((x) => x.inspYrs === null).length], ['Last Inspected Over 5 Years Ago', R.filter((x) => x.recency === 'Over 5 years ago').length]]),
          tbl('Systems in the hub', ['PWSID', 'Facility Name', 'State', 'PWS Type', 'Current ETT Score', 'In Priority Now', 'Last EPA Inspection', 'Years Since EPA Inspection', 'Next Planned EPA Inspection', 'Last Sanitary Survey', 'Open Health-Based Violations', 'Open Violations With No Action', 'OECA Priority (NECI)'], R.map((x) => [x.id, x.name, x.st, x.type, x.now, x.now >= 11 ? 'Yes' : 'No', x.insp.length ? x.lastInsp : '', x.inspYrs === null ? '' : x.inspYrs.toFixed(1), x.planned, x.surv.length ? x.surv[0].date : '', x.viol.filter((v) => v.hb && !v.rtc).length, x.viol.filter(openNo).length, x.insp.some((i) => i.neci === 'Yes') ? 'Yes' : 'No'])),
          map('Systems On The List', R)]; };

      const SRC = { GW: 'Ground water', SW: 'Surface water' }, OWN = { L: 'Local government', P: 'Private' };
      const violRows = (x) => x.viol.map((v) => [v.begin, v.code, v.vname, v.cont, v.hb ? 'Yes' : 'No', v.rtc, v.vid, v.enfLinked ? 'Yes' : 'No', v.fed ? 'Yes' : 'No']);
      const VCOLS = ['Compliance Begin Date', 'Violation Code', 'Violation', 'Contaminant Code', 'Health Based', 'Returned to Compliance Date', 'Violation ID', 'Enforcement Linked', 'Federal Action Linked'];
      const survRows = (x) => x.surv.map((v) => [v.date, v.agency, ...AR.map((a) => v.res[a]), v.found]);

      P['Inspection Background'] = () => { const x = one; if (!x) return [];
        return [
          tbl('System description (as recorded in SDWIS)', ['PWSID', 'Facility Name', 'Address', 'City', 'State', 'PWS Type', 'Population Served', 'Service Connections', 'Primary Source Code', 'Primary Source', 'Owner Type Code', 'Owner Type', 'Activity Status', 'Primacy Agency', 'SDWIS Gap'], [[x.id, x.name, x.addr, x.city, x.st, x.type, num(x.pop), num(x.conn), x.src, SRC[x.src], x.owner, OWN[x.owner], 'Active', x.st, x.gap]]),
          cards([['Current ETT Score', x.now], ['Last EPA Inspection', x.lastInsp], ['Last State Sanitary Survey', x.surv.length ? x.surv[0].date : 'None on record'], ['SDWIS Violations', x.viol.length], ['Health-Based Violations', x.viol.filter((v) => v.hb).length], ['Open Violations With No Enforcement Action', x.viol.filter(openNo).length]]),
          histLine([x]),
          tbl('EPA inspections completed', ['Inspection Date', 'Inspection Type', 'Lead Inspector', 'Assistant Inspectors', 'First Next Action', 'Law Section', 'Found In'], x.insp.map((i) => [i.date, i.type, i.lead, i.asst, i.next, i.law, i.found])),
          tbl('State sanitary surveys and the result for each area reviewed', ['Visit Date', 'Agency Type', ...AR, 'Found In'], survRows(x)),
          tbl('SDWIS violations', VCOLS, violRows(x)),
          tbl('Enforcement actions in SDWIS, state and federal', ['Action Date', 'Agency', 'Enforcement Code', 'Enforcement Action', 'Violations Linked', 'Enforcement ID'], x.enf.map((e) => [e.date, e.agency, e.code, e.ename, e.vids.length, e.eid])),
          tbl('EPA formal cases in ICIS', ['Case Number', 'Fiscal Year', 'Case Type', 'Case Name', 'Case Status', 'Status Date', 'Outcome', 'Penalty Assessed', 'Injunctive Relief', 'Case Manager'], x.cases.map((c) => [c.num, c.fy, c.type, c.cname, c.status, c.sdate, c.outcome, c.pen, c.ir, c.mgr]))]; };

      P['State Review Background'] = () => { const x = one; if (!x) return [];
        return [
          tbl('System description (as recorded in SDWIS)', ['PWSID', 'Facility Name', 'Address', 'City', 'State', 'PWS Type', 'Population Served', 'Service Connections', 'Primary Source Code', 'Primary Source', 'Owner Type Code', 'Owner Type', 'Activity Status', 'Primacy Agency', 'ETT Score Now', 'Total Quarters in Priority', 'Current Consecutive Quarters in Priority', 'SDWIS Gap'], [[x.id, x.name, x.addr, x.city, x.st, x.type, num(x.pop), num(x.conn), x.src, SRC[x.src], x.owner, OWN[x.owner], 'Active', x.st, x.now, x.totalQ, x.consec, x.gap]]),
          cards([['SDWIS Violations', x.viol.length], ['Health-Based Violations', x.viol.filter((v) => v.hb).length], ['Open Violations With No Enforcement Action', x.viol.filter(openNo).length], ['State Enforcement Actions', x.enf.filter((e) => !e.fed).length], ['Federal Enforcement Actions', x.enf.filter((e) => e.fed).length], ['State Sanitary Surveys', x.surv.length]]),
          tbl('Site visits in ECHO’s history (all visit types)', ['Inspection Date', 'Inspection Type', 'Lead Agency'], x.visits.map((v) => [v.date, v.type, v.lead])),
          histLine([x]),
          tbl('State sanitary surveys and the result for each area reviewed', ['Visit Date', 'Agency Type', ...AR, 'Found In'], survRows(x)),
          tbl('SDWIS violations', VCOLS, violRows(x)),
          tbl('Enforcement actions in SDWIS, state and federal', ['Action Date', 'Agency', 'Enforcement Code', 'Enforcement Action', 'Checklist Metric', 'Violations Linked', 'Enforcement ID'], x.enf.map((e) => [e.date, e.agency, e.code, e.ename, e.metric, e.vids.length, e.eid]))]; };

      /* Cited violations, one row per reading in the app: the same rows, values and wording the report loads from Dataverse.
         Each card follows its DAX measure: a measure that filters a column itself ignores the slicer on that column. */
      P['Violation Comparison'] = () => {
        const RES = { 'Found in SDWIS': 'In SDWIS', 'Missing from SDWIS': 'Missing', 'Different code in SDWIS': 'Different', 'Could not compare': 'Cannot tell' };
        const sl = slicer('SDWIS Comparison', ['In SDWIS', 'Missing', 'Different', 'Cannot tell', 'No SDWIS code expected']), s2 = slicer('Review Status', ['Confirmed', 'Accepted automatically', 'Needs review']), s3 = slicer('Document Type', ['NOV', 'AO']), s4 = slicer('Ready For Letter', ['Yes', 'No']);
        const ALL = [...CT.map((c) => ({ ...c, rc: RES[c.comp], rv: c.review === 'Reviewed' ? 'Confirmed' : c.review, ty: c.tcode })), ...flat('nocode').map((c) => ({ ...c, rc: 'No SDWIS code expected', rv: 'Needs review', ty: c.tcode, code: '', cont: '', ready: 'No', note: '', match: '', doc: c.file }))].sort((a, b) => a.s.id < b.s.id ? -1 : a.s.id > b.s.id ? 1 : b.t - a.t);
        const ok = (x, v) => x.cur === 'All' || x.cur === v;
        const f = (skip) => ALL.filter((c) => (skip === 'comp' || ok(sl, c.rc)) && ok(s2, c.rv) && ok(s3, c.ty) && (skip === 'ready' || ok(s4, c.ready)));
        const R = f(), byComp = f('comp'), n = (k) => byComp.filter((c) => c.rc === k).length;
        return [
          cards([['Cited Violations Compared', R.length], ['Found In SDWIS', n('In SDWIS')], ['Missing From SDWIS', n('Missing')], ['Different Code In SDWIS', n('Different')], ['Could Not Compare', byComp.length - n('In SDWIS') - n('Missing') - n('Different')], ['Ready For A State Letter', f('ready').filter((c) => c.ready === 'Yes').length]]),
          tbl('Violations EPA Cited, Compared With SDWIS', ['SDWIS Comparison', 'PWSID', 'Facility Name', 'State', 'Document Type', 'Document Date', 'Citation', 'Violation Code', 'Contaminant Code', 'Review Status', 'Ready For Letter', 'Comparison Note', 'SDWIS Violations Matched'], R.map((c) => { const row = [c.rc, c.s.id, c.s.name, c.s.st, c.ty, c.date, c.cite, c.code, c.cont, c.rv, c.ready, c.note, c.match]; if (c.rid) row.hub = 'hub-app.html#/readings/' + c.rid; return row; }))]; };

      P['Watch List'] = () => { const sl = slicer('What Changed', ['New on the priority list', 'Still on the priority list', 'Came off the priority list', 'Not on the priority list']); const s2 = slicer('Outlook', ['Priority now', 'Close to priority and rising', 'Close to priority', 'Lower score', 'No score']), s3 = slicer('Time On The List', ['3 or more quarters in a row', '1 or 2 quarters in a row']); slicer('Latest PWS Activity', ['Active']); const tol = (x) => x.now >= 11 ? (x.consec >= 3 ? '3 or more quarters in a row' : '1 or 2 quarters in a row') : ''; const R = F.filter((x) => (sl.cur === 'All' || x.changed === sl.cur) && (s2.cur === 'All' || x.outlook === s2.cur) && (s3.cur === 'All' || tol(x) === s3.cur)).sort((a, b) => b.now - a.now);
        return [
          line('Priority systems by fiscal quarter and state', STS.map((st) => ({ name: st, vals: priByQ(F.filter((x) => x.st === st)) })), qCats),
          tbl('Systems And How Their Score Moved', ['PWSID', 'Facility Name', 'State', 'PWS Type', 'ETT Score Now', 'ETT Score Last Quarter', 'Score Change', 'What Changed', 'Outlook', 'Current Consecutive Quarters in Priority', 'Time On The List', 'SDWIS Gap', 'Population Served'], R.map((x) => [x.id, x.name, x.st, x.type, x.now, x.prev, (x.now - x.prev > 0 ? '+' : '') + (x.now - x.prev), x.changed, x.outlook, x.consec, tol(x), x.gap, num(x.pop)]))]; };

      /* The data entry list, one row per action and violation, in the three cases the real query makes:
         enter the action and link a violation, enter an action that has nothing to link yet, or add a link to an action already in SDWIS. */
      P['SDWIS Data Management'] = () => {
        const sl = slicer('Instruction', ['Enter this action and link it to this violation', 'Enter this action (no SDWIS violation to link yet)', 'Link this violation to the existing action']), s2 = slicer('Action Code', ['EFJ', 'EFL']);
        const ALL = [...CT.filter((c) => c.entry).map((c) => ({ s: c.s, entry: c.entry, acode: c.acode, date: c.date, eid: c.entry.startsWith('Link') ? c.eid : '', vid: c.vid, code: c.code, cont: c.cont, vbegin: c.vbegin, ty: c.tcode, file: c.file })), ...flat('entryDocs').map((d) => ({ s: d.s, entry: d.entry, acode: d.acode, date: d.date, eid: '', vid: '', code: '', cont: '', vbegin: '', ty: d.tcode, file: d.file }))].sort((a, b) => a.s.id < b.s.id ? -1 : a.s.id > b.s.id ? 1 : 0);
        const ok = (x, v) => x.cur === 'All' || x.cur === v;
        const R = ALL.filter((c) => ok(sl, c.entry) && ok(s2, c.acode)), byAction = ALL.filter((c) => ok(s2, c.acode));
        return [
          cards([['Data Entry Lines', R.length], ['Actions To Enter', new Set(byAction.filter((c) => c.entry.startsWith('Enter')).map((c) => c.file)).size], ['Violation Links To Add', R.filter((c) => c.vid).length]]),
          tbl('What To Enter In SDWIS For EPA Enforcement Actions', ['Instruction', 'PWSID', 'Facility Name', 'State', 'Action Code', 'Action Date', 'SDWIS Enforcement ID', 'Violation ID', 'Violation Code', 'Contaminant Code', 'Violation Began', 'Document Type'], R.map((c) => [c.entry, c.s.id, c.s.name, c.s.st, c.acode, c.date, c.eid, c.vid, c.code, c.cont, c.vbegin, c.ty]))]; };

      P['How To Use This Report'] = () => [cards([['Data Last Refreshed', '12/11/2026 6:00 AM']])];

      return { blocks: P[s.page](), SLREG };
    }

    render() {
      const s = this.state, db = this.db, set = (o) => this.setState(o);
      const L = LAYOUT[s.page];
      const live = !!s.sel && s.selPage === s.page;                 // a row is selected on this page
      const A = this.calc(false), B = live ? this.calc(true) : A;
      const grab = (blocks) => { const o = { cardMap: {}, bars: [], lines: [], tbls: [], maps: [] }; blocks.forEach((b) => { if (b.isCards) b.cards.forEach((c) => { o.cardMap[c.l] = c.v; }); if (b.isBar) o.bars.push(b.pairs); if (b.isLine) o.lines.push(b.raw); if (b.isTable) o.tbls.push(b); if (b.isMap) o.maps.push(b.raw); }); return o; };
      const GA = grab(A.blocks), GB = grab(B.blocks), SLREG = A.SLREG;
      const px = (pt) => Math.round(pt * 4 / 3 * 10) / 10;
      const order = [...L.v].sort((p, q) => p.y - q.y || p.x - q.x); const nth = {}, cnt = {}; order.forEach((v) => { cnt[v.t] = cnt[v.t] || 0; nth[v.x + '_' + v.y + '_' + v.t] = cnt[v.t]++; }); const ix = (v) => nth[v.x + '_' + v.y + '_' + v.t];
      const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const uri = (svg) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
      const svgOpen = (w, h) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" font-family="Segoe UI, Arial, sans-serif">';
      const mapSvg = (list, w, h) => { let o = svgOpen(w, h) + '<rect width="' + w + '" height="' + h + '" fill="#E9EFF3"/>'; for (let g = 1; g < 6; g++) o += '<line x1="' + (g * w / 6) + '" x2="' + (g * w / 6) + '" y1="0" y2="' + h + '" stroke="#FFFFFF" stroke-width="2"/>'; STS.forEach((st, g) => { o += '<text x="' + ((g + 0.5) * w / 6) + '" y="22" text-anchor="middle" font-size="14" font-weight="600" fill="#8A9299">' + st + '</text>'; }); list.forEach((x) => { o += '<circle cx="' + ((x.si + 0.15 + ((x.x - x.si * 15.5 - 4) / 11) * 0.7) * w / 6).toFixed(1) + '" cy="' + (36 + (x.y - 12) / 72 * (h - 60)).toFixed(1) + '" r="7" fill="' + (x.now >= 11 ? '#0B4A8A' : '#1277D5') + '" stroke="#FFFFFF" stroke-width="2"/>'; }); return o + '<text x="' + (w - 8) + '" y="' + (h - 8) + '" text-anchor="end" font-size="12" fill="#8A9299">Stand-in for the ArcGIS map. Pin locations are invented.</text></svg>'; };
      const hdr = (v) => 26 + (v.sub ? Math.ceil(v.sub.length * 7.6 / (v.w - 34)) * 21 + 2 : 0);
      const barSvg = (pairs, w, h, fill) => { const P2 = [...pairs].sort((a, b) => b[1] - a[1]); const mx = Math.max(1, ...P2.map((p) => p[1])); const lw = Math.max(44, ...P2.map((p) => String(p[0]).length * 7.6 + 18)), rw = 40, band = h / Math.max(1, P2.length); let o = svgOpen(w, h); P2.forEach(([lab, val], i) => { const cy = i * band + band / 2, bw = (w - lw - rw) * val / mx; o += '<text x="' + (lw - 10) + '" y="' + (cy + 5) + '" text-anchor="end" font-size="14" fill="#616161">' + esc(lab) + '</text><rect x="' + lw + '" y="' + (cy - band / 4) + '" width="' + bw.toFixed(1) + '" height="' + (band / 2) + '" fill="' + fill + '"/><text x="' + (lw + bw + 8).toFixed(1) + '" y="' + (cy + 5) + '" font-size="14" fill="#616161">' + val + '</text>'; }); return o + '</svg>'; };
      const lineSvg = (raw, w, h) => { const colors = ['#118DFF', '#12239E', '#E66C37', '#6B007B', '#E044A7', '#744EC2']; const multi = raw.series.length > 1; const mx0 = Math.max(1, ...raw.series.flatMap((x) => x.vals)), mn0 = Math.min(...raw.series.flatMap((x) => x.vals)); const step = Math.max(1, Math.ceil((mx0 - Math.min(mn0, mx0 - 1)) / 5)); const lo = Math.max(0, Math.floor(mn0 / step) * step - (mn0 % step === 0 ? step : 0)), hi = Math.ceil(mx0 / step) * step + (mx0 % step === 0 ? step : 0); const lw = 44, bh = 30 + (multi ? 28 : 0), ph = h - bh - 10, n = raw.cats.length; const X = (i) => lw + 30 + i * (w - lw - 72) / Math.max(1, n - 1), Y = (v) => 10 + ph - (v - lo) / (hi - lo) * ph; let o = svgOpen(w, h); for (let v = lo; v <= hi; v += step) o += '<line x1="' + lw + '" x2="' + w + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#F0F0F0"/><text x="' + (lw - 10) + '" y="' + (Y(v) + 5) + '" text-anchor="end" font-size="14" fill="#616161">' + v + '</text>'; raw.cats.forEach((c, i) => { o += '<text x="' + X(i) + '" y="' + (10 + ph + 22) + '" text-anchor="middle" font-size="14" fill="#616161">' + esc(c.replace('FY', 'FY20').replace('FY2020', 'FY20')) + '</text>'; }); raw.series.forEach((sr, k) => { let d = ''; sr.vals.forEach((v, i) => { if (i === 0) d += 'M' + X(0) + ' ' + Y(v); else { const dx = (X(i) - X(i - 1)) / 2; d += ' C' + (X(i - 1) + dx) + ' ' + Y(sr.vals[i - 1]) + ' ' + (X(i) - dx) + ' ' + Y(v) + ' ' + X(i) + ' ' + Y(v); } }); o += '<path d="' + d + '" fill="none" stroke="' + colors[k % 6] + '" stroke-width="3"/>'; if (multi) o += '<circle cx="' + (lw + 10 + k * 70) + '" cy="' + (h - 10) + '" r="5" fill="' + colors[k % 6] + '"/><text x="' + (lw + 20 + k * 70) + '" y="' + (h - 5) + '" font-size="14" fill="#616161">' + esc(sr.name) + '</text>'; }); return o + '</svg>'; };
      const PANE = { 'Facility': ['ffac', db.sys.map((x) => [x.id, x.name + ' (' + x.id + ')'])], 'State': ['fst', STS.map((x) => [x, x])], 'PWS Type': ['fty', ['Community', 'Non-transient', 'Transient'].map((x) => [x, x])], 'Last Priority Freeze': ['ffrz', [...db.Q].reverse().map((x) => [x, x])], 'Fiscal Year': ['ffy', ['2026', '2025', '2024', '2023', '2022', '2021', '2020'].map((x) => [x, x])], 'Case Manager': ['fcm', ['Case Manager A', 'Case Manager B', 'Case Manager C', 'Inspector A', 'Inspector B', 'Inspector C', 'Inspector D'].map((x) => [x, x])] };
      const cont = { background: '#FFFFFF', border: '1px solid #E6E6E6', borderRadius: 8, padding: '14px 16px 16px', boxSizing: 'border-box' };
      const reset = () => set({ fst: 'All', fty: 'All', ffac: 'All', ffrz: 'All', ffy: 'All', fcm: 'All', sl: {}, sel: null, selPage: null, selSrc: null, sort: null });
      const selectStyle = { width: '100%', height: 36, padding: '0 8px', border: '1px solid #C8C6C4', borderRadius: 4, background: '#FFFFFF', color: '#242424', fontSize: 14 };

      const draw = (v, key) => {
        const box = { position: 'absolute', left: v.x, top: v.y, width: v.w, height: v.h, boxSizing: 'border-box', overflow: 'hidden' };
        if (v.hid && !s.mapHelp) return null;
        if (v.t === 'textbox') {
          const st = { ...box, background: v.bg || 'transparent', border: v.bd ? '1px solid ' + v.bd : 'none', padding: (v.bd || (v.bg && v.h > 60)) ? '10px 14px' : (v.bg ? '0 14px' : 0), display: 'flex', flexDirection: 'column', justifyContent: (v.bg && !v.bd && v.h <= 80) ? 'center' : 'flex-start', gap: v.bd ? 10 : 0, whiteSpace: 'pre-wrap', lineHeight: 1.35, overflow: v.bd ? 'auto' : 'hidden' };
          return html`<div key=${key} style=${st}>${v.paras.map((p) => html`<div>${p.map((r) => html`<span style=${{ fontSize: px(r.s), fontWeight: r.b ? 700 : 400, color: r.c || '#242424' }}>${r.v}</span>`)}</div>`)}</div>`;
        }
        if (v.t === 'card') {
          const val = GB.cardMap[v.title] === undefined ? '' : GB.cardMap[v.title];
          return html`<div key=${key} style=${{ ...box, ...cont, display: 'flex', flexDirection: 'column' }}>
            <div title=${v.tip || ''} style=${{ fontSize: px(v.tfs || 15), color: v.tc || '#242424', textAlign: v.tal || 'left', lineHeight: 1.25 }}>${v.title}</div>
            <div style=${{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 600, color: '#242424' }}>${val}</div>
          </div>`;
        }
        if (v.t === 'slicer') {
          const d = v.x < 290 ? PANE[v.title] : null;
          const cur = d ? s[d[0]] : (s.sl[v.title] || 'All');
          const opts = d ? [['All', 'All'], ...d[1]] : ['All', ...(SLREG[v.title] || [])].map((a) => [a, a]);
          const change = (e) => d ? set({ [d[0]]: e.target.value }) : set({ sl: { ...s.sl, [v.title]: e.target.value } });
          return html`<div key=${key} style=${box}><label style=${{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style=${{ fontSize: 20, color: '#242424' }}>${v.title}</span>
            <select value=${cur} onChange=${change} style=${selectStyle}>${opts.map(([a, b]) => html`<option value=${a} selected=${a === cur}>${b}</option>`)}</select>
          </label></div>`;
        }
        if (v.t === 'actionButton') {
          const lk = v.link, tx = v.btn.text;
          if (lk === 'Bookmark' && !v.hid && s.mapHelp) return null;
          const off = lk === 'Drillthrough' && !live;
          const click = lk === 'ClearAllSlicers' ? reset : lk === 'Drillthrough' ? (off ? () => this.toast('First select one system by clicking its row in the table. Then this button opens its page.') : () => this.go(tx, { drill: s.sel })) : lk === 'PageNavigation' ? () => this.go(tx.replace('Back to ', '')) : lk === 'Bookmark' ? () => set({ mapHelp: !s.mapHelp }) : lk === 'WebUrl' ? () => window.open('https://cdx.epa.gov/', '_blank', 'noopener') : () => {};
          const bs = { width: '100%', height: '100%', borderRadius: 4, border: '1px solid ' + (off ? '#D1D1D1' : (v.btn.line || '#D1D1D1')), background: v.btn.fill || '#FFFFFF', color: off ? '#BDBDBD' : (v.btn.c || '#242424'), fontWeight: v.btn.bold ? 700 : 400, fontSize: 14, cursor: off ? 'default' : 'pointer' };
          if (lk === 'WebUrl') return html`<div key=${key} style=${box}><a href="https://cdx.epa.gov/" target="_blank" rel="noopener" style=${{ ...bs, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxSizing: 'border-box' }}>${tx}</a></div>`;
          return html`<div key=${key} style=${{ ...box, zIndex: lk === 'Bookmark' ? 3 : 'auto' }}><button type="button" onClick=${click} aria-disabled=${off ? 'true' : null} title=${off ? 'First select one system by clicking its row in the table. Then this button opens its page.' : ''} style=${bs}>${tx}</button></div>`;
        }
        if (v.t === 'clusteredBarChart' || v.t === 'lineChart' || v.t === 'esriVisual') {
          const pw = v.w - 34, ph = v.h - 32 - hdr(v) - 16;
          const raw = v.t === 'lineChart' ? GB.lines[ix(v)] : v.t === 'esriVisual' ? GB.maps[ix(v)] : GB.bars[ix(v)];
          const svg = !raw ? '' : v.t === 'lineChart' ? lineSvg(raw, pw, ph) : v.t === 'esriVisual' ? mapSvg(raw, pw, ph) : barSvg(raw, pw, ph, v.fill || '#118DFF');
          return html`<div key=${key} style=${{ ...box, ...cont }}>
            <div style=${{ fontSize: 20, color: '#242424', lineHeight: 1.2 }}>${v.title}</div>
            <div style=${{ fontSize: 16, color: '#616161', marginTop: 2, lineHeight: 1.3 }}>${v.sub || ''}</div>
            <div role="img" aria-label=${v.title} style=${{ width: pw, height: ph, marginTop: 16, backgroundImage: svg ? uri(svg) : 'none', backgroundRepeat: 'no-repeat' }}></div>
          </div>`;
        }
        if (v.t === 'tableEx') {
          const ti = ix(v), b = (live && ti === s.selSrc ? GA : GB).tbls[ti]; if (!b) return null;
          const idc = b.rawCols.indexOf('PWSID'), colMap = v.f.map((f) => b.rawCols.indexOf(f));
          const sk = s.page + '|' + ti, so = s.sort && s.sort.key === sk ? s.sort : null;
          const rows = so && colMap[so.col] >= 0 ? [...b.rawRows].sort(cmp(colMap[so.col], so.dir)) : b.rawRows;
          const head = (i) => () => set({ sort: !so || so.col !== i ? { key: sk, col: i, dir: 'asc' } : so.dir === 'asc' ? { key: sk, col: i, dir: 'desc' } : null });
          const pick = (id) => () => set(live && s.sel === id && s.selSrc === ti ? { sel: null, selPage: null, selSrc: null } : { sel: id, selPage: s.page, selSrc: ti });
          const cell = (f, i, r, id) => {
            if (colMap[i] >= 0) { const t = r[colMap[i]]; return t === null || t === undefined ? '' : String(t); }
            if (f === 'Open In Hub' && id) return html`<a class="lk" href=${r.hub || 'hub-app.html#/systems/' + id} title=${r.hub ? 'Open this reading in the app rebuild' : 'Open this system in the app rebuild'} aria-label=${'Open ' + id + ' in the app rebuild'} onClick=${(e) => e.stopPropagation()}>${LinkIcon}</a>`;
            if (LINKS[f]) return html`<button type="button" class="lk" aria-label=${f} onClick=${(e) => { e.stopPropagation(); this.toast(LINKS[f]); }}>${LinkIcon}</button>`;
            return '';
          };
          return html`<div key=${key} style=${{ ...box, ...cont, display: 'flex', flexDirection: 'column' }}>
            <div style=${{ fontSize: 20, color: '#242424', lineHeight: 1.2 }}>${v.title}</div>
            <div style=${{ fontSize: 16, color: '#616161', marginTop: 2, lineHeight: 1.3 }}>${v.sub || ''}</div>
            <div style=${{ flex: 1, minHeight: 0, overflow: 'auto', marginTop: 12 }} tabindex="0" role="region" aria-label=${v.title}>
              <table class="pbi">
                <thead><tr>${v.f.map((f, i) => html`<th scope="col" onClick=${head(i)} aria-sort=${so && so.col === i ? (so.dir === 'asc' ? 'ascending' : 'descending') : null}>${f}${so && so.col === i ? (so.dir === 'asc' ? ' ▲' : ' ▼') : ''}</th>`)}</tr></thead>
                <tbody>${rows.map((r) => { const id = idc >= 0 ? r[idc] : null, on = live && id && id === s.sel; return html`<tr class=${(id ? 'pick' : '') + (on ? ' sel' : '')} onClick=${id ? pick(id) : null}>${v.f.map((f, i) => html`<td>${cell(f, i, r, id)}</td>`)}</tr>`; })}</tbody>
              </table>
              ${rows.length ? null : html`<div style=${{ fontSize: 14, color: '#616161', padding: 8 }}>No rows for the current filters.</div>`}
            </div>
          </div>`;
        }
        return null;
      };

      const k = Math.max(0.5, Math.min(1, s.w / L.w));
      return html`<div>
        <div class="rep-tabs" role="navigation" aria-label="Report pages">
          ${PAGES.map((n, i) => html`<button type="button" aria-current=${s.page === n ? 'page' : null} onClick=${() => this.go(n)}>${(i + 1) + '. ' + n}</button>`)}
        </div>
        <div class="rep-scroll" style=${{ height: Math.round(L.h * k) }}>
          <div class="rep-stage" style=${{ width: L.w, height: L.h, transform: 'scale(' + k + ')', fontFamily: FONT }}>
            ${L.v.map((v, i) => draw(v, s.page + i))}
          </div>
        </div>
        ${s.toast ? html`<div class="toast" role="status">${s.toast}</div>` : null}
      </div>`;
    }
  }

  const el = document.getElementById('report');
  if (el) { el.textContent = ''; render(html`<${Report} />`, el); }
})();
