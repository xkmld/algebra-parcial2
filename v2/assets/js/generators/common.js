/* ============================================================
   Àlgebra · Parcial 2 — Utilitats d'HTML per a enunciats i solucions
   ============================================================ */
(function (global) {
  'use strict';
  const Fmt = global.Fmt, F = global.F, Mat = global.Mat, LA = global.LA;

  const m = s => `<span class="math">${s}</span>`;
  const mc = s => `<p class="math center">${s}</p>`;
  const fh = x => Fmt.fracHTML(F(x));
  const vecHTML = v => '(' + v.map(fh).join(', ') + ')';
  const vecsHTML = list => list.map(vecHTML).join(', ');
  const spanHTML = (list, field) => '⟨' + vecsHTML(list) + '⟩' + (field ? '<sub>' + field + '</sub>' : '');
  const matHTML = (A, o) => Fmt.matHTML(A.map(r => r.map(x => (typeof x === 'string' ? x : F(x)))), o);
  const VARS = ['x', 'y', 'z', 't', 'u', 'v'];
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ' };
  const sup = s => String(s).split('').map(c => SUP[c] || c).join('');

  // Forma lineal a1·x + a2·y + … (coeficients enters o Frac)
  function linForm(coefs, vars) {
    vars = vars || VARS;
    const parts = [];
    coefs.forEach((c, j) => {
      c = F(c);
      if (c.isZero()) return;
      const a = c.abs();
      const term = (a.isOne() ? '' : Fmt.fracHTML(a)) + vars[j];
      parts.push(parts.length ? (c.n < 0 ? ' − ' : ' + ') + term : (c.n < 0 ? '−' : '') + term);
    });
    return parts.join('') || '0';
  }

  function eqHTML(coefs, vars) { return linForm(coefs, vars) + ' = 0'; }

  // f(x, y, z) = (fila1·X, fila2·X, …)
  function mapFormula(A, vars, name) {
    vars = vars || VARS;
    const n = A[0].length;
    return (name || 'f') + '(' + vars.slice(0, n).join(', ') + ') = (' + A.map(r => linForm(r, vars)).join(', ') + ')';
  }

  function stepsHTML(M, label) {
    const tr = Mat.rrefSteps(M.map(r => r.map(x => F(x))));
    if (!tr.steps.length) return `<p class="muted">${label || 'La matriu'} ja és esglaonada reduïda.</p>`;
    return `<details class="steps"><summary>Veure la reducció pas a pas (${tr.steps.length} operacions)</summary>
      <div class="steps-body">${tr.steps.map(s => `<div class="step"><div class="step-op">${Fmt.opHTML(s.op)}</div>${Fmt.matHTML(s.matrix)}</div>`).join('')}</div></details>`;
  }

  // Polinomi (coeficients Frac, grau alt primer) en la variable v.
  function polyHTML(coefs, v) {
    v = v || 'x';
    const deg = coefs.length - 1;
    const parts = [];
    coefs.forEach((c, i) => {
      c = F(c);
      if (c.isZero()) return;
      const p = deg - i;
      const a = c.abs();
      let body;
      if (p === 0) body = Fmt.fracHTML(a);
      else body = (a.isOne() ? '' : Fmt.fracHTML(a)) + v + (p > 1 ? '<sup>' + p + '</sup>' : '');
      parts.push(parts.length ? (c.n < 0 ? ' − ' : ' + ') + body : (c.n < 0 ? '−' : '') + body);
    });
    return parts.join('') || '0';
  }

  // (x − λ)^m amb el signe bonic: (x + 2), (x − 3)², x
  function linFactor(lambda, mult, v) {
    v = v || 'x';
    lambda = F(lambda);
    let base;
    if (lambda.isZero()) base = v;
    else base = '(' + v + (lambda.n < 0 ? ' + ' : ' − ') + Fmt.fracHTML(lambda.abs()) + ')';
    return base + (mult > 1 ? '<sup>' + mult + '</sup>' : '');
  }

  // det(A − xI) factoritzat a partir dels valors propis.
  function factoredCharPoly(eig, n, rest, v) {
    const sign = n % 2 ? '−' : '';
    const restHTML = rest && rest.length > 1 ? '(' + polyHTML(rest, v) + ')' : '';
    return sign + eig.map(e => linFactor(e.value, e.alg, v)).join('') + restHTML;
  }

  // det(A − xI) desenvolupat: (−1)^n · det(xI − A)
  function detAminusX(cp) {
    const n = cp.length - 1;
    return n % 2 ? cp.map(c => F(c).neg()) : cp.map(x => F(x));
  }

  function AminusX(A, v) {
    v = v || 'x';
    return A.map((r, i) => r.map((x, j) => {
      if (i !== j) return Fmt.fracHTML(F(x));
      const a = F(x);
      return a.isZero() ? '−' + v : Fmt.fracHTML(a) + ' − ' + v;
    }));
  }
  function symMatHTML(rows) {
    const n = rows[0].length;
    return '<span class="matrix" style="grid-template-columns:repeat(' + n + ',auto)">' +
      rows.flat().map(c => '<span class="mcell">' + c + '</span>').join('') + '</span>';
  }
  function detBarsHTML(rows) {
    const n = rows[0].length;
    return '<span class="matrix det" style="grid-template-columns:repeat(' + n + ',auto)">' +
      rows.flat().map(c => '<span class="mcell">' + c + '</span>').join('') + '</span>';
  }

  // c·λ^n amb format: 3·2ⁿ, −(−1)ⁿ, 5
  function powTerm(c, lambda, nSym) {
    c = F(c); lambda = F(lambda);
    nSym = nSym || 'n';
    if (c.isZero()) return null;
    if (lambda.isZero()) return null; // 0^n = 0 per a n ≥ 1
    let base;
    if (lambda.isOne()) base = '';
    else if (lambda.n < 0 || !lambda.isInt()) base = '(' + Fmt.fracHTML(lambda) + ')<sup>' + nSym + '</sup>';
    else base = Fmt.fracHTML(lambda) + '<sup>' + nSym + '</sup>';
    const a = c.abs();
    let body;
    if (!base) body = Fmt.fracHTML(a);
    else body = (a.isOne() ? '' : Fmt.fracHTML(a) + '·') + base;
    return { neg: c.n < 0, body };
  }
  function sumTerms(terms) {
    const t = terms.filter(Boolean);
    if (!t.length) return '0';
    return t.map((x, i) => (i ? (x.neg ? ' − ' : ' + ') : (x.neg ? '−' : '')) + x.body).join('');
  }

  // Components de Σ c_i λ_i^n v_i agrupats per λ.
  function powerComponents(coefs, lambdas, vectors, nSym) {
    const n = vectors[0].length;
    const groups = [];
    lambdas.forEach((l, i) => {
      let g = groups.find(x => F(x.l).eq(F(l)));
      if (!g) { g = { l: F(l), w: Array(n).fill(F(0)) }; groups.push(g); }
      for (let k = 0; k < n; k++) g.w[k] = g.w[k].add(F(coefs[i]).mul(F(vectors[i][k])));
    });
    return Array.from({ length: n }, (_, k) => sumTerms(groups.map(g => powTerm(g.w[k], g.l, nSym))));
  }
  function powerExact(coefs, lambdas, vectors) {
    const c = coefs.map(x => F(x).toNumber()), l = lambdas.map(x => F(x).toNumber());
    const V = vectors.map(v => v.map(x => F(x).toNumber()));
    return n => V[0].map((_, k) => c.reduce((s, ci, i) => s + ci * Math.pow(l[i], n) * V[i][k], 0));
  }

  // 3(1, 0, 2) − 2(0, 1, 1)
  function comboHTML(coefs, vecs) {
    const out = [];
    coefs.forEach((c, i) => {
      c = F(c);
      const a = c.abs();
      const body = (a.isOne() ? '' : Fmt.fracHTML(a)) + vecHTML(vecs[i]);
      out.push(out.length ? (c.n < 0 ? ' − ' : ' + ') + body : (c.n < 0 ? '−' : '') + body);
    });
    return out.join('') || '0';
  }

  function choiceYesNo(label, answer) {
    return { type: 'choice', label, options: [{ v: 'si', label: 'Sí' }, { v: 'no', label: 'No' }], answer: answer ? 'si' : 'no' };
  }

  global.G = {
    m, mc, fh, vecHTML, vecsHTML, spanHTML, matHTML, linForm, eqHTML, mapFormula, stepsHTML,
    polyHTML, linFactor, factoredCharPoly, detAminusX, AminusX, symMatHTML, detBarsHTML,
    powTerm, sumTerms, comboHTML, powerComponents, powerExact, choiceYesNo, VARS, sup
  };
})(typeof window !== 'undefined' ? window : globalThis);
