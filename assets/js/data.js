/* data.js: every water system, person, date and count on this site is invented here.
   A fixed seed means every visitor sees the same demo data. Nothing in this file comes from a real record. */
window.PF = window.PF || {};
PF.util = (function () {
  const p2 = (n) => String(n).padStart(2, '0');
  const iso = (t) => { const d = new Date(t); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); };
  const us = (t) => { const d = new Date(t); return p2(d.getUTCMonth() + 1) + '/' + p2(d.getUTCDate()) + '/' + d.getUTCFullYear(); };
  const fy = (t) => { const d = new Date(t); return d.getUTCMonth() >= 9 ? d.getUTCFullYear() + 1 : d.getUTCFullYear(); };
  return { p2, iso, us, fy };
})();

PF.buildDb = function () {
  let seed = 20261;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (t) => { const d = new Date(t); return p2(d.getUTCMonth() + 1) + '/' + p2(d.getUTCDate()) + '/' + d.getUTCFullYear(); };
  const fy = (t) => { const d = new Date(t); return d.getUTCMonth() >= 9 ? d.getUTCFullYear() + 1 : d.getUTCFullYear(); };
  const rdate = (y1, y2) => Math.min(Date.UTC(ri(y1, y2), ri(0, 11), ri(1, 28)), Date.UTC(2026, 10, 20));
  const TODAY = Date.UTC(2026, 11, 11);
  const yrs = (t) => Math.round((TODAY - t) / (365.25 * 864e5) * 10) / 10;
  const Q = ['FY2025Q1', 'FY2025Q2', 'FY2025Q3', 'FY2025Q4', 'FY2026Q1', 'FY2026Q2', 'FY2026Q3'];
  const N = {
    IL: [['Prairie Glen Mobile Home Park', 'Marlow Creek', 'C'], ['Village of Marlow Creek', 'Marlow Creek', 'C'], ['Fox Hollow Subdivision', 'Dunmore', 'C'], ['Elm Fork Water District', 'Elm Fork', 'C'], ['Riverbend Academy', 'Dunmore', 'N'], ['Sandy Point Campground', 'Elm Fork', 'T']],
    IN: [['Cedar Hollow Utilities', 'Cedar Hollow', 'C'], ['Tall Pines Campground', 'Wexley', 'T'], ['Town of Wexley', 'Wexley', 'C'], ['Maple Run Estates', 'Brinton', 'C'], ['Brinton Tool and Die', 'Brinton', 'N'], ['Quarry Lake Conservancy', 'Cedar Hollow', 'C']],
    MI: [['Harbor Point Estates', 'Port Aldin', 'C'], ['Lakeview Elementary School', 'Port Aldin', 'N'], ['Village of Stanwick', 'Stanwick', 'C'], ['Pine Barrens Mobile Village', 'Stanwick', 'C'], ['Two Rivers Resort', 'Calloway', 'T'], ['Calloway Township', 'Calloway', 'C']],
    MN: [['North Fork Township', 'North Fork', 'C'], ['City of Hale Lake', 'Hale Lake', 'C'], ['Birch Bay Lodge', 'Hale Lake', 'T'], ['Northern Lights Day Care', 'North Fork', 'N'], ['Sumner Rural Water', 'Sumner', 'C'], ['Granite Ridge Homes', 'Sumner', 'C']],
    OH: [['Millbrook Water Association', 'Millbrook', 'C'], ['Stone Ridge Rest Area', 'Tarlton Heights', 'T'], ['Village of Tarlton Heights', 'Tarlton Heights', 'C'], ['Buckeye Meadows MHP', 'Millbrook', 'C'], ['Ashby Local Schools', 'Ashby', 'N'], ['Ashby County Water', 'Ashby', 'C']],
    WI: [['Birchmere Sanitary District', 'Birchmere', 'C'], ['Town of Kettle Rapids', 'Kettle Rapids', 'C'], ['Dairyland Cheese Cooperative', 'Kettle Rapids', 'N'], ['Whispering Oaks Park', 'Birchmere', 'C'], ['Eagle Bluff Tavern and Grill', 'Rennick', 'T'], ['Rennick Utilities', 'Rennick', 'C']]
  };
  const TYPE = { C: 'Community', N: 'Non-transient', T: 'Transient' };
  const VC = [['01', 'MCL, single sample', '1040', true], ['02', 'MCL, average', '2950', true], ['03', 'Monitoring, regular', '1040', false], ['52', 'Lead and copper tap monitoring', '5000', false], ['71', 'Consumer confidence report', '7000', false], ['75', 'Public notice', '7500', false], ['27', 'Monitoring, disinfection byproducts', '2950', false]];
  const CITE = { '01': '40 CFR 141.62(b)(7)', '02': '40 CFR 141.64(b)(2)(i)', '03': '40 CFR 141.23(d)', '52': '40 CFR 141.86', '71': '40 CFR 141.151', '75': '40 CFR 141.201', '27': '40 CFR 141.132(b)(1)(i)' };
  const AREAS = ['Source Water', 'Treatment', 'Distribution', 'Finished Water', 'Pumps', 'Data Verification', 'Management Operation', 'Compliance', 'Security', 'Financial', 'Other'];
  const sys = []; let k = 100;
  Object.keys(N).forEach((st, si) => N[st].forEach(([name, city, tc]) => {
    k += ri(31, 97);
    const id = st + '99' + String(k).padStart(5, '0');
    let e = pick([2, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 13, 14, 15, 17, 19, 22, 24, 27, 31]);
    const hist = []; for (let i = 0; i < 7; i++) { hist.unshift(e); e = Math.max(0, e + ri(-4, 3)); }
    const now = hist[6], prev = hist[5];
    let consec = 0; for (let i = 6; i >= 0 && hist[i] >= 11; i--) consec++;
    const totalQ = hist.filter((x) => x >= 11).length;
    let lastFreeze = ''; hist.forEach((x, i) => { if (x >= 11) lastFreeze = Q[i]; });
    const s = { id, name, city, st, si, type: TYPE[tc], tc, addr: ri(100, 980) + ' ' + pick(['Water St', 'Main St', 'County Road 12', 'Mill Rd', 'Depot St']) + ', ' + city,
      pop: tc === 'C' ? ri(3, 90) * 110 : ri(40, 600), conn: 0, src: pick(['GW', 'GW', 'SW']), owner: tc === 'C' ? pick(['L', 'P']) : 'P',
      hist, now, prev, consec, totalQ, lastFreeze, x: si * 15.5 + 4 + rnd() * 11, y: 12 + rnd() * 72, insp: [], surv: [], viol: [], enf: [], cases: [], cited: [], desk: [], visits: [] };
    s.conn = tc === 'C' ? Math.round(s.pop / 2.6) : ri(1, 6);
    const ni = rnd() < 0.3 ? 0 : (rnd() < 0.75 ? 1 : 2);
    for (let i = 0; i < ni; i++) { const t = rdate(2018, 2026); s.insp.push({ t, date: fmt(t), fy: fy(t), type: 'On-site inspection', lead: 'Inspector ' + pick(['A', 'B', 'C', 'D']), asst: rnd() < 0.5 ? 'Inspector ' + pick(['E', 'F']) : '', next: pick(['No further action', 'Notice of violation', 'Information request', 'Follow up with state']), law: 'SDWA 1445', icis: 'DEMO-' + ri(10000, 99999), neci: rnd() < 0.4 ? 'Yes' : 'No', found: pick(['Inspection tracker and ICIS', 'Inspection tracker and ICIS', 'Inspection tracker only', 'ICIS only']) }); }
    s.insp.sort((a, b) => b.t - a.t);
    s.planned = rnd() < 0.25 ? fmt(Date.UTC(2027, ri(2, 8), ri(1, 28))) : '';
    const ns = rnd() < 0.12 ? 0 : (rnd() < 0.6 ? 1 : 2);
    for (let i = 0; i < ns; i++) { const t = rdate(2019, 2026); const res = {}; AREAS.forEach((a) => { res[a] = pick(['None', 'None', 'None', 'Minor', 'Minor', 'Significant', 'Not evaluated']); }); s.surv.push({ t, date: fmt(t), agency: 'State', res, npm: rnd() < 0.2 ? 'Yes' : 'No', found: pick(['SFRS and ECHO', 'SFRS only', 'ECHO only']) }); }
    s.surv.sort((a, b) => b.t - a.t);
    s.interval = tc === 'C' ? 3 : 5;
    if (!s.surv.length) s.survStatus = 'No survey on record'; else { const y = yrs(s.surv[0].t); s.survYrs = y; s.survStatus = y > s.interval ? 'Overdue' : (s.interval - y <= 0.5 ? 'Due within 6 months' : 'Current'); }
    const nv = now >= 11 ? ri(2, 5) : ri(0, 2);
    for (let i = 0; i < nv; i++) {
      const v = pick(VC), t = rdate(2020, 2026); const enfLinked = rnd() < 0.62, fed = enfLinked && rnd() < 0.5;
      const vio = { t, begin: fmt(t), fy: fy(t), code: v[0], vname: v[1], cont: v[2], hb: v[3], rtc: rnd() < 0.35 ? fmt(Math.min(t + ri(60, 500) * 864e5, TODAY)) : '', vid: String(ri(1000000, 9999999)), enfLinked, fed };
      s.viol.push(vio);
      if (enfLinked) { const ta = Math.min(t + ri(30, 300) * 864e5, TODAY); const code = fed ? pick(['EFJ', 'EFL']) : pick(['SFJ', 'SFL']); s.enf.push({ t: ta, date: fmt(ta), agency: fed ? 'Federal' : 'State', fed, code, ename: code.endsWith('J') ? 'Formal notice of violation issued' : 'Administrative order issued', eid: String(ri(100000, 999999)), vid: vio.vid, metric: code.endsWith('J') ? 'Timely' : 'Appropriate' }); }
    }
    s.viol.sort((a, b) => b.t - a.t); s.enf.sort((a, b) => b.t - a.t);
    if ((totalQ > 0 && rnd() < 0.5) || rnd() < 0.08) {
      const t = rdate(2020, 2026); const open = rnd() < 0.4;
      s.cases.push({ t, num: 'DEMO-' + fy(t) + '-' + String(ri(1, 60)).padStart(4, '0'), fy: fy(t), type: pick(['Administrative order', 'Administrative order', 'Emergency order']), cname: name, status: open ? 'Open' : 'Closed', sdate: fmt(Math.min(t + ri(90, 600) * 864e5, TODAY)), outcome: open ? '' : 'Final order', pen: rnd() < 0.2 ? '$' + (ri(2, 30) * 500).toLocaleString('en-US') : '$0', ir: '$' + (ri(5, 240) * 1000).toLocaleString('en-US'), mgr: 'Case Manager ' + pick(['A', 'B', 'C']) });
      const nc = ri(1, 3);
      for (let i = 0; i < nc; i++) {
        const v = pick(VC); const comp = pick(['Found in SDWIS', 'Found in SDWIS', 'Found in SDWIS', 'Found in SDWIS', 'Missing from SDWIS', 'Missing from SDWIS', 'Different code in SDWIS', 'Could not compare']);
        const review = pick(['Reviewed', 'Accepted automatically', 'Accepted automatically', 'Needs review']); const dt = pick(['Notice of violation', 'Administrative order']);
        const c = { comp, review, dtype: dt, t, date: fmt(t), cite: CITE[v[0]], code: v[0], cont: v[2], ready: comp === 'Missing from SDWIS' && review !== 'Needs review' ? 'Yes' : 'No', note: comp === 'Found in SDWIS' ? 'Same code and period on record' : comp === 'Missing from SDWIS' ? 'No violation with this code in the period' : comp === 'Different code in SDWIS' ? 'A violation exists under another code' : 'Citation has no date range to compare', matched: comp === 'Found in SDWIS' ? 1 : 0, doc: 'Demo ' + (dt === 'Notice of violation' ? 'NOV' : 'Order') + ' ' + fy(t) + '-' + p2(ri(1, 40)) + '.pdf', vid: String(ri(1000000, 9999999)), entry: comp === 'Found in SDWIS' && review !== 'Needs review' ? pick(['Enter the action and link the violation', 'Add the violation link', '']) : '', acode: dt === 'Notice of violation' ? 'EFJ' : 'EFL', eid: String(ri(100000, 999999)) };
        s.cited.push(c);
      }
    }
    if (rnd() < 0.15) { const t = rdate(2021, 2026); s.desk.push({ date: fmt(t), fy: fy(t), type: pick(['Information request', 'Desk audit']), law: 'SDWA 1445', aid: 'DEMO-' + ri(10000, 99999) }); }
    const nvz = ri(0, 3); for (let i = 0; i < nvz; i++) { const t = rdate(2020, 2026); s.visits.push({ t, date: fmt(t), type: pick(['Sanitary survey', 'Technical assistance', 'Complaint visit', 'Other visit']), lead: 'State' }); }
    s.gap = s.cited.some((c) => c.comp === 'Missing from SDWIS' || c.comp === 'Different code in SDWIS') ? 'Yes' : '';
    s.lastInsp = s.insp.length ? s.insp[0].date : 'None on record'; s.inspYrs = s.insp.length ? yrs(s.insp[0].t) : null;
    s.recency = s.inspYrs === null ? 'No EPA inspection on record' : s.inspYrs < 1 ? 'Within 1 year' : s.inspYrs < 3 ? '1 to 3 years ago' : s.inspYrs <= 5 ? '3 to 5 years ago' : 'Over 5 years ago';
    s.changed = now >= 11 && prev < 11 ? 'New on the priority list' : now >= 11 ? 'Still on the priority list' : prev >= 11 ? 'Came off the priority list' : 'Not on the priority list';
    s.outlook = now >= 11 ? 'Priority now' : now >= 6 && now > prev ? 'Close to priority and rising' : now >= 6 ? 'Close to priority' : now > 0 ? 'Lower score' : 'No score';
    s.after = !s.cases.length ? '' : (now >= 11 ? 'Still on the priority list' : (totalQ > 0 ? 'Off the priority list now' : 'Never on the priority list'));
    sys.push(s);
  }));
  const db = { sys, Q, TODAY, VC };
  PF.cohere(db);
  return db;
};
/* ---------- Making the invented records agree with each other ----------
   The report and the app replica read the same invented systems. This step ties the pieces together the way the
   real hub does: a cited violation that reads "Found in SDWIS" has a matching violation row, a document whose
   federal action is "entered" has an enforcement row, and so on. */
