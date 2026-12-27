'use strict';
// Everything specific to TSynth, for ../index.html. Checked against the firmware's source by ../test-tsynth.js
//
// TSynth's patches hold values, such as 282.00 for a cutoff in Hz, not control positions. Many patches have
// values between the positions of the controls. Those are kept as they are (x in the model) until the
// control is moved, so opening and saving a patch doesn't change it.
const SYNTH = (() => {
  // Copied by script from Constants.cpp
  const T = {
    FILTERFREQS256: [20,21,22,23,24,26,27,28,29,31,32,33,34,35,36,38,39,40,41,43,44,46,47,49,50,52,53,55,57,59,61,63,65,68,70,73,76,78,81,84,87,91,94,98,102,106,110,114,119,123,128,133,138,144,149,155,161,167,174,181,187,195,202,210,218,226,234,243,252,261,271,281,291,301,312,323,334,346,358,370,383,395,409,422,436,451,465,480,496,512,528,544,561,578,596,614,633,652,671,691,711,732,753,774,796,818,841,865,888,913,937,962,988,1014,1041,1068,1096,1124,1152,1182,1211,1242,1272,1304,1335,1368,1401,1434,1468,1503,1538,1574,1610,1647,1684,1722,1761,1800,1840,1881,1922,1964,2006,2049,2093,2137,2182,2227,2274,2320,2368,2416,2465,2515,2565,2616,2668,2720,2773,2827,2881,2936,2992,3049,3106,3164,3223,3283,3343,3404,3466,3529,3592,3656,3721,3787,3853,3921,3989,4058,4127,4198,4269,4341,4414,4488,4563,4638,4715,4792,4870,4949,5029,5109,5191,5273,5357,5441,5526,5612,5699,5787,5876,5965,6056,6147,6240,6333,6427,6523,6619,6716,6814,6913,7013,7114,7216,7319,7424,7529,7635,7742,7850,7959,8069,8180,8292,8405,8519,8634,8751,8868,8986,9106,9226,9348,9471,9594,9719,9845,9972,10100,10230,10360,10491,10624,10758,10893,11029,11166,11304,11443,11584,11726,11869,12000],
    POWER: [0,9e-05,.0003,.0006,.001,.0016,.0022,.003,.004,.005,.0062,.0075,.0089,.0105,.0122,.014,.016,.018,.02,.022,.025,.027,.03,.033,.036,.039,.042,.045,.049,.052,.056,.06,.063,.068,.072,.076,.08,.085,.09,.094,.099,.104,.109,.115,.12,.126,.131,.137,.143,.149,.155,.161,.168,.174,.181,.188,.194,.201,.209,.216,.223,.231,.238,.246,.254,.262,.27,.278,.287,.295,.304,.313,.321,.33,.34,.349,.358,.368,.377,.387,.397,.407,.417,.427,.437,.448,.459,.469,.48,.491,.502,.513,.525,.536,.548,.56,.571,.583,.595,.608,.62,.632,.645,.658,.671,.684,.697,.71,.723,.737,.75,.764,.778,.792,.806,.82,.834,.849,.863,.878,.893,.908,.923,.938,.953,.969,.984,1],
    ENVTIMES: [1,2,4,6,9,14,20,26,33,41,49,58,67,78,89,99,111,124,136,150,164,178,192,209,224,241,258,276,295,314,333,353,374,395,418,440,464,489,513,539,565,592,621,650,680,710,742,774,808,843,878,915,952,991,1031,1073,1114,1158,1202,1250,1297,1346,1396,1448,1502,1558,1614,1676,1735,1794,1864,1923,1994,2065,2136,2207,2289,2360,2443,2525,2620,2702,2797,2891,2985,3092,3186,3292,3410,3516,3634,3752,3882,4012,4142,4272,4413,4567,4708,4862,5027,5180,5357,5522,5699,5888,6077,6278,6478,6691,6903,7127,7351,7587,7835,8083,8343,8614,8885,9169,9464,9770,10077,10408,10738,11080,11434,11700],
    LFOTEMPO: [8,8,8,8,8,8,8,8,6,6,6,6,6,6,6,6,4,4,4,4,4,4,4,4,3,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2,1.5,1.5,1.5,1.5,1.5,1.5,1.5,1.5,1,1,1,1,1,1,1,1,.75,.75,.75,.75,.75,.75,.75,.75,.5,.5,.5,.5,.5,.5,.5,.5,.333,.333,.333,.333,.333,.333,.333,.333,.25,.25,.25,.25,.25,.25,.25,.25,.167,.167,.167,.167,.167,.167,.167,.167,.125,.125,.125,.125,.125,.125,.125,.125,.083,.083,.083,.083,.083,.083,.083,.083,.063,.063,.063,.063,.063,.063,.063,.063,.047,.047,.047,.047,.047,.047,.047,.047],
    LINEAR: [0,.008,.016,.024,.031,.039,.047,.055,.063,.071,.079,.087,.094,.102,.11,.118,.126,.134,.142,.15,.157,.165,.173,.181,.189,.197,.205,.213,.22,.228,.236,.244,.252,.26,.268,.276,.283,.291,.299,.307,.315,.323,.331,.339,.346,.354,.362,.37,.378,.386,.394,.402,.409,.417,.425,.433,.441,.449,.457,.465,.472,.48,.488,.496,.504,.512,.52,.528,.535,.543,.551,.559,.567,.575,.583,.591,.598,.606,.614,.622,.63,.638,.646,.654,.661,.669,.677,.685,.693,.701,.709,.717,.724,.732,.74,.748,.756,.764,.772,.78,.787,.795,.803,.811,.819,.827,.835,.843,.85,.858,.866,.874,.882,.89,.898,.906,.913,.921,.929,.937,.945,.953,.961,.969,.976,.984,.992,1],
    LINEARCENTREZERO: [-1,-.98,-.97,-.95,-.93,-.92,-.9,-.88,-.87,-.85,-.83,-.82,-.8,-.78,-.77,-.75,-.73,-.72,-.7,-.68,-.67,-.65,-.63,-.62,-.6,-.58,-.57,-.55,-.53,-.52,-.5,-.48,-.47,-.45,-.43,-.42,-.4,-.38,-.37,-.35,-.33,-.32,-.3,-.28,-.27,-.25,-.23,-.22,-.2,-.18,-.17,-.15,-.13,-.12,-.1,-.08,-.07,-.05,-.03,-.02,-.01,0,0,0,0,0,0,.01,.02,.03,.05,.07,.08,.1,.12,.13,.15,.17,.18,.2,.22,.23,.25,.27,.28,.3,.32,.33,.35,.37,.38,.4,.42,.43,.45,.47,.48,.5,.52,.53,.55,.57,.58,.6,.62,.63,.65,.67,.68,.7,.72,.73,.75,.77,.78,.8,.82,.83,.85,.87,.88,.9,.92,.93,.95,.97,.98,1],
    LINEAR_FILTERMIXER: [0,.009,.017,.026,.035,.043,.052,.061,.07,.078,.087,.096,.104,.113,.122,.13,.139,.148,.157,.165,.174,.183,.191,.2,.209,.217,.226,.235,.243,.252,.261,.27,.278,.287,.296,.304,.313,.322,.33,.339,.348,.357,.365,.374,.383,.391,.4,.409,.417,.426,.435,.443,.452,.461,.47,.478,.487,.496,.504,.513,.522,.53,.539,.548,.557,.565,.574,.583,.591,.6,.609,.617,.626,.635,.643,.652,.661,.67,.678,.687,.696,.704,.713,.722,.73,.739,.748,.757,.765,.774,.783,.791,.8,.809,.817,.826,.835,.843,.852,.861,.87,.878,.887,.896,.904,.913,.922,.93,.939,.948,.957,.965,.974,.983,.991,1,1.083,1.167,1.25,1.333,1.417,1.5,1.583,1.667,1.75,1.833,1.917,-99],
    PWMRATE: [-10,-10,-5,-5,-5,-5,-5,.02,.03,.05,.062,.075,.089,.105,.122,.14,.16,.18,.2,.22,.25,.27,.3,.33,.36,.39,.42,.45,.49,.52,.56,.6,.63,.68,.72,.76,.8,.85,.9,.94,.99,1.04,1.09,1.15,1.2,1.26,1.31,1.37,1.43,1.49,1.55,1.61,1.68,1.74,1.81,1.88,1.94,2.01,2.09,2.16,2.23,2.31,2.38,2.46,2.54,2.62,2.7,2.78,2.87,2.95,3.04,3.13,3.21,3.3,3.4,3.49,3.58,3.68,3.77,3.87,3.97,4.07,4.17,4.27,4.37,4.48,4.59,4.69,4.8,4.91,5.02,5.13,5.25,5.36,5.48,5.6,5.71,5.83,5.95,6.08,6.2,6.32,6.45,6.58,6.71,6.84,6.97,7.1,7.23,7.37,7.5,7.64,7.78,7.92,8.06,8.2,8.34,8.49,8.63,8.78,8.93,9.08,9.23,9.38,9.53,9.69,9.84,10],
    ENSEMBLE_LFO: [2,2.1,2.3,2.4,2.6,2.7,2.9,3,3.1,3.3,3.4,3.6,3.7,3.8,4,4.1,4.3,4.4,4.6,4.7,4.8,5,5.1,5.3,5.4,5.6,5.7,5.8,6,6.1,6.3,6.4,6.5,6.7,6.8,7,7.1,7.3,7.4,7.5,7.7,7.8,8,8.1,8.2,8.4,8.5,8.7,8.8,9,9.1,9.2,9.4,9.5,9.7,9.8,10,10.1,10.2,10.4,10.5,10.7,10.8,10.9,11.1,11.2,11.4,11.5,11.7,11.8,11.9,12.1,12.2,12.4,12.5,12.7,12.8,12.9,13.1,13.2,13.4,13.5,13.6,13.8,13.9,14.1,14.2,14.4,14.5,14.6,14.8,14.9,15.1,15.2,15.3,15.5,15.6,15.8,15.9,16.1,16.2,16.3,16.5,16.6,16.8,16.9,17.1,17.2,17.3,17.5,17.6,17.8,17.9,18,18.2,18.3,18.5,18.6,18.8,18.9,19,19.2,19.3,19.5,19.6,19.8,19.9,20],
    LFOTEMPOSTR: ["1/32","1/32","1/32","1/32","1/32","1/32","1/32","1/32","3/64","3/64","3/64","3/64","3/64","3/64","3/64","3/64","1/16","1/16","1/16","1/16","1/16","1/16","1/16","1/16","3/32","3/32","3/32","3/32","3/32","3/32","3/32","3/32","1/8","1/8","1/8","1/8","1/8","1/8","1/8","1/8","3/16","3/16","3/16","3/16","3/16","3/16","3/16","3/16","1/4","1/4","1/4","1/4","1/4","1/4","1/4","1/4","3/8","3/8","3/8","3/8","3/8","3/8","3/8","3/8","1/2","1/2","1/2","1/2","1/2","1/2","1/2","1/2","3/4","3/4","3/4","3/4","3/4","3/4","3/4","3/4","1","1","1","1","1","1","1","1","3/2","3/2","3/2","3/2","3/2","3/2","3/2","3/2","2","2","2","2","2","2","2","2","3","3","3","3","3","3","3","3","4","4","4","4","4","4","4","4","6","6","6","6","6","6","6","6"],
  };
  const num = x => +(+x).toFixed(5);
  // The value at each position of a control. As the panel's, except for pitch and key tracking, which have
  // every value the synth takes
  const TABLES = {
    lin: T.LINEAR, bi: T.LINEARCENTREZERO, noise: T.LINEARCENTREZERO, pow: T.POWER, glide: T.POWER, env: T.ENVTIMES,
    detune: T.POWER.map(p => num(1 - 0.06 * p)), // MAXDETUNE
    res: T.POWER.map(p => num(14.29 * p + 0.71)),
    cutoff: T.FILTERFREQS256, ftype: T.LINEAR_FILTERMIXER, pwm: T.PWMRATE, ens: T.ENSEMBLE_LFO,
    lfoP: T.POWER.map(p => num(40 * p)), lfoF: T.POWER.map(p => num(40 * p)), // LFOMAXRATE
    pitch: Array.from({length: 49}, (_, i) => i - 24),
    track: Array.from({length: 101}, (_, i) => i / 100),
    chord: Array.from({length: 128}, (_, i) => i),
  };

  // Choices: [value, name]. Those after null aren't on the panel, but some patches have them
  const ONOFF = [[0, 'Off'], [1, 'On']], EVERY = [[6, 'Ramp'], [0, 'Sine'], [1, 'Sawtooth, not band-limited'], [2, 'Square, not band-limited'], [10, 'Ramp, band-limited'], [5, 'Pulse'], [4, 'Arbitrary']];
  const wave = (second, other) => [[19, 'Off'], second, [11, 'Square'], [9, 'Sawtooth'], [12, 'Pulse'], [8, 'Variable Triangle'], [103, 'Parabolic'], [104, 'Harmonic'], null, other, ...EVERY];
  const TRIANGLE = [3, 'Triangle'], HOLD = [7, 'Sample & Hold'];
  const LISTS = {
    onoff: ONOFF, waveA: wave(TRIANGLE, HOLD), waveB: wave(HOLD, TRIANGLE),
    waveL: [[0, 'Sine'], TRIANGLE, [6, 'Ramp'], [1, 'Sawtooth'], [2, 'Square'], HOLD],
    unison: [[0, 'Off'], [1, 'Dynamic'], [2, 'Chord']],
    oscfx: [[0, 'Off'], [1, 'XOR'], [2, 'X-Mod']],
    velocity: [[0, 'Off'], [1, 'Linear'], [2, 'Curve up'], [3, 'Curve flat 1'], [4, 'Curve flat 2']],
    mono: [[0, 'Off'], [1, 'Last'], [2, 'First'], [3, 'Highest'], [4, 'Lowest']],
  };

  // [field in a patch file, which is also the SysEx ID, key, name, short label, CC, default position, values, decimal places in a file]
  const params = [
    [1, 'OscLevelA', 'Osc 1 Level', 'Osc 1', 20, 127, 'lin', 2],
    [2, 'OscLevelB', 'Osc 2 Level', 'Osc 2', 21, 127, 'lin', 2],
    [3, 'NoiseLevel', 'Noise', 'Noise', 23, 63, 'noise', 2],
    [4, 'Unison', 'Unison', 'Unison', 126, 0, 'unison', 0],
    [5, 'OscFX', 'Osc FX', 'Osc FX', 24, 0, 'oscfx', 0],
    [6, 'Detune', 'Detune', 'Detune', 94, 20, 'detune', 5],
    [10, 'KeyTracking', 'Key Tracking', 'Key Track', 89, 50, 'track', 2],
    [11, 'Glide', 'Glide Time', 'Glide', 5, 0, 'glide', 5],
    [12, 'PitchA', 'Osc 1 Pitch', 'Pitch', 26, 24, 'pitch', 0],
    [13, 'PitchB', 'Osc 2 Pitch', 'Pitch', 27, 24, 'pitch', 0],
    [14, 'WaveformA', 'Osc 1 Waveform', 'Waveform', 14, 3, 'waveA', 0],
    [15, 'WaveformB', 'Osc 2 Waveform', 'Waveform', 15, 3, 'waveB', 0],
    [17, 'PWMA_Amount', 'Osc 1 PWM Amount', 'PWM Amt', 85, 63, 'lin', 2],
    [18, 'PWMB_Amount', 'Osc 2 PWM Amount', 'PWM Amt', 86, 63, 'lin', 2],
    [19, 'PWMRate', 'PWM Rate', 'PWM Rate', 87, 16, 'pwm', 2],
    [20, 'PWA_Amount', 'Osc 1 Pulse Width', 'Pulse W.', 85, 63, 'bi', 2],
    [21, 'PWB_Amount', 'Osc 2 Pulse Width', 'Pulse W.', 86, 63, 'bi', 2],
    [22, 'FilterRes', 'Resonance', 'Res', 71, 0, 'res', 2],
    [23, 'FilterFreq', 'Cutoff', 'Cutoff', 74, 255, 'cutoff', 2],
    [24, 'FilterMixer', 'Filter Type', 'Type', 19, 0, 'ftype', 2],
    [25, 'FilterEnv', 'Filter Env Amount', 'Env Amt', 16, 63, 'bi', 2],
    [26, 'PitchLFOAmt', 'Pitch LFO Amount', 'LFO Amt', 3, 0, 'pow', 5],
    [27, 'PitchLFORate', 'Pitch LFO Rate', 'LFO Rate', 102, 40, 'lfoP', 5],
    [28, 'PitchLFOWaveform', 'Pitch LFO Waveform', 'LFO Waveform', 103, 0, 'waveL', 0],
    [29, 'PitchLFORetrig', 'Pitch LFO Retrig', 'LFO Retrig', 30, 0, 'onoff', 0],
    [30, 'PitchLFOMidiClkSync', 'Pitch LFO Sync', 'LFO Sync', 105, 0, 'onoff', 0],
    [31, 'FilterLFORate', 'Filter LFO Rate', 'Rate', 76, 40, 'lfoF', 5],
    [32, 'FilterLFORetrig', 'Filter LFO Retrig', 'Retrig', 31, 0, 'onoff', 0],
    [33, 'FilterLFOMidiClkSync', 'Filter LFO Sync', 'Sync', 104, 0, 'onoff', 0],
    [34, 'FilterLfoAmt', 'Filter LFO Amount', 'Amount', 77, 0, 'lin', 2],
    [35, 'FilterLFOWaveform', 'Filter LFO Waveform', 'Waveform', 90, 0, 'waveL', 0],
    [36, 'FilterAttack', 'Filter Attack', 'Attack', 80, 0, 'env', 2],
    [37, 'FilterDecay', 'Filter Decay', 'Decay', 81, 20, 'env', 2],
    [38, 'FilterSustain', 'Filter Sustain', 'Sustain', 82, 80, 'lin', 2],
    [39, 'FilterRelease', 'Filter Release', 'Release', 83, 25, 'env', 2],
    [40, 'Attack', 'Amp Attack', 'Attack', 73, 0, 'env', 2],
    [41, 'Decay', 'Amp Decay', 'Decay', 75, 20, 'env', 2],
    [42, 'Sustain', 'Amp Sustain', 'Sustain', 79, 80, 'lin', 2],
    [43, 'Release', 'Amp Release', 'Release', 72, 25, 'env', 2],
    [44, 'EffectAmt', 'Ensemble Rate', 'Rate', 91, 8, 'ens', 2],
    [45, 'EffectMix', 'Ensemble Mix', 'Mix', 93, 0, 'lin', 2],
    [46, 'PitchEnv', 'Pitch Env Amount', 'Env Amt', 28, 63, 'bi', 2],
    [47, 'VelocitySensitivity', 'Velocity', 'Velocity', null, 0, 'velocity', 0],
    [48, 'ChordDetune', 'Chord', 'Chord', 94, 0, 'chord', 0],
    [49, 'MonophonicMode', 'Mono Mode', 'Mono', null, 0, 'mono', 0],
  ].map(([field, key, name, short, cc, def, kind, places], id) => {
    const p = {id, field, key, name, short, cc, def, kind, places, fallback: def, recall: false};
    if (LISTS[kind]) {
      const list = LISTS[kind].filter(Boolean), end = LISTS[kind].indexOf(null);
      return {...p, max: list.length - 1, values: list.map(e => e[0]), disp: list.map(e => e[1]), shown: end < 0 ? list.length : end};
    }
    return {...p, max: TABLES[kind].length - 1, values: TABLES[kind], disp: kind, mid: kind === 'pitch' ? 24 : undefined};
  });
  const byKey = Object.fromEntries(params.map(p => [p.key, p]));
  const syncOf = {PitchLFORate: 'PitchLFOMidiClkSync', FilterLFORate: 'FilterLFOMidiClkSync'};
  const synced = (p, get) => !!syncOf[p.key] && get(syncOf[p.key]) === 1;

  // Text for a value, as on the synth's screen
  const ms = x => x < 1000 ? Math.trunc(x + 1e-6) + ' ms' : (x / 1000).toFixed(2) + ' s'; // milliToString()
  function filterType(m) { // updateFilterMixer()
    if (m === -99 || m >= 2) return 'Band Pass';
    if (m > 1) { const b = Math.trunc(100 * (m - 1) + 0.5); return `High ${100 - b} - ${b} Band`; }
    if (m === 0) return 'Low Pass';
    if (m === 1) return 'High Pass';
    const h = Math.trunc(Math.fround(100 * Math.fround(m)));
    return `Low ${100 - h} - ${h} High`;
  }
  const text = {
    lin: x => x.toFixed(2), bi: x => x.toFixed(2), track: x => x.toFixed(2), res: x => x.toFixed(2), pow: x => x.toFixed(3),
    noise: x => x ? (x > 0 ? 'Pink ' : 'White ') + Math.abs(x).toFixed(2) : 'Off',
    detune: x => ((1 - x) * 100).toFixed(2) + '%',
    glide: x => ms(5000 * x), env: ms, // GLIDEFACTOR
    pitch: x => (x > 0 ? '+' : '') + x,
    cutoff: x => Math.trunc(x) + ' Hz',
    ftype: filterType,
    pwm: x => x === -10 ? 'Manual' : x === -5 ? 'Filter Env' : (2 * x).toFixed(2) + ' Hz',
    lfoP: x => x.toFixed(2) + ' Hz', lfoF: x => x.toFixed(2) + ' Hz', ens: x => x.toFixed(2) + ' Hz',
  };
  const display = Object.fromEntries(Object.keys(text).map(k => [k, v => text[k](TABLES[k][v])]));
  for (const key in syncOf) display[byKey[key].kind] = (v, get) => synced(byKey[key], get) ? T.LFOTEMPOSTR[v] : text[byKey[key].kind](byKey[key].values[v]);
  const exactText = (p, x, get) => synced(p, get) ? display[p.kind](nearest(p.values, x), get) : text[p.kind] ? text[p.kind](x) : String(x);

  // The position nearest to a value, in the middle if there are several with the same one
  function nearest(table, x) {
    let best = Infinity, from = 0, to = 0;
    table.forEach((t, i) => {
      const d = Math.abs(t - x);
      if (d < best - 1e-9) { best = d; from = to = i; } else if (Math.abs(d - best) <= 1e-9 && i === to + 1) to = i;
    });
    return from + to >> 1;
  }
  const inFile = (p, x) => x.toFixed(p.places);
  // A value as a position, and the value itself if it's between positions
  function place(p, x) {
    const v = Array.isArray(p.disp) ? Math.max(p.values.indexOf(x), 0) : nearest(p.values, x);
    return {v, x: inFile(p, p.values[v]) === inFile(p, x) ? null : x};
  }
  // What the firmware accepts: SysEx.h
  const LIMITS = {res: [0.7, 15], cutoff: [20, 12000], ftype: [0, 2], pwm: [0, 20], lfoP: [0, 1000], lfoF: [0, 1000], env: [0, 20000], ens: [0, 20], detune: [0, 1]};
  function allowed(p, x) {
    if (p.values.includes(x)) return x;
    if (Array.isArray(p.disp)) return p.values[p.def];
    const [lo, hi] = LIMITS[p.kind] || [Math.min(...p.values), Math.max(...p.values)];
    if (p.kind === 'pitch' || p.kind === 'chord') x = Math.trunc(x);
    return Math.min(hi, Math.max(lo, x));
  }

  // A patch file: one line of values with commas between them. The synth sends and takes patches as the same text
  const FIELDS = 52, chars = s => [...s].map(c => c.charCodeAt(0));
  function read(line) {
    const f = line.split(/\r?\n/)[0].split(',');
    if (f.length < 50 || f.length > FIELDS || f.slice(1).some(x => x.trim() === '' || !Number.isFinite(+x))) throw new Error('Not a patch');
    const model = {name: f[0], v: [], x: [], tempo: [f[7], f[8], f[9]], source: f[16]}, fixed = [], isSynced = key => +f[byKey[syncOf[key]].field] > 0;
    for (const p of params) {
      const x = +f[p.field], ok = allowed(p, x);
      if (ok !== x) fixed.push(p.name);
      if (syncOf[p.key] && isSynced(p.key)) { model.v.push(nearest(T.LFOTEMPO, +f[7] > 0 ? x / f[7] : +f[9])); model.x.push(null); } // As setCurrentPatchData()
      else { const a = place(p, ok); model.v.push(a.v); model.x.push(a.x); }
    }
    return {model, missing: [], fixed};
  }
  function write(m) {
    const f = Array(FIELDS).fill('0.00'), get = key => m.v[byKey[key].id] ?? byKey[key].def, tempo = m.tempo || ['2.00', '500', '1.00'];
    f[0] = m.name;
    [f[7], f[8], f[9]] = tempo;
    if (!(+f[7] > 0)) f[7] = '2.00';
    for (const p of params) {
      const v = get(p.key);
      f[p.field] = synced(p, get) ? (f[7] * T.LFOTEMPO[v]).toFixed(p.places) : inFile(p, m.x[p.id] ?? p.values[v]);
    }
    f[16] = +f[19] === -5 ? '1' : +f[19] === -10 ? m.source || '0' : '0'; // PWM source. The rate decides it, except when it's Manual, which uses neither
    return f.join(',');
  }

  const wire = {
    hello: d => ({protocol: d[0], count: d[1], card: !!d[4], version: String.fromCharCode(...d.slice(5))}),
    patch(d) { try { return read(String.fromCharCode(...d)).model; } catch { return null; } },
    change(d) {
      const p = params.find(p => p.field === d[0]), s = String.fromCharCode(...d.slice(1));
      if (!p) return null;
      return s[0] === 'x' ? {p, v: nearest(T.LFOTEMPO, +s.slice(1)), x: null} : {p, ...place(p, +s)};
    },
    name: d => String.fromCharCode(...d),
    set: (p, v, x, get) => [p.field, ...chars(synced(p, get) ? 'x' + T.LFOTEMPO[v] : String(num(x ?? p.values[v])))],
    load: m => chars(write(m)),
    text: chars,
  };

  // Controls that do nothing with the other settings as they are (get gives null if not known)
  const pulse = w => w == null || w === 4 || w === 5; // Pulse or Variable Triangle
  function inactive(key, get) {
    const rate = get('PWMRate'), manual = rate == null ? null : T.PWMRATE[rate] === -10;
    if (key === 'PWMRate') return !pulse(get('WaveformA')) && !pulse(get('WaveformB'));
    const m = /^PW(M?)([AB])_Amount$/.exec(key);
    if (!m) return false;
    return !pulse(get('Waveform' + m[2])) || (manual != null && manual === !!m[1]);
  }
  const xmod = get => get('OscFX') === 2;
  const env = (id, a, d, s, r) => ({env: id, a, d, s, r});
  const chords = ['Major', 'Minor', 'Diminished', 'Augmented', 'Sus 2nd', 'Sus 4th', '7th Sus 2nd', '7th Sus 4th', '6th', '7th', '9th',
    'Major 7th', 'Major 9th', 'Major 11th', 'Minor 6th', 'Minor 7th', 'Minor 9th', 'Minor 11th', 'All 12'];

  return {
    name: 'TSynth',
    page: 'TSynth', // On the website
    wordmark: '<g fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M8 132H168M88 132V219M358 132H220Q198 132 198 153T220 175H336Q358 175 358 197T336 219H198M388 132V150Q388 176 414 176H522Q548 176 548 150V132M468 176V219M578 219V132L738 219V132M768 132H928M848 132V219M958 132V219M1118 132V219M958 176H1118"/></g>',
    banks: 0, patches: 999, nameLength: 18, // recallPatchData() can't read a longer name
    notInNames: /[^\x20-\x2B\x2D-\x7E]/g, // A comma would end the name
    bankCC: 32, panicCC: 123,
    params, display, exactText, inactive, tables: T,
    ranges: {chord: chords.map((name, i) => ({lo: i * 7, hi: Math.min(i * 7 + 6, 127), name}))},
    global: {id: 'vol', key: 'Volume', name: 'Volume', short: 'Volume', cc: 7, max: 127, def: 63, disp: 'lin'},
    // One knob for two parameters: which one depends on the value of another
    shared: {cc: 94, by: 'Unison', special: 2, whenSpecial: 'ChordDetune', otherwise: 'Detune', away: 0},

    sysexFrom: 'V3.04', // The first firmware with SysEx
    needsSx: true, recallSx: true,
    exact: [], wide: {}, wire, unitOf: syncOf,
    file: {read, write: m => write(m) + '\r\n', ext: '.txt', type: 'text/plain'},
    fileHint: 'Patches are the numbered files on the SD card.',

    label: (p, get) => !xmod(get) ? p.short : p.key === 'OscLevelA' ? 'X-Mod 1' : p.key === 'OscLevelB' ? 'X-Mod 2' : p.short,
    // The louder oscillator is heard, and the other modulates it by 1 - its level: applyOscLevels()
    hints: {mix(get) {
      const a = get('OscLevelA'), b = get('OscLevelB');
      if (!xmod(get) || a == null || b == null) return '';
      const one = a >= b;
      return `Osc ${one ? 1 : 2} modulated by Osc ${one ? 2 : 1}: ${(1 - T.LINEAR[one ? b : a]).toFixed(2)}`;
    }},

    // Rows of panels: see synths/momentum.js
    columns: ['1fr 1fr .5fr 1.25fr 1.1fr', '1.2fr 1.15fr .7fr 1.15fr .85fr .6fr'],
    rows: [
      [['osc1', 'Osc 1', [['WaveformA'], {knobs: ['PitchA', 'PWMA_Amount', 'PWA_Amount']}]],
       ['osc2', 'Osc 2', [['WaveformB'], {knobs: ['PitchB', 'PWMB_Amount', 'PWB_Amount']}]],
       ['pwm', 'PWM', [{knobs: ['PWMRate']}]],
       ['mix', 'Mixer', [['OscFX'], ['Unison'], {knobs: ['OscLevelA', 'OscLevelB', 'NoiseLevel', 'Detune', 'ChordDetune'], n: 4}]],
       ['pmod', 'Pitch Mod', [['PitchLFOWaveform'], ['PitchLFORetrig', 'PitchLFOMidiClkSync'], {knobs: ['PitchLFOAmt', 'PitchLFORate', 'PitchEnv']}]]],
      [['filt', 'Filter', [{knobs: ['big:FilterFreq', 'FilterRes', 'two:FilterMixer', 'FilterEnv', 'two:KeyTracking'], n: 5}]],
       ['fenv', 'Filter Env', [env('fenv', 'FilterAttack', 'FilterDecay', 'FilterSustain', 'FilterRelease'),
         {knobs: ['FilterAttack', 'FilterDecay', 'FilterSustain', 'FilterRelease']}]],
       ['flfo', 'Filter LFO', [['FilterLFOWaveform'], ['FilterLFORetrig', 'FilterLFOMidiClkSync'], {knobs: ['FilterLfoAmt', 'FilterLFORate']}]],
       ['aenv', 'Amp Env', [env('aenv', 'Attack', 'Decay', 'Sustain', 'Release'), {knobs: ['Attack', 'Decay', 'Sustain', 'Release']}]],
       ['voice', 'Voice', [['MonophonicMode'], ['VelocitySensitivity'], {knobs: ['Glide']}]],
       ['ens', 'Ensemble', [{knobs: ['EffectAmt', 'EffectMix']}]]],
    ],

    help: `<p>Works with TSynth firmware V3.04 and later. <a href="/flash/?synth=tsynth" target="_blank" rel="noopener">Update TSynth from your browser</a> if it has an older one.</p>
      <h3>Set up the synth</h3>
      <ul><li>Connect TSynth's USB port to this computer, then press Connect and allow MIDI.</li>
      <li>Patches and settings work whatever the MIDI channel. For the keyboard, volume and Panic here, TSynth's <b>MIDI In Ch.</b> setting must be All, or the channel in “Send ch.” here.</li></ul>
      <h3>Reading a patch</h3>
      <p>Choosing a patch recalls it on the synth, as Reload does. That discards unsaved edits on the synth, so the editor asks first if anything has changed.
      Turning a knob on TSynth moves it here too.</p>
      <p>Pitch bend range, mod wheel depth, and the envelope and glide shapes are settings of the synth, not of a patch, so they aren't here.</p>
      <h3>Controls that work together</h3>
      <ul><li><b>PWM Rate</b> also chooses what sets the pulse width: at the bottom it's Manual, so the Pulse W. knobs set it. Just above that it's the filter envelope, and from there up it's the PWM LFO, both by PWM Amt.</li>
      <li><b>Detune</b> becomes the choice of chord when Unison is set to Chord.</li>
      <li>In <b>X-Mod</b> the louder oscillator is heard, and turning the other one down modulates it more.</li></ul>
      <h3>Saving</h3>
      <p>Edits are heard straight away but aren't stored. To keep a patch on the synth, use Save to synth and choose a place for it. TSynth's screen has room for a name of about 12 letters.</p>
      <p>Save file doesn't store anything on the synth. It downloads a file to this computer, in the format used on the SD card. To get it back into the synth, open it here, then save it to the synth.</p>
      <h3>If something goes wrong</h3>
      <ul><li>If TSynth is connected but doesn't answer, close other MIDI programs, then restart the browser and the synth.</li>
      <li>If the synth was unplugged or restarted and the editor doesn't pick it up again, reload this page. That clears the patch here, so save it to a file first.</li></ul>`,
  };
})();
