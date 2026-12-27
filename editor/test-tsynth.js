'use strict';
// Tests of the TSynth editor and of choosing an editor: part of test.html

// A mock TSynth V3.04: sysexMessage() and what it uses. m.v has the value of each parameter by its ID
function mockTSynth(win) {
  const m = mock(win), two = n => [n >> 7, n & 127], codes = s => [...s].map(c => c.charCodeAt(0)), NONE = 0x3FFF;
  const X = m.x = {hello: false, card: true, busy: false, fail: false, silent: false, got: [], version: 'V3.04', protocol: 1, count: 50};
  m.inp.name = m.out.name = 'TSynth MIDI';
  Object.assign(m, {v: {}, beats: {27: 1, 31: 1}, name: 'Init', place: NONE, patches: {}, tempo: 2});
  const places = {6: 5, 11: 5, 26: 5, 27: 5, 31: 5}, whole = [4, 5, 12, 13, 14, 15, 28, 29, 30, 32, 33, 35, 47, 48, 49], sync = {27: 30, 31: 33};
  m.sx = (...b) => m.emit(0xF0, 0x7D, 0x45, 0x54, 2, ...b, 0xF7);
  const near = x => win.S.tables.LFOTEMPO.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
  const rate = id => m.v[sync[id]] && m.tempo > 0 ? m.tempo * near(m.beats[id]) : m.v[id];
  m.text = () => Array.from({length: 52}, (_, i) => i === 0 ? m.name : i === 7 ? m.tempo.toFixed(2) : i === 8 ? '500' : i === 9 ? m.beats[31].toFixed(2) : i === 16 ? (m.v[19] === -5 ? '1' : '0')
    : i > 49 ? '0.00' : whole.includes(i) ? String(m.v[i]) : (sync[i] ? rate(i) : m.v[i]).toFixed(places[i] || 2)).join(',');
  m.take = line => {
    const f = line.split(/\r?\n/)[0].split(','); m.name = f[0];
    for (let i = 1; i < 50; i++) if (![7, 8, 9, 16].includes(i)) m.v[i] = +f[i];
    m.tempo = +f[7];
    for (const r in sync) m.beats[r] = +f[7] > 0 ? +f[r] / +f[7] : +f[9] || 1;
  };
  const value = id => sync[id] && m.v[sync[id]] ? 'x' + near(m.beats[id]).toFixed(5) : m.v[id].toFixed(5);
  m.panel = (id, v) => { m.v[id] = v; m.sx(0x43, id, ...codes(value(id))); for (const r in sync) if (sync[r] === id) m.sx(0x43, +r, ...codes(value(r))); };
  m.goTo = (place, list) => { m.place = place; m.take(m.patches[place]); if (X.hello) m.sx(0x45, ...two(place), +!!list); };
  const fine = (id, x) => { const p = win.S.params.find(p => p.field === id); return p && Number.isFinite(x) && (p.values.includes(x) || (!Array.isArray(p.disp) && x >= Math.min(...p.values.filter(v => v > -99)) - 1 && x <= Math.max(...p.values) * 2)); };
  m.receive = d => {
    if (d[0] !== 0xF0) return;
    if (X.silent || d.slice(1, 5).join() !== '125,69,84,2') return;
    const c = d[5], e = d.slice(6, -1), place = e[0] << 7 | e[1], text = String.fromCharCode(...e.slice(2)), result = s => m.sx(0x7F, c, s);
    X.got.push([c, ...e]);
    if (c === 1) { X.hello = true; m.sx(0x41, X.protocol, X.count, ...two(m.place), +X.card, ...codes(X.version)); }
    else if (c === 2) m.sx(0x42, ...two(m.place), ...codes(m.text()));
    else if (c === 3) {
      const s = String.fromCharCode(...e.slice(1));
      if (s[0] === 'x' && sync[e[0]]) { m.beats[e[0]] = +s.slice(1); m.v[e[0]] = m.tempo * +s.slice(1); }
      else if (!fine(e[0], +s)) result(2);
      else m.v[e[0]] = +s;
    } else if (c === 4) {
      const s = String.fromCharCode(...e);
      if (s.split(',').length < 50 || s.split(',').length > 52) return result(1);
      if (X.busy) return result(6);
      m.take(s); m.place = NONE; result(0);
    } else if (!X.card) result(3);
    else if (X.busy) result(6);
    else if (c === 5) {
      const last = Math.max(-1, ...Object.keys(m.patches).map(Number));
      if (!text || text.includes(',') || place > 998 || (!m.patches[place] && place !== last + 1)) return result(4);
      if (X.fail) return result(7);
      m.name = text; m.place = place; m.patches[place] = m.text(); result(0);
    } else if (c === 6) { for (const k in m.patches) m.sx(0x46, ...two(+k), ...codes(m.patches[k].split(',')[0])); result(0); }
    else if (c === 7) { if (!m.patches[place]) return result(4); result(0); if (!X.stuck) m.goTo(place); }
    else result(1);
  };
  return m;
}
const TS = '../../TSynth-Teensy4.1/', tsource = async f => (await fetch(TS + 'TSynth/' + f)).text();
async function presets() { // The text of every patch in PresetPatches
  const page = new DOMParser().parseFromString(await (await fetch(TS + 'PresetPatches/')).text(), 'text/html');
  const names = [...page.querySelectorAll('a')].map(a => a.getAttribute('href')).filter(n => /^\d+$/.test(n)).sort((a, b) => a - b);
  return Promise.all(names.map(async n => (await (await fetch(TS + 'PresetPatches/' + n)).text()).split(/\r?\n/)[0]));
}
// The first 12 presets as patches 1 to 12, with 5 missing. On patch 3
const tsynth = async (o = {}, more) => { const all = await presets(); return {...o, id: 'tsynth', mock: mockTSynth, setup(m, win) {
  all.slice(0, 12).forEach((t, i) => { if (i !== 4) m.patches[i] = t; }); m.goTo(2); more?.(m, win);
}}; };

