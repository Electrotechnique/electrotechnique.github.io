'use strict';
// The synths and firmwares that have an editor, in the order they're listed.
//   id        its file in synths/, and ?synth= in the address
//   flash     what comes after ?synth= in the address of the web flasher
//   port      matches the name of its USB MIDI port. Firmwares for the same synth can share a name
//   sysexID   what follows F0: the manufacturer ID for non-commercial use (7D), "ET", then a number for
//             each firmware. The next one free is 03
const EDITORS = [
  {id: 'momentum', name: 'Momentum', about: 'The standard firmware, V2.31 or later', flash: 'momentum', port: /momentum(?! felucca)/i, sysexID: [0x7D, 0x45, 0x54, 0x01]},
  {id: 'tsynth', name: 'TSynth', about: 'Teensy 4.1 TSynth, firmware V3.04 or later', flash: 'tsynth', port: /tsynth/i, sysexID: [0x7D, 0x45, 0x54, 0x02]},
];