PF.cohere = function (db) {
  const U = PF.util, DAY = 864e5;
  const MAP = {}; ((PF.refData && PF.refData.map) || []).forEach((r) => { MAP[r.c] = r; });
  const DIFF = { '01': '02', '02': '01', '03': '04', '52': '51', '71': '72', '75': '76', '27': '03' };
  let h = 4711; const hr = () => { h = (h * 1103515245 + 12345) % 2147483648; return h / 2147483648; };
  const hi = (a, b) => a + Math.floor(hr() * (b - a + 1));
  let cannot = 0;
  db.sys.forEach((s) => {
    const docs = {};
    s.cited.forEach((c) => {
      // the seed happens to draw no "Different" rows, so every second "Could not compare" row shows that case instead
      if (c.comp === 'Could not compare' && (++cannot) % 2 === 0) c.comp = 'Different code in SDWIS';
      const m = MAP[c.cite] || { o: '', conf: 'High' };
      const others = String(m.o || '').split(/[\s,;]+/).filter(Boolean);
      // the reader accepts a reading on its own only when the citation map row is an exact, High row
      if (c.review === 'Accepted automatically' && m.conf !== 'High') c.review = 'Needs review';
      // "Different" means SDWIS holds the same violation under another code: the map's other code when it has one
      const other = others[0] || DIFF[c.code];
      c.others = others; c.conf = m.conf;
      c.tcode = c.dtype === 'Notice of violation' ? 'NOV' : 'AO';
      c.docDate = U.iso(c.t); c.fy = U.fy(c.t);
      c.file = s.id + '_' + s.name + '_' + c.tcode + '_' + c.docDate.replace(/-/g, '') + '.pdf';
      c.doc = c.file;
      const usable = c.review !== 'Needs review';
      // one federal action per document: its first line decides whether SDWIS already holds the action
      if (!docs[c.file]) docs[c.file] = { eid: c.eid, entered: hr() < 0.55, acode: c.acode, t: c.t, vids: [] };
      const d = docs[c.file]; c.eid = d.eid; c.acode = d.acode; c.actionEntered = d.entered;
      c.match = ''; c.matched = 0; c.vbegin = '';
      if (c.comp === 'Found in SDWIS' || c.comp === 'Different code in SDWIS') {
        const vt = c.t - hi(30, 330) * DAY; const code = c.comp === 'Found in SDWIS' ? c.code : other;
        const vc = db.VC.find((v) => v[0] === code);
        const linked = c.comp === 'Found in SDWIS' && usable && d.entered && hr() < 0.5;
        s.viol.push({ t: vt, begin: U.us(vt), fy: U.fy(vt), code, vname: vc ? vc[1] : PF.codeName('Violation', code), cont: c.cont, hb: vc ? vc[3] : false, rtc: '', vid: c.vid, enfLinked: linked, fed: linked, cited: true });
        c.match = c.vid + ' (' + code + '/' + c.cont + ', ' + U.iso(vt) + ')'; c.matched = 1; c.vbegin = U.us(vt);
        if (linked) d.vids.push(c.vid);
        c.entry = c.comp === 'Found in SDWIS' && usable ? (d.entered ? (linked ? '' : 'Link this violation to the existing action') : 'Enter this action and link it to this violation') : '';
        c.note = c.comp === 'Found in SDWIS' ? '' : 'EPA cited code ' + c.code + '; SDWIS shows code ' + code;
      } else {
        c.entry = '';
        c.unfetched = c.comp === 'Could not compare' ? hi(1, 3) : 0;
        c.note = c.comp === 'Missing from SDWIS' ? 'not in the hub copy of SDWIS or the ETT list' : 'SDWIS has ' + c.unfetched + ' violations linked to enforcement actions that the hub could not fetch, so Missing cannot be claimed';
      }
      c.ready = (c.comp === 'Missing from SDWIS' || c.comp === 'Different code in SDWIS') && usable ? 'Yes' : 'No';
    });
    Object.keys(docs).forEach((f) => {
      const d = docs[f]; if (!d.entered) return;
      s.enf.push({ t: d.t, date: U.us(d.t), agency: 'Federal', fed: true, code: d.acode, ename: d.acode === 'EFJ' ? 'Formal notice of violation issued' : 'Administrative order issued', eid: d.eid, vid: d.vids[0] || '', vids: d.vids, metric: d.acode === 'EFJ' ? 'Timely' : 'Appropriate' });
    });
    s.enf.forEach((e) => { if (!e.vids) e.vids = e.vid ? [e.vid] : []; });
    s.viol.sort((a, b) => b.t - a.t); s.enf.sort((a, b) => b.t - a.t);
    // a document whose action is not in SDWIS and that has no open matching violation to link yet
    s.entryDocs = Object.keys(docs).filter((f) => !docs[f].entered && s.cited.some((c) => c.file === f && c.review !== 'Needs review') && !s.cited.some((c) => c.file === f && c.entry))
      .map((f) => { const c = s.cited.find((x) => x.file === f); return { t: c.t, date: c.date, fy: c.fy, file: f, acode: c.acode, tcode: c.tcode, entry: 'Enter this action (no SDWIS violation to link yet)' }; });
    // a reporting citation the map gives no code: the comparison marks it "No SDWIS code expected"
    let pickNo = 0; for (const ch of s.id) pickNo = (pickNo * 31 + ch.charCodeAt(0)) % 997;
    s.nocode = s.cited.length && pickNo % 20 < 9 ? [{ of: s.cited[0], t: s.cited[0].t, date: s.cited[0].date, fy: s.cited[0].fy, file: s.cited[0].file, tcode: s.cited[0].tcode, cite: '40 CFR 141.31(a)' }] : [];
    // the report's SDWIS Gap column: violations missing from SDWIS, an EPA action still to enter, or both
    const nMissing = s.cited.filter((c) => c.comp === 'Missing from SDWIS').length, nEntries = s.cited.filter((c) => c.entry).length + s.entryDocs.length;
    s.gap = nMissing && nEntries ? 'Violations missing; EPA action not entered' : nMissing ? 'Violations missing' : nEntries ? 'EPA action not entered' : '';
  });
};

