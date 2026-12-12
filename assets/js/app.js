/* app.js: the model-driven app "PWS Enforcement Hub", rebuilt for the browser.
   The menu, lists (columns, filters, sort order), forms (tabs, sections, fields, field help) and choice lists come
   from the Dataverse solution export (app-meta.js). The records are the invented systems from data.js.
   Saving a review or a citation map row runs a small stand-in for the Power Automate flow that reacts to it. */
(function () {
  const { html, render, Component } = htmPreact;
  const M = PF.appMeta, E = M.entities;
  const D = PF.buildAppData(PF.buildDb()), T = D.T, BY = D.byId, N = D.names, ME = D.me;
  const OFF = 'This button belongs to the standard Power Apps frame. It is switched off in this copy.';

  /* Two additions the export does not carry in a usable form: the Microsoft user table behind "Case managers",
     and one choice column of the water system table that a violations list shows. */
  E[N.USR] = { name: 'User', plural: 'Users', primary: 'fullname',
    attrs: { fullname: { l: 'Full Name', t: 'nvarchar' }, title: { l: 'Title', t: 'nvarchar' }, businessunitid: { l: 'Business Unit', t: 'nvarchar' }, statecode: { l: 'Status', t: 'state', o: [[0, 'Enabled'], [1, 'Disabled']] } },
    form: { name: 'User', header: [], tabs: [{ l: 'Summary', cols: [{ w: '40%', secs: [{ l: 'ACCOUNT INFORMATION', show: true, rows: [{ l: 'Full Name', f: 'fullname', ro: 1 }, { l: 'Title', f: 'title', ro: 1 }, { l: 'Business Unit', f: 'businessunitid', ro: 1 }] }] }, { w: '60%', secs: [{ l: 'WATER SYSTEMS THIS PERSON IS A CASE MANAGER FOR', show: true, rows: [{ l: 'Water systems', nolabel: 1, grid: { to: N.FAC, rel: 'managed', n: 10, view: 'Water systems' } }] }] }] }] },
    views: [{ name: 'Enabled Users', def: 1, cols: [{ n: 'fullname', w: 260 }, { n: 'title', w: 260 }, { n: 'businessunitid', w: 200 }], order: [['fullname', false]], filter: { t: 'and', k: [{ a: 'statecode', op: 'eq', v: '0' }] } }, { name: 'Quick find', quick: 1, find: ['fullname'], cols: [{ n: 'fullname', w: 260 }], order: [['fullname', false]], filter: { t: 'and', k: [] } }] };
  E[N.FAC].attrs.cr7dd_dataentryneeded = { l: 'Data Entry Needed', t: 'picklist', o: [[600500000, 'None'], [600500001, 'Violation Missing Enforcement Action'], [600500002, 'Enforcement Action Missing Violation'], [600500003, 'Both']] };

  const SLUG = { systems: N.FAC, managers: N.USR, violations: N.VIO, enforcement: N.ENF, inspections: N.INS, readings: N.RD, codes: N.RC, map: N.CM };
  const slugOf = (e) => Object.keys(SLUG).find((k) => SLUG[k] === e);
  const hrefList = (e) => '#/' + slugOf(e);
  const hrefRec = (e, id) => '#/' + slugOf(e) + '/' + encodeURIComponent(id);
  const parse = () => { const p = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); if (p[0] === 'page' && INFO[p[1]]) return { page: p[1] }; const e = SLUG[p[0]]; if (!e) return { e: N.FAC }; return p[1] && BY[e][p[1]] ? { e, id: p[1] } : { e }; };

  /* ---------- reading values ---------- */
  const attr = (e, a) => (E[e] && E[e].attrs[a]) || { l: a, t: 'nvarchar' };
  const nameOf = (e, r) => r ? String(r[E[e].primary] === undefined || r[E[e].primary] === null ? '' : r[E[e].primary]) : '';
  const optLabel = (m, v) => { const o = (m.o || []).find((x) => String(x[0]) === String(v)); return o ? o[1] : ''; };
  const fmtDate = (v, time) => { if (!v) return ''; const m = String(v).match(/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/); if (!m) return String(v); const d = (+m[2]) + '/' + (+m[3]) + '/' + m[1]; if (!time || m[4] === undefined) return d; const h = +m[4]; return d + ' ' + ((h % 12) || 12) + ':' + m[5] + ' ' + (h < 12 ? 'AM' : 'PM'); };
  const show = (e, a, r) => { const m = attr(e, a), v = r[a]; if (v === null || v === undefined || v === '') return '';
    if (m.t === 'lookup') return nameOf(v.e, BY[v.e][v.id]); if (m.t === 'owner') return v.name || '';
    if (m.t === 'picklist' || m.t === 'state' || m.t === 'status' || m.t === 'bit') return optLabel(m, v);
    if (m.t === 'datetime') return fmtDate(v, m.f === 'datetime'); if (m.t === 'int') return Number(v).toLocaleString('en-US'); return String(v); };
  const raw = (e, a, r) => { const m = attr(e, a), v = r[a]; if (v === null || v === undefined || v === '') return null; if (m.t === 'lookup') return nameOf(v.e, BY[v.e][v.id]).toLowerCase(); if (m.t === 'int' || m.t === 'float') return Number(v); if (m.t === 'picklist' || m.t === 'state' || m.t === 'status' || m.t === 'bit') return optLabel(m, v).toLowerCase(); return String(v).toLowerCase(); };
  /* The list filters are the saved view filters of the real app, applied here to the invented rows. */
  const like = (v, pat) => new RegExp('^' + String(pat).split('%').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$', 'i').test(String(v === null || v === undefined ? '' : v));
  const test = (r, f) => { if (!f) return true; if (f.k) return f.t === 'or' ? f.k.some((x) => test(r, x)) : f.k.every((x) => test(r, x));
    let v = r[f.a]; if (v && typeof v === 'object') v = v.id; const empty = v === null || v === undefined || v === '';
    return f.op === 'null' ? empty : f.op === 'not-null' ? !empty : f.op === 'eq' ? !empty && String(v) === String(f.v) : f.op === 'ne' ? empty || String(v) !== String(f.v) : f.op === 'like' ? !empty && like(v, f.v) : true; };
  const viewsOf = (e) => E[e].views.filter((v) => !v.quick);
  const quickOf = (e) => E[e].views.find((v) => v.quick) || { find: [E[e].primary] };
  const mine = (r) => { const f = r.r5ecad_facility && BY[N.FAC][r.r5ecad_facility.id]; return !!f && f.managers.includes(ME.id); };
  const sorter = (e, order) => (a, b) => { for (const [k, desc] of order) { const x = raw(e, k, a), y = raw(e, k, b); if (x === y) continue; if (x === null) return 1; if (y === null) return -1; const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true }); if (c) return desc ? -c : c; } return 0; };
  const children = (pe, pr, g) => { const te = g.to;
    if (g.rel === 'casemanagers') return T[N.USR].filter((u) => pr.managers.includes(u.id));
    if (g.rel === 'managed') return T[N.FAC].filter((f) => f.managers.includes(pr.id));
    const lk = Object.keys(E[te].attrs).find((a) => E[te].attrs[a].t === 'lookup' && E[te].attrs[a].to === pe && pe !== te);
    if (lk) return T[te].filter((r) => r[lk] && r[lk].id === pr.id);
    const ids = te === N.ENF ? pr.enf : te === N.VIO ? pr.vio : []; return (ids || []).map((id) => BY[te][id]).filter(Boolean); };

  /* ---------- stand-ins for the Power Automate flows that react to a save ---------- */
  const nowIso = () => new Date().toISOString();
  const codeRec = (lk) => lk ? BY[N.RC][lk.id] : null;
  const meaning = (type, code) => code ? code + ': ' + ((BY[N.RC][type + ' ' + code] || {}).r5ecad_description || 'not in the reference codes') : '';
  // What the flow "PWS_Review_Saved" does the moment a review is saved.
  const reviewSaved = (r) => { const o = r.r5ecad_reviewoutcome, cc = codeRec(r.r5ecad_correctedcode);
    r.r5ecad_reviewedby = ME.fullname; r.r5ecad_reviewedon = nowIso();
    r.r5ecad_reviewtodo = o === 182520002 && !cc ? 'Pick the corrected code' : '';
    r.r5ecad_reviewedcode = o === 182520001 ? r.r5ecad_violationcode : (o === 182520002 && cc ? cc.r5ecad_code : '');
    r.r5ecad_revieweffective = o === 182520001 ? 'Confirmed' : o === 182520002 ? (cc ? 'Corrected' : 'Needs review') : o === 182520003 ? 'Not a violation' : o === 182520000 ? 'Needs review' : r.r5ecad_reviewstatus; };
  // What the comparison flow does for one reading on its next run (every two hours in the real app).
  const compare = (r) => { const o = r.r5ecad_reviewoutcome, cc = codeRec(r.r5ecad_correctedcode), cn = codeRec(r.r5ecad_correctedcontaminant);
    if (!r._base) r._base = { code: r.r5ecad_violationcode, result: r.r5ecad_sdwisresult, note: r.r5ecad_sdwisnote, match: r.r5ecad_sdwismatch };
    r.r5ecad_comparedon = nowIso();
    if (o === 182520003) { r.r5ecad_sdwisresult = 'Not a violation row'; r.r5ecad_sdwisnote = ''; r.r5ecad_sdwismatch = ''; r.r5ecad_letterready = 'No'; return; }
    const code = o === 182520002 && cc ? cc.r5ecad_code : r.r5ecad_violationcode, cont = cn ? cn.r5ecad_code : r.r5ecad_contaminantcode;
    if (!code) { r.r5ecad_sdwisresult = 'No SDWIS code expected'; r.r5ecad_sdwisnote = ''; r.r5ecad_sdwismatch = ''; }
    else if (code === r._base.code && !cn) { r.r5ecad_sdwisresult = r._base.result; r.r5ecad_sdwisnote = r._base.note; r.r5ecad_sdwismatch = r._base.match; }
    else { const hit = T[N.VIO].find((v) => v.cr7dd_pwsid.id === r.r5ecad_systemid && v.cr7dd_violationcode === code && (!cont || v.cr7dd_contaminantcode === cont));
      const tail = o === 182520002 && cc ? 'compared on the reviewed code ' + code : '';
      if (hit) { r.r5ecad_sdwisresult = 'In SDWIS'; r.r5ecad_sdwismatch = hit.cr7dd_violationid + ' (' + hit.cr7dd_violationcode + '/' + hit.cr7dd_contaminantcode + ', ' + hit.cr7dd_compliancebegindate + ')'; r.r5ecad_sdwisnote = tail; }
      else { r.r5ecad_sdwisresult = 'Missing'; r.r5ecad_sdwismatch = ''; r.r5ecad_sdwisnote = 'not in the hub copy of SDWIS or the ETT list' + (tail ? '; ' + tail : ''); } }
    const needs = r.r5ecad_revieweffective === 'Needs review' || String(r.r5ecad_revieweffective).startsWith('Needs review');
    r.r5ecad_letterready = (r.r5ecad_sdwisresult === 'Missing' || r.r5ecad_sdwisresult === 'Different') && !needs ? 'Yes' : 'No'; };
  // What the hub does a moment after a citation map row is saved: copy the picks, then re-check earlier readings.
  const mapSaved = (m) => { const vc = codeRec(m.r5ecad_codepick), cn = codeRec(m.r5ecad_contaminantpick), A = E[N.CM].attrs;
    m.r5ecad_violationcode = vc ? vc.r5ecad_code : ''; m.r5ecad_contaminantcode = cn ? cn.r5ecad_code : '';
    m.r5ecad_confidence = optLabel(A.r5ecad_confidencepick, m.r5ecad_confidencepick); m.r5ecad_reviewstatus = optLabel(A.r5ecad_reviewpick, m.r5ecad_reviewpick);
    let n = 0; T[N.RD].forEach((r) => { if (r.r5ecad_mapcitation !== m.r5ecad_citation) return;
      r.r5ecad_mapconfidence = m.r5ecad_confidence; r.r5ecad_othercodes = m.r5ecad_othercodes || '';
      const open = (r.r5ecad_reviewoutcome === null || r.r5ecad_reviewoutcome === undefined) && String(r.r5ecad_reviewstatus).startsWith('Needs review');
      if (!open) return;
      if (!r._base) r._base = { code: r.r5ecad_violationcode, result: r.r5ecad_sdwisresult, note: r.r5ecad_sdwisnote, match: r.r5ecad_sdwismatch };
      r.r5ecad_violationcode = m.r5ecad_violationcode; r.r5ecad_violationcodename = meaning('Violation', m.r5ecad_violationcode); r.r5ecad_contaminantcode = m.r5ecad_contaminantcode; r.r5ecad_contaminantname = meaning('Contaminant', m.r5ecad_contaminantcode);
      if (m.r5ecad_confidence === 'High' && m.r5ecad_violationcode && r.r5ecad_kind !== 'table' && r.r5ecad_mapmatch === 'exact' && r.r5ecad_systemid) { r.r5ecad_reviewstatus = 'Accepted automatically'; r.r5ecad_autook = 'True'; r.r5ecad_revieweffective = 'Accepted automatically'; n++; }
      compare(r); });
    return n; };

  /* ---------- icons ---------- */
  const P = { menu: 'M2.5 4h11M2.5 8h11M2.5 12h11', home: 'M2.5 7.5 8 2.5l5.5 5V13.5H9.8v-4H6.2v4H2.5z', recent: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8 5v3.2l2.2 1.3', pin: 'M9.6 2.2l4.2 4.2-1.7.4-2.6 2.6-.2 2.8L3.8 6.7l2.8-.2 2.6-2.6zM6.4 9.6 2.5 13.5', table: 'M2.5 3h11v10h-11zM2.5 6.3h11M6.2 6.3V13', down: 'M4 6l4 4 4-4', right: 'M6 4l4 4-4 4', left: 'M10 4 6 8l4 4', search: 'M7 2.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4zM10.2 10.2l3.3 3.3', plus: 'M8 3v10M3 8h10', gear: 'M8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM8 1.8v1.7M8 12.5v1.7M1.8 8h1.7M12.5 8h1.7M3.6 3.6l1.2 1.2M11.2 11.2l1.2 1.2M3.6 12.4l1.2-1.2M11.2 4.8l1.2-1.2', help: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM6.4 6.4a1.7 1.7 0 1 1 2.5 1.5c-.6.4-.9.7-.9 1.4M8 11.3v.2', back: 'M9 3.5 4.5 8 9 12.5M4.5 8h9', save: 'M3 3h7.8L13 5.2V13H3zM5.5 3v3.3h4V3M5.2 13V9.6h5.6V13', refresh: 'M12.6 8a4.6 4.6 0 1 1-1.4-3.3M12.6 2.8v2.6H10', trash: 'M3.5 4.5h9M6.2 4.5V3h3.6v1.5M4.6 4.5l.6 8.5h5.6l.6-8.5', chart: 'M3.5 13V7.5M7 13V3M10.5 13V9.5M2 13.5h12', lock: 'M4.5 7.5h7V13h-7zM6 7.5V5.6a2 2 0 0 1 4 0v1.9', open: 'M9.5 3H13v3.5M13 3 7.5 8.5M11 9.5V13H3V5h3.5', info: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8 7.3v3.5M8 5.2v.2', filter: 'M2.5 3.5h11L9.5 8.4v4.1l-3-1.4V8.4z', cols: 'M2.5 3h11v10h-11zM6.2 3v10M9.8 3v10', flow: 'M3 4.5h4.5a2 2 0 0 1 2 2 1.5 1.5 0 0 0 1.5 1.5h2M3 11.5h4.5a2 2 0 0 0 2-2', excel: 'M3 3h10v10H3zM6 6l4 4M10 6l-4 4', mail: 'M2.5 4h11v8h-11zM2.5 4.5 8 9l5.5-4.5', report: 'M4 2.5h5.5L12 5v8.5H4zM6 8h4M6 10.5h4', user: 'M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 13.5c.6-2.3 2.5-3.4 5-3.4s4.4 1.1 5 3.4', check: 'M3.5 8.5l3 3 6-6.5', close: 'M4 4l8 8M12 4l-8 8', stop: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM4.2 4.2l7.6 7.6', share: 'M11.5 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM4.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM11.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM5.9 7.3l4.2-2.1M5.9 8.7l4.2 2.5', globe: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2.5 8h11M8 2.5c-2.2 2.2-2.2 8.8 0 11M8 2.5c2.2 2.2 2.2 8.8 0 11', link: 'M6.5 9.5l3-3M7 4.6l1.2-1.2a2.6 2.6 0 0 1 3.7 3.7L10.7 8.3M9 11.4l-1.2 1.2a2.6 2.6 0 0 1-3.7-3.7L5.3 7.7' };
  const I = (n) => html`<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d=${P[n]} /></svg>`;
  const Waffle = html`<svg class="i f" viewBox="0 0 16 16" aria-hidden="true">${[2, 7, 12].map((y) => [2, 7, 12].map((x) => html`<rect x=${x} y=${y} width="2.2" height="2.2" rx="0.4" />`))}</svg>`;
  const More = html`<svg class="i f" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="3.5" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="8" cy="12.5" r="1.2" /></svg>`;

  /* ---------- the three pages under Reports that open team folders or documents in the real app ---------- */
  const INFO = {
    qcl: { t: 'QCL Package Builder', real: 'In the real app this menu item opens the team folder that holds the QCL Package Builder: a launcher, its instructions and the scripts behind it.', body: ['Each quarter, when the national drinking water data is frozen, the team sends every state a package about its priority water systems. One double-click on the launcher builds the whole package from the source files: the master workbooks for the region, 21 state and Tribal copies, and the quarterly letters. Notes that staff typed last quarter are carried forward into the new workbooks.', 'I wrote the builder in Windows PowerShell, driving desktop Excel and Word, so it runs on any work computer that has the team folder synced. A written runbook goes with it. Building the package by hand used to take about a week.'] },
    background: { t: 'Background PDFs', real: 'In the real app this menu item opens the team folder with the launcher Make Background PDF.', body: ['A case manager double-clicks the launcher, types a PWSID and presses Enter. The tool writes a printable PDF for that one water system with every row: the system description, EPA inspections on record, state site visits and sanitary survey results, priority status by quarter, SDWIS violations, enforcement actions and EPA formal cases. A second version puts the same facts in the order of the state file review checklist. The last section of each PDF lists every source with its date.', 'The report pages Inspection Background and State Review Background show the same subjects on screen. Power BI cuts long lists off when a page is saved as a PDF, so I wrote this tool in Windows PowerShell to give staff the full record for the case file.'], link: ['hub-report.html#/Inspection%20Background', 'See the Inspection Background page in the report rebuild'] },
    sop: { t: 'How the hub works (SOP)', real: 'In the real app this menu item opens the standard operating procedure I wrote for the hub.', body: ['The SOP covers the model-driven app page by page, the QCL Package Builder, the background PDF tool and the Power BI report: all 13 pages, every visual and all 75 DAX measures, with where each number comes from and how current it is.', 'I reissue it whenever the hub changes, and each version opens with a list of what changed since the last one. For the staff rollout I also turned it into five one-page guides, one per task.'], link: ['hub-report.html#/How%20To%20Use%20This%20Report', 'See the How To page in the report rebuild'] }
  };

  /* ---------- lookup field: type to search, pick from the list ---------- */
  class Lookup extends Component {
    render({ target, only, value, onPick, id }, { q = '', open = false }) {
      const r = value ? BY[target][value.id] : null;
      if (r) return html`<div class="pa-lk"><span class="pill"><a href=${hrefRec(target, r.id)}>${nameOf(target, r)}</a><button type="button" aria-label="Clear this value" onClick=${() => onPick(null)}>${I('close')}</button></span></div>`;
      const sec = target === N.RC ? 'r5ecad_description' : target === N.FAC ? 'cr7dd_facilityname' : null;
      const t = q.trim().toLowerCase();
      const list = T[target].filter((x) => (!only || only(x)) && (!t || nameOf(target, x).toLowerCase().includes(t) || (sec && String(x[sec] || '').toLowerCase().includes(t)) || String(x.r5ecad_code || '').toLowerCase() === t)).slice(0, 40);
      return html`<div class="pa-lk">
        <div class="lkbox"><input id=${id} class="pa-in" type="text" autocomplete="off" placeholder=${'Look for ' + E[target].name} value=${q} onInput=${(e) => this.setState({ q: e.target.value, open: true })} onFocus=${() => this.setState({ open: true })} onBlur=${() => setTimeout(() => this.setState({ open: false }), 180)} />${I('search')}</div>
        ${open ? html`<ul>${list.length ? list.map((x) => html`<li><button type="button" onMouseDown=${(e) => { e.preventDefault(); onPick({ e: target, id: x.id }); this.setState({ q: '', open: false }); }}><b>${nameOf(target, x)}</b>${sec ? html`<span>${x[sec]}</span>` : null}</button></li>`) : html`<li class="none">No records found.</li>`}</ul>` : null}
      </div>`;
    }
  }

  class App extends Component {
    constructor(p) {
      super(p);
      this.state = { r: parse(), nav: window.innerWidth > 860, view: {}, kw: {}, sort: {}, pg: {}, picked: {}, tab: 0, draft: {}, vmenu: false, more: null, fly: null, recent: [], toast: '', ver: 0 };
    }
    componentDidMount() {
      this._hc = () => this.setState({ r: parse(), tab: 0, draft: {}, vmenu: false, more: null, fly: null, toast: '', nav: window.innerWidth > 860 ? this.state.nav : false }, () => this.track());
      this._rs = () => { if (this.state.more) this.setState({ more: null }); else this.fit(); };
      this._dc = (ev) => { const s = this.state; if ((s.vmenu || s.more) && !(ev.target.closest && ev.target.closest('.pa-menu, [aria-haspopup]'))) this.setState({ vmenu: false, more: null }); };
      window.addEventListener('hashchange', this._hc); window.addEventListener('resize', this._rs); document.addEventListener('click', this._dc);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.fit());
      this.track(); this.fit();
    }
    componentDidUpdate() { this.fit(); }
    componentWillUnmount() { window.removeEventListener('hashchange', this._hc); window.removeEventListener('resize', this._rs); document.removeEventListener('click', this._dc); }

    /* ----- command bar: commands that do not fit on one row move behind the "more" button, as in the real app ----- */
    fit() {
      const bar = document.querySelector('#app .pa-cmd') || document.querySelector('.pa-cmd'); if (!bar) return;
      let any = false;
      bar.querySelectorAll('button[data-c]').forEach((b) => { const h = b.offsetTop > 20; any = any || h; b.tabIndex = h ? -1 : 0; if (h) b.setAttribute('aria-hidden', 'true'); else b.removeAttribute('aria-hidden'); });
      const m = bar.querySelector('button.more'); if (m) m.hidden = !any;
    }
    toggleMore(ev) {
      if (this.state.more) { this.setState({ more: null }); return; }
      const hid = []; ev.currentTarget.parentNode.querySelectorAll('button[data-c]').forEach((b) => { if (b.offsetTop > 20) hid.push(+b.getAttribute('data-c')); });
      if (!hid.length) { this.off(); return; }
      this.setState({ more: hid, vmenu: false });
    }
    cmdBar(cmds) {
      const s = this.state, run = (fn) => fn || (() => this.off());
      return html`
        <div class="pa-cmdwrap">
          <div class="pa-cmd pa-shadow" role="toolbar" aria-label="Commands">
            <button type="button" aria-label="Go back" onClick=${() => history.back()}>${I('back')}</button><span class="bar"></span>
            ${cmds.map(([ic, t, fn], i) => html`<button type="button" data-c=${i} onClick=${run(fn)}>${I(ic)}${t}</button>`)}
            <button type="button" class="more" aria-label="More commands" aria-haspopup="true" aria-expanded=${s.more ? 'true' : 'false'} onClick=${(ev) => this.toggleMore(ev)}>${More}</button>
          </div>
          ${s.more ? html`<div class="pa-menu more" role="menu">${s.more.filter((i) => cmds[i]).map((i) => html`<button type="button" role="menuitem" onClick=${() => { this.setState({ more: null }); run(cmds[i][2])(); }}>${I(cmds[i][0])}${cmds[i][1]}</button>`)}</div>` : null}
        </div>`;
    }
    track() { const r = this.state.r; if (!r.id) return; const item = { t: nameOf(r.e, BY[r.e][r.id]), h: hrefRec(r.e, r.id), k: E[r.e].name }; this.setState({ recent: [item, ...this.state.recent.filter((x) => x.h !== item.h)].slice(0, 8) }); }
    toast(t) { clearTimeout(this._tt); this.setState({ toast: t }); this._tt = setTimeout(() => this.setState({ toast: '' }), 7000); }
    off() { this.toast(OFF); }

    /* ----- a list of rows: used by the list pages and by the lists inside forms ----- */
    grid(e, v, rows, key, opt) {
      const s = this.state, o = opt || {};
      const so = s.sort[key], order = so ? [[so.a, so.desc]] : (v.order && v.order.length ? v.order : [[E[e].primary, false]]);
      const colEnt = (c) => c.via ? attr(e, c.via).to : e;
      const sorted = [...rows].sort(so && so.via ? ((a, b) => { const f = (r) => { const t = r[so.via] && BY[colEnt(so)][r[so.via].id]; return t ? raw(colEnt(so), so.a, t) : null; }; const x = f(a), y = f(b); return (x === y ? 0 : x === null ? 1 : y === null ? -1 : x < y ? -1 : 1) * (so.desc ? -1 : 1); }) : sorter(e, order));
      const size = o.size || 0, pages = size ? Math.max(1, Math.ceil(sorted.length / size)) : 1, pg = Math.min(s.pg[key] || 0, pages - 1);
      const shown = size ? sorted.slice(pg * size, pg * size + size) : sorted;
      const head = (c) => () => this.setState({ sort: { ...s.sort, [key]: so && so.a === c.n && so.via === c.via ? (so.desc ? undefined : { a: c.n, via: c.via, desc: true }) : { a: c.n, via: c.via, desc: false } } });
      const label = (c) => c.via ? attr(colEnt(c), c.n).l + ' (' + attr(e, c.via).l + ')' : attr(e, c.n).l;
      const cell = (c, r) => {
        if (c.via) { const t = r[c.via] && BY[colEnt(c)][r[c.via].id]; return t ? show(colEnt(c), c.n, t) : ''; }
        const m = attr(e, c.n), txt = show(e, c.n, r);
        if (c.n === E[e].primary) return html`<a href=${hrefRec(e, r.id)}>${txt || '(no name)'}</a>`;
        if (m.t === 'lookup' && r[c.n]) return html`<a href=${hrefRec(r[c.n].e, r[c.n].id)}>${txt}</a>`;
        return txt;
      };
      const pick = s.picked[key];
      return html`
        <table class=${'pa-grid' + (o.small ? ' sm' : '')}>
          <colgroup><col style="width: 44px" />${v.cols.map((c) => html`<col style=${{ width: c.w + 'px' }} />`)}</colgroup>
          <thead><tr><th class="sel" scope="col"><span class="dot" aria-hidden="true"></span></th>${v.cols.map((c) => html`<th scope="col" title=${attr(colEnt(c), c.n).d || null} onClick=${head(c)} aria-sort=${so && so.a === c.n && so.via === c.via ? (so.desc ? 'descending' : 'ascending') : null}>${label(c)}${so && so.a === c.n && so.via === c.via ? (so.desc ? ' ↓' : ' ↑') : ''}</th>`)}</tr></thead>
          <tbody>${shown.map((r) => html`<tr class=${pick === r.id ? 'on' : ''} onDblClick=${() => { location.hash = hrefRec(e, r.id); }}>
            <td class="sel"><button type="button" class="dot" aria-label="Select this row" aria-pressed=${pick === r.id ? 'true' : 'false'} onClick=${() => this.setState({ picked: { ...s.picked, [key]: pick === r.id ? null : r.id } })}>${pick === r.id ? I('check') : null}</button></td>
            ${v.cols.map((c) => html`<td>${cell(c, r)}</td>`)}</tr>`)}</tbody>
        </table>
        ${sorted.length ? null : html`<div class="pa-empty">${o.empty || 'No data available'}</div>`}
        ${o.footer ? o.footer(sorted.length, pg, pages) : null}`;
    }

    listPage(e) {
      const s = this.state, views = viewsOf(e), vi = s.view[e] === undefined ? Math.max(0, views.findIndex((v) => v.def)) : s.view[e], v = views[vi];
      const kw = (s.kw[e] || '').trim().toLowerCase(), find = quickOf(e).find || [E[e].primary];
      const rows = T[e].filter((r) => test(r, v.filter) && (!v.mine || mine(r)) && (!kw || find.some((a) => String(show(e, a, r)).toLowerCase().includes(kw))));
      const cmd = [['chart', 'Show Chart'], ['plus', 'New', () => this.toast('In this app the hub’s flows create the records, so nothing is typed in by hand. New is switched off in this copy.')], ['trash', 'Delete'], ['refresh', 'Refresh', () => this.setState({ ver: s.ver + 1 })], ['report', 'Visualize this view'], ['mail', 'Email a Link'], ['flow', 'Flow'], ['report', 'Run Report'], ['excel', 'Excel Templates'], ['excel', 'Export to Excel']];
      return html`
        ${this.cmdBar(cmd)}
        <div class="pa-list pa-shadow">
          <div class="pa-vh">
            <button type="button" class="vname" aria-haspopup="true" aria-expanded=${s.vmenu ? 'true' : 'false'} onClick=${() => this.setState({ vmenu: !s.vmenu, more: null })}>${v.name}${I('down')}</button>
            ${s.vmenu ? html`<div class="pa-menu" role="menu"><div class="cap">${E[e].plural}: saved lists</div>${views.map((x, i) => html`<button type="button" role="menuitem" class=${i === vi ? 'on' : ''} onClick=${() => this.setState({ view: { ...s.view, [e]: i }, vmenu: false, sort: { ...s.sort, ['L' + e]: undefined } })}>${x.name}${x.def ? ' (default)' : ''}</button>`)}</div>` : null}
            <span class="sp"></span>
            <button type="button" class="tool" onClick=${() => this.off()}>${I('cols')}Edit columns</button>
            <button type="button" class="tool" onClick=${() => this.off()}>${I('filter')}Edit filters</button>
            <label class="pa-kw"><input type="search" placeholder="Filter by keyword" aria-label="Filter by keyword" value=${s.kw[e] || ''} onInput=${(ev) => this.setState({ kw: { ...s.kw, [e]: ev.target.value } })} />${I('search')}</label>
          </div>
          <div class="pa-gridwrap" tabindex="0" role="region" aria-label=${v.name}>${this.grid(e, v, rows, 'L' + e, { empty: v.mine ? 'Nothing is waiting for your review. Readings you decide leave this list.' : 'No data available' })}</div>
          <div class="pa-foot"><span>Rows: ${rows.length}</span></div>
        </div>`;
    }

    /* ----- one field of a form ----- */
    field(e, r, row, k) {
      const s = this.state, m = attr(e, row.f), locked = !!row.ro || e === N.USR || (e === N.FAC && row.f === 'cr7dd_pwsid') || m.t === 'owner' || m.t === 'state' || m.t === 'status';
      const has = Object.prototype.hasOwnProperty.call(s.draft, row.f), val = has ? s.draft[row.f] : r[row.f];
      const set = (x) => this.setState({ draft: { ...s.draft, [row.f]: x } });
      const id = 'f' + k, tip = (e === N.FAC && row.f === 'cr7dd_pwsid' ? 'In the real app you type a PWSID here only to add a new system. It cannot be changed in this copy. ' : '') + (m.d || '');
      let body;
      if (locked) {
        const txt = show(e, row.f, { ...r, [row.f]: val });
        if (m.t === 'lookup' && val) body = html`<div class="pa-v"><a href=${hrefRec(val.e, val.id)}>${txt}</a></div>`;
        else if (m.f === 'url' && txt) body = /^https:\/\/www\.ecfr\.gov\//.test(txt) ? html`<div class="pa-v"><a href=${txt} target="_blank" rel="noopener">${txt}</a></div>` : html`<div class="pa-v"><a href="#" onClick=${(ev) => { ev.preventDefault(); this.toast('In the real app this opens the signed document in the case file library. This copy has no documents.'); }}>${txt.split('/').pop()}</a></div>`;
        else body = html`<div class=${'pa-v' + (row.rs > 1 ? ' ml' : '') + (txt ? '' : ' none')} style=${row.rs > 1 ? { '--rows': row.rs } : null}>${txt || '---'}</div>`;
      } else if (m.t === 'lookup') body = html`<${Lookup} id=${id} target=${m.to} value=${val} only=${m.to === N.RC ? (x) => x.r5ecad_codetype === (/contaminant/.test(row.f) ? 'Contaminant' : 'Violation') : null} onPick=${set} />`;
      else if (m.t === 'picklist' || m.t === 'bit') body = html`<select id=${id} class="pa-in" value=${val === null || val === undefined ? '' : String(val)} onChange=${(ev) => set(ev.target.value === '' ? null : Number(ev.target.value))}><option value="" selected=${val === null || val === undefined}>---</option>${m.o.map(([a, b]) => html`<option value=${String(a)} selected=${String(a) === String(val)}>${b}</option>`)}</select>`;
      else if (m.t === 'datetime') body = html`<input id=${id} class="pa-in" type="date" value=${val ? String(val).slice(0, 10) : ''} onInput=${(ev) => set(ev.target.value || null)} />`;
      else if (row.rs > 1 || m.t === 'ntext') body = html`<textarea id=${id} class="pa-in" rows=${row.rs || 3} value=${val || ''} onInput=${(ev) => set(ev.target.value)}></textarea>`;
      else body = html`<input id=${id} class="pa-in" type="text" value=${val === null || val === undefined ? '' : String(val)} onInput=${(ev) => set(ev.target.value)} />`;
      return html`<div class="pa-f"><label for=${locked ? null : id} title=${tip || null}>${locked ? I('lock') : null}<span>${row.l || m.l}</span></label>${body}</div>`;
    }

    subgrid(e, r, row, k) {
      const g = row.grid, te = g.to, key = 'S' + e + r.id + k;
      const v = (g.view && E[te].views.find((x) => x.name === g.view)) || viewsOf(te).find((x) => x.def) || viewsOf(te)[0];
      const rows = children(e, r, g).filter((x) => test(x, v.filter));
      const s = this.state;
      const footer = (n, pg, pages) => html`<div class="pa-foot"><span>${n ? (pg * g.n + 1) + ' - ' + Math.min(n, pg * g.n + g.n) + ' of ' + n : '0 - 0 of 0'}</span><span class="sp"></span>
        <button type="button" aria-label="Previous page" disabled=${pg === 0} onClick=${() => this.setState({ pg: { ...s.pg, [key]: pg - 1 } })}>${I('left')}</button><span>Page ${pg + 1}</span>
        <button type="button" aria-label="Next page" disabled=${pg >= pages - 1} onClick=${() => this.setState({ pg: { ...s.pg, [key]: pg + 1 } })}>${I('right')}</button></div>`;
      return html`<div class="pa-sub">
        <div class="bar"><button type="button" onClick=${() => this.setState({ ver: s.ver + 1 })}>${I('refresh')}Refresh</button><button type="button" aria-label="More commands" onClick=${() => this.off()}>${More}</button></div>
        <div class="scroll">${this.grid(te, v, rows, key, { small: true, size: g.n || 5, footer })}</div>
      </div>`;
    }

    save(e, r, close) {
      const d = this.state.draft; if (!Object.keys(d).length) { if (close) history.back(); else this.toast('Nothing has changed since the last save.'); return; }
      Object.assign(r, d); r.modifiedon = nowIso();
      if (e === N.RD) { reviewSaved(r); this.toast('Saved. In the real app a Power Automate flow fills in Still to do and Last reviewed by, and the comparison flow rechecks SDWIS within two hours. This copy runs both right away.'); setTimeout(() => { compare(r); this.setState({ ver: this.state.ver + 1 }); }, 700); }
      else if (e === N.CM) { this.toast('Saved. A moment after you save, the hub copies your picks into What the hub uses.'); setTimeout(() => { const n = mapSaved(r); this.setState({ ver: this.state.ver + 1 }); this.toast('The hub copied your picks into What the hub uses.' + (n ? ' Because this row is now High, ' + n + (n === 1 ? ' earlier reading that cites it was' : ' earlier readings that cite it were') + ' accepted automatically and left the review lists.' : '')); }, 900); }
      else this.toast('Saved in this copy only. It resets when you reload the page.');
      this.setState({ draft: {}, ver: this.state.ver + 1 });
      if (close) setTimeout(() => history.back(), 50);
    }

    formPage(e, id) {
      const s = this.state, r = BY[e][id], F = E[e].form, dirty = Object.keys(s.draft).length > 0;
      const tabs = F.tabs, tab = tabs[Math.min(s.tab, tabs.length - 1)];
      const cmd = [['save', 'Save', () => this.save(e, r)], ['save', 'Save & Close', () => this.save(e, r, true)], ['plus', 'New'], ['stop', 'Deactivate'], ['trash', 'Delete'], ['refresh', 'Refresh', () => this.setState({ draft: {}, ver: s.ver + 1 })], ['user', 'Assign'], ['flow', 'Flow'], ['share', 'Share'], ['mail', 'Email a Link'], ['report', 'Word Templates'], ['report', 'Run Report']];
      let fk = 0;
      return html`
        ${this.cmdBar(cmd)}
        <div class="pa-form">
          <div class="pa-fh">
            <div class="ttl"><h2>${nameOf(e, r) || 'New ' + E[e].name} <small>- ${dirty ? 'Unsaved' : 'Saved'}</small></h2><div class="sub">${E[e].name}${F.name && F.name !== E[e].name && F.name !== 'Information' ? ' · ' + F.name : ''}</div></div>
            ${F.header && F.header.length ? html`<div class="hf">${F.header.map((h) => { const m = attr(e, h.f), v = Object.prototype.hasOwnProperty.call(s.draft, h.f) ? s.draft[h.f] : r[h.f], txt = show(e, h.f, { ...r, [h.f]: v }); return html`<div><b>${m.t === 'lookup' && v ? html`<a href=${hrefRec(v.e, v.id)}>${txt}</a>` : (txt || '---')}</b><span>${h.l || m.l}</span></div>`; })}</div>` : null}
          </div>
          <div class="pa-tabs" role="tablist">${tabs.map((t, i) => html`<button type="button" role="tab" aria-selected=${tab === t ? 'true' : 'false'} class=${tab === t ? 'on' : ''} onClick=${() => this.setState({ tab: i })}>${t.l}</button>`)}<button type="button" onClick=${() => this.off()}>Related ${I('down')}</button></div>
          <div class="pa-fb" role="tabpanel">
            ${tab.cols.map((c) => html`<div class="pa-col" style=${{ '--w': 'calc(' + c.w + ' - 12px)' }}>
              ${c.secs.map((sec) => html`<section class="pa-sec pa-shadow">
                ${sec.show ? html`<h3>${sec.l}</h3>` : null}
                ${sec.rows.map((row) => row.grid ? this.subgrid(e, r, row, fk++) : this.field(e, r, row, fk++))}
              </section>`)}
            </div>`)}
          </div>
        </div>`;
    }

    infoPage(k) {
      const p = INFO[k];
      return html`<div class="pa-info pa-shadow">
        <h2>${p.t}</h2>
        <h3>What this opens in the real app</h3><p>${p.real} Team folders and internal documents are not part of this public copy, so here is what it does.</p>
        <h3>What it does</h3>${p.body.map((t) => html`<p>${t}</p>`)}
        ${p.link ? html`<p><a class="go" href=${p.link[0]}>${p.link[1]}</a></p>` : null}
      </div>`;
    }

    render() {
      const s = this.state, r = s.r;
      const here = (it) => it.link ? r.page === it.link : (!r.page && r.e === it.e);
      const navItem = (it) => it.link === 'report'
        ? html`<a class="it" href="hub-report.html" title="Opens the report rebuild">${I('chart')}<span class="lbl">${it.t}</span><span class="chev">${I('open')}</span></a>`
        : html`<a class=${'it' + (here(it) ? ' on' : '')} href=${it.link ? '#/page/' + it.link : hrefList(it.e)} aria-current=${here(it) ? 'page' : null}>${I(it.link ? 'report' : it.e === N.USR ? 'user' : 'table')}<span class="lbl">${it.t}</span></a>`;
      const fly = s.fly === 'recent' ? html`<div class="pa-fly"><h4>Recent</h4>${s.recent.length ? s.recent.map((x) => html`<a href=${x.h}>${x.t} <span style="color: #616161">· ${x.k}</span></a>`) : html`<p>Records you open show up here.</p>`}</div>`
        : s.fly === 'pinned' ? html`<div class="pa-fly"><h4>Pinned</h4><p>In the real app you can pin a record or a list to keep it here. Pinning is switched off in this copy.</p></div>` : null;
      return html`<div class="pa">
        <div class="pa-top">
          <button type="button" aria-label="App launcher" onClick=${() => this.off()}>${Waffle}</button>
          <span class="prod">Power Apps</span><span class="sep"></span><span class="appname">${M.app}</span><span class="sp"></span>
          <span class="env">${I('globe')}<span><small>Environment</small>Demo copy</span></span>
          <button type="button" class="opt" aria-label="Search" onClick=${() => this.off()}>${I('search')}</button>
          <button type="button" class="opt" aria-label="Settings" onClick=${() => this.off()}>${I('gear')}</button>
          <button type="button" class="opt" aria-label="Help" onClick=${() => this.toast('Tip: point at a field name to read its help text. I wrote that help for every field staff use.')}>${I('help')}</button>
          <button type="button" class="me" title=${'Signed in as ' + ME.fullname + ' (invented)'} onClick=${() => this.toast('You are signed in as ' + ME.fullname + ', an invented case manager. My documents to review shows the readings for this person’s water systems.')}>CA</button>
        </div>
        <div class="pa-body">
          ${s.nav ? html`<button type="button" class="pa-scrim" aria-label="Close the menu" onClick=${() => this.setState({ nav: false, fly: null })}></button>` : null}
          <nav class=${'pa-nav' + (s.nav ? '' : ' shut')} aria-label="App menu">
            <button type="button" class="it" aria-label=${s.nav ? 'Collapse the menu' : 'Expand the menu'} onClick=${() => this.setState({ nav: !s.nav, fly: null })}>${I('menu')}</button>
            <a class="it" href=${hrefList(N.FAC)}>${I('home')}<span class="lbl">Home</span></a>
            <button type="button" class="it" aria-expanded=${s.fly === 'recent' ? 'true' : 'false'} onClick=${() => this.setState({ fly: s.fly === 'recent' ? null : 'recent' })}>${I('recent')}<span class="lbl">Recent</span><span class="chev">${I('down')}</span></button>
            <button type="button" class="it" aria-expanded=${s.fly === 'pinned' ? 'true' : 'false'} onClick=${() => this.setState({ fly: s.fly === 'pinned' ? null : 'pinned' })}>${I('pin')}<span class="lbl">Pinned</span><span class="chev">${I('down')}</span></button>
            ${M.sitemap.map((g) => html`<div class="grp">${g.t}</div>${g.items.map(navItem)}`)}
          </nav>
          ${fly}
          <div class="pa-main" onClick=${() => { if (s.fly) this.setState({ fly: null }); }}>
            <div class="pa-note" role="note">${I('info')}<span>Demo copy. Every record is invented. You are signed in as ${ME.fullname}.</span></div>
            ${!s.nav ? html`<div style="display: none"></div>` : null}
            ${r.page ? this.infoPage(r.page) : r.id ? this.formPage(r.e, r.id) : this.listPage(r.e)}
          </div>
        </div>
        ${s.toast ? html`<div class="toast" role="status">${s.toast}</div>` : null}
      </div>`;
    }
  }

  const el = document.getElementById('app');
  if (el) { el.textContent = ''; render(html`<${App} />`, el); }
})();