Object.assign(parts, {
async tsource() {
  const w = await editor({id: 'tsynth', mock: mockTSynth, offline: true}), {E, S} = w, P = S.params;
  const [cpp, sx, ino, group, detune, ccs, wave] = await Promise.all(['Constants.cpp', 'SysEx.h', 'TSynth.ino', 'VoiceGroup.h', 'Detune.cpp', 'MidiCC.h', 'synth_waveform.h'].map(tsource));
  const consts = {LOWPASS: 0, HIGHPASS: 1, BANDPASS: -99, PWMRATE_PW_MODE: -10, PWMRATE_SOURCE_FILTER_ENV: -5};
  const num = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => consts[x] ?? parseFloat(x));
  for (const t of ['FILTERFREQS256', 'POWER', 'ENVTIMES', 'LFOTEMPO', 'LINEAR', 'LINEARCENTREZERO', 'LINEAR_FILTERMIXER', 'PWMRATE', 'ENSEMBLE_LFO'])
    ok(num(new RegExp(`\\b${t}\\[\\w+\\]\\s*=\\s*\\{([^}]*)\\}`).exec(cpp)[1]).join() === S.tables[t].join(), `Table ${t} matches Constants.cpp`);
  const strings = (s, name) => [...new RegExp(`\\b${name}\\[128\\]\\s*=\\s*\\{([^}]*)\\}`).exec(s)[1].matchAll(/"([^"]*)"/g)].map(m => m[1]);
  ok(strings(cpp, 'LFOTEMPOSTR').join() === S.tables.LFOTEMPOSTR.join(), 'Names of synced rates match');
  ok(strings(detune, 'CDT_STR').every((n, i) => E.textOf(E.byKey.ChordDetune, i) === n), 'Chords match Detune.cpp');

  const def = {CCfilterfreq: 74}; for (const m of ccs.matchAll(/\b(CC\w+)\s*(?:=\s*)?(\d+)/g)) def[m[1]] ??= +m[2];
  for (const m of (wave + group).matchAll(/\b(WAVEFORM_\w+)\s*=?\s*(\d+)/g)) consts[m[1]] ??= +m[2];
  Object.assign(consts, {MONOPHONIC_LOWEST: 4});
  const rows = [...sx.matchAll(/^    \{(\d+), (\w+), ([-\w.]+), ([-\w.]+), \[\]/gm)].map(m => ({id: +m[1], cc: m[2] === '0' ? null : def[m[2]], lo: consts[m[3]] ?? +m[3], hi: consts[m[4]] ?? +m[4]}));
  ok(rows.length === 45 && rows.map(r => r.id).join() === P.map(p => p.field).join(), 'IDs match SysEx.h', rows.length);
  const noCC = ['KeyTracking', 'PitchLFORetrig', 'FilterLFORetrig', 'PitchLFOMidiClkSync', 'FilterLFOMidiClkSync']; // 0 there: no knob
  const off = P.filter((p, i) => rows[i].cc !== p.cc && !noCC.includes(p.key)).map((p, i) => [p.key, p.cc]);
  ok(!off.length, 'CC numbers match', off);
  const outside = P.flatMap((p, i) => p.values.filter(v => v < rows[i].lo || v > rows[i].hi).map(v => [p.key, v]));
  ok(!outside.length, 'The synth accepts every position of every control', outside);
  const list = k => E.byKey[k].values.slice().sort((a, b) => a - b).join();
  ok(list('WaveformA') === '0,1,2,3,4,5,6,7,8,9,10,11,12,19,103,104' && list('WaveformB') === list('WaveformA'), 'and every waveform it accepts is listed', list('WaveformA'));
  ok(/SYSEX_HEADER\[\] = \{0xF0, ([^}]*)\}/.exec(sx)[1].split(', ').map(Number).join() === E.here.sysexID.join(), 'The SysEx header matches');
  const version = /VERSION = "(V[\d.]+)"/.exec(cpp)?.[1]; ok(version >= S.sysexFrom, 'The firmware has SysEx', version);

  // The numbers of decimal places in files
  const body = ino.split('FLASHMEM String getCurrentPatchData()\r\n{').at(-1).split('\n}')[0].replace(/^[\s\S]*?return /, '').split(/\s*\+\s*F\(","\)\s*\+\s*/);
  ok(body.length === 52, 'A file has 52 fields', body.length);
  const wrong = P.filter(p => { const five = /, 5\)$/.test(body[p.field].trim()); return five !== (p.places === 5); }).map(p => [p.key, body[p.field]]);
  ok(!wrong.length, 'Decimal places match getCurrentPatchData()', wrong);
},

