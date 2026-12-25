/* ============================================================
   Àlgebra · Parcial 2 — Validadors de respostes
   Una base no és única: es comprova que la resposta de
   l'estudiant compleixi la definició (LI, genera, pertany…).
   ============================================================ */
(function (global) {
  'use strict';
  const F = global.F;
  const EPS = 1e-7;
  const num = x => (x && typeof x.toNumber === 'function' ? x.toNumber() : Number(x));
  const nv = v => v.map(num);
  const ok = () => null;
  const bad = msg => ({ ok: false, msg });

  function rankNum(rows) {
    if (!rows.length) return 0;
    const A = rows.map(r => r.map(num));
    const m = A.length, n = A[0].length;
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < EPS) continue;
      [A[p], A[r]] = [A[r], A[p]];
      for (let i = 0; i < m; i++) {
        if (i === r) continue;
        const k = A[i][c] / A[r][c];
        for (let j = c; j < n; j++) A[i][j] -= k * A[r][j];
      }
      r++;
    }
    return r;
  }
  const inSpan = (v, basis) => rankNum(basis.concat([v])) === rankNum(basis);
  const mulVec = (A, v) => A.map(row => row.reduce((s, a, k) => s + num(a) * v[k], 0));
  const dot = (a, b) => a.reduce((s, x, i) => s + num(x) * num(b[i]), 0);
  const isZero = v => v.every(x => Math.abs(x) < EPS);
  const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));

  // Base d'un subespai donat per una base de referència.
  function basisOf(ref, opts) {
    opts = opts || {};
    const R = ref.map(nv);
    const dim = rankNum(R);
    const name = opts.name || 'el subespai';
    return rows => {
      if (!rows.length) return dim === 0 ? ok() : bad('Falten vectors: ' + name + ' no és {0}.');
      if (rows.some(isZero)) return bad('Una base no pot contenir el vector zero.');
      if (rankNum(rows) < rows.length) return bad('Els vectors no són linealment independents.');
      const out = rows.findIndex(v => !inSpan(v, R));
      if (out >= 0) return bad('El vector ' + (out + 1) + ' no pertany a ' + name + '.');
      if (rows.length < dim) return bad('Són independents i hi pertanyen, però no generen tot ' + name + ' (en falten).');
      return ok();
    };
  }

  // Sistema d'equacions homogeni que té F com a conjunt de solucions.
  function equationsFor(ref, n) {
    const R = ref.map(nv);
    const dim = rankNum(R);
    return rows => {
      const need = n - dim;
      if (!rows.length) return need === 0 ? ok() : bad('Calen ' + need + ' equacions independents.');
      const wrong = rows.findIndex(w => R.some(v => Math.abs(dot(w, v)) > EPS));
      if (wrong >= 0) return bad('L\'equació ' + (wrong + 1) + ' no la compleixen tots els vectors de F.');
      if (rankNum(rows) < need) return bad('Les equacions són correctes però no n\'hi ha prou d\'independents: el conjunt de solucions és més gran que F.');
      return ok();
    };
  }

  // Vectors que, afegits a una base de F (la de l'estudiant si l'ha validada), donen base de K^n.
  function extensionOf(ref, n, key) {
    const R = ref.map(nv);
    return (rows, ctx) => {
      const B = ctx && key && ctx.values[key] ? ctx.values[key] : R;
      const all = B.concat(rows);
      if (all.length !== n) return bad('En total (base de F + vectors nous) hi ha d\'haver ' + n + ' vectors; en tens ' + all.length + '.');
      if (rankNum(all) < n) return bad('La família que obtens no és linealment independent, per tant no és base.');
      return ok();
    };
  }

  // Coordenades d'u en la base que l'estudiant ha donat a l'apartat de la base (o la de referència).
  function coordsIn(ref, u, key) {
    const R = ref.map(nv), U = nv(u);
    return (c, ctx) => {
      const B = ctx && key && ctx.values[key] ? ctx.values[key] : R;
      if (c.length !== B.length) return bad('Hi ha d\'haver tantes coordenades com vectors té la base (' + B.length + ').');
      const w = U.map((_, j) => B.reduce((s, b, i) => s + c[i] * b[j], 0));
      if (w.every((x, j) => near(x, U[j]))) return ok();
      return bad('Amb aquestes coordenades no obtens u' + (ctx && key && ctx.values[key] ? ' en la teva base de l\'apartat anterior.' : '.'));
    };
  }

  // Base de F que contingui u.
  function basisContaining(ref, u) {
    const check = basisOf(ref, { name: 'F' });
    const U = nv(u);
    return rows => {
      const r = check(rows);
      if (r) return r;
      if (!rows.some(v => v.every((x, j) => near(x, U[j])))) return bad('Cap dels vectors és exactament u.');
      return ok();
    };
  }

  // Vectors propis de valor propi λ: base de E_λ.
  function eigenBasisFor(A, lambda) {
    const L = num(lambda);
    return rows => {
      if (!rows.length) return bad('Falten vectors.');
      if (rows.some(isZero)) return bad('Un vector propi no pot ser zero.');
      const w = rows.findIndex(v => !mulVec(A, v).every((x, j) => near(x, L * v[j])));
      if (w >= 0) return bad('El vector ' + (w + 1) + ' no compleix f(v) = ' + global.Fmt.fracPlain(F(lambda)) + '·v.');
      if (rankNum(rows) < rows.length) return bad('No són linealment independents.');
      const n = A.length;
      const shifted = A.map((r, i) => r.map((x, j) => num(x) - (i === j ? L : 0)));
      const geo = n - rankNum(shifted);
      if (rows.length < geo) return bad('En falten: dim E = ' + geo + '.');
      return ok();
    };
  }

  // Base de K^n formada per vectors propis.
  function eigenBasis(A) {
    const n = A.length;
    return rows => {
      if (rows.length !== n) return bad('Una base de K^' + n + ' té ' + n + ' vectors.');
      if (rows.some(isZero)) return bad('Un vector propi no pot ser zero.');
      const w = rows.findIndex(v => {
        const Av = mulVec(A, v);
        return rankNum([Av, v]) > 1;
      });
      if (w >= 0) return bad('El vector ' + (w + 1) + ' no és vector propi (f(v) no és múltiple de v).');
      if (rankNum(rows) < n) return bad('No són linealment independents.');
      return ok();
    };
  }

  // P invertible amb columnes vectors propis.
  function eigenP(A) {
    const n = A.length;
    return M => {
      const cols = M[0].map((_, j) => M.map(r => r[j]));
      if (rankNum(cols) < n) return bad('P no és invertible (les columnes no són independents).');
      const w = cols.findIndex(v => rankNum([mulVec(A, v), v]) > 1);
      if (w >= 0) return bad('La columna ' + (w + 1) + ' de P no és vector propi.');
      return ok();
    };
  }

  // D diagonal amb A·P = P·D (fent servir la P de l'estudiant si l'ha validada).
  function diagD(A, key, refEigen) {
    const n = A.length;
    return (D, ctx) => {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && Math.abs(D[i][j]) > EPS) return bad('D ha de ser diagonal.');
      const P = ctx && key && ctx.values[key];
      if (P) {
        for (let j = 0; j < n; j++) {
          const col = P.map(r => r[j]);
          const Av = mulVec(A, col);
          if (!Av.every((x, i) => near(x, D[j][j] * col[i]))) return bad('La columna ' + (j + 1) + ' de la teva P no té valor propi ' + D[j][j] + '. L\'ordre de D ha de seguir el de les columnes de P.');
        }
        return ok();
      }
      const got = D.map((r, i) => r[i]).sort((a, b) => a - b);
      const want = refEigen.map(num).sort((a, b) => a - b);
      return got.every((x, i) => near(x, want[i])) ? ok() : bad('La diagonal ha de contenir els valors propis amb la seva multiplicitat.');
    };
  }

  // Conjunt de nombres (ordre indiferent, sense repetir).
  function numberSet(values) {
    const want = values.map(num).sort((a, b) => a - b);
    return rows => {
      const got = rows.map(r => r[0]).sort((a, b) => a - b);
      if (got.length !== want.length) return bad(want.length === 0 ? 'No n\'hi ha cap: deixa-ho en blanc.' : 'N\'hi ha ' + want.length + '.');
      return got.every((x, i) => near(x, want[i])) ? ok() : bad('Algun valor no és correcte.');
    };
  }

  global.Checks = {
    basisOf, equationsFor, extensionOf, coordsIn, basisContaining, eigenBasisFor, eigenBasis,
    eigenP, diagD, numberSet, rankNum, inSpan, mulVec, num, nv
  };
})(typeof window !== 'undefined' ? window : globalThis);
