'use strict';
/**
 * Example: a project kick-off deck for a FICTIONAL client, using every deckkit component.
 * Copy this file next to your own assets and replace the content.
 *
 *   python3 scripts/backgrounds.py bg --theme themes/forest-navy.json --out assets   # photo-free backgrounds
 *   node scripts/example-build.js --theme themes/forest-navy.json --assets assets --out out/example.pptx
 *   DECK_LANG=fr node scripts/example-build.js ...                                     # second language
 */
const path = require('path');
const { createKit } = require('./deckkit');

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const root = path.join(__dirname, '..');

(async () => {
  const k = await createKit({
    theme: arg('theme', path.join(root, 'themes/forest-navy.json')),
    assets: arg('assets', 'assets'),
    slideNumbers: !process.argv.includes('--no-numbers'),
    title: 'Order-to-Cash Reset — Kick-off',
  });
  const { M, W } = k;

  // 1 Cover
  await k.cover({
    tag: { en: 'Kick-off meeting', fr: 'Réunion de lancement' },
    title: 'Order-to-Cash Reset',
    subtitle: { en: 'Cut invoice disputes in half by Q3', fr: 'Diviser les litiges de facturation par deux d’ici le T3' },
    date: '12 January 2027',
    parties: [
      { name: 'Harbor Logistics', role: 'Client · Finance & Operations' },
      { name: 'Meridian Advisory', role: 'Delivery partner' },
    ],
    notes: 'Open with the one-line promise. Confirm attendees and who signs off on scope today.',
  });

  // 2 Agenda
  await k.agenda({
    items: [
      { title: 'Context & challenge', desc: 'What the data shows and the root cause behind it' },
      { title: 'Solution, scope & timeline', desc: 'Three workstreams, what lands when, and what is out' },
      { title: 'Team & governance', desc: 'Who decides, who does the work, how issues escalate' },
      { title: 'Next steps', desc: 'The five steps to Workshop 1 and what we need this week' },
    ],
  });

  // 3 Divider
  k.divider(1, 'Context & challenge', 'Where invoice disputes come from today');

  // 4 The challenge
  let s = k.content('The challenge', 'Disputes are rising because order data is not checked before an invoice is issued',
    'Walk through the four numbers, then the root cause. Ask Finance to confirm the Q3 dispute figure.');
  await k.statTiles(s, [
    { value: '18%', label: 'of invoices disputed in Q3', source: 'AR ledger, Jul–Sep' },
    { value: '41 days', label: 'average days sales outstanding', source: 'Finance dashboard' },
    { value: '3', label: 'systems hold customer prices', source: 'IT system inventory' },
    { value: '$2.4M', label: 'cash tied up in open disputes', source: 'AR ledger, 30 Sep' },
  ]);
  await k.iconList(s, [
    { icon: 'FiClock', title: 'Cash arrives later', body: 'Disputed invoices are paid 26 days later than clean ones.', stream: 1 },
    { icon: 'FiUsers', title: 'Collectors fix data, not debts', body: 'About 60% of collector time goes to correcting prices and quantities.', stream: 2 },
    { icon: 'FiAlertTriangle', title: 'Customers lose trust', body: 'Two top-20 accounts raised billing accuracy in their last review.', stream: 3 },
  ], { y: 3.36, w: W - 2 * M, rowH: 0.66, gap: 0.08 });
  await k.rootCause(s, {
    y: 5.67, h: 1.28,
    headline: 'No single owner or standard for customer prices before invoicing.',
    why: 'Sales, operations and billing each keep their own price list, and no check compares them before an invoice is sent.',
  });
  k.source(s, 'Figures: Harbor Logistics AR ledger and finance dashboard, Q3 2026. Illustrative example.');

  // 5 Chart + findings
  s = k.content('Where disputes come from', 'Price mismatches cause more disputes than every other reason combined');
  await k.chart(s, 'bar', [{ name: 'Disputes', labels: ['Price mismatch', 'Quantity', 'Missing PO', 'Duplicate', 'Other'], values: [412, 138, 96, 51, 40] }],
    { w: 7.2, h: 4.3, title: 'Disputes by reason, Q3 (count)', barDir: 'bar', showValue: true, valAxisHidden: true, valGridLine: { style: 'none' } });
  await k.iconList(s, [
    { icon: 'FiTag', title: 'Price mismatch: 56%', body: 'Invoice price differs from the contract price.', stream: 1 },
    { icon: 'FiPackage', title: 'Quantity: 19%', body: 'Delivered quantity not updated before billing.', stream: 2 },
    { icon: 'FiFileText', title: 'Missing PO: 13%', body: 'Customer PO number not on the invoice.', stream: 3 },
  ], { x: 7.95, w: 4.88, rowH: 1.33, gap: 0.155 });
  await k.strip(s, 'Fixing prices before invoicing removes more than half of all disputes.', { y: 6.1, h: 0.7, label: 'So what' });

  // 6 Divider
  k.divider(2, 'Solution, scope & timeline', 'Three workstreams over eight weeks');

  // 7 Solution on one slide
  s = k.content('Solution & timeline', 'Three workstreams deliver a single price source and a pre-invoice check by week 8',
    'One slide on purpose: what each workstream delivers and when. Tentative dates are marked with *.');
  await k.streamRows(s, [
    { name: 'Price master', stream: 1, icon: 'FiDatabase', title: 'One agreed customer price list', body: 'Owned by Commercial; other systems read from it.' },
    { name: 'Billing check', stream: 2, icon: 'FiShield', title: 'Automatic check before an invoice is sent', body: 'Flags price, quantity and PO gaps for billing to fix.' },
    { name: 'Dispute desk', stream: 3, icon: 'FiInbox', title: 'One queue and a 5-day resolution target', body: 'Collectors route data errors back to the owning team.' },
  ], { rowH: 0.7, gap: 0.12 });
  await k.gantt(s, {
    y: 4.1, h: 2.85,
    weeks: Array.from({ length: 8 }, (_, i) => ({ label: `W${i + 1}`, date: ['13 Jan', '20 Jan', '27 Jan', '3 Feb', '10 Feb', '17 Feb', '24 Feb', '3 Mar'][i] })),
    milestones: [{ week: 2, label: 'Workshop 1' }, { week: 5, label: 'Design sign-off' }, { week: 8, pos: 0.8, label: 'Go-live*' }],
    lanes: [
      { name: 'Price master', stream: 1, bars: [{ start: 1, end: 4, label: 'Build & agree' }] },
      { name: 'Billing check', stream: 2, bars: [{ start: 3, end: 7, label: 'Rules & test' }] },
      { name: 'Dispute desk', stream: 3, bars: [{ start: 5, end: 8, label: 'Set up & train' }] },
    ],
  });

  // 8 Scope
  s = k.content('Scope', 'What this phase delivers and what it deliberately leaves out');
  await k.scope(s, {
    h: 4.35,
    inItems: ['Single customer price list for the 200 largest accounts (week 4)', 'Pre-invoice check on price, quantity and PO number (week 7)', 'Dispute queue with owners and a 5-day target (week 8)', 'Weekly dispute report for the CFO (from week 6)'],
    outItems: ['Replacing the billing system', 'Price lists for accounts outside the top 200', 'Changing contract terms with customers', 'Cleaning historical invoices (we flag errors; Finance corrects them)'],
  });
  await k.strip(s, 'Commercial owns the price list. Billing may not issue an invoice that fails the check without CFO approval.', { y: 6.1, label: 'Key boundary' });

  // 9 Divider
  k.divider(3, 'Team & governance', 'Who decides and how issues move up');

  // 10 Team
  s = k.content('Team', 'Named owners on both sides for every workstream');
  const half = (W - 2 * M - 0.25) / 2;
  await k.teamPanel(s, { x: M, w: half, party: 'Harbor Logistics', people: [
    { name: 'Dana Ortiz', role: 'CFO · Sponsor' }, { name: 'Ken Mori', role: 'Head of Commercial · Price master' },
    { name: 'Priya Shah', role: 'Billing lead · Billing check' }, { name: 'TBC', role: 'AR manager · Dispute desk' },
  ] });
  await k.teamPanel(s, { x: M + half + 0.25, w: half, key: 'navy', party: 'Meridian Advisory', people: [
    { name: 'Alex Romero', role: 'Engagement lead' }, { name: 'Sam Lee', role: 'Data & systems' }, { name: 'Jo Becker', role: 'Process & change' },
  ] });

  // 11 Governance
  s = k.content('Governance', 'Decisions sit with the sponsor; issues escalate within two working days');
  k.raci(s, { w: W - 2 * M, taskW: 4.3, rowH: 0.4,
    roles: ['CFO', 'Commercial', 'Billing', 'AR', 'Meridian'],
    rows: [
      { task: 'Approve scope and timeline', cells: ['A', 'C', 'C', 'C', 'R'] },
      { task: 'Agree customer price list', cells: ['I', 'A', 'C', 'I', 'R'] },
      { task: 'Define pre-invoice check rules', cells: ['I', 'C', 'A', 'C', 'R'] },
      { task: 'Run dispute queue', cells: ['I', 'C', 'C', 'A', 'R'] },
      { task: 'Weekly status report', cells: ['I', 'I', 'I', 'I', 'A'] },
    ] });
  await k.tiers(s, [
    { title: 'Workstream leads', body: 'Resolve within the workstream; log in the weekly report.', sla: '2 working days' },
    { title: 'Steering group', body: 'CFO, Head of Commercial and engagement lead decide trade-offs.', sla: 'Weekly meeting' },
    { title: 'Sponsor', body: 'CFO decides on scope, budget or date changes.', sla: '48 hours' },
  ], { y: 4.7, h: 2.05 });

  // 12 Divider
  k.divider(4, 'Next steps', 'The road to Workshop 1');

  // 13 Next steps
  s = k.content('Road to Workshop 1', 'Five steps between today and the first design workshop on 22 January');
  await k.steps(s, [
    { date: '13 Jan', title: 'Share price lists', body: 'Commercial, billing and sales send current lists.' },
    { date: '15 Jan', title: 'Data pull', body: 'Q3 invoices and disputes exported from AR.' },
    { date: '17 Jan', title: 'Interviews', body: 'Six 45-minute interviews across teams.' },
    { date: '20 Jan', title: 'Findings pack', body: 'Draft gaps sent to the steering group.' },
    { date: '22 Jan', title: 'Workshop 1', body: 'Agree the price-list owner and rules.' },
  ], { h: 2.15 });
  await k.asksPanel(s, { y: 4.05, h: 2.8, items: [
    { text: 'Name the AR manager who owns the dispute desk', owner: 'Dana Ortiz' },
    { text: 'Grant read access to the billing system and AR ledger', owner: 'IT · TBC' },
    { text: 'Book six interview slots before 17 January', owner: 'Priya Shah' },
    { text: 'Confirm the go-live date of 3 March', owner: 'Steering group' },
  ] });

  // 14 Decision log (weekly-report / steering pattern): questions raised on the left, decisions on the right
  s = k.content('Questions & decisions', 'Three decisions are needed today to start week 1 on time',
    'Read each decision aloud and record the owner and date in the meeting. Unanswered questions move to Workshop 1.');
  k.label(s, 'Questions raised', M, 1.55, 6, 0.3, k.C.ink, { fontSize: 11 });
  await k.iconList(s, [
    { icon: 'FiHelpCircle', title: 'Who approves price exceptions?', body: 'Asked by Billing · answer due at Workshop 1', stream: 2 },
    { icon: 'FiHelpCircle', title: 'Are rebates part of the price list?', body: 'Asked by Commercial · answer due 20 Jan', stream: 2 },
    { icon: 'FiHelpCircle', title: 'Which customers get the check first?', body: 'Asked by AR · answered: top 200 by revenue', stream: 3 },
  ], { y: 1.95, w: 6.0, rowH: 1.0 });
  k.label(s, 'Decisions needed today', M + 6.33, 1.55, 6, 0.3, k.C.ink, { fontSize: 11 });
  await k.decisionCards(s, [
    { text: 'Commercial owns the customer price list', owner: 'Ken Mori', date: 'Today' },
    { text: 'Pre-invoice check starts with the top 200 accounts', owner: 'Dana Ortiz', date: 'Today' },
    { text: 'Go-live date of 3 March stays tentative until design sign-off', owner: 'Steering group', date: '10 Feb' },
  ], { x: M + 6.33, y: 1.95, w: 6.0, rowH: 1.0, gap: 0.15 });

  // 15 Closing
  await k.closing({ lines: ['Questions and decisions: Alex Romero', 'alex.romero@meridian.example'] });

  const out = arg('out', 'out/example.pptx');
  await k.save(out);
  console.log(out);
})().catch((e) => { console.error(e); process.exit(1); });