async tfiles() {
  const w = await editor({id: 'tsynth', mock: mockTSynth, offline: true}), {E, S} = w, P = S.params, all = await presets(), bad = [], same = (a, b, i) => a[i] === b[i] || (i && +a[i] === +b[i]);
  let between = 0;
  for (const text of all) {
    const {model, fixed} = E.fromFile(text), a = text.split(','), again = E.toFile(model), b = again.trim().split(',');
    between += model.x.filter(x => x != null).length;
    const differ = a.flatMap((_, i) => same(a, b, i) || i > 49 || (i === 16 && +a[19] !== -10) /* The firmware corrects it too */ ? [] : [[a[0], i, a[i], b[i]]]);
    if (fixed.length || differ.length) bad.push(fixed, ...differ);
    if (E.toFile(E.fromFile(again).model) !== again) bad.push([a[0], 'again']);
  }
  ok(all.length === 70 && !bad.length, `All ${all.length} presets open, and save with the same values`, bad.slice(0, 12));
  ok(between > 70, 'though many are between positions', between);
  for (const [t, why] of [['', 'An empty file'], ['{"PatchName":"x"}', 'A Momentum patch'], [all[0].split(',').slice(0, 40).join(), 'Half a patch'], [all[0].replace(',1.00,', ',one,'), 'A patch with text in it']])
    { let threw; try { E.fromFile(t); } catch { threw = 1; } ok(threw, why + ' is refused'); }
  const f = all[0].split(','); f[23] = '99999'; f[14] = '55'; const r = E.fromFile(f.join()); ok(r.fixed.join() === 'Osc 1 Waveform,Cutoff' && E.toFile(r.model).split(',')[23] === '12000.00', 'Values the synth would refuse are brought into range', r.fixed);

  // Opening one, on the page
  const open = (text, name) => { const d = new w.File([text], name); return E.openFile(d); };
  await open(all[0], '1'); ok(E.st.model.name === 'Solina' && !E.dirty() && /nothing was sent/.test(w.msg()), 'A file opens without a synth', w.msg());
  ok(w.document.querySelector('[aria-label="Cutoff"]').getAttribute('aria-valuetext') === '282 Hz', 'Exact values are shown');
  await open('hello', 'x'); ok(/isn’t a TSynth patch/.test(w.msg()), 'Another file is refused', w.msg());
  ok(P.every(p => !E.locked(p)) && !w.document.querySelector('.nocc'), 'Everything can be edited without a synth');
  E.st.model.name = 'Comma, name'; w.$('name').value = 'a,b'; w.$('name').dispatchEvent(new w.Event('input')); ok(E.st.model.name === 'a b', 'Names have no commas');
},

