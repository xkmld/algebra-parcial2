/* ============================================================
   Àlgebra · Parcial 2 (v2) — Sistema de seeds
   ------------------------------------------------------------
   Cada exercici generat té un CODI que el reprodueix exactament:

       D-2026-0K3F9QZ
       │   │      └─ seed (enter de 32 bits en base 36, 7 xifres)
       │   └──────── model (plantilla) del generador
       └──────────── tipus: S subespais · A aplicacions lineals ·
                     D diagonalització · Q cert/fals · P parcial

   Tota l'aleatorietat passa per un únic Rand.RNG(seed): amb el
   mateix codi surt sempre el mateix exercici. Els exercicis nous
   continuen sent aleatoris perquè la seed nova es tria a l'atzar.

   A més, cada exercici té una "empremta" (hash del seu contingut).
   Quan es desa un exercici es guarda el codi + l'empremta; en
   tornar-lo a obrir es comprova que surt idèntic.
   ============================================================ */
(function (global) {
  'use strict';

  const SEED_LEN = 7;              // 36^7 > 2^32
  const MAX_ATTEMPTS = 6;
  const SAVED_KEY = 'algebra-parcial2-saved-seeds';

  // Tipus, tema de l'app i models permesos (el primer és el per defecte).
  const KINDS = {
    S: { topic: 'subespais', label: 'Subespais', modes: ['mix', '2026', '2025', '2024', '2023'] },
    A: { topic: 'aplicacions', label: 'Aplicacions lineals', modes: ['mix', '2026', 'm2', '2024', '2023', '2021', '2016', '2014', '2020'] },
    D: { topic: 'diagonalitzacio', label: 'Diagonalització', modes: ['mix', '2026', 'param', '2024', '2023', '2022', '2020', 'nodiag'] },
    Q: { topic: 'qüestions', label: 'Cert o fals', modes: ['all', 'espais', 'aplicacions', 'diagonalitzacio'] },
    P: { topic: 'examen', label: 'Parcial complet', modes: [] }
  };
  // Model ↔ fragment del codi (curt i sense accents).
  const MODE_TOKEN = { mix: 'X', all: 'T', espais: 'EV', aplicacions: 'AL', diagonalitzacio: 'DG', m2: 'M2', param: 'PAR', nodiag: 'ND' };
  const TOKEN_MODE = Object.keys(MODE_TOKEN).reduce((o, k) => (o[MODE_TOKEN[k]] = k, o), {});
  const modeToken = mode => MODE_TOKEN[mode] || String(mode).toUpperCase();
  const tokenMode = tok => TOKEN_MODE[tok] || tok;

  function kindOfTopic(topic) {
    return Object.keys(KINDS).find(k => KINDS[k].topic === topic) || null;
  }

  /* ---------- seeds ---------- */
  function fresh() {
    const c = global.crypto;
    if (c && typeof c.getRandomValues === 'function') return c.getRandomValues(new Uint32Array(1))[0] >>> 0;
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }

  function seedToText(seed) {
    return (seed >>> 0).toString(36).toUpperCase().padStart(SEED_LEN, '0');
  }

  function textToSeed(txt) {
    if (!/^[0-9A-Z]{1,7}$/.test(txt)) return null;
    const n = parseInt(txt, 36);
    return Number.isFinite(n) && n >= 0 && n <= 0xFFFFFFFF ? n >>> 0 : null;
  }

  // Següent seed (determinista) si una seed fallés en generar.
  function nextSeed(seed) {
    return (Math.imul((seed ^ 0x9E3779B9) >>> 0, 2654435761) + 1) >>> 0;
  }

  /* ---------- codis ---------- */
  function encode(req) {
    const k = KINDS[req.kind];
    if (!k) throw new Error('Tipus desconegut: ' + req.kind);
    const mode = k.modes.length ? (k.modes.includes(req.mode) ? req.mode : k.modes[0]) : null;
    return req.kind + '-' + (mode ? modeToken(mode) + '-' : '') + seedToText(req.seed);
  }

  // Accepta el codi sol, amb espais o minúscules, o un enllaç sencer de la web.
  function parse(input) {
    let s = String(input || '').trim();
    if (!s) return { ok: false, msg: 'Escriu o enganxa un codi.' };
    if (s.indexOf('#') !== -1 || s.indexOf('/') !== -1) {
      const seg = s.split(/[#/]/).filter(Boolean);
      s = seg[seg.length - 1] || '';
      try { s = decodeURIComponent(s); } catch (e) { /* ja és text pla */ }
    }
    s = s.toUpperCase().replace(/\s+/g, '').replace(/[–—_·.]/g, '-');
    const parts = s.split('-').filter(Boolean);
    const kind = parts[0];
    const k = KINDS[kind];
    if (!k) return { ok: false, msg: 'El codi ha de començar per S, A, D, Q o P (per exemple D-2026-0K3F9QZ).' };
    let mode = null, seedTxt;
    if (k.modes.length) {
      if (parts.length !== 3) return { ok: false, msg: 'Format: ' + kind + '-MODEL-SEED (per exemple ' + kind + '-' + modeToken(k.modes[0]) + '-0K3F9QZ).' };
      mode = tokenMode(parts[1]);
      if (!k.modes.includes(mode)) return { ok: false, msg: 'Model «' + parts[1] + '» desconegut per a ' + k.label + '.' };
      seedTxt = parts[2];
    } else {
      if (parts.length !== 2) return { ok: false, msg: 'Format: P-SEED (per exemple P-0K3F9QZ).' };
      seedTxt = parts[1];
    }
    const seed = textToSeed(seedTxt);
    if (seed === null) {
      return { ok: false, msg: /^[0-9A-Z]{1,7}$/.test(seedTxt)
        ? 'La seed «' + seedTxt + '» és massa gran (la màxima és 1Z141Z3).'
        : 'La seed «' + seedTxt + '» no és vàlida: han de ser fins a 7 lletres o xifres.' };
    }
    const req = { kind, mode, seed };
    return { ok: true, kind, mode, seed, topic: k.topic, code: encode(req) };
  }

  /* ---------- generació determinista ---------- */
  function run(kind, mode, rng) {
    const opts = mode && mode !== 'mix' ? { template: mode } : {};
    switch (kind) {
      case 'S': return global.SubspaceEx.generate(rng, opts);
      case 'A': return global.LinMapEx.generate(rng, opts);
      case 'D': return global.DiagEx.generate(rng, opts);
      case 'Q': return global.TheoryGen.generateSet(4, rng, mode === 'all' ? null : mode);
      case 'P': return global.ExamGen.generate(rng);
      default: throw new Error('Tipus desconegut: ' + kind);
    }
  }

  // Genera l'exercici d'un codi (o d'una petició {kind, mode, seed}).
  // Si una seed fallés, prova la següent de manera determinista i retorna
  // el codi de la seed que realment s'ha fet servir.
  function build(reqOrCode) {
    const req = typeof reqOrCode === 'string' ? parse(reqOrCode) : reqOrCode;
    if (!req || req.ok === false) throw new Error(req ? req.msg : 'Codi buit');
    const k = KINDS[req.kind];
    const mode = k.modes.length ? (k.modes.includes(req.mode) ? req.mode : k.modes[0]) : null;
    let seed = req.seed >>> 0;
    let lastErr = null;
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      try {
        const result = run(req.kind, mode, new global.Rand.RNG(seed));
        if (result) {
          const code = encode({ kind: req.kind, mode, seed });
          return { kind: req.kind, mode, seed, code, topic: k.topic, result, fingerprint: fingerprint(req.kind, result) };
        }
      } catch (e) { lastErr = e; }
      seed = nextSeed(seed);
    }
    throw lastErr || new Error('No s\'ha pogut generar l\'exercici');
  }

  function create(kind, mode) {
    return build({ kind, mode, seed: fresh() });
  }

  /* ---------- empremta del contingut ---------- */
  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36).toUpperCase().padStart(7, '0');
  }

  // Empremta d'un exercici: NOMÉS les dades de l'enunciat (els nombres que hi surten, en ordre, i
  // el cert/fals de les qüestions). Així, millorar la redacció d'una solució no invalida els codis
  // desats; en canvi, si un codi donés un altre exercici (altres nombres), es detecta.
  const FP_VERSION = 2;
  function statementData(x, out) {
    if (!x) return out;
    if (Array.isArray(x)) { x.forEach(y => statementData(y, out)); return out; }
    if (typeof x.statementHTML === 'string') {
      const txt = x.statementHTML.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/−/g, '-');
      out.push((txt.match(/-?\d+/g) || []).join(','));
    }
    if (typeof x.isTrue === 'boolean') out.push(x.isTrue ? 'T' : 'F');
    ['exercises', 'theory', 'items'].forEach(k => { if (x[k]) statementData(x[k], out); });
    return out;
  }
  function contentOf(kind, result) {
    return kind + '|' + statementData(result, []).join('§');
  }

  function fingerprint(kind, result) {
    return fnv1a(contentOf(kind, result));
  }

  /* ---------- exercicis desats (localStorage) ---------- */
  function readSaved() {
    try {
      const v = JSON.parse(global.localStorage.getItem(SAVED_KEY) || '[]');
      return Array.isArray(v) ? v.filter(e => e && typeof e.code === 'string') : [];
    } catch (e) { return []; }
  }
  function writeSaved(list) {
    try { global.localStorage.setItem(SAVED_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function isSaved(code) { return readSaved().some(e => e.code === code); }
  function save(built, title) {
    const list = readSaved().filter(e => e.code !== built.code);
    list.unshift({ code: built.code, title: title || '', kind: built.kind, fp: built.fingerprint, fpv: FP_VERSION, savedAt: new Date().toISOString() });
    return writeSaved(list);
  }
  function remove(code) { return writeSaved(readSaved().filter(e => e.code !== code)); }
  function savedEntry(code) { return readSaved().find(e => e.code === code) || null; }
  // Desats amb l'empremta antiga (que incloïa el text de la solució): s'actualitzen a la nova.
  function refreshFingerprint(code, fp) {
    const list = readSaved();
    const e = list.find(x => x.code === code);
    if (!e) return;
    e.fp = fp; e.fpv = FP_VERSION;
    writeSaved(list);
  }

  global.Seeds = {
    KINDS, kindOfTopic, fresh, encode, parse, build, create, fingerprint,
    seedToText, textToSeed, readSaved, isSaved, save, remove, savedEntry, refreshFingerprint, FP_VERSION, SAVED_KEY
  };
})(typeof window !== 'undefined' ? window : globalThis);
