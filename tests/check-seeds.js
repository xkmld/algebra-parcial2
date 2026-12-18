#!/usr/bin/env node
/* ============================================================
   Comprova que les seeds continuen donant EXACTAMENT els mateixos
   exercicis que quan es va crear seeds-golden.json.

     node tests/check-seeds.js            → comprova
     node tests/check-seeds.js --update   → regenera el fitxer (només si
                                            el canvi d'exercicis és volgut)

   Si falla després de tocar un generador, vol dir que els codis que
   la gent té desats ja no obririen el mateix exercici.
   ============================================================ */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const JS = path.join(__dirname, '..', 'assets', 'js');
const GOLDEN = path.join(__dirname, 'seeds-golden.json');

const store = {};
const sandbox = {
  console, Math, Date, JSON, Array, Object, String, Number, Boolean, Error, Map, Set, RegExp, Uint32Array, isNaN, isFinite, parseInt, parseFloat,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  document: { addEventListener() {}, querySelectorAll() { return []; }, readyState: 'complete' }
};
sandbox.window = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
['core/fraction.js', 'core/matrix.js', 'core/format.js', 'core/expr.js', 'core/linalg.js', 'generators/random.js', 'generators/checks.js',
 'generators/common.js', 'generators/subspace.js', 'generators/linmap.js', 'generators/diag.js', 'generators/theory.js', 'generators/exam.js', 'generators/seeds.js']
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), sandbox, { filename: f }));
const Seeds = sandbox.Seeds;

function codes() {
  const out = [];
  for (const kind of Object.keys(Seeds.KINDS)) {
    const modes = Seeds.KINDS[kind].modes.length ? Seeds.KINDS[kind].modes : [null];
    const per = kind === 'P' ? 10 : Math.max(4, Math.ceil(40 / modes.length));
    for (const mode of modes) for (let i = 0; i < per; i++) {
      const seed = (Math.imul(i + 1, 2654435761) ^ Math.imul(kind.charCodeAt(0), 40503)) >>> 0;
      out.push(Seeds.encode({ kind, mode, seed }));
    }
  }
  return out;
}

// Mentre es regenera, Math.random queda prohibit: tota l'aleatorietat ha de venir de la seed.
function buildStrict(code) {
  sandbox.Math = Object.create(Math, { random: { value: () => { throw new Error('Math.random fora de la seed!'); } } });
  try { return Seeds.build(code); } finally { sandbox.Math = Math; }
}

if (process.argv.includes('--update')) {
  const data = {};
  for (const c of codes()) { const b = Seeds.build(c); data[c] = b.fingerprint; }
  fs.writeFileSync(GOLDEN, JSON.stringify(data, null, 1) + '\n');
  console.log('seeds-golden.json regenerat amb ' + Object.keys(data).length + ' codis.');
  process.exit(0);
}

const golden = JSON.parse(fs.readFileSync(GOLDEN, 'utf8'));
let ok = 0; const bad = [];
for (const [code, fp] of Object.entries(golden)) {
  let b1, b2;
  try { b1 = buildStrict(code); b2 = buildStrict(code); } catch (e) { bad.push(code + ': ' + e.message); continue; }
  if (b1.fingerprint !== b2.fingerprint) bad.push(code + ': no determinista');
  else if (b1.fingerprint !== fp) bad.push(code + ': ha canviat (' + fp + ' → ' + b1.fingerprint + ')');
  else ok++;
}
console.log(ok + '/' + Object.keys(golden).length + ' codis reprodueixen exactament el mateix exercici.');
if (bad.length) { console.log('FALLEN:\n  ' + bad.slice(0, 20).join('\n  ') + (bad.length > 20 ? '\n  …' : '')); process.exit(1); }