async tvalues() {
  const w = await editor({id: 'tsynth', mock: mockTSynth, offline: true}), {E, S} = w, P = S.params;
  E.replace(E.initPatch(), 'Test');
  const bad = P.flatMap(p => { const r = []; for (let v = 0; v <= p.max; v++) { const t = E.textOf(p, v); if (typeof t !== 'string' || !t || /NaN|undefined/.test(t)) r.push([p.key, v, t]); } return r; }); ok(!bad.length, 'Every value of every parameter has text', bad);
  const text = (k, v) => E.textOf(E.byKey[k], v), at = (k, x) => E.byKey[k].values.indexOf(x);
  for (const [k, v, t] of [['FilterFreq', 255, '12000 Hz'], ['Attack', 127, '11.88 s'], ['PWMRate', 0, 'Manual'], ['PWMRate', 4, 'Filter Env'], ['PitchA', 36, '+12'], ['PitchA', 12, '-12'], ['WaveformA', at('WaveformA', 19), 'Off'],
    ['WaveformB', at('WaveformB', 7), 'Sample & Hold'], ['FilterMixer', 0, 'Low Pass'], ['FilterMixer', 127, 'Band Pass'], ['Detune', 0, '0.00%'], ['Detune', 127, '6.00%'], ['Unison', 2, 'Chord'], ['Glide', 127, '5.00 s']])
    { const got = text(k, v); ok(k === 'Attack' ? / s$/.test(got) : got === t, `${k} ${v} is “${t}”`, got); }
  for (const [k, s, t] of [['FilterFreq', '1k', null], ['PWMRate', 'manual', 'Manual'], ['PWMRate', '1', null], ['PitchA', '-7', '-7'], ['PitchA', '+7', '+7'], ['NoiseLevel', 'white .5', null], ['KeyTracking', '.5', '0.50'], ['FilterMixer', 'band pass', 'Band Pass']])
    { const v = E.parse(E.byKey[k], s); ok(v != null && (t == null || text(k, v) === t), `Typing “${s}” for ${k} gives ${v == null ? 'nothing' : text(k, v)}`); }
  // Which controls do nothing
  const dim = k => S.inactive(k, E.get), set = (k, v) => { E.st.model.v[E.byKey[k].id] = v; };
  set('WaveformA', at('WaveformA', 12)); set('PWMRate', 0); ok(!dim('PWA_Amount') && dim('PWMA_Amount'), 'With a manual rate, the pulse width works'); set('PWMRate', 60); ok(dim('PWA_Amount') && !dim('PWMA_Amount'), 'and otherwise the PWM amount');
  set('WaveformA', at('WaveformA', 11)); ok(dim('PWA_Amount') && dim('PWMA_Amount'), 'Neither does with a square wave');
  set('OscFX', 2); set('OscLevelA', 127); set('OscLevelB', 0); E.render(); ok(/Osc 1 modulated by Osc 2: 1.00/.test(w.$('panel-mix').innerText), 'X-Mod says what it does', w.$('panel-mix').innerText);
  const box = k => w.document.querySelector(`[aria-label="${k}"]`).closest('.k, .c');
  set('Unison', 0); E.render(); ok(!box('Detune').hidden && box('Chord').hidden, 'Detune is shown'); set('Unison', 2); E.render(); ok(box('Detune').hidden && !box('Chord').hidden, 'or the chord');
},

