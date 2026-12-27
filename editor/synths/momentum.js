'use strict';
// Everything specific to Momentum, for ../index.html. Checked against the firmware's source by ../test.html
const SYNTH = (() => {
  // Copied by script from Constants.cpp and HarmonicWaves.cpp
  const T = {
    FILTERFREQS256: [20,21,22,23,24,26,27,28,29,31,32,33,34,35,36,38,39,40,41,43,44,46,47,49,50,52,53,55,57,59,61,63,65,68,70,73,76,78,81,84,87,91,94,98,102,106,110,114,119,123,128,133,138,144,149,155,161,167,174,181,187,195,202,210,218,226,234,243,252,261,271,281,291,301,312,323,334,346,358,370,383,395,409,422,436,451,465,480,496,512,528,544,561,578,596,614,633,652,671,691,711,732,753,774,796,818,841,865,888,913,937,962,988,1014,1041,1068,1096,1124,1152,1182,1211,1242,1272,1304,1335,1368,1401,1434,1468,1503,1538,1574,1610,1647,1684,1722,1761,1800,1840,1881,1922,1964,2006,2049,2093,2137,2182,2227,2274,2320,2368,2416,2465,2515,2565,2616,2668,2720,2773,2827,2881,2936,2992,3049,3106,3164,3223,3283,3343,3404,3466,3529,3592,3656,3721,3787,3853,3921,3989,4058,4127,4198,4269,4341,4414,4488,4563,4638,4715,4792,4870,4949,5029,5109,5191,5273,5357,5441,5526,5612,5699,5787,5876,5965,6056,6147,6240,6333,6427,6523,6619,6716,6814,6913,7013,7114,7216,7319,7424,7529,7635,7742,7850,7959,8069,8180,8292,8405,8519,8634,8751,8868,8986,9106,9226,9348,9471,9594,9719,9845,9972,10100,10230,10360,10491,10624,10758,10893,11029,11166,11304,11443,11584,11726,11869,12000],
    POWER: [0,9e-05,.0003,.0006,.001,.0016,.0022,.003,.004,.005,.0062,.0075,.0089,.0105,.0122,.014,.016,.018,.02,.022,.025,.027,.03,.033,.036,.039,.042,.045,.049,.052,.056,.06,.063,.068,.072,.076,.08,.085,.09,.094,.099,.104,.109,.115,.12,.126,.131,.137,.143,.149,.155,.161,.168,.174,.181,.188,.194,.201,.209,.216,.223,.231,.238,.246,.254,.262,.27,.278,.287,.295,.304,.313,.321,.33,.34,.349,.358,.368,.377,.387,.397,.407,.417,.427,.437,.448,.459,.469,.48,.491,.502,.513,.525,.536,.548,.56,.571,.583,.595,.608,.62,.632,.645,.658,.671,.684,.697,.71,.723,.737,.75,.764,.778,.792,.806,.82,.834,.849,.863,.878,.893,.908,.923,.938,.953,.969,.984,1],
    ENVTIMES: [1,2,4,6,9,14,20,26,33,41,49,58,67,78,89,99,111,124,136,150,164,178,192,209,224,241,258,276,295,314,333,353,374,395,418,440,464,489,513,539,565,592,621,650,680,710,742,774,808,843,878,915,952,991,1031,1073,1114,1158,1202,1250,1297,1346,1396,1448,1502,1558,1614,1676,1735,1794,1864,1923,1994,2065,2136,2207,2289,2360,2443,2525,2620,2702,2797,2891,2985,3092,3186,3292,3410,3516,3634,3752,3882,4012,4142,4272,4413,4567,4708,4862,5027,5180,5357,5522,5699,5888,6077,6278,6478,6691,6903,7127,7351,7587,7835,8083,8343,8614,8885,9169,9464,9770,10077,10408,10738,11080,11434,11700],
    PITCH: [-24,-24,-24,-24,-24,-12,-12,-12,-12,-12,-11,-11,-11,-11,-11,-10,-10,-10,-10,-9,-9,-9,-9,-9,-8,-8,-8,-8,-8,-7,-7,-7,-7,-7,-6,-6,-6,-6,-5,-5,-5,-5,-5,-4,-4,-4,-4,-4,-3,-3,-3,-3,-3,-2,-2,-2,-2,-1,-1,-1,-1,0,0,0,0,0,1,1,1,1,1,2,2,2,2,3,3,3,3,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,7,7,7,7,7,8,8,8,8,8,9,9,9,9,9,10,10,10,10,11,11,11,11,12,12,12,12,12,24,24,24,24,24],
    LINEAR: [0,.008,.016,.024,.031,.039,.047,.055,.063,.071,.079,.087,.094,.102,.11,.118,.126,.134,.142,.15,.157,.165,.173,.181,.189,.197,.205,.213,.22,.228,.236,.244,.252,.26,.268,.276,.283,.291,.299,.307,.315,.323,.331,.339,.346,.354,.362,.37,.378,.386,.394,.402,.409,.417,.425,.433,.441,.449,.457,.465,.472,.48,.488,.496,.504,.512,.52,.528,.535,.543,.551,.559,.567,.575,.583,.591,.598,.606,.614,.622,.63,.638,.646,.654,.661,.669,.677,.685,.693,.701,.709,.717,.724,.732,.74,.748,.756,.764,.772,.78,.787,.795,.803,.811,.819,.827,.835,.843,.85,.858,.866,.874,.882,.89,.898,.906,.913,.921,.929,.937,.945,.953,.961,.969,.976,.984,.992,1],
    LINEARCENTREZERO: [-1,-.98,-.97,-.95,-.93,-.92,-.9,-.88,-.87,-.85,-.83,-.82,-.8,-.78,-.77,-.75,-.73,-.72,-.7,-.68,-.67,-.65,-.63,-.62,-.6,-.58,-.57,-.55,-.53,-.52,-.5,-.48,-.47,-.45,-.43,-.42,-.4,-.38,-.37,-.35,-.33,-.32,-.3,-.28,-.27,-.25,-.23,-.22,-.2,-.18,-.17,-.15,-.13,-.12,-.1,-.08,-.07,-.05,-.03,-.02,-.01,0,0,0,0,0,0,.01,.02,.03,.05,.07,.08,.1,.12,.13,.15,.17,.18,.2,.22,.23,.25,.27,.28,.3,.32,.33,.35,.37,.38,.4,.42,.43,.45,.47,.48,.5,.52,.53,.55,.57,.58,.6,.62,.63,.65,.67,.68,.7,.72,.73,.75,.77,.78,.8,.82,.83,.85,.87,.88,.9,.92,.93,.95,.97,.98,1],
    LINEAR_FILTERMIXER: [0,.009,.017,.026,.035,.043,.052,.061,.07,.078,.087,.096,.104,.113,.122,.13,.139,.148,.157,.165,.174,.183,.191,.2,.209,.217,.226,.235,.243,.252,.261,.27,.278,.287,.296,.304,.313,.322,.33,.339,.348,.357,.365,.374,.383,.391,.4,.409,.417,.426,.435,.443,.452,.461,.47,.478,.487,.496,.504,.513,.522,.53,.539,.548,.557,.565,.574,.583,.591,.6,.609,.617,.626,.635,.643,.652,.661,.67,.678,.687,.696,.704,.713,.722,.73,.739,.748,.757,.765,.774,.783,.791,.8,.809,.817,.826,.835,.843,.852,.861,.87,.878,.887,.896,.904,.913,.922,.93,.939,.948,.957,.965,.974,.983,.991,1,1.083,1.167,1.25,1.333,1.417,1.5,1.583,1.667,1.75,1.833,1.917,-99],
    PWMRATE: [.02,.03,.05,.062,.075,.089,.105,.122,.14,.16,.18,.2,.22,.25,.27,.3,.33,.36,.39,.42,.45,.49,.52,.56,.6,.63,.68,.72,.76,.8,.85,.9,.94,.99,1.04,1.09,1.15,1.2,1.26,1.31,1.37,1.43,1.49,1.55,1.61,1.68,1.74,1.81,1.88,1.94,2.01,2.09,2.16,2.23,2.31,2.38,2.46,2.54,2.62,2.7,2.78,2.87,2.95,3.04,3.13,3.21,3.3,3.4,3.49,3.58,3.68,3.77,3.87,3.97,4.07,4.17,4.27,4.37,4.48,4.59,4.69,4.8,4.91,5.02,5.13,5.25,5.36,5.48,5.6,5.71,5.83,5.95,6.08,6.2,6.32,6.45,6.58,6.71,6.84,6.97,7.1,7.23,7.37,7.5,7.64,7.78,7.92,8.06,8.2,8.34,8.49,8.63,8.78,8.93,9.08,9.23,9.38,9.53,9.69,9.84,10,10.5,11.2,12.2,13.7,15.5,17,20],
    ENSEMBLE_LFO: [2,2.1,2.3,2.4,2.6,2.7,2.9,3,3.1,3.3,3.4,3.6,3.7,3.8,4,4.1,4.3,4.4,4.6,4.7,4.8,5,5.1,5.3,5.4,5.6,5.7,5.8,6,6.1,6.3,6.4,6.5,6.7,6.8,7,7.1,7.3,7.4,7.5,7.7,7.8,8,8.1,8.2,8.4,8.5,8.7,8.8,9,9.1,9.2,9.4,9.5,9.7,9.8,10,10.1,10.2,10.4,10.5,10.7,10.8,10.9,11.1,11.2,11.4,11.5,11.7,11.8,11.9,12.1,12.2,12.4,12.5,12.7,12.8,12.9,13.1,13.2,13.4,13.5,13.6,13.8,13.9,14.1,14.2,14.4,14.5,14.6,14.8,14.9,15.1,15.2,15.3,15.5,15.6,15.8,15.9,16.1,16.2,16.3,16.5,16.6,16.8,16.9,17.1,17.2,17.3,17.5,17.6,17.8,17.9,18,18.2,18.3,18.5,18.6,18.8,18.9,19,19.2,19.3,19.5,19.6,19.8,19.9,20],
    LFOTEMPOSTR: ["1/32","1/32","1/32","1/32","1/32","1/32","1/32","1/32","3/64","3/64","3/64","3/64","3/64","3/64","3/64","3/64","1/16","1/16","1/16","1/16","1/16","1/16","1/16","1/16","3/32","3/32","3/32","3/32","3/32","3/32","3/32","3/32","1/8","1/8","1/8","1/8","1/8","1/8","1/8","1/8","3/16","3/16","3/16","3/16","3/16","3/16","3/16","3/16","1/4","1/4","1/4","1/4","1/4","1/4","1/4","1/4","3/8","3/8","3/8","3/8","3/8","3/8","3/8","3/8","1/2","1/2","1/2","1/2","1/2","1/2","1/2","1/2","3/4","3/4","3/4","3/4","3/4","3/4","3/4","3/4","1","1","1","1","1","1","1","1","3/2","3/2","3/2","3/2","3/2","3/2","3/2","3/2","2","2","2","2","2","2","2","2","3","3","3","3","3","3","3","3","4","4","4","4","4","4","4","4","6","6","6","6","6","6","6","6"],
    HARMONIC_WAVE_NAMES: ["Harmonic","PPG","Organ 1","Organ 5","Organ 6","Organ 7","Organ 10","Organ 13","Organ 15","Organ 16","E Piano 3","E Piano 4","E Piano 6","E Piano 8","Piano 2","Piano 4","Clav 1","Clav 4","Clav 6","Voice 3","Voice 4","Voice 7","Voice 10","Voice 11","Voice 12","Voice 14","FM 3","FM 4","FM 6","FM 9","FM 11","FM 12","FM 15","FM 16","Overtone 2","Overtone 5","Overtone 7","Overtone 8","Strings 1","Strings 2","Strings 7","Strings 8","Wind 5","Wind 6","Wind 8","Wind 9","Wind 10","Bass 1","Bass 3","Bass 4","Guitar 2","Guitar 4","Chip 1","Chip 3","Chip 8","Chip 9","Chip 10","Chip 12","Distorted 3","Distorted 4","Distorted 6","Bit 1","Bit 3","Drawn 2"],
  };
  const ONOFF = ['Off', 'On'], PWM = ['LFO', 'Filter Env', 'Manual'];
  const VELOCITY = ['None', 'Linear', 'Curve up', 'Curve flat 1', 'Curve flat 2'];
  const SHAPES = ['Lin', ...Array.from({length: 17}, (_, i) => 'Exp ' + (i > 8 ? '+' : '') + (i - 8))]; // EnvShapeStr
  const DIVISIONS = ['1/32', '1/16 T', '1/16', '1/8 T', '1/16 D', '1/8', '1/4 T', '1/8 D', '1/4', '1/2 T', '1/4 D', '1/2']; // DELAY_DIV_STR

  // The parameters, in SysEx ID order (the ID is the position here). IDs are frozen: append only.
  // fallback: what loadPatch() uses when a patch file has no such key. recall: sent when a patch is recalled.
  // [PatchStruct field, name, short label, patch file key, CC, max, default, fallback, recall, display]
  const params = [
    ['OscLevelA', 'Osc 1 Level', 'Osc 1', 'OSC1.Level', 20, 127, 127, 0, 1, 'lin'],
    ['OscLevelB', 'Osc 2 Level', 'Osc 2', 'OSC2.Level', 21, 127, 127, 0, 1, 'lin'],
    ['NoiseLevel', 'Noise', 'Noise', 'NoiseLevel', 23, 127, 63, 0, 1, 'noise'],
    ['Unison', 'Unison', 'Unison', 'Unison', 107, 2, 0, 0, 1, ['Off', 'Dynamic', 'Chord']],
    ['OscFX', 'Osc FX', 'Osc FX', 'OscFX', 24, 2, 0, 0, 1, ['Off', 'XOR', 'X-Mod']],
    ['Detune', 'Detune', 'Detune', 'Detune', 94, 127, 20, 0, 0, 'detune'],
    ['KeyTracking', 'Key Tracking', 'Key Track', 'KeyTracking', 89, 127, 63, 0, 1, 'lin'],
    ['Glide', 'Glide Time', 'Glide Time', 'Glide', 5, 127, 0, 0, 1, 'glide'],
    ['PitchA', 'Osc 1 Pitch', 'Pitch', 'OSC1.Pitch', 26, 127, 0, 0, 1, 'pitch'],
    ['PitchB', 'Osc 2 Pitch', 'Pitch', 'OSC2.Pitch', 27, 127, 8, 0, 1, 'pitch'],
    ['WaveformA', 'Osc 1 Waveform', 'Waveform', 'OSC1.Waveform', 14, 127, 75, 0, 1, 'waveA'],
    ['WaveformB', 'Osc 2 Waveform', 'Waveform', 'OSC2.Waveform', 15, 127, 75, 0, 1, 'waveB'],
    ['HarmonicWaveA', 'Osc 1 Harmonic Wave', 'Harmonic Wave', 'OSC1.HarmonicWave', 59, 63, 0, 0, 1, T.HARMONIC_WAVE_NAMES],
    ['HarmonicWaveB', 'Osc 2 Harmonic Wave', 'Harmonic Wave', 'OSC2.HarmonicWave', 60, 63, 1, 1, 1, T.HARMONIC_WAVE_NAMES],
    ['PWMSourceA', 'Osc 1 PWM Source', 'PWM', 'OSC1.PWMSource', 106, 2, 0, 0, 1, PWM],
    ['PWMSourceB', 'Osc 2 PWM Source', 'PWM', 'OSC2.PWMSource', 108, 2, 0, 0, 1, PWM],
    ['PWMA_Amount', 'Osc 1 PWM Amount', 'PWM Amt', 'OSC1.PWMAmount', 88, 127, 63, 0, 1, 'lin'],
    ['PWMB_Amount', 'Osc 2 PWM Amount', 'PWM Amt', 'OSC2.PWMAmount', 95, 127, 63, 0, 1, 'lin'],
    ['PWMRateA', 'Osc 1 PWM Rate', 'PWM Rate', 'OSC1.PWMRate', 87, 127, 10, 0, 1, 'pwm'],
    ['PWMRateB', 'Osc 2 PWM Rate', 'PWM Rate', 'OSC2.PWMRate', 96, 127, 10, 0, 1, 'pwm'],
    ['PWA_Amount', 'Osc 1 Pulse Width', 'Pulse W.', 'OSC1.PWAmount', 85, 127, 63, 0, 1, 'bi'],
    ['PWB_Amount', 'Osc 2 Pulse Width', 'Pulse W.', 'OSC2.PWAmount', 86, 127, 63, 0, 1, 'bi'],
    ['FilterRes', 'Resonance', 'Res', 'Filter.Res', 71, 127, 0, 0, 1, 'res'],
    ['FilterFreq', 'Cutoff', 'Cutoff', 'Filter.Freq', 74, 255, 255, 0, 1, 'cutoff'], // 8 bit here, 7 bit over CC
    ['FilterMixer', 'Filter Type', 'Type', 'Filter.Mixer', 19, 127, 0, 0, 1, 'ftype'],
    ['FilterEnv', 'Filter Env Amount', 'Env Amt', 'Filter.FilterEnv', 16, 127, 63, 0, 1, 'bi'],
    ['PitchLFOAmt', 'Pitch LFO Amount', 'LFO Amt', 'PitchLFOAmt', 3, 127, 0, 0, 1, 'pow'],
    ['PitchLFORate', 'Pitch LFO Rate', 'LFO Rate', 'PitchLFORate', 102, 127, 10, 0, 1, 'lfoP'],
    ['PitchLFOWaveform', 'Pitch LFO Waveform', 'LFO Waveform', 'PitchLFOWaveform', 103, 127, 0, 0, 1, 'waveL'],
    ['PitchLFORetrig', 'Pitch LFO Retrig', 'LFO Retrig', 'PitchLFORetrig', 30, 1, 0, 0, 1, ONOFF],
    ['PitchLFOMidiClkSync', 'Pitch LFO Sync', 'LFO Sync', 'PitchLFOMidiClkSync', 105, 1, 0, 0, 1, ONOFF],
    ['FilterLFORate', 'Filter LFO Rate', 'Rate', 'Filter.LFORate', 76, 127, 10, 0, 1, 'lfoF'],
    ['FilterLFORetrig', 'Filter LFO Retrig', 'Retrig', 'Filter.LFORetrig', 31, 1, 0, 0, 1, ONOFF],
    ['FilterLFOMidiClkSync', 'Filter LFO Sync', 'Sync', 'Filter.LFOMidiClkSync', 104, 1, 0, 0, 1, ONOFF],
    ['FilterLfoAmt', 'Filter LFO Amount', 'Amount', 'Filter.LfoAmt', 77, 127, 0, 0, 1, 'lin'],
    ['FilterLFOWaveform', 'Filter LFO Waveform', 'Waveform', 'Filter.LFOWaveform', 90, 127, 0, 0, 1, 'waveL'],
    ['FilterAttack', 'Filter Attack', 'Attack', 'Filter.Attack', 80, 127, 0, 0, 1, 'env'],
    ['FilterDecay', 'Filter Decay', 'Decay', 'Filter.Decay', 81, 127, 20, 0, 1, 'env'],
    ['FilterSustain', 'Filter Sustain', 'Sustain', 'Filter.Sustain', 82, 127, 80, 0, 1, 'lin'],
    ['FilterRelease', 'Filter Release', 'Release', 'Filter.Release', 83, 127, 25, 0, 1, 'env'],
    ['Attack', 'Amp Attack', 'Attack', 'Amp.Attack', 73, 127, 0, 0, 1, 'env'],
    ['Decay', 'Amp Decay', 'Decay', 'Amp.Decay', 75, 127, 20, 0, 1, 'env'],
    ['Sustain', 'Amp Sustain', 'Sustain', 'Amp.Sustain', 79, 127, 80, 0, 1, 'lin'],
    ['Release', 'Amp Release', 'Release', 'Amp.Release', 72, 127, 25, 0, 1, 'env'],
    ['EnsembleEffectAmt', 'Ensemble Rate', 'Rate', 'EnsembleEffectAmt', 91, 127, 8, 0, 1, 'ens'],
    ['EnsembleEffectMix', 'Ensemble Mix', 'Mix', 'EnsembleEffectMix', 93, 127, 31, 0, 1, 'lin'],
    ['ReverbEffectTime', 'Reverb Room Size', 'Size', 'ReverbEffectTime', 97, 127, 8, 0, 1, 'lin'],
    ['ReverbEffectMix', 'Reverb Mix', 'Mix', 'ReverbEffectMix', 98, 127, 0, 0, 1, 'lin'],
    ['EnsembleEffectDepth', 'Ensemble Depth', 'Depth', 'EnsembleEffectDepth', 111, 127, 64, 64, 1, 'ensdepth'],
    ['EnsembleEffectDelay', 'Ensemble Delay', 'Delay', 'EnsembleEffectDelay', 112, 127, 64, 64, 1, 'ensdelay'],
    ['ReverbEffectDamping', 'Reverb Damping', 'Damping', 'ReverbEffectDamping', 113, 127, 64, 64, 1, 'pct128'],
    ['ReverbEffectBassCut', 'Reverb Bass Cut', 'Bass Cut', 'ReverbEffectBassCut', 114, 127, 26, 26, 1, 'pct128'],
    ['DelayEffectTime', 'Delay Time', 'Time', 'DelayEffectTime', 115, 127, 90, 90, 1, 'dtime'],
    ['DelayEffectFeedback', 'Delay Feedback', 'Feedback', 'DelayEffectFeedback', 116, 127, 42, 42, 1, 'dfb'],
    ['DelayEffectMix', 'Delay Mix', 'Mix', 'DelayEffectMix', 117, 127, 0, 0, 1, 'lin'],
    ['DelayEffectTone', 'Delay Tone', 'Tone', 'DelayEffectTone', 118, 127, 80, 80, 1, 'dtone'],
    ['DelayEffectSync', 'Delay Tempo Sync', 'Sync', 'DelayEffectSync', 119, 1, 0, 0, 1, ONOFF],
    ['DelayEffectLowCut', 'Delay Low Cut', 'Low Cut', 'DelayEffectLowCut', 52, 127, 0, 0, 1, 'dlow'],
    ['DelayEffectMod', 'Delay Mod', 'Mod', 'DelayEffectMod', 53, 127, 0, 0, 1, 'pct'],
    ['DelayEffectWidth', 'Delay Width', 'Width', 'DelayEffectWidth', 54, 127, 127, 127, 1, 'pct'],
    ['ReverbEffectPreDelay', 'Reverb Pre-delay', 'Pre-delay', 'ReverbEffectPreDelay', 55, 127, 0, 0, 1, 'pre'],
    ['ReverbEffectTone', 'Reverb Tone', 'Tone', 'ReverbEffectTone', 56, 127, 89, 89, 1, 'pct'],
    ['ReverbEffectMod', 'Reverb Mod', 'Mod', 'ReverbEffectMod', 57, 127, 64, 64, 1, 'pct'],
    ['ReverbEffectDiffusion', 'Reverb Diffusion', 'Diffusion', 'ReverbEffectDiffusion', 58, 127, 127, 127, 1, 'pct'],
    ['PitchEnv', 'Pitch Env Amount', 'Env Amt', 'PitchEnv', 28, 127, 63, 0, 1, 'bi'],
    ['VelocitySensitivity', 'Amp Velocity', 'Velocity', 'VelocitySensitivity', 109, 4, 0, 0, 1, VELOCITY],
    ['FilterVelocitySensitivity', 'Filter Velocity', 'Velocity', 'Filter.FilterVelocitySensitivity', 110, 4, 0, 0, 0, VELOCITY],
    ['ChordDetune', 'Chord', 'Chord', 'ChordDetune', 94, 127, 0, 0, 0, 'chord'],
    ['MonophonicMode', 'Mono Mode', 'Mono Mode', 'MonophonicMode', 126, 4, 0, 0, 0, ['Off', 'Last', 'First', 'Highest', 'Lowest']],
    ['FilterEnvShape', 'Filter Env Shape', 'Shape', 'FilterEnvShape', null, 17, 9, 0, 0, SHAPES],
    ['AmpEnvShape', 'Amp Env Shape', 'Shape', 'AmpEnvShape', null, 17, 9, 0, 0, SHAPES],
    ['GlideShape', 'Glide Shape', 'Glide Shape', 'GlideShape', null, 1, 1, 0, 0, ['Lin', 'Exp']],
    ['PitchBend', 'Pitch Bend Range', 'Bend', 'PitchBend', null, 12, 7, 0, 0, 'semis'],
    ['PitchModWheelDepth', 'Pitch Mod Wheel Depth', 'Wheel', 'PitchModWheelDepth', null, 10, 1, 0, 0, 'tenth'],
    ['FilterModWheelDepth', 'Filter Mod Wheel Depth', 'Wheel', 'FilterModWheelDepth', null, 10, 0, 0, 0, 'tenth'],
  ].map(([key, name, short, path, cc, max, def, fallback, recall, disp], id) =>
    ({id, key, name, short, path, cc, max, def, fallback, recall: !!recall, disp}));

  // Text for each value, as on the synth's screen. get(key) gives another parameter's value
  const f32 = Math.fround, whole = x => String(Math.floor(x + 0.5)), pc = x => whole(x) + '%';
  const ms = x => x < 1000 ? Math.trunc(x + 1e-6) + ' ms' : (x / 1000).toFixed(2) + ' s'; // milliToString()
  const lfo = sync => (v, get) => get(sync) ? T.LFOTEMPOSTR[v] : (40 * T.POWER[v]).toFixed(2) + ' Hz';
  const signed = x => x.toFixed(2);
  function filterType(v) { // filterMixerStr()
    const m = f32(T.LINEAR_FILTERMIXER[v]);
    if (m === -99) return 'Band Pass';
    if (m > 1) { const b = Math.trunc(f32(100 * f32(m - 1)) + 0.5); return `High ${100 - b} - ${b} Band`; }
    if (m === 0) return 'Low Pass';
    if (m === 1) return 'High Pass';
    const h = Math.trunc(f32(100 * m));
    return `Low ${100 - h} - ${h} High`;
  }
  const display = {
    lin: v => T.LINEAR[v].toFixed(2),
    bi: v => signed(T.LINEARCENTREZERO[v]),
    pow: v => T.POWER[v].toFixed(3),
    noise: v => { const n = T.LINEARCENTREZERO[v]; return n ? (n > 0 ? 'Pink ' : 'White ') + Math.abs(n).toFixed(2) : 'Off'; },
    detune: v => (6 * T.POWER[v]).toFixed(2) + '%',
    glide: v => ms(5000 * T.POWER[v]),
    pitch: v => (T.PITCH[v] > 0 ? '+' : '') + T.PITCH[v],
    env: v => ms(T.ENVTIMES[v]),
    res: v => (14.29 * T.POWER[v] + 0.71).toFixed(2),
    cutoff: v => T.FILTERFREQS256[v] + ' Hz',
    ftype: filterType,
    lfoP: lfo('PitchLFOMidiClkSync'),
    lfoF: lfo('FilterLFOMidiClkSync'),
    pwm: v => (2 * T.PWMRATE[v]).toFixed(2) + ' Hz',
    ens: v => T.ENSEMBLE_LFO[v].toFixed(2) + ' Hz',
    ensdepth: v => pc(v < 64 ? 25 + 75 * v / 64 : 100 + 100 * (v - 64) / 63),
    ensdelay: v => { // ensembleDelaySamples(), before any lengthening for the depth
      const rate = 44100, lo = 0.002 * rate, hi = 0.04 * rate;
      const s = v < 64 ? lo * (512 / lo) ** (v / 64) : 512 * (hi / 512) ** ((v - 64) / 63);
      return (s / rate * 1000).toFixed(1) + ' ms';
    },
    dtime: (v, get) => get('DelayEffectSync') ? DIVISIONS[Math.floor(v * 12 / 128)] : whole(20 * 55 ** (v / 127)) + ' ms',
    dfb: v => { const r = 1 - v / 127, p = 99 * (1 - r * Math.sqrt(r)); return (p < 90 ? whole(p) : p.toFixed(1)) + '%'; },
    dtone: v => (0.5 * 20 ** (v / 127)).toFixed(1) + ' kHz',
    dlow: v => v ? whole(20 * 50 ** (v / 127)) + ' Hz' : 'Off',
    pre: v => whole(100 * (v / 127) ** 2) + ' ms',
    pct: v => pc(100 * v / 127),
    pct128: v => pc(100 * v / 128),
    semis: v => String(v),
    tenth: v => (v / 10).toFixed(1),
  };

  // Lists spread over 0-127: [last value, name]
  const spread = (...e) => { let lo = 0; return e.map(([hi, name]) => { const r = {lo, hi, name}; lo = hi + 1; return r; }); };
  const wave = second => spread([6, 'Off'], [22, second], [39, 'Square'], [59, 'Sawtooth'], [79, 'Pulse'], [99, 'Variable Triangle'], [119, 'Parabolic'], [127, 'Harmonic']);
  const chords = ['Major', 'Minor', 'Diminished', 'Augmented', 'Sus 2nd', 'Sus 4th', '7th Sus 2nd', '7th Sus 4th', '6th', '7th', '9th',
    'Major 7th', 'Major 9th', 'Major 11th', 'Minor 6th', 'Minor 7th', 'Minor 9th', 'Minor 11th', 'All 12'];
  const ranges = {
    waveA: wave('Triangle'),
    waveB: wave('Sample & Hold'),
    waveL: spread([7, 'Sine'], [29, 'Triangle'], [62, 'Ramp'], [91, 'Sawtooth'], [110, 'Square'], [127, 'Sample & Hold']),
    chord: spread(...chords.map((c, i) => [Math.min(i * 7 + 6, 127), c])),
  };

  // Controls that do nothing with the other settings as they are (get gives null if not known)
  function inactive(key, get) {
    const m = /^(?:PWM(Rate)|(PWM)|(PW)|(Harmonic)Wave)([AB])(_Amount)?$/.exec(key);
    if (!m) return false;
    const w = get('Waveform' + m[5]), src = get('PWMSource' + m[5]);
    if (m[4]) return w != null && w < 120;
    if (w != null && (w < 60 || w > 99)) return true; // Not Pulse or Variable Triangle
    if (src == null) return false;
    return m[1] ? src !== 0 : m[2] ? src === 2 : src !== 2;
  }
  const xmod = get => get('OscFX') === 2;
  const env = (id, a, d, s, r, shape) => ({env: id, a, d, s, r, shape});

  return {
    name: 'Momentum',
    page: 'Momentum', // On the website
    wordmark: '<path class="lt" d="M343 223C345 223 346 222 346 220V138C346 133 344 129 340 128C336 127 332 129 329 133L295 185C294 186 293 187 293 187C293 187 292 186 291 185L257 133C255 129 250 127 247 128C243 129 240 133 240 138V220C240 222 242 223 244 223C246 223 247 222 247 220V138C247 136 248 135 249 135C249 135 250 135 251 137L285 189C288 193 291 194 293 194C295 194 298 193 301 189L335 137C336 135 337 135 338 135C338 135 339 136 339 138V220C339 222 340 223 343 223ZM429 223C444 223 456 211 456 196V155C456 140 444 128 429 128H383C368 128 356 140 356 155V196C356 211 368 223 383 223ZM383 135H429C440 135 449 144 449 155V196C449 207 440 216 429 216H383C372 216 363 207 363 196V155C363 144 372 135 383 135ZM570 223C572 223 573 222 573 220V138C573 133 571 129 567 128C563 127 559 129 556 133L522 185C521 186 521 187 520 187C520 187 519 186 519 185L485 133C482 129 478 127 474 128C470 129 467 133 467 138V220C467 222 469 223 471 223C473 223 475 222 475 220V138C475 136 475 135 476 135C476 135 478 135 479 137L512 189C515 193 518 194 520 194C522 194 526 193 528 189L562 137C563 135 564 135 565 135C566 135 566 136 566 138V220C566 222 568 223 570 223ZM682 216H600C594 216 592 214 592 207V176H664C666 176 668 175 668 173C668 171 666 169 664 169H592V143C592 137 594 135 600 135H682C684 135 685 134 685 132C685 130 684 128 682 128H600C590 128 585 133 585 143V207C585 218 590 223 600 223H682C684 223 685 221 685 219C685 217 684 216 682 216ZM701 223C703 223 704 221 704 219V138C704 137 705 136 706 136C706 136 707 136 708 137L787 220C790 223 794 224 797 222C801 221 803 217 803 213V132C803 130 802 128 800 128C798 128 796 130 796 132V213C796 215 795 215 795 216C794 216 793 216 792 215L713 132C711 129 707 128 703 129C699 131 697 134 697 138V219C697 221 699 223 701 223ZM900 128H816C814 128 812 129 812 131C812 133 814 135 816 135H854V219C854 221 856 222 858 222C860 222 861 221 861 219V135H900C902 135 903 133 903 131C903 129 902 128 900 128ZM978 223C993 223 1005 211 1005 196V132C1005 130 1003 128 1001 128C999 128 998 130 998 132V196C998 207 989 216 978 216H939C928 216 919 207 919 196V132C919 130 918 128 916 128C914 128 912 130 912 132V196C912 211 924 223 939 223H978ZM1119 223C1121 223 1123 222 1123 220V138C1123 133 1120 129 1116 128C1113 127 1108 129 1106 133L1072 185C1071 186 1070 187 1070 187C1070 187 1069 186 1068 185L1034 133C1032 129 1027 127 1023 128C1019 129 1017 133 1017 138V220C1017 222 1018 223 1020 223C1023 223 1024 222 1024 220V138C1024 136 1025 135 1025 135C1026 135 1027 135 1028 137L1062 189C1065 193 1068 194 1070 194C1072 194 1075 193 1078 189L1112 137C1113 135 1114 135 1114 135C1115 135 1116 136 1116 138V220C1116 222 1117 223 1119 223Z"/>',
    banks: 8, patches: 128, nameLength: 24,
    bankCC: 32, panicCC: 123,
    params, display, ranges, inactive, tables: T,
    global: {id: 'vol', key: 'Volume', name: 'Volume', short: 'Volume', cc: 7, max: 127, def: 63, disp: 'lin'},

    // One CC for two parameters: which one depends on the value of another
    shared: {cc: 94, by: 'Unison', special: 2, whenSpecial: 'ChordDetune', otherwise: 'Detune', away: 0},

    sysexFrom: 'V2.32', // The first firmware with SysEx
    // Sent by SysEx though they have a CC: it has too few bits, or only sets the one of the two that's in use
    exact: ['FilterFreq', 'Detune', 'ChordDetune'],

    // CC parameters with more bits in the patch than over CC: CC value = patch value >> shift
    wide: {FilterFreq: 1},

    // The order savePatch() writes the patch file keys in. The rest follow in ID order
    fileOrder: ('OSC1.Pitch OSC1.Waveform OSC1.HarmonicWave OSC1.Level OSC1.PWAmount OSC1.PWMAmount OSC1.PWMSource OSC1.PWMRate ' +
      'OSC2.Pitch OSC2.Waveform OSC2.HarmonicWave OSC2.Level OSC2.PWAmount OSC2.PWMAmount OSC2.PWMSource OSC2.PWMRate ' +
      'Detune NoiseLevel Unison OscFX PitchEnv PitchLFOAmt PitchLFORate PitchLFOWaveform PitchLFORetrig PitchLFOMidiClkSync ' +
      'Filter.Freq Filter.Res Filter.Mixer Filter.FilterEnv Filter.LFORate Filter.LFORetrig Filter.LFOMidiClkSync Filter.LfoAmt ' +
      'Filter.LFOWaveform Filter.Attack Filter.Decay Filter.Sustain Filter.Release Filter.FilterVelocitySensitivity ' +
      'Amp.Attack Amp.Decay Amp.Sustain Amp.Release KeyTracking VelocitySensitivity ChordDetune MonophonicMode Glide').split(' '),
    nameKey: 'PatchName',
    fileHint: 'Patches are the numbered files in the Bank folders of the SD card.',

    label: (p, get) => !xmod(get) ? p.short : p.key === 'OscLevelA' ? 'X-Mod 1' : p.key === 'OscLevelB' ? 'X-Mod 2' : p.short,
    // The louder oscillator is heard, and the other modulates it by 1 - its level: applyOscLevels()
    hints: {mix(get) {
      const a = get('OscLevelA'), b = get('OscLevelB');
      if (!xmod(get) || a == null || b == null) return '';
      const one = a > b, by = 1 - Math.max(T.LINEAR[one ? b : a], 0.01);
      return `Osc ${one ? 1 : 2} modulated by Osc ${one ? 2 : 1}: ${by.toFixed(2)}`;
    }},

    // Rows of panels. In a panel, each line is a list of parameters, or {knobs: [...], n: columns}, or an
    // envelope. big: is two columns and rows, two: is two columns
    columns: ['1fr 1fr 1.05fr 1.25fr', '1.1fr 1.15fr .72fr 1.15fr .72fr', '4.1fr 8fr 8fr'],
    rows: [
      [['osc1', 'Osc 1', [['WaveformA', 'HarmonicWaveA'], ['PWMSourceA'], {knobs: ['PitchA', 'PWMA_Amount', 'PWMRateA', 'PWA_Amount']}]],
       ['osc2', 'Osc 2', [['WaveformB', 'HarmonicWaveB'], ['PWMSourceB'], {knobs: ['PitchB', 'PWMB_Amount', 'PWMRateB', 'PWB_Amount']}]],
       ['mix', 'Mixer', [['OscFX'], ['Unison'], {knobs: ['OscLevelA', 'OscLevelB', 'NoiseLevel', 'Detune', 'ChordDetune'], n: 4}]],
       ['pmod', 'Pitch Mod', [['PitchLFOWaveform'], ['PitchLFORetrig', 'PitchLFOMidiClkSync'], {knobs: ['PitchLFOAmt', 'PitchLFORate', 'PitchEnv', 'PitchModWheelDepth', 'PitchBend']}]]],
      [['filt', 'Filter', [['FilterVelocitySensitivity'], {knobs: ['big:FilterFreq', 'FilterRes', 'two:FilterMixer', 'FilterEnv', 'KeyTracking', 'FilterModWheelDepth'], n: 5}]],
       ['fenv', 'Filter Env', [['FilterEnvShape'], env('fenv', 'FilterAttack', 'FilterDecay', 'FilterSustain', 'FilterRelease', 'FilterEnvShape'),
         {knobs: ['FilterAttack', 'FilterDecay', 'FilterSustain', 'FilterRelease']}]],
       ['flfo', 'Filter LFO', [['FilterLFOWaveform'], ['FilterLFORetrig', 'FilterLFOMidiClkSync'], {knobs: ['FilterLfoAmt', 'FilterLFORate']}]],
       ['aenv', 'Amp Env', [['AmpEnvShape', 'VelocitySensitivity'], env('aenv', 'Attack', 'Decay', 'Sustain', 'Release', 'AmpEnvShape'),
         {knobs: ['Attack', 'Decay', 'Sustain', 'Release']}]],
       ['voice', 'Voice', [['MonophonicMode'], ['GlideShape'], {knobs: ['Glide']}]]],
      [['ens', 'Ensemble', [{knobs: ['EnsembleEffectAmt', 'EnsembleEffectDepth', 'EnsembleEffectDelay', 'EnsembleEffectMix']}]],
       ['dly', 'Delay', [{knobs: ['DelayEffectSync', 'DelayEffectTime', 'DelayEffectFeedback', 'DelayEffectTone', 'DelayEffectLowCut', 'DelayEffectMod', 'DelayEffectWidth', 'DelayEffectMix']}]],
       ['rev', 'Reverb', [{knobs: ['ReverbEffectTime', 'ReverbEffectPreDelay', 'ReverbEffectDamping', 'ReverbEffectBassCut', 'ReverbEffectTone', 'ReverbEffectMod', 'ReverbEffectDiffusion', 'ReverbEffectMix']}]]],
    ],

    noReply: ['Settings: Patch MIDI CC Out is Off. It must be On.', 'MIDI page: Channel Out is Off, or Channel In is a different channel from “Send ch.” here.',
      'There is no patch in that slot.', 'The synth is on a Performance page, where this recalls a performance instead.'],
    noRecall: ['MIDI page: Channel In is a different channel from “Send ch.” here.', 'The synth is on a Performance page, and has no performance with that number.', 'The patch has been deleted on the synth.'],
    help: `<p>Works with Momentum firmware V2.31 and later. With V2.32 or later the editor uses SysEx, to read and save whole patches with their names.
      The top of the page then says “Connected to” and the version. Otherwise it uses MIDI CC, and the parts below marked “Without SysEx” apply.</p>
      <h3>Set up the synth</h3>
      <ul><li>MIDI page: <b>Channel In</b> set to All, or to the channel in “Send ch.” here.</li>
      <li>Without SysEx: on the MIDI page set <b>Channel Out</b> to a number, not Off, and in Settings set <b>Patch MIDI CC Out = On</b>. Patches can't be read from the synth otherwise.</li>
      <li>Connect Momentum's USB port to this computer, then press Connect and allow MIDI.</li></ul>
      <h3>Reading a patch</h3>
      <p>Choosing a bank or patch recalls it on the synth, as Reload does. That discards unsaved edits on the synth, so the editor asks first if anything has changed.
      Choosing a bank recalls its first patch. Don't do this on the Performance pages: a performance would be recalled instead.</p>
      <p>Without SysEx: the synth doesn't send its patch names, or Detune, Chord, Filter Velocity or Mono Mode. They're shown as not known until you set them.
      Controls marked * can't be reached over MIDI CC. They're kept in patch files.</p>
      <h3>Saving</h3>
      <p>Edits are heard straight away but aren't stored. To keep a patch on the synth, use Save to synth and choose a bank and patch.
      Without SysEx: use the synth's own Save button instead.</p>
      <p>Save file doesn't store anything on the synth. It downloads a file to this computer, in the format used on the SD card. To get it back into the synth, open it here, then save it to the synth.
      Don't copy it onto the SD card: the synth finds patches by the number in the file name.</p>
      <p>Without SysEx: Cutoff has 256 steps on the synth but 128 over MIDI, so it can be one step out after a patch is sent or read.</p>
      <h3>If something goes wrong</h3>
      <ul><li>Turn a knob on the synth: the In light at the top should flash. If it doesn't, and the synth is set up as above, close other MIDI programs,
      then restart the browser and the synth.</li>
      <li>If the synth was unplugged or restarted and the editor doesn't pick it up again, reload this page. That clears the patch here, so save it to a file first.</li></ul>`,
  };
})();
