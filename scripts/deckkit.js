'use strict';
/**
 * deckkit.js — helpers for building gradient-style consulting decks with pptxgenjs.
 *
 *   const { createKit } = require('./deckkit');
 *   const k = await createKit({ theme: 'themes/forest-navy.json', assets: 'assets' });
 *   const s = k.content('The challenge', 'One-line message the slide proves');
 *   await k.statTiles(s, [{ value: '42%', label: 'of requests miss SLA', source: 'Ops log, Q3' }]);
 *   await k.save('out/deck.pptx');
 *
 * All text stays real, editable text placed on top of baked gradient images,
 * so decks remain editable in PowerPoint, Keynote, Google Slides and Canva.
 * Every component takes plain strings or language maps ({ en: '...', fr: '...' }),
 * resolved with DECK_LANG (default 'en').
 */
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const React = require('react');
const RDS = require('react-dom/server');

const W = 13.333, H = 7.5, M = 0.5;
const TOP = 1.5, BOTTOM = 7.0;
const LIGHT_KEYS = new Set(['glass', 'mint', 'coral', 'accent']);

async function createKit(opts = {}) {
  const theme = typeof opts.theme === 'string' ? JSON.parse(fs.readFileSync(opts.theme, 'utf8')) : opts.theme;
  if (!theme) throw new Error('createKit: pass a theme object or a path to a theme JSON');
  const assets = opts.assets || 'assets';
  const lang = opts.lang || process.env.DECK_LANG || 'en';
  const slideNumbers = opts.slideNumbers !== false;
  const logoFile = opts.logo === undefined ? 'logo.png' : opts.logo;

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: theme.font, bodyFontFace: theme.font };
  if (opts.title) pres.title = opts.title;
  if (opts.author) pres.author = opts.author;

  const C = theme.text, FONT = theme.font, SH = pres.shapes;
  const A = (f) => path.join(assets, f);
  const has = (f) => !!f && fs.existsSync(A(f));
  const T = (v) => (v == null || typeof v !== 'object' || Array.isArray(v)) ? v : (v[lang] ?? v.en ?? Object.values(v)[0]);
  const streamKey = (s) => (typeof s === 'number' ? `s${s}` : s || 's1');
  const textOn = (key) => (Array.isArray(key) ? C.onDark : key === 'accent' ? C.onAccent : LIGHT_KEYS.has(key) ? C.ink : C.onDark);
  const softOn = (key) => (Array.isArray(key) || !LIGHT_KEYS.has(key) ? C.onDarkSoft : C.muted);

  // ---------- primitives ----------
  const cache = new Map();
  async function grad(w, h, key, o = {}) {
    const pair = Array.isArray(key) ? key : theme.gradients[key];
    if (!pair) throw new Error(`Unknown gradient "${key}". Theme has: ${Object.keys(theme.gradients).join(', ')}`);
    const [c1, c2] = pair;
    const rx = o.rx ?? 0.12, dir = o.dir || 'diag', op = o.opacity ?? 1;
    const st = o.stroke === undefined ? (typeof key === 'string' ? theme.strokes?.[key] : undefined) : o.stroke;
    const k = [w, h, c1, c2, rx, dir, op, st].join('|');
    if (cache.has(k)) return cache.get(k);
    const S = 150, PW = Math.max(2, Math.round(w * S)), PH = Math.max(2, Math.round(h * S));
    const R = Math.round(rx * S), sw = st ? 3 : 0;
    const [x2, y2] = dir === 'h' ? [1, 0] : dir === 'v' ? [0, 1] : [1, 1];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}"><defs><linearGradient id="g" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#${c1}"/><stop offset="1" stop-color="#${c2}"/></linearGradient></defs><rect x="${sw / 2}" y="${sw / 2}" width="${PW - sw}" height="${PH - sw}" rx="${R}" fill="url(#g)" fill-opacity="${op}" ${st ? `stroke="#${st}" stroke-width="${sw}"` : ''}/></svg>`;
    const d = 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
    cache.set(k, d);
    return d;
  }

  /** Icon from react-icons by component name: 'FiUsers' (Feather), 'LuRocket' (Lucide), 'MdShield' ... */
  async function icon(name, color, px = 256) {
    const prefix = (name.match(/^[A-Z][a-z0-9]+/) || [''])[0].toLowerCase();
    let set;
    try { set = require(`react-icons/${prefix}`); } catch (e) { throw new Error(`Icon set for "${name}" not found (react-icons/${prefix})`); }
    if (!set[name]) throw new Error(`Icon "${name}" not found in react-icons/${prefix}`);
    const svg = RDS.renderToStaticMarkup(React.createElement(set[name], { color: '#' + color, size: px }));
    return 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer()).toString('base64');
  }

  const card = async (s, x, y, w, h, key, o = {}) => s.addImage({ data: await grad(w, h, key, o), x, y, w, h });
  const tx = (s, text, x, y, w, h, o = {}) => s.addText(T(text), { x, y, w, h, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: C.ink, valign: 'top', ...o });
  const label = (s, text, x, y, w, h, color, o = {}) => tx(s, T(text).toUpperCase(), x, y, w, h, { fontSize: 10.5, bold: true, charSpacing: 1, color, ...o });

  async function chip(s, text, x, y, w, h, key = 'accent', o = {}) {
    await card(s, x, y, w, h, key, { rx: h / 2 });
    tx(s, T(text).toUpperCase(), x, y, w, h, { fontSize: 9.5, bold: true, color: textOn(key), align: 'center', valign: 'middle', charSpacing: 1, ...o });
  }
  async function iconDot(s, name, x, y, d, key = 's1') {
    await card(s, x, y, d, d, key, { rx: d / 2 });
    s.addImage({ data: await icon(name, textOn(key)), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52 });
  }
  async function initials(s, name, x, y, d, key = 'accent') {
    await card(s, x, y, d, d, key, { rx: d / 2 });
    const ini = /^(tbc|tbd|\?)$/i.test(T(name).trim()) ? '?' : T(name).split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
    tx(s, ini, x, y, d, d, { fontSize: d * 22, bold: true, color: textOn(key), align: 'center', valign: 'middle' });
  }
  // Rough count of lines a string wraps to in a box of width w (inches) at a font size (pt).
  const linesFor = (text, w, pt = 13) => Math.max(1, Math.ceil((String(T(text) || '').length * pt * 0.0075) / Math.max(0.5, w)));
  const notes = (s, n) => { if (n) s.addNotes(T(n)); return s; };
  const bgFor = (f, fallback) => (has(f) ? { path: A(f) } : { color: fallback });

  // ---------- logo, sized to fit its box without distortion ----------
  let logo = null;
  if (has(logoFile)) {
    const m = await sharp(A(logoFile)).metadata();
    logo = { path: A(logoFile), ratio: m.width / m.height };
  }
  function logoBox(boxW, boxH, right, top) {
    if (!logo) return null;
    let w = boxW, h = boxW / logo.ratio;
    if (h > boxH) { h = boxH; w = boxH * logo.ratio; }
    return { path: logo.path, x: right - w, y: top + (boxH - h) / 2, w, h };
  }

  // ---------- masters ----------
  const BAND_H = 1.28;
  const band = await grad(W, BAND_H, 'band', { rx: 0, dir: 'h' });
  const titleW = logo ? 10.0 : W - 2 * M;
  const objects = [{ image: { data: band, x: 0, y: 0, w: W, h: BAND_H } }];
  const lb = logoBox(2.1, 0.68, W - M, 0.3);
  if (lb) objects.push({ image: lb });
  objects.push(
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.2, w: titleW, h: 0.55, fontFace: FONT, fontSize: 24, bold: true, color: C.onDark, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'msg', type: 'body', x: M, y: 0.75, w: titleW, h: 0.42, fontFace: FONT, fontSize: 13.5, color: C.onDarkSoft, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
  );
  pres.defineSlideMaster({
    title: 'CONTENT', background: bgFor('bg_content.jpg', theme.overlay.wash[0]), objects,
    ...(slideNumbers ? { slideNumber: { x: W - M - 0.5, y: 7.08, w: 0.5, h: 0.26, fontFace: FONT, fontSize: 9, color: C.muted, align: 'right' } } : {}),
  });

  // ---------- slide makers ----------
  function content(title, msg, speakerNotes) {
    const s = pres.addSlide({ masterName: 'CONTENT' });
    s.addText(T(title).toUpperCase(), { placeholder: 'title' });
    if (msg) s.addText(T(msg), { placeholder: 'msg', bullet: false });
    return notes(s, speakerNotes);
  }

  function darkSlide(bgFile) {
    const s = pres.addSlide();
    s.background = bgFor(bgFile, theme.overlay.dark[0]);
    return s;
  }

  /** Cover: { title, subtitle, tag, date, parties:[{name, role}], notes } */
  async function cover({ title, subtitle, tag, date, parties = [], notes: n } = {}) {
    const s = darkSlide('bg_cover.jpg');
    const top = logoBox(2.6, 0.8, M + 0.2 + 2.6, 0.5);
    if (top) s.addImage({ ...top, x: M + 0.2 });
    let y = 1.55;
    if (tag) { await chip(s, tag, M + 0.2, y, Math.max(1.8, T(tag).length * 0.11 + 0.6), 0.38, 'accent'); y += 0.6; }
    tx(s, T(title).toUpperCase(), M + 0.2, y, 8.6, 1.9, { fontSize: 46, bold: true, color: C.onDark, valign: 'bottom', fit: 'none' });
    y += 2.0;
    if (subtitle) tx(s, subtitle, M + 0.2, y, 8.6, 0.9, { fontSize: 22, color: C.accent });
    if (date) tx(s, date, M + 0.2, y + 0.95, 6, 0.4, { fontSize: 14, color: C.onDarkSoft });
    if (parties.length) {
      const gap = 0.2, pw = Math.min(3.4, (W - 2 * M - 0.2 - gap * (parties.length - 1)) / parties.length);
      for (const [i, p] of parties.entries()) {
        const x = M + 0.2 + i * (pw + gap);
        await card(s, x, 6.0, pw, 0.85, 'deep', { opacity: 0.6 });
        s.addImage({ data: await grad(0.08, 0.55, 'accent', { rx: 0.04 }), x: x + 0.18, y: 6.15, w: 0.08, h: 0.55 });
        tx(s, p.name, x + 0.4, 6.12, pw - 0.55, 0.32, { fontSize: 13, bold: true, color: C.onDark });
        tx(s, p.role, x + 0.4, 6.44, pw - 0.55, 0.3, { fontSize: 10.5, color: C.onDarkSoft });
      }
    }
    return notes(s, n);
  }

  /** Agenda: { title, items:[{title, desc}] } — 3 to 6 items */
  async function agenda({ title = { en: 'Agenda' }, items = [], notes: n } = {}) {
    const s = darkSlide('bg_agenda.jpg');
    tx(s, T(title).toUpperCase(), M + 0.2, 0.7, 6, 0.8, { fontSize: 34, bold: true, color: C.onDark });
    const y0 = 1.85, avail = 5.1, gap = 0.18, rh = Math.min(1.05, (avail - gap * (items.length - 1)) / items.length);
    for (const [i, it] of items.entries()) {
      const y = y0 + i * (rh + gap), x = M + 0.2, w = 8.4;
      await card(s, x, y, w, rh, 'navy', { opacity: 0.82 });
      const d = Math.min(0.62, rh - 0.3);
      await card(s, x + 0.25, y + (rh - d) / 2, d, d, 'accent', { rx: d / 2 });
      tx(s, String(i + 1).padStart(2, '0'), x + 0.25, y + (rh - d) / 2, d, d, { fontSize: 15, bold: true, color: C.onAccent, align: 'center', valign: 'middle' });
      tx(s, it.title, x + 0.25 + d + 0.3, y + 0.14, w - d - 0.9, 0.4, { fontSize: 16, bold: true, color: C.onDark });
      if (it.desc) tx(s, it.desc, x + 0.25 + d + 0.3, y + 0.52, w - d - 0.9, rh - 0.6, { fontSize: 11.5, color: C.onDarkSoft });
    }
    return notes(s, n);
  }

  /** Section divider: number shown large in the accent colour. Uses bg_divider<n>.jpg. */
  function divider(n, title, sub, speakerNotes) {
    const s = darkSlide(`bg_divider${n}.jpg`);
    tx(s, String(n).padStart(2, '0'), M + 0.2, 1.9, 4, 1.4, { fontSize: 80, bold: true, color: C.accent });
    tx(s, T(title).toUpperCase(), M + 0.2, 3.35, 9.5, 1.6, { fontSize: 44, bold: true, color: C.onDark });
    if (sub) tx(s, sub, M + 0.2, 5.0, 8.5, 0.8, { fontSize: 17, color: C.onDarkSoft });
    return notes(s, speakerNotes);
  }

  /** Closing: { title, lines:[...] } */
  async function closing({ title = { en: 'Thank you' }, lines = [], notes: n } = {}) {
    const s = darkSlide('bg_closing.jpg');
    tx(s, T(title), M + 0.2, 2.3, 9, 1.3, { fontSize: 58, bold: true, color: C.onDark });
    s.addImage({ data: await grad(1.6, 0.08, 'accent', { rx: 0.04, dir: 'h' }), x: M + 0.2, y: 3.75, w: 1.6, h: 0.08 });
    lines.forEach((l, i) => tx(s, l, M + 0.2, 4.1 + i * 0.42, 9, 0.4, { fontSize: 15, color: i ? C.onDarkSoft : C.accent }));
    const lb2 = logoBox(2.6, 0.8, W - M - 0.2, 6.2);
    if (lb2) s.addImage(lb2);
    return notes(s, n);
  }

  // ---------- content components ----------

  /** Row of KPI tiles: stats [{ value, label, source }] */
  async function statTiles(s, stats, { x = M, y = TOP + 0.1, w = W - 2 * M, h = 1.65, key = 'deep', gap = 0.25 } = {}) {
    const tw = (w - gap * (stats.length - 1)) / stats.length;
    for (const [i, st] of stats.entries()) {
      const tx0 = x + i * (tw + gap), srcH = st.source ? 0.34 : 0.12;
      await card(s, tx0, y, tw, h, key);
      tx(s, st.value, tx0 + 0.25, y + 0.14, tw - 0.5, 0.62, { fontSize: 36, bold: true, color: key === 'accent' ? C.onAccent : C.accent });
      tx(s, st.label, tx0 + 0.25, y + 0.8, tw - 0.5, h - 0.8 - srcH, { fontSize: 11.5, bold: true, color: textOn(key) });
      if (st.source) tx(s, st.source, tx0 + 0.25, y + h - 0.3, tw - 0.5, 0.22, { fontSize: 8.5, color: softOn(key) });
    }
  }

  /** Vertical list of icon + title + body on light cards: items [{ icon, title, body, stream }] */
  async function iconList(s, items, { x = M, y = TOP + 0.1, w = 6, rowH = 0.95, gap = 0.15, key = 'glass' } = {}) {
    for (const [i, it] of items.entries()) {
      const ry = y + i * (rowH + gap);
      await card(s, x, ry, w, rowH, key);
      const d = Math.min(0.6, rowH - 0.3);
      await iconDot(s, it.icon || 'FiCheck', x + 0.2, ry + (rowH - d) / 2, d, streamKey(it.stream));
      const titleH = rowH < 0.85 ? 0.28 : 0.34;
      tx(s, it.title, x + d + 0.4, ry + 0.1, w - d - 0.6, titleH, { fontSize: 13, bold: true, color: textOn(key) });
      if (it.body) tx(s, it.body, x + d + 0.4, ry + 0.1 + titleH + 0.02, w - d - 0.6, rowH - titleH - 0.2, { fontSize: 11, color: softOn(key) });
    }
  }

  /** Root cause / key insight strip: accent label card + dark wide card. */
  async function rootCause(s, { x = M, y = 5.3, w = W - 2 * M, h = 1.5, label: lab = { en: 'Root cause' }, headline, why } = {}) {
    const lw = 2.3;
    await card(s, x, y, lw, h, 'accent');
    label(s, lab, x + 0.2, y, lw - 0.4, h, C.onAccent, { fontSize: 13, valign: 'middle' });
    await card(s, x + lw + 0.15, y, w - lw - 0.15, h, 'deep');
    tx(s, headline, x + lw + 0.45, y + 0.2, w - lw - 0.75, 0.5, { fontSize: 15, bold: true, color: C.onDark });
    if (why) tx(s, why, x + lw + 0.45, y + 0.72, w - lw - 0.75, h - 0.85, { fontSize: 11.5, color: C.onDarkSoft });
  }

  /** One row per workstream: coloured label card + light card with icon, title, body.
   *  rows [{ name, stream, icon, title, body }] */
  async function streamRows(s, rows, { x = M, y = TOP + 0.1, w = W - 2 * M, rowH = 0.8, gap = 0.14, labelW = 2.2 } = {}) {
    for (const [i, r] of rows.entries()) {
      const ry = y + i * (rowH + gap), k = streamKey(r.stream);
      await card(s, x, ry, labelW, rowH, k);
      tx(s, r.name, x + 0.18, ry, labelW - 0.3, rowH, { fontSize: 12.5, bold: true, color: C.onDark, valign: 'middle' });
      await card(s, x + labelW + 0.12, ry, w - labelW - 0.12, rowH, 'glass');
      const d = Math.min(0.5, rowH - 0.26);
      await iconDot(s, r.icon || 'FiBox', x + labelW + 0.3, ry + (rowH - d) / 2, d, k);
      tx(s, r.title, x + labelW + 0.5 + d, ry + 0.1, w - labelW - d - 0.8, 0.32, { fontSize: 12.5, bold: true });
      if (r.body) tx(s, r.body, x + labelW + 0.5 + d, ry + 0.42, w - labelW - d - 0.8, rowH - 0.46, { fontSize: 10.5, color: C.muted });
    }
  }

  /** Delivery-level Gantt.
   *  weeks [{ label, date }], lanes [{ name, stream, bars:[{ start, end, label }] }] (weeks 1-based, inclusive),
   *  milestones [{ week, pos=0.5, label }] — mark tentative dates with * in the label. */
  async function gantt(s, { x = M, y = TOP + 0.05, w = W - 2 * M, h = 3.4, labelW = 2.2, weeks, lanes, milestones = [] }) {
    const n = weeks.length, colW = (w - labelW) / n, gx = x + labelW;
    for (const [i, wk] of weeks.entries()) {
      await card(s, gx + i * colW + 0.02, y, colW - 0.04, h, i % 2 ? 'mint' : 'glass', { opacity: 0.75, rx: 0.08, stroke: null });
      tx(s, wk.label, gx + i * colW, y + 0.07, colW, 0.26, { fontSize: 10, bold: true, align: 'center' });
      if (wk.date) tx(s, wk.date, gx + i * colW, y + 0.31, colW, 0.22, { fontSize: 8.5, color: C.muted, align: 'center' });
    }
    const my = y + 0.66;
    for (const m of milestones) {
      const cx = gx + (m.week - 1 + (m.pos ?? 0.5)) * colW;
      s.addShape(SH.DIAMOND, { x: cx - 0.13, y: my, w: 0.26, h: 0.26, fill: { color: C.accent }, line: { color: C.ink, width: 1 } });
      tx(s, m.label, cx - 0.85, my + 0.3, 1.7, 0.3, { fontSize: 8.5, bold: true, align: 'center' });
    }
    const by = y + (milestones.length ? 1.35 : 0.7), rowH = Math.min(0.7, (y + h - 0.08 - by) / lanes.length);
    for (const [r, lane] of lanes.entries()) {
      const ry = by + r * rowH, k = streamKey(lane.stream);
      await card(s, x, ry + 0.06, labelW - 0.15, rowH - 0.12, k);
      tx(s, lane.name, x + 0.14, ry + 0.06, labelW - 0.4, rowH - 0.12, { fontSize: 11, bold: true, color: C.onDark, valign: 'middle' });
      for (const b of lane.bars || []) {
        const bx = gx + (b.start - 1) * colW + 0.06, bw = (b.end - b.start + 1) * colW - 0.12, bh = rowH - 0.2;
        await card(s, bx, ry + 0.1, bw, bh, k, { rx: bh / 2, dir: 'h' });
        if (b.label) tx(s, b.label, bx + 0.12, ry + 0.1, bw - 0.24, bh, { fontSize: 10, bold: true, color: C.onDark, valign: 'middle', align: 'center' });
      }
    }
  }

  /** In / out of scope: two columns. inItems/outItems are strings. */
  async function scope(s, { x = M, y = TOP + 0.1, w = W - 2 * M, h = 4.2, inTitle = { en: 'In this phase' }, outTitle = { en: 'Not in this phase' }, inItems = [], outItems = [] } = {}) {
    const gap = 0.25, cw = (w - gap) / 2;
    const col = async (cx, key, title, items, ico, dotKey) => {
      await card(s, cx, y, cw, h, key);
      label(s, title, cx + 0.3, y + 0.22, cw - 0.6, 0.3, key === 'coral' ? theme.status.bad : C.ink, { fontSize: 11.5 });
      const rh = Math.min(0.62, (h - 0.75) / Math.max(1, items.length));
      for (const [i, t] of items.entries()) {
        const ry = y + 0.7 + i * rh;
        await iconDot(s, ico, cx + 0.3, ry + 0.04, 0.34, dotKey);
        tx(s, t, cx + 0.8, ry, cw - 1.1, rh - 0.04, { fontSize: 11.5, valign: 'top' });
      }
    };
    await col(x, 'glass', inTitle, inItems, 'FiCheck', [theme.status.good, theme.status.good]);
    await col(x + cw + gap, 'coral', outTitle, outItems, 'FiX', [theme.status.bad, theme.status.bad]);
  }

  /** Single emphasised line, e.g. the one boundary that matters most. */
  async function strip(s, text, { x = M, y = 6.25, w = W - 2 * M, h = 0.62, key = 'accent', label: lab } = {}) {
    await card(s, x, y, w, h, key);
    let tx0 = x + 0.3;
    if (lab) { label(s, lab, tx0, y, 2.2, h, textOn(key), { valign: 'middle' }); tx0 += 2.3; }
    tx(s, text, tx0, y, w - (tx0 - x) - 0.3, h, { fontSize: 13, bold: true, color: textOn(key), valign: 'middle' });
  }

  /** Team panel for one party: people [{ name, role, photo }] — photo is a file in assets (see backgrounds.py avatar). */
  async function teamPanel(s, { x, y = TOP + 0.1, w, h, party, people = [], key = 'deep', cols } = {}) {
    const nc = cols || (people.length > 5 ? 2 : 1), cw = (w - 0.6) / nc, rh = 0.88, d = 0.66;
    h = h || 0.95 + Math.ceil(people.length / nc) * rh;
    await card(s, x, y, w, h, key);
    label(s, party, x + 0.3, y + 0.22, w - 0.6, 0.32, C.accent, { fontSize: 12 });
    for (const [i, p] of people.entries()) {
      const px = x + 0.3 + (i % nc) * cw, py = y + 0.75 + Math.floor(i / nc) * rh;
      if (p.photo && has(p.photo)) s.addImage({ path: A(p.photo), x: px, y: py, w: d, h: d });
      else await initials(s, p.name, px, py, d, 'accent');
      tx(s, p.name, px + d + 0.18, py + 0.04, cw - d - 0.3, 0.3, { fontSize: 12.5, bold: true, color: C.onDark });
      tx(s, p.role, px + d + 0.18, py + 0.34, cw - d - 0.3, 0.34, { fontSize: 10, color: C.onDarkSoft });
    }
  }

  /** RACI matrix: roles [..], rows [{ task, cells: ['A','R','C','I',''] }] */
  function raci(s, { x = M, y = TOP + 0.1, w = 7.6, roles, rows, taskW = 2.8, rowH = 0.42 }) {
    const rw = (w - taskW) / roles.length;
    const border = { type: 'solid', pt: 1.5, color: 'FFFFFF' };
    const base = { fontFace: FONT, fontSize: 10.5, border, margin: [0.03, 0.08, 0.03, 0.08], valign: 'middle' };
    const style = {
      A: { fill: { color: theme.gradients.accent[0] }, color: C.onAccent, bold: true },
      R: { fill: { color: theme.status.good }, color: 'FFFFFF', bold: true },
      C: { fill: { color: theme.status.neutralFill }, color: C.ink },
      I: { fill: { color: theme.status.quietFill }, color: C.muted },
      '': { fill: { color: 'FFFFFF' }, color: C.muted },
    };
    const head = [{ text: '', options: { ...base, fill: { color: theme.gradients.deep[1] } } },
      ...roles.map((r) => ({ text: T(r), options: { ...base, fill: { color: theme.gradients.deep[1] }, color: 'FFFFFF', bold: true, align: 'center', fontSize: 10 } }))];
    const body = rows.map((r) => [
      { text: T(r.task), options: { ...base, fill: { color: 'FFFFFF' }, color: C.ink, bold: true } },
      ...r.cells.map((c) => ({ text: c, options: { ...base, ...(style[c] || style['']), align: 'center' } })),
    ]);
    s.addTable([head, ...body], { x, y, w, colW: [taskW, ...roles.map(() => rw)], rowH });
  }

  async function chevron(s, x, y, h) {
    s.addShape(SH.CHEVRON, { x, y: y + h / 2 - 0.17, w: 0.22, h: 0.34, fill: { color: C.accent }, line: { type: 'none' } });
  }

  /** Dated steps with chevrons: steps [{ date, title, body }] */
  async function steps(s, items, { x = M, y = TOP + 0.1, w = W - 2 * M, h = 2.2, key = 'glass' } = {}) {
    const cg = 0.42, cw = (w - cg * (items.length - 1)) / items.length;
    for (const [i, it] of items.entries()) {
      const cx = x + i * (cw + cg);
      await card(s, cx, y, cw, h, key);
      if (it.date) await chip(s, it.date, cx + 0.2, y + 0.2, Math.min(cw - 0.4, 1.6), 0.32, 'accent');
      const th = linesFor(it.title, cw - 0.4) * 0.24;
      tx(s, it.title, cx + 0.2, y + 0.68, cw - 0.4, th, { fontSize: 13, bold: true, color: textOn(key) });
      if (it.body) tx(s, it.body, cx + 0.2, y + 0.78 + th, cw - 0.4, h - 0.88 - th, { fontSize: 10.5, color: softOn(key) });
      if (i < items.length - 1) await chevron(s, cx + cw + 0.1, y, h);
    }
  }

  /** Tiers / options / horizons on dark cards, left to right: items [{ title, body, sla }].
   *  chevrons: true for a sequence (escalation, horizons), false for alternatives (options).
   *  highlight: index of the card to emphasise with an accent outline (e.g. the recommended option). */
  async function tiers(s, items, { x = M, y = TOP + 0.1, w = W - 2 * M, h = 1.9, label: lab = { en: 'Tier' }, chevrons = true, highlight } = {}) {
    const cg = chevrons ? 0.42 : 0.25, cw = (w - cg * (items.length - 1)) / items.length;
    for (const [i, it] of items.entries()) {
      const cx = x + i * (cw + cg);
      const hl = highlight === i;
      await card(s, cx, y, cw, h, hl || (highlight === undefined && i === items.length - 1) ? 'deep' : 'navy', hl ? { stroke: theme.gradients.accent[0] } : {});
      label(s, `${T(lab)} ${i + 1}`, cx + 0.2, y + 0.18, cw - 0.4, 0.26, C.accent, { fontSize: 9.5 });
      const th = linesFor(it.title, cw - 0.4) * 0.24;
      tx(s, it.title, cx + 0.2, y + 0.45, cw - 0.4, th, { fontSize: 13, bold: true, color: C.onDark });
      if (it.body) tx(s, it.body, cx + 0.2, y + 0.55 + th, cw - 0.4, h - 1.1 - th, { fontSize: 10.5, color: C.onDarkSoft });
      if (it.sla) await chip(s, it.sla, cx + 0.2, y + h - 0.45, Math.min(cw - 0.4, Math.max(1.6, T(it.sla).length * 0.085 + 0.45)), 0.3, 'accent');
      if (chevrons && i < items.length - 1) await chevron(s, cx + cw + 0.1, y, h);
    }
  }

  /** Numbered decision / ask cards with an accent strip: items [{ text, owner, date }] */
  async function decisionCards(s, items, { x = M, y = TOP + 0.1, w = 5.6, rowH = 0.95, gap = 0.14 } = {}) {
    for (const [i, it] of items.entries()) {
      const ry = y + i * (rowH + gap);
      await card(s, x, ry, w, rowH, 'deep');
      s.addImage({ data: await grad(0.12, rowH, 'accent', { rx: 0.06, dir: 'v' }), x, y: ry, w: 0.12, h: rowH });
      tx(s, String(i + 1).padStart(2, '0'), x + 0.3, ry, 0.5, rowH, { fontSize: 20, bold: true, color: C.accent, valign: 'middle' });
      tx(s, it.text, x + 0.9, ry + 0.12, w - 1.1, rowH - 0.45, { fontSize: 12, bold: true, color: C.onDark });
      const meta = [it.owner, it.date].filter(Boolean).map(T).join(' · ');
      if (meta) tx(s, meta, x + 0.9, ry + rowH - 0.34, w - 1.1, 0.26, { fontSize: 9.5, color: C.onDarkSoft });
    }
  }

  /** Dark panel listing asks with owner chips: { title, items:[{ text, owner }] } */
  async function asksPanel(s, { x = M, y = 4.1, w = W - 2 * M, h = 2.75, title = { en: 'What we need this week' }, items = [] } = {}) {
    await card(s, x, y, w, h, 'deep');
    label(s, title, x + 0.3, y + 0.2, w - 0.6, 0.3, C.accent, { fontSize: 11.5 });
    const rh = Math.min(0.55, (h - 0.7) / Math.max(1, items.length));
    for (const [i, it] of items.entries()) {
      const ry = y + 0.62 + i * rh;
      const cwid = it.owner ? Math.min(2.6, Math.max(1.5, T(it.owner).length * 0.085 + 0.45)) : 0;
      tx(s, it.text, x + 0.3, ry, w - cwid - 0.75, rh, { fontSize: 12, color: C.onDark, valign: 'middle' });
      if (it.owner) await chip(s, it.owner, x + w - 0.3 - cwid, ry + (rh - 0.3) / 2, cwid, 0.3, 'accent');
    }
  }

  /** Native, editable chart on a light card. type: 'bar' | 'line' | 'pie' | 'doughnut' | 'area'.
   *  data: [{ name, labels:[...], values:[...] }] (pptxgenjs format). */
  async function chart(s, type, data, { x = M, y = TOP + 0.1, w = 6, h = 4, title, cardKey = 'glass', ...o } = {}) {
    await card(s, x, y, w, h, cardKey);
    let top = y + 0.15;
    if (title) { label(s, title, x + 0.25, y + 0.18, w - 0.5, 0.3, textOn(cardKey), { fontSize: 11 }); top += 0.35; }
    const colors = ['s1', 's2', 's3', 's4'].map((k) => theme.gradients[k][0]).concat(theme.gradients.accent[0]);
    const single = data.length === 1 && !['pie', 'doughnut'].includes(type);
    const horizontal = type === 'bar' && o.barDir === 'bar';
    const t = { bar: pres.charts.BAR, line: pres.charts.LINE, pie: pres.charts.PIE, doughnut: pres.charts.DOUGHNUT, area: pres.charts.AREA }[type];
    s.addChart(t, data.map((d) => ({ ...d, name: T(d.name), labels: d.labels.map(T) })), {
      x: x + 0.15, y: top, w: w - 0.3, h: y + h - top - 0.1,
      chartColors: single ? [colors[0]] : colors, barGapWidthPct: 60,
      ...(horizontal ? { catAxisOrientation: 'maxMin', valAxisOrientation: 'minMax' } : {}),
      catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, catAxisLabelColor: C.muted, valAxisLabelColor: C.muted,
      catAxisLabelFontSize: 10, valAxisLabelFontSize: 9, catAxisLineShow: false, valAxisLineShow: false,
      valGridLine: { color: 'DDE5EC', style: 'solid', size: 0.5 }, catGridLine: { style: 'none' },
      showLegend: data.length > 1 || type === 'pie' || type === 'doughnut', legendPos: 'b', legendFontFace: FONT, legendFontSize: 10, legendColor: C.ink,
      dataLabelFontFace: FONT, dataLabelColor: C.ink, dataLabelFontSize: 9,
      ...o,
    });
  }

  /** Small source / footnote line at the bottom left of a content slide. */
  const source = (s, text) => tx(s, text, M, 7.08, 10.5, 0.26, { fontSize: 9, color: C.muted });

  // ---------- save: write the file and apply the theme's Office colour scheme ----------
  async function save(file) {
    fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    let buf = await pres.write({ outputType: 'nodebuffer' });
    if (theme.officeTheme) {
      try {
        const JSZip = require(require.resolve('jszip', { paths: [path.dirname(require.resolve('pptxgenjs'))] }));
        const zip = await JSZip.loadAsync(buf);
        const f = 'ppt/theme/theme1.xml';
        let xml = await zip.file(f).async('string');
        for (const [slot, hex] of Object.entries(theme.officeTheme)) {
          xml = xml.replace(new RegExp(`<a:${slot}>[\\s\\S]*?</a:${slot}>`), `<a:${slot}><a:srgbClr val="${hex}"/></a:${slot}>`);
        }
        xml = xml.replace(/<a:clrScheme name="[^"]*">/, `<a:clrScheme name="${(theme.name || 'Deck').replace(/[<&"]/g, '')}">`);
        zip.file(f, xml);
        buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      } catch (e) {
        console.warn('Theme colours not applied (jszip not found); deck is still valid.', e.message);
      }
    }
    fs.writeFileSync(file, buf);
    return file;
  }

  return {
    pres, theme, T, C, SH, W, H, M, TOP, BOTTOM,
    grad, icon, card, tx, label, chip, iconDot, initials, notes, source,
    content, cover, agenda, divider, closing,
    statTiles, iconList, rootCause, streamRows, gantt, scope, strip, teamPanel, raci, steps, tiers, decisionCards, asksPanel, chart,
    save,
  };
}

module.exports = { createKit, W, H, M, TOP, BOTTOM };