PF.codeName = function (type, code) {
  const c = ((PF.refData && PF.refData.codes) || []).find((x) => x[0] === type && x[1] === code);
  return c ? c[2] : '';
};

/* ---------- The same invented systems, shaped as rows of the app's Dataverse tables ----------
   Column names are the real logical names from the solution, so the replica can apply the real list filters. */
PF.buildAppData = function (db) {
  const U = PF.util, R = PF.refData, DAY = 864e5;
  let h = 99173; const hr = () => { h = (h * 1103515245 + 12345) % 2147483648; return h / 2147483648; };
  const hi = (a, b) => a + Math.floor(hr() * (b - a + 1));
  const stamp = (t) => new Date(t).toISOString().slice(0, 19) + '.' + String(hi(1000000, 9999999)) + 'Z';   // the look of utcNow() in a flow
  const OWNER = { name: 'Hub flows (demo account)' };
  const T = {};
  const add = (e, rec) => { rec._e = e; rec.statecode = 0; rec.statuscode = 1; rec.ownerid = OWNER; if (!rec.createdon) rec.createdon = '2026-11-20T15:02:00Z'; (T[e] = T[e] || []).push(rec); return rec; };
  const ref = (e, id) => ({ e, id });
  const FAC = 'cr7dd_wecab_sdwis_facilities', VIO = 'cr7dd_wecab_sdwis_violationsapi', ENF = 'cr7dd_wecab_sdwis_enforcementapi', INS = 'cr7dd_wecab_sdwis_inpections', RD = 'r5ecad_pws_violationproposal', RC = 'r5ecad_pws_referencecode', CM = 'r5ecad_pws_citationmap', USR = 'systemuser';

  ['Case Manager A', 'Case Manager B', 'Case Manager C'].forEach((n) => add(USR, { id: n.toLowerCase().replace(/\s+/g, '-'), fullname: n, title: 'Enforcement case manager', businessunitid: 'Demo region', mgr: [] }));
  const userByName = {}; T[USR].forEach((u) => { userByName[u.fullname] = u; });

  R.codes.forEach((c) => add(RC, { id: c[0] + ' ' + c[1], r5ecad_codekey: c[0] + ' ' + c[1], r5ecad_codetype: c[0], r5ecad_code: c[1], r5ecad_description: c[2], r5ecad_rulename: c[3], r5ecad_documenttype: c[4], r5ecad_longdescription: c[5], r5ecad_epadescription: c[6], r5ecad_source: c[7] }));
  const hasCode = {}; T[RC].forEach((c) => { hasCode[c.id] = c; });
  const codeRef = (type, code) => (code && hasCode[type + ' ' + code]) ? ref(RC, type + ' ' + code) : null;
  const meaning = (type, code) => code ? code + ': ' + ((hasCode[type + ' ' + code] || {}).r5ecad_description || 'not in the reference codes') : '';

  const CONF = { High: 182520000, Medium: 182520001, Low: 182520002 };
  R.map.forEach((m) => add(CM, { id: m.c, r5ecad_citation: m.c, r5ecad_sectionheading: m.heading, r5ecad_subpart: m.subpart, r5ecad_citationlevel: m.level, r5ecad_regulationtext: m.text, r5ecad_ecfrlink: m.link, r5ecad_note: m.note, r5ecad_evidence: m.evidence,
    r5ecad_codepick: codeRef('Violation', m.v), r5ecad_contaminantpick: codeRef('Contaminant', m.n), r5ecad_confidencepick: CONF[m.conf], r5ecad_reviewpick: 182520000,
    r5ecad_violationcode: m.v, r5ecad_contaminantcode: m.n, r5ecad_confidence: m.conf, r5ecad_reviewstatus: m.status, r5ecad_othercodes: m.o, r5ecad_oldeditioncode: m.ov, r5ecad_oldeditioncontaminant: m.on, r5ecad_editioncutoff: m.cut, r5ecad_mapversion: m.version, createdon: '2026-06-01T15:00:00Z' }));
  const mapRow = {}; T[CM].forEach((m) => { mapRow[m.id] = m; });

  const PWSTYPE = { C: 'CWS', N: 'NTNCWS', T: 'TNCWS' };
  const ZIP = { IL: 60000, IN: 46000, MI: 48000, MN: 55000, OH: 43000, WI: 53000 };
  const LAT = { IL: [38.5, 41.9, -90.2, -88.0], IN: [38.4, 41.4, -87.3, -85.0], MI: [42.0, 45.5, -86.2, -83.0], MN: [44.0, 47.8, -96.0, -92.5], OH: [39.0, 41.6, -84.5, -81.0], WI: [42.8, 46.2, -91.5, -87.8] };
  const VISIT = { 'Sanitary survey': 'Sanitary Survey, Complete', 'Technical assistance': 'Technical Assistance', 'Complaint visit': 'Complaint', 'Other visit': 'Other' };
  const EVID = {
    '01': (c, y) => 'A sample collected during the compliance period showed a nitrate concentration above the maximum contaminant level of 10 mg/L, in violation of 40 C.F.R. § 141.62(b)(7).',
    '02': (c, y) => 'The locational running annual average for total trihalomethanes exceeded the maximum contaminant level of 0.080 mg/L, in violation of 40 C.F.R. § 141.64(b)(2)(i).',
    '03': (c, y) => 'Respondent failed to monitor for nitrate during calendar year ' + (y - 1) + ', as required by 40 C.F.R. § 141.23(d).',
    '52': (c, y) => 'Respondent failed to collect lead and copper tap samples during the monitoring period ending September 30, ' + (y - 1) + ', as required by 40 C.F.R. § 141.86.',
    '71': (c, y) => 'Respondent failed to deliver a consumer confidence report for calendar year ' + (y - 2) + ' to its customers by July 1, ' + (y - 1) + ', as required by 40 C.F.R. § 141.151.',
    '75': (c, y) => 'Respondent failed to provide public notice of the violations described above, as required by 40 C.F.R. § 141.201.',
    '27': (c, y) => 'Respondent failed to monitor for total trihalomethanes during the third quarter of ' + (y - 1) + ', as required by 40 C.F.R. § 141.132(b)(1)(i).'
  };
  const RESULT = { 'Found in SDWIS': 'In SDWIS', 'Missing from SDWIS': 'Missing', 'Different code in SDWIS': 'Different', 'Could not compare': 'Cannot tell' };
  const ENFPICK = { EFJ: 600500010, EFL: 600500012 };

  db.sys.forEach((s, n) => {
    // case managers of a system: the manager of each formal case, plus a share of the other systems
    const names = []; s.cases.forEach((c) => { if (!names.includes(c.mgr)) names.push(c.mgr); });
    if (!names.length && hr() < 0.45) names.push('Case Manager ' + 'ABC'[hi(0, 2)]);
    if (names.length === 1 && hr() < 0.2) { const o = 'Case Manager ' + 'ABC'[hi(0, 2)]; if (!names.includes(o)) names.push(o); }
    names.sort(); names.forEach((nm) => userByName[nm].mgr.push(s.id));
    const b = LAT[s.st]; const refreshed = db.TODAY - hi(1, 6) * DAY + hi(1, 5) * 36e5 + hi(0, 3599) * 1000;
    const fedPairs = s.enf.reduce((a, e) => a + e.vids.length, 0);
    const insCount = s.visits.length + s.surv.length + s.insp.length;
    const entryLines = [...s.cited.filter((c) => c.entry), ...s.entryDocs];
    const fac = add(FAC, { id: s.id, cr7dd_pwsid: s.id, cr7dd_facilityname: s.name, cr7dd_city: s.city, cr7dd_state: s.st, cr7dd_pwstype: PWSTYPE[s.tc], cr7dd_activitystatus: 'A', cr7dd_populationserved: s.pop, cr7dd_serviceconnectionscount: s.conn, cr7dd_primacyagency: s.st,
      cr7dd_streetaddress: s.addr.split(', ')[0], cr7dd_zipcode: String(ZIP[s.st] + hi(100, 2899)), r5ecad_lastpriorityfreeze: s.lastFreeze, r5ecad_lastrefreshedon: stamp(refreshed), r5ecad_refreshrequestedon: stamp(refreshed - hi(40, 400) * 1000),
      r5ecad_lastrefreshresult: 'OK ' + stamp(refreshed) + ' | SDWIS violations ' + s.viol.length + ' | enforcement actions ' + s.enf.length + ' | pairs ' + fedPairs + ' | links added 0 | links already there ' + fedPairs + ' | pairs without a saved row 0 | ECHO inspections ' + insCount,
      cr7dd_adminname: 'Operator ' + String.fromCharCode(65 + (n % 26)) + ' (demo)', cr7dd_adminemail: 'operator' + (n + 1) + '@example.org', cr7dd_adminphine: '555-01' + U.p2(n + 10), cr7dd_ownertypecode: s.owner, cr7dd_primarysourcecode: s.src, cr7dd_eparegion: '05',
      cr7dd_latitiude: Math.round((b[0] + hr() * (b[1] - b[0])) * 1e4) / 1e4, cr7dd_longitude: Math.round((b[2] + hr() * (b[3] - b[2])) * 1e4) / 1e4,
      cr7dd_dataentryneeded: 600500000 + (entryLines.some((c) => c.entry.startsWith('Enter')) ? 1 : 0) + (entryLines.some((c) => c.entry.startsWith('Link')) ? 2 : 0), createdon: '2026-0' + hi(5, 9) + '-' + U.p2(hi(1, 28)) + 'T14:' + U.p2(hi(0, 59)) + ':00Z', managers: names.map((nm) => userByName[nm].id) });

    const vrec = {};
    s.viol.forEach((v) => { vrec[v.vid] = add(VIO, { id: 'v' + v.vid, cr7dd_violationdisplayname: s.id + ' - ' + v.code + ' - ' + v.vid, cr7dd_pwsid: ref(FAC, s.id), cr7dd_violationcode: v.code, cr7dd_contaminantcode: v.cont, cr7dd_compliancebegindate: U.iso(v.t), cr7dd_complianceenddate: U.iso(v.t + (v.code === '71' || v.code === '75' ? 0 : 89 * DAY)),
      cr7dd_violationid: v.vid, cr7dd_source: 600500000, cr7dd_originatorcode: 600500000, cr7dd_lastestenforcementid: '', cr7dd_matchedsdwisviolation: null, cr7dd_ishealthbased: v.hb ? 1 : 0, cr7dd_rtcdate: v.rtc ? U.iso(Date.UTC(+v.rtc.slice(6), +v.rtc.slice(0, 2) - 1, +v.rtc.slice(3, 5))) : null, cr7dd_isplaceholder: 0, enf: [] }); });
    s.enf.forEach((e) => { const r = add(ENF, { id: 'e' + e.eid, cr7dd_enforcementdisplayname: s.id + ' - ' + e.code + ' - ' + e.eid, cr7dd_facility: ref(FAC, s.id), r5ecad_enforcementcodetext: e.code, cr7dd_enforcementcode: ENFPICK[e.code] || null, cr7dd_enforcementactiondate: U.iso(e.t), cr7dd_sdwisviolationid: e.eid, r5ecad_leadagency: e.fed ? 'EPA' : 'State',
      cr7dd_casemanager: null, cr7dd_comment: '', cr7dd_sdwisdatamanager: null, cr7dd_dateenteredintrosdwis: null, cr7dd_xmlfilename: '', cr7dd_xmlgeneratedondate: null, cr7dd_xmluploadedtosdwis: 0, overriddencreatedon: null, vio: [] });
      e.vids.forEach((vid) => { if (vrec[vid]) { r.vio.push(vrec[vid].id); vrec[vid].enf.push(r.id); if (!vrec[vid].cr7dd_lastestenforcementid) vrec[vid].cr7dd_lastestenforcementid = e.eid; } }); });

    const visit = (t, type, lead, finding) => add(INS, { id: 'i' + (T[INS] ? T[INS].length : 0), cr7dd_inspectiontype: type, cr7dd_facility: ref(FAC, s.id), cr7dd_inspectiondate: U.iso(t), cr7dd_leadagency: lead, cr7dd_finding: finding, cr7dd_cmsflag: '', cr7dd_compmonitorid: String(hi(100000, 999999)) + String(hi(1000, 9999)) });
    s.surv.forEach((v) => { const vals = Object.values(v.res); visit(v.t, 'Sanitary Survey, Complete', 'State', vals.includes('Significant') ? 'Significant deficiencies' : vals.includes('Minor') ? 'Minor deficiencies' : 'No deficiencies or recommendations'); });
    s.visits.forEach((v) => { if (v.type !== 'Sanitary survey') visit(v.t, VISIT[v.type], 'State', v.type === 'Technical assistance' ? 'Recommendations made' : 'No deficiencies or recommendations'); });
    s.insp.forEach((v) => visit(v.t, 'Formal Inspection', 'EPA', v.next === 'No further action' ? 'No deficiencies or recommendations' : 'Minor deficiencies'));

    const keyCount = {}; const mgrText = names.join('; ');
    const reading = (c, o) => {
      const page = hi(2, 7), base = c.file + '|p' + page + '|' + o.cite; keyCount[base] = (keyCount[base] || 0) + 1;
      const m = mapRow[o.cite] || {}; const y = +c.docDate.slice(0, 4);
      return add(RD, Object.assign({ id: 'r' + (T[RD] ? T[RD].length + 1 : 1), r5ecad_proposalkey: base + '|' + keyCount[base], r5ecad_facility: ref(FAC, s.id), r5ecad_systemid: s.id, r5ecad_doctype: c.tcode, r5ecad_docdate: c.docDate, r5ecad_revieweddocdate: null,
        r5ecad_casemanagers: mgrText, r5ecad_citation: o.cite, r5ecad_filename: c.file, r5ecad_foldername: s.id + '- ' + s.name, r5ecad_filepath: '/Demo case files/' + s.id + '- ' + s.name + '/' + c.file, r5ecad_documentlink: 'demo-case-files/' + s.id + '/' + c.file,
        r5ecad_docwarnings: '', r5ecad_evidencepage: String(page), r5ecad_othercodes: m.r5ecad_othercodes || '', r5ecad_mapconfidence: m.r5ecad_confidence || '', r5ecad_mapmatch: 'exact', r5ecad_mapcitation: o.cite, r5ecad_findingno: String(keyCount[base] + hi(0, 3)),
        r5ecad_correctedcode: null, r5ecad_correctedcontaminant: null, r5ecad_reviewnote: '', r5ecad_reviewtodo: '', r5ecad_reviewedcode: '', r5ecad_reviewedby: '', r5ecad_reviewedon: null, r5ecad_engineversion: 'PWS_CaseFile_ReaderEngine 0.2.0 (2026-11-23)',
        r5ecad_comparedon: stamp(db.TODAY + 12 * 36e5 + 10 * 6e4 + hi(1, 50) * 1000), r5ecad_actionexpected: c.acode, r5ecad_actionresult: c.actionEntered ? 'Entered' : 'To enter',
        r5ecad_actionnote: c.actionEntered ? c.acode + ' dated ' + c.docDate + ', SDWIS enforcement id ' + c.eid : 'no ' + c.acode + ' in the hub copy of SDWIS within 30 days of ' + c.docDate, r5ecad_actionenfid: c.actionEntered ? c.eid : '', createdon: stamp(c.t + hi(20, 200) * DAY), _y: y }, o));
    };
    s.cited.forEach((c) => {
      // the reader accepts an exact, High map row on its own unless the citation was read from a table
      const flags = [], table = c.review === 'Needs review' && c.conf === 'High';
      if (c.others.length) flags.push('other possible codes: ' + c.others.join(', '));
      if (table) flags.push('read from a table: check the citation and what it was cited for against the document');
      const reviewed = c.review === 'Reviewed'; const by = names.length ? names[hi(0, names.length - 1)] : 'Case Manager B';
      const r = reading(c, { cite: c.cite, r5ecad_kind: table ? 'table' : (c.code === '01' || c.code === '02' ? 'concluding' : 'failure-as-required'), r5ecad_violationcode: c.code, r5ecad_violationcodename: meaning('Violation', c.code), r5ecad_contaminantcode: c.cont, r5ecad_contaminantname: meaning('Contaminant', c.cont),
        r5ecad_evidencequote: EVID[c.code] ? EVID[c.code](c, +c.docDate.slice(0, 4)) : '', r5ecad_flags: flags.join(' | '),
        r5ecad_reviewstatus: c.review === 'Accepted automatically' ? 'Accepted automatically' : 'Needs review', r5ecad_autook: c.review === 'Accepted automatically' ? 'True' : 'False',
        r5ecad_reviewoutcome: reviewed ? 182520001 : null, r5ecad_revieweffective: reviewed ? 'Confirmed' : c.review,
        r5ecad_sdwisresult: RESULT[c.comp], r5ecad_sdwisnote: c.note, r5ecad_sdwismatch: c.match, r5ecad_letterready: c.ready, unfetched: c.unfetched || 0 });
      if (reviewed) { r.r5ecad_reviewedby = by; r.r5ecad_reviewedon = stamp(Math.min(db.TODAY - hi(1, 9) * DAY, db.TODAY) + hi(14, 21) * 36e5); }
      c.rid = r.id;
    });
    // a reporting citation the map gives no code: these land on the "No SDWIS code expected" list
    s.nocode.forEach((n) => { const c = n.of;
      n.rid = reading(c, { cite: '40 CFR 141.31(a)', r5ecad_kind: 'failure-as-required', r5ecad_violationcode: '', r5ecad_violationcodename: '', r5ecad_contaminantcode: '', r5ecad_contaminantname: '',
        r5ecad_evidencequote: 'Respondent failed to report the results of the monitoring described above to the State within the first ten days following the month in which the results were received, as required by 40 C.F.R. § 141.31(a).',
        r5ecad_flags: 'the map has no code for this citation', r5ecad_reviewstatus: 'Needs review', r5ecad_autook: 'False', r5ecad_reviewoutcome: null, r5ecad_revieweffective: 'Needs review',
        r5ecad_sdwisresult: 'No SDWIS code expected', r5ecad_sdwisnote: '', r5ecad_sdwismatch: '', r5ecad_letterready: 'No', unfetched: 0 }).id; });
  });
  [FAC, VIO, ENF, INS, RD, RC, CM, USR].forEach((e) => { T[e] = T[e] || []; });
  const byId = {}; Object.keys(T).forEach((e) => { byId[e] = {}; T[e].forEach((r) => { byId[e][r.id] = r; }); });
  return { T, byId, me: T[USR][0], names: { FAC, VIO, ENF, INS, RD, RC, CM, USR } };
};