async tsysex() {
  let w = await editor(await tsynth({keep: true})), {E, S, M} = w, P = S.params, X = M.x, bad = [];
  const agrees = () => { const a = M.text().split(','), b = E.toFile(E.st.model).trim().split(','); return P.filter(p => +a[p.field] !== +b[p.field]).map(p => [p.key, a[p.field], b[p.field]]); };
  ok(E.midi.sx?.version === 'V3.04' && E.st.patch === 2 && E.st.model.name === M.name && !E.dirty() && /patch 3/.test(w.msg()), 'The current patch is read on connecting', w.msg());
  ok(!agrees().length, 'with its exact values', agrees()); ok(M.sent.every(s => s.d[0] === 0xF0 && [1, 2, 6].includes(s.d[5])), 'changing nothing', M.sent.map(s => s.d));
  ok(await until(() => !w.$('patchList').hidden && w.$('patchList').options.length === 12), 'The patches are listed, without the missing one', w.$('patchList').options.length);
  ok(w.$('patchList').value === '2' && /^12 /.test(w.$('patchList').options[11].textContent) && w.$('bankBox').hidden && w.$('chInBox').hidden, 'by number, without banks');

  // Edits
  await wait(50);
  for (const p of P) { const v = E.val(p) === p.max ? 0 : p.max; E.edit(p, v); E.flush(); await wait(12); const x = E.get('PitchLFOMidiClkSync') && p.key === 'PitchLFORate' ? null : p.values[v]; if (x != null && Math.abs(M.v[p.field] - x) > 1e-4) bad.push([p.key, x, M.v[p.field]]); }
  ok(!bad.length, 'Each edit arrives', bad); ok(M.sent.every(s => s.d[0] === 0xF0), 'by SysEx');
  await wait(300); await E.readPatch(); await wait(20);

  // Synced rates
  E.edit(E.byKey.PitchLFOMidiClkSync, 0); E.flush(); await wait(10); E.edit(E.byKey.PitchLFORate, 90); E.flush(); await wait(300); M.panel(30, 1); await wait(20);
  ok(E.get('PitchLFOMidiClkSync') === 1 && E.textNow(E.byKey.PitchLFORate) === S.tables.LFOTEMPOSTR[E.get('PitchLFORate')], 'A synced rate is a note length', E.textNow(E.byKey.PitchLFORate));
  E.edit(E.byKey.PitchLFORate, 30); E.flush(); await wait(20); ok(Math.abs(M.beats[27] - S.tables.LFOTEMPO[30]) < 1e-4, 'and is sent as one', M.beats[27]);

  // The panel
  await wait(300); M.panel(23, 5000); M.panel(17, 0.5); M.panel(20, -0.5); M.panel(23, 333.25); await wait(30);
  ok(E.textNow(E.byKey.FilterFreq) === '333 Hz' && Math.abs(E.st.model.x[E.byKey.FilterFreq.id] - 333.25) < 1e-6, 'Changes on the synth arrive exactly', E.textNow(E.byKey.FilterFreq));
  ok(!agrees().length, 'and everything agrees', agrees());
  M.emit(0xB0, 20, 5); await wait(10); ok(!agrees().length, 'CCs are ignored');
  E.grab(E.byKey.PWMA_Amount); M.panel(17, 1); M.panel(20, 1); await wait(20); ok(E.get('PWA_Amount') === 127 && E.get('PWMA_Amount') !== 127, 'A held control only holds its own parameter'); E.release(E.byKey.PWMA_Amount); await wait(300);

  // Recalls
  M.goTo(3); ok(await until(() => E.st.patch === 3 && !agrees().length && /as recalled on the synth/.test(w.msg())), 'A recall on the synth is followed', w.msg());
  w.$('next').click(); ok(await until(() => E.st.patch === 5 && !E.st.load), 'Next skips the missing patch', E.st.patch); await until(() => !w.$('prev').disabled); w.$('prev').click(); ok(await until(() => E.st.patch === 3 && !E.st.load), 'and so does Previous', E.st.patch);
  ok(!M.sent.some(s => (s.d[0] & 0xF0) === 0xC0), 'Program Change isn’t used');
  await E.recall('patch', 0, 500); ok(await until(() => /no such/.test(w.msg()) && !E.st.load), 'A patch that isn’t there is reported', w.msg()); ok(E.st.patch === 3, 'and nothing changes', E.st.patch);
  X.stuck = true; await E.recall('patch', 0, 1); ok(await until(() => /didn’t recall/.test(w.msg()) && !E.st.load), 'No recall is reported', w.msg()); X.stuck = false;
  M.patches[2] = M.patches[2].replace(/^[^,]*/, 'Renamed'); M.goTo(2, true); ok(await until(() => w.$('patchList').selectedOptions[0]?.textContent === '3  Renamed'), 'Changes to the list are followed', w.$('patchList').selectedOptions[0]?.textContent);

  // Compare
  const was = M.text(), count = () => M.sent.length; await wait(300);
  E.edit(E.byKey.FilterFreq, 10); E.edit(E.byKey.PitchLFOMidiClkSync, 1 - E.get('PitchLFOMidiClkSync')); E.flush(); await wait(30); M.sent.length = 0;
  ok(E.dirty(), 'It’s edited'); E.compare(); await wait(40); ok(M.text().split(',').filter((_, i) => i !== 7 && i !== 9).join() === was.split(',').filter((_, i) => i !== 7 && i !== 9).join(), 'Compare puts back the exact values', [M.text(), was]); ok(count() === 3, 'sending only what differs', count());
  E.compare(); await wait(40); ok(E.get('FilterFreq') === 10 && Math.abs(M.v[23] - S.tables.FILTERFREQS256[10]) < 1e-4, 'and returns to the edits', M.v[23]);

  // A whole patch
  M.sent.length = 0; const all = await presets(); E.replace(E.fromFile(all[20]).model, 'Test'); ok(await until(() => !w.$('msg').innerText.includes('…') && M.name === all[20].split(',')[0]), 'A patch is sent', M.name);
  ok(M.sent.length === 1 && !agrees().length, 'in one message, exactly', agrees()); const mine = E.toFile(E.st.model); await E.readPatch(); ok(E.toFile(E.st.model).split(',').slice(10).join() === mine.split(',').slice(10).join(), 'and reads back the same');
  X.busy = true; w.$('sendAll').click(); ok(await until(() => /busy/.test(w.msg())), 'A refusal is explained', w.msg());
},

