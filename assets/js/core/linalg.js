/* ============================================================
   Àlgebra · Parcial 2 — Àlgebra lineal exacta
   Subespais, nucli, imatge, coordenades, polinomi característic,
   valors i vectors propis. Tot amb fraccions (Frac).
   ============================================================ */
(function (global) {
  'use strict';
  const Mat = global.Mat, F = global.F, Frac = global.Frac;

  const fr = M => M.map(r => r.map(x => F(x)));
  const vec = v => v.map(x => F(x));
  const isZeroVec = v => v.every(x => F(x).isZero());

  /* ---------- rang i bases ---------- */
  function rank(rows) { return rows.length ? Mat.rank(rows) : 0; }

  // Columnes pivot de la matriu que té els vectors com a COLUMNES:
  // dona quins dels vectors originals formen base (els primers independents).
  function pivotSubset(vectors) {
    if (!vectors.length) return [];
    const n = vectors[0].length;
    const M = Array.from({ length: n }, (_, i) => vectors.map(v => F(v[i])));
    return Mat.rrefSteps(M).pivots;
  }

  // Base "esglaonada" (files no nul·les de la forma de Gauss-Jordan).
  function echelonBasis(vectors) {
    if (!vectors.length) return [];
    const J = Mat.rref(vectors);
    return J.filter(r => !isZeroVec(r));
  }

  function independent(vectors) {
    return vectors.length === 0 || rank(vectors) === vectors.length;
  }

  // Nucli de A (m×n): base de {x : Ax = 0}.
  function kernel(A) {
    const n = A[0].length;
    const J = Mat.rref(A);
    const sol = Mat.solveRREF(J, Array(J.length).fill(0));
    return { basis: sol.basis.map(b => b.vector), free: sol.freeCols, pivots: sol.pivotCols, J, n };
  }

  // Equacions implícites d'un subespai generat per `basis` dins K^n:
  // els vectors w del nucli de la matriu (files = base) donen w·x = 0.
  function implicitEquations(basis, n) {
    if (!basis.length) return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => F(i === j ? 1 : 0)));
    return kernel(basis).basis.map(w => cleanInts(w));
  }

  // Multiplica un vector de fraccions per l'mcm dels denominadors i divideix pel mcd.
  function cleanInts(v) {
    let l = 1;
    v.forEach(x => { const d = F(x).d; l = l * d / global.fracGcd(l, d); });
    let ints = v.map(x => F(x).mul(F(l)).n);
    const g = ints.reduce((a, b) => global.fracGcd(a, b), 0) || 1;
    ints = ints.map(x => x / g);
    const first = ints.find(x => x !== 0);
    if (first < 0) ints = ints.map(x => -x);
    return ints.map(x => F(x));
  }

  // Amplia una família LI a base de K^n afegint vectors de la base canònica.
  function extendBasis(basis, n) {
    const out = basis.map(vec);
    const added = [];
    for (let i = 0; i < n && out.length < n; i++) {
      const e = Array.from({ length: n }, (_, j) => F(i === j ? 1 : 0));
      if (rank(out.concat([e])) > out.length) { out.push(e); added.push(i); }
    }
    return { basis: out, added };
  }

  // Coordenades de v en una base (llista de vectors). null si v no hi pertany.
  function coords(v, basis) {
    const n = v.length, k = basis.length;
    const aug = Array.from({ length: n }, (_, i) => basis.map(b => F(b[i])).concat([F(v[i])]));
    const R = Mat.rrefSteps(aug);
    if (R.pivots.includes(k)) return null;
    const c = Array(k).fill(F(0));
    R.pivots.forEach((col, row) => { c[col] = R.J[row][k]; });
    return c;
  }

  function inSpan(v, basis) { return coords(v, basis) !== null; }

  function combo(coefs, vectors) {
    const n = vectors[0].length;
    const out = Array(n).fill(F(0));
    coefs.forEach((c, i) => { for (let j = 0; j < n; j++) out[j] = out[j].add(F(c).mul(F(vectors[i][j]))); });
    return out;
  }

  // Les dues famílies generen el mateix subespai?
  function sameSpan(U, V) {
    const r = rank(U.length ? U : [Array(V[0].length).fill(0)]);
    const s = rank(V.length ? V : [Array(U[0].length).fill(0)]);
    if (r !== s) return false;
    return rank(U.concat(V)) === r;
  }

  /* ---------- polinomis amb coeficients Frac (grau alt primer) ---------- */
  const P = {
    trim(p) { let i = 0; while (i < p.length - 1 && F(p[i]).isZero()) i++; return p.slice(i).map(x => F(x)); },
    add(p, q) {
      const n = Math.max(p.length, q.length);
      const a = Array(n - p.length).fill(F(0)).concat(p.map(x => F(x)));
      const b = Array(n - q.length).fill(F(0)).concat(q.map(x => F(x)));
      return P.trim(a.map((x, i) => x.add(b[i])));
    },
    scale(p, k) { return P.trim(p.map(x => F(x).mul(F(k)))); },
    mul(p, q) {
      const out = Array(p.length + q.length - 1).fill(F(0));
      p.forEach((a, i) => q.forEach((b, j) => { out[i + j] = out[i + j].add(F(a).mul(F(b))); }));
      return P.trim(out);
    },
    evalAt(p, x) { return p.reduce((s, c) => s.mul(F(x)).add(F(c)), F(0)); },
    // divideix per (x − r)
    deflate(p, r) {
      const out = []; let acc = F(0);
      p.forEach((c, i) => { acc = acc.mul(F(r)).add(F(c)); if (i < p.length - 1) out.push(acc); });
      return out;
    },
    toNumbers(p) { return p.map(x => F(x).toNumber()); }
  };

  // Polinomi característic det(xI − A) per Faddeev–LeVerrier (mònic).
  function charPoly(A) {
    const n = A.length;
    const Af = fr(A);
    let M = Mat.zeros(n, n);
    const c = [F(1)];
    for (let k = 1; k <= n; k++) {
      // M_k = A·M_{k-1} + c_{k-1} I
      const AM = Mat.mul(Af, M);
      for (let i = 0; i < n; i++) AM[i][i] = AM[i][i].add(c[k - 1]);
      M = AM;
      const AMk = Mat.mul(Af, M);
      let tr = F(0);
      for (let i = 0; i < n; i++) tr = tr.add(AMk[i][i]);
      c.push(tr.neg().div(F(k)));
    }
    return c; // coeficients de x^n, x^{n-1}, …, x^0
  }

  // Arrels racionals (amb multiplicitat) d'un polinomi de coeficients racionals.
  function rationalRoots(p) {
    let q = cleanPolyInts(p);
    const roots = [];
    let guard = 0;
    while (q.length > 1 && guard++ < 12) {
      // arrel 0
      if (F(q[q.length - 1]).isZero()) { roots.push(F(0)); q = q.slice(0, -1); continue; }
      const a0 = Math.abs(F(q[q.length - 1]).n), an = Math.abs(F(q[0]).n);
      const divs = k => { const d = []; for (let i = 1; i <= k; i++) if (k % i === 0) d.push(i); return d; };
      let found = null;
      outer: for (const num of divs(a0)) for (const den of divs(an)) for (const s of [1, -1]) {
        const r = new Frac(s * num, den);
        if (P.evalAt(q, r).isZero()) { found = r; break outer; }
      }
      if (!found) break;
      roots.push(found);
      q = P.deflate(q, found);
    }
    return { roots, rest: q };
  }

  function cleanPolyInts(p) {
    const t = P.trim(p);
    let l = 1;
    t.forEach(x => { const d = F(x).d; l = l * d / global.fracGcd(l, d); });
    return t.map(x => F(x).mul(F(l)));
  }

  // Valors propis amb multiplicitat algebraica: [{ value: Frac, alg }]
  function eigenvalues(A) {
    const p = charPoly(A);
    const { roots, rest } = rationalRoots(p);
    const map = [];
    roots.forEach(r => {
      const e = map.find(m => m.value.eq(r));
      if (e) e.alg++; else map.push({ value: r, alg: 1 });
    });
    map.sort((a, b) => a.value.cmp(b.value));
    return { poly: p, list: map, rest, splits: rest.length <= 1 };
  }

  function shift(A, lambda) {
    return A.map((r, i) => r.map((x, j) => (i === j ? F(x).sub(F(lambda)) : F(x))));
  }

  function eigenspace(A, lambda) {
    const B = shift(A, lambda);
    const k = kernel(B);
    return { basis: k.basis.map(cleanInts), geo: k.basis.length, rankShift: A.length - k.basis.length, matrix: B, J: k.J };
  }

  // Anàlisi completa de diagonalització.
  function diagonalize(A) {
    const ev = eigenvalues(A);
    const n = A.length;
    const spaces = ev.list.map(e => Object.assign({ value: e.value, alg: e.alg }, eigenspace(A, e.value)));
    const sumAlg = ev.list.reduce((s, e) => s + e.alg, 0);
    const diag = ev.splits && sumAlg === n && spaces.every(s => s.geo === s.alg);
    let Pm = null, D = null;
    if (diag) {
      const cols = [], vals = [];
      spaces.forEach(s => s.basis.forEach(v => { cols.push(v); vals.push(s.value); }));
      Pm = Array.from({ length: n }, (_, i) => cols.map(c => c[i]));
      D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? vals[i] : F(0))));
    }
    return { poly: ev.poly, eig: spaces, splits: ev.splits && sumAlg === n, diag, P: Pm, D, rest: ev.rest };
  }

  function transposeVecs(cols) { return cols[0].map((_, i) => cols.map(c => c[i])); }

  // Matriu d'una aplicació lineal donada per la imatge dels vectors canònics.
  // Columnes = f(e_j).
  function matrixOfMap(rowsFormula) { return fr(rowsFormula); }

  // Matriu en bases: M(B' ← B) = Q^{-1} · A · P on P = columnes de B, Q = columnes de B'.
  function matrixInBases(A, Bout, Bin) {
    const Pm = transposeVecs(Bin.map(vec));
    const Q = transposeVecs(Bout.map(vec));
    const Qi = Mat.inverse(Q);
    return Mat.mul(Mat.mul(Qi, fr(A)), Pm);
  }

  function matPowVec(A, k, v) {
    let w = vec(v);
    for (let i = 0; i < k; i++) w = Mat.mulVec(A, w);
    return w;
  }

  global.LA = {
    rank, pivotSubset, echelonBasis, independent, kernel, implicitEquations, cleanInts,
    extendBasis, coords, inSpan, combo, sameSpan, charPoly, rationalRoots, eigenvalues,
    eigenspace, diagonalize, shift, transposeVecs, matrixOfMap, matrixInBases, matPowVec,
    Poly: P, isZeroVec, vec, fr
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.LA;
})(typeof window !== 'undefined' ? window : globalThis);
