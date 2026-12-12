/* demos.js: the two small working models on the Lead and Copper and shared inbox pages.
   Each button does, on invented rows, what the Power Automate flow does on the real ones. */
(function () {
  const { html, render, useState } = htmPreact;

  const Table = ({ title, cols, rows, note }) => html`
    <div class="tb">
      <div class="tt">${title}</div>
      <div class="scroll">
        <table>
          <thead><tr>${cols.map((c) => html`<th scope="col">${c}</th>`)}</tr></thead>
          <tbody>${rows.map((r) => html`<tr>${r.map((t) => html`<td class=${t === 'Generated' || String(t).startsWith('Filed') ? 'good' : t === 'Needs a System ID' ? 'wait' : ''}>${t}</td>`)}</tr>`)}</tbody>
        </table>
      </div>
      <div class="cap">${note || ''}</div>
    </div>`;

  const Shell = ({ actions, status, tables }) => html`
    <div class="acts">
      ${actions.map((a) => html`<button type="button" class=${'btn' + (a.primary ? '' : ' ghost')} onClick=${a.click}>${a.label}</button>`)}
      <div class="status" role="status" aria-live="polite">${status}</div>
    </div>
    ${tables.map((t) => html`<${Table} ...${t} />`)}`;

  function Lcrr() {
    const [done, setDone] = useState(false);
    const C = [['IL9900213', 'Village of Marlow Creek', 'Yes', 'Yes', 'Yes', 'Yes'], ['IN9900663', 'Town of Wexley', 'Yes', 'Yes', 'No', 'Yes'], ['MI9900848', 'Harbor Point Estates', 'Yes', 'Yes', 'Yes', 'Yes'], ['OH9901650', 'Millbrook Water Association', 'Yes', 'No', 'No', 'Yes']];
    const D = ['UAO', 'Cover Letter', 'Memo', 'Admin Index'];
    const files = done ? C.flatMap((c) => D.filter((d, i) => c[2 + i] === 'Yes').map((d) => [c[0] + ' ' + c[1] + ' - ' + d + '.docx', d, 'Case documents library / ' + c[0], '12/11/2026'])) : [];
    return html`<${Shell}
      actions=${[{ label: 'Run the generator flow', primary: !done, click: () => setDone(true) }, { label: 'Start over', primary: false, click: () => setDone(false) }]}
      status=${done ? files.length + ' documents created for ' + C.length + ' cases.' : 'Four cases are ready. Nothing has been generated yet.'}
      tables=${[
        { title: 'Generator workbook', cols: ['PWSID', 'System', 'Generate UAO', 'Generate Letter', 'Generate Memo', 'Generate Admin Index', 'Status'], rows: C.map((c) => [...c, done ? 'Generated' : 'Ready']) },
        { title: 'Case documents library in SharePoint', cols: ['File', 'Document', 'Saved to', 'Generated'], rows: files, note: done ? 'Only the documents marked Yes were created.' : 'Empty until the flow runs.' }
      ]} />`;
  }

  function Mail() {
    const [st, setSt] = useState(0);
    const M = [['Sampling results for IL9900213', 'Village of Marlow Creek operator', 'IL9900213', 'PWS', '2 attachments'], ['Permit renewal question, IN0099457', 'Cedar Hollow Utilities', 'IN0099457', 'NPDES', '1 attachment'], ['Well mechanical integrity test MI-099-2D-0012', 'Two Rivers Resort', 'MI-099-2D-0012', 'UIC', '3 attachments'], ['Following up on our call', 'Town of Wexley clerk', '', '', 'No attachments'], ['Site photos OH-WET-0099-31', 'Ashby County engineer', 'OH-WET-0099-31', 'Wetlands', '6 attachments']];
    const fixed = st === 2;
    const where = (m) => m[2] ? 'Filed: ' + m[3] + ' case files / ' + m[2] : (fixed ? 'Filed: PWS case files / IN9900663' : 'Needs a System ID');
    return html`<${Shell}
      actions=${[{ label: 'Run the filing flow', primary: st === 0, click: () => setSt(1) }, { label: 'Add the missing System ID', primary: st === 1, click: () => setSt(st >= 1 ? 2 : st) }, { label: 'Start over', primary: false, click: () => setSt(0) }]}
      status=${st === 0 ? 'Five emails are waiting in the shared mailbox.' : st === 1 ? 'Four emails filed. One needs a System ID.' : 'All five emails are filed.'}
      tables=${[st === 0
        ? { title: 'Shared mailbox', cols: ['Subject', 'From', 'Attachments'], rows: M.map((m) => [m[0], m[1], m[4]]) }
        : { title: 'SharePoint tracking list', cols: ['Subject', 'System ID found', 'Program', 'Result'], rows: M.map((m) => [m[0], m[2] || (fixed ? 'IN9900663 (added by staff)' : ''), m[3] || (fixed ? 'PWS' : ''), where(m)]), note: 'The shared mailbox is now empty. Each message was saved as .eml with its attachments unchanged.' }]} />`;
  }

  const el = document.getElementById('demo');
  if (el) { const box = el.querySelector('.in'); box.textContent = ''; render(html`<${el.dataset.demo === 'mail' ? Mail : Lcrr} />`, box); }
})();