async tsave() {
  const w = await editor(await tsynth()), {E, M} = w, X = M.x;
  const open = async () => { await until(() => !w.$('saveSynth').disabled); w.$('saveSynth').click(); await until(() => w.$('saveSlot').options[0]?.value !== ''); }, slot = v => { w.$('saveSlot').value = v; };
  E.edit(E.byKey.Glide, 77); E.flush(); await wait(20);
  await open(); ok(w.$('saveBank').hidden && w.$('saveSlot').value === '2' && w.$('saveSlot').options.length === 12 && w.$('saveSlot').options[11].textContent === '13  (new patch)', 'Save offers the patch’s own place, and a new one', w.$('saveSlot').innerText);
  slot(12); w.$('saveName').value = 'New, one'; w.$('saveYes').click(); ok(await until(() => /^New  one,/.test(M.patches[12] || '') && !E.dirty() && /as patch 13/.test(w.msg())), 'A new patch is saved', [w.msg(), M.patches[12]?.slice(0, 20)]);
  ok(+M.patches[12].split(',')[11] === +E.byKey.Glide.values[77].toFixed(5), 'with the edits'); ok(await until(() => w.$('patchList').value === '12'), 'and is listed');
  const old = M.patches[1]; await open(); slot(1); w.$('saveYes').click(); ok(await until(() => w.$('ask').open && /patch 2 is/.test(w.$('ask').innerText)), 'Replacing one asks first', w.$('ask').innerText); await w.yes('no'); ok(M.patches[1] === old, 'and can be stopped'); w.$('saveNo').click();
  for (const [k, v, text] of [['card', false, /no SD card/], ['busy', true, /busy/], ['fail', true, /couldn’t write/]]) {
    E.edit(E.byKey.Glide, E.get('Glide') - 9); E.flush(); await wait(20); await open(); slot(13); X[k] = v; w.$('saveYes').click();
    ok(await until(() => text.test(w.msg()) && /wasn’t saved/.test(w.msg())) && E.dirty() && !M.patches[13], `Failure is explained: ${k}`, w.msg()); X[k] = !v;
  }
},

async others() {
  // Old firmware, or none that answers
  let w = await editor(await tsynth({keep: true}, m => { m.x.silent = true; m.x.hello = false; }));
  ok(/needs firmware V3\.04/.test(w.msg()) && w.document.querySelector('#msg a')?.getAttribute('href') === '/flash/?synth=tsynth', 'TSynth firmware that’s too old is explained, with a link to update it', w.msg());
  ok(w.$('sendAll').disabled && w.$('next').disabled && w.$('saveSynth').disabled && !w.$('open').disabled && /needs V3\.04/.test(w.$('connText').textContent), 'Only files work', w.$('connText').textContent);
  w.M.sent.length = 0; w.E.replace(w.E.initPatch(), 'Init'); w.E.edit(w.E.byKey.Glide, 5); w.E.flush(); await wait(20); ok(!w.M.sent.length && /V3\.04/.test(w.msg()), 'and nothing is sent', w.msg());
  w = await editor(await tsynth({}, m => { m.denySysex = true; })); ok(/didn’t allow SysEx/.test(w.msg()), 'No SysEx permission is explained', w.msg());

  // The wrong editor
  w = await editor({id: 'tsynth'}); ok(/Momentum is connected, not TSynth/.test(w.msg()) && w.document.querySelector('#msg a')?.getAttribute('href') === '?synth=momentum', 'Another synth is noticed, and its editor offered', w.msg());
  w = await editor({id: 'momentum', mock: mockTSynth, setup(m) { m.inp.name = m.out.name = 'Momentum TSynth'; for (let i = 1; i < 50; i++) m.v[i] = 0; }});
  ok(/running TSynth, which has an editor/.test(w.msg()) && !w.E.midi.sx, 'Another firmware with a port name that fits is too', w.msg());

  // Choosing
  ok([...w.$('which').options].map(o => o.value).join() === 'momentum,tsynth' && w.$('which').value === 'momentum', 'The top bar has the other editors');
  localStorage.clear(); w = await editor({id: null, offline: true}); await wait(100);
  ok(!w.$('choose').hidden && w.document.querySelector('main').hidden && w.$('cards').children.length === 2, 'Without a synth in the address there’s a choice', w.$('choose').innerText);
  ok([...w.$('cards').children].map(a => a.getAttribute('href')).join() === '?synth=momentum,?synth=tsynth', 'with a link to each');
  w = await editor({id: 'nonsense', offline: true}); ok(!w.$('choose').hidden, 'One that doesn’t exist gives the choice too');
},
});
