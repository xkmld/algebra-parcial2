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
      if (c.isZero() && coefs.length > 1) return;
      const body = (a.isOne() ? '' : Fmt.fracHTML(a)) + vecHTML(vecs[i]);
      out.push(out.length ? (c.n < 0 ? ' − ' : ' + ') + body : (c.n < 0 ? '−' : '') + body);
    });
    return out.join('') || '0';
  }

  function choiceYesNo(label, answer) {
    return { type: 'choice', label, options: [{ v: 'si', label: 'Sí' }, { v: 'no', label: 'No' }], answer: answer ? 'si' : 'no' };
  }


  /* ============================================================
     Redacció "com a classe": Gauss a mà (sense fraccions),
     substitució enrere, polinomi característic per menors i Ruffini.
     ============================================================ */
  const igcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const Fsub = i => 'F<sub>' + (i + 1) + '</sub>';
  const cp = M => M.map(r => r.slice());
  function signedTerm(k, what) { // +3F₁, −F₂
    k = F(k);
    if (k.isZero()) return '';
    const a = k.abs();
    return (k.n < 0 ? ' − ' : ' + ') + (a.isOne() ? '' : Fmt.fracHTML(a)) + what;
  }

  // Esglaonament per files com es fa a mà: pivots ±1 si n'hi ha, combinacions enteres
  // F_i : aF_i − bF_p (notació de les solucions del professor) i simplificació pel mcd. opts.augment = nº de columnes de la dreta
  // que no fan de pivot (terme independent).
  function gaussInt(M, opts) {
    opts = opts || {};
    let A = M.map(r => r.map(x => F(x)));
    const rows = A.length, cols = A[0].length;
    const pivCols = cols - (opts.augment || 0);
    const stages = [{ ops: [], mat: cp(A) }];
    const clear = [];
    A = A.map((r, i) => {
      const l = r.reduce((acc, x) => acc * x.d / igcd(acc, x.d), 1);
      if (l === 1) return r;
      clear.push(Fsub(i) + ' : ' + l + Fsub(i));
      return r.map(x => x.mul(F(l)));
    });
    if (clear.length) stages.push({ ops: clear, mat: cp(A), note: 'traiem denominadors' });
    let pr = 0;
    const pivots = [];
    for (let c = 0; c < pivCols && pr < rows; c++) {
      let best = -1;
      for (let i = pr; i < rows; i++) {
        if (A[i][c].isZero()) continue;
        if (best < 0 || A[i][c].abs().toNumber() < A[best][c].abs().toNumber()) best = i;
      }
      if (best < 0) continue;
      if (!A[pr][c].isZero() && A[pr][c].abs().isOne()) best = pr;
      if (best !== pr) {
        const t = A[pr]; A[pr] = A[best]; A[best] = t;
        stages.push({ ops: [Fsub(pr) + ' ↔ ' + Fsub(best)], mat: cp(A) });
      }
      const ops = [];
      const a = A[pr][c];
      for (let i = pr + 1; i < rows; i++) {
        const b = A[i][c];
        if (b.isZero()) continue;
        let row, rhs;
        const q = b.div(a);
        if (q.isInt()) {
          row = A[i].map((x, j) => x.sub(q.mul(A[pr][j])));
          rhs = Fsub(i) + signedTerm(q.neg(), Fsub(pr));
        } else {
          const g = igcd(a.n, b.n);
          let a1 = a.n / g, b1 = b.n / g;
          if (a1 < 0) { a1 = -a1; b1 = -b1; }
          row = A[i].map((x, j) => x.mul(F(a1)).sub(A[pr][j].mul(F(b1))));
          rhs = (a1 === 1 ? '' : a1) + Fsub(i) + signedTerm(F(-b1), Fsub(pr));
        }
        const gg = row.reduce((acc, x) => igcd(acc, x.n), 0);
        if (gg > 1) { row = row.map(x => x.div(F(gg))); rhs = '(' + rhs + ')/' + gg; }
        A[i] = row;
        ops.push(Fsub(i) + ' : ' + rhs);
      }
      if (ops.length) stages.push({ ops, mat: cp(A) });
      pivots.push({ row: pr, col: c });
      pr++;
    }
    return { stages, E: A, pivots, rank: pivots.length, augment: opts.augment || 0, cols };
  }

  function gaussChainHTML(res, opts) {
    opts = opts || {};
    const mo = res.augment ? { augment: res.cols - res.augment } : {};
    if (res.stages.length === 1) return `<div class="gauss-chain">${Fmt.matHTML(res.stages[0].mat, mo)}</div><p class="muted">${opts.already || 'Ja és esglaonada: no cal fer cap operació.'}</p>`;
    return '<div class="gauss-chain">' + Fmt.matHTML(res.stages[0].mat, mo) + res.stages.slice(1).map(s =>
      `<span class="gauss-arrow"><span class="gauss-ops">${s.ops.join('<br>')}</span><span class="gauss-sym">⟶</span></span>${Fmt.matHTML(s.mat, mo)}`).join('') + '</div>';
  }

  // Expressió c + Σ fₖ·lliureₖ
  function affineHTML(c, f, names) {
    const lin = f.some(x => !F(x).isZero()) ? linForm(f, names) : '';
    c = F(c);
    if (!lin) return Fmt.fracHTML(c);
    if (c.isZero()) return lin;
    return lin + (c.n < 0 ? ' − ' : ' + ') + Fmt.fracHTML(c.abs());
  }

  // Resol per substitució enrere un sistema ja esglaonat (res de gaussInt). Retorna les
  // línies "de la fila k …" i l'expressió de cada incògnita en funció de les lliures.
  function backSub(res, vars) {
    const E = res.E, n = res.cols - res.augment;
    const pivCols = res.pivots.map(p => p.col);
    const free = [];
    for (let j = 0; j < n; j++) if (!pivCols.includes(j)) free.push(j);
    const fnames = free.map(j => vars[j]);
    const expr = Array(n);
    free.forEach((j, k) => { expr[j] = { c: F(0), f: free.map((_, kk) => F(kk === k ? 1 : 0)) }; });
    const lines = [];
    for (let t = res.pivots.length - 1; t >= 0; t--) {
      const { row, col } = res.pivots[t];
      const r = E[row], a = r[col];
      let c = res.augment ? r[n] : F(0);
      let f = free.map(() => F(0));
      for (let j = col + 1; j < n; j++) {
        if (r[j].isZero()) continue;
        c = c.sub(r[j].mul(expr[j].c));
        f = f.map((x, k) => x.sub(r[j].mul(expr[j].f[k])));
      }
      expr[col] = { c: c.div(a), f: f.map(x => x.div(a)) };
      lines.unshift({ row, col, eq: linForm(r.slice(0, n), vars) + ' = ' + Fmt.fracHTML(res.augment ? r[n] : F(0)), sol: vars[col] + ' = ' + affineHTML(expr[col].c, expr[col].f, fnames) });
    }
    const inconsistent = res.augment && E.some(r => r.slice(0, n).every(x => x.isZero()) && !r[n].isZero());
    return { lines: lines.reverse(), expr, free, fnames, inconsistent };
  }

  function backSubLinesHTML(bs) {
    if (!bs.lines.length) return '';
    return '<div class="eqsys backsub">' + bs.lines.map(l => `<div>Fila ${l.row + 1}: ${m(l.eq)}${l.eq === l.sol ? '' : ' &nbsp;⇒&nbsp; ' + m(l.sol)}</div>`).join('') + '</div>';
  }

  // Nucli d'una matriu redactat: esglaonar, rang, substitució enrere, forma paramètrica, base.
  // chosen (opcional): base que volem donar (múltiples dels vectors "lliure = 1").
  function kernelHTML(M, vars, opts) {
    opts = opts || {};
    const n = M[0].length;
    vars = (vars || VARS).slice(0, n);
    const res = gaussInt(M);
    const bs = backSub(res, vars);
    const raw = bs.free.map((_, k) => bs.expr.map(e => e.f[k]));
    const chosen = opts.chosen ? opts.chosen.map(v => v.map(x => F(x))) : raw.map(v => {
      const c = global.LA.cleanInts(v);
      return c[bs.free[raw.indexOf(v)]].n < 0 ? c.map(x => x.neg()) : c;
    });
    const scaleOf = (v, k) => F(v[bs.free[k]]);
    let html = opts.noChain ? '' : gaussChainHTML(res, opts);
    html += `<p>${m('rang = ' + res.rank)}, per tant hi ha ${m(n + ' − ' + res.rank + ' = ' + (n - res.rank))} ${n - res.rank === 1 ? 'incògnita lliure (grau de llibertat)' : 'incògnites lliures (graus de llibertat)'}${bs.free.length ? ': ' + m(bs.fnames.join(', ')) : ''}.</p>`;
    if (!bs.free.length) return { html: html + '<p>Només hi ha la solució trivial: el nucli és ' + m('{0}') + '.</p>', basis: [], res, bs };
    html += '<p>Substitució enrere, de baix a dalt:</p>' + backSubLinesHTML(bs);
    const gen = '(' + vars.join(', ') + ') = ' + raw.map((v, k) => bs.fnames[k] + vecHTML(v)).join(' + ');
    html += `<p>Solució general: ${m(gen)}.</p>`;
    const fracs = raw.some(v => v.some(x => !F(x).isInt()));
    const assign = chosen.map((v, k) => bs.fnames.map((nm, kk) => nm + ' = ' + (kk === k ? Fmt.fracHTML(scaleOf(v, k)) : '0')).join(', '));
    html += `<p>Prenent ${assign.map(a => m(a)).join(' i després ')}${fracs ? ' (valors triats per evitar fraccions)' : ''}, obtenim ${chosen.length > 1 ? 'els vectors' : 'el vector'} ${m(vecsHTML(chosen))}.</p>`;
    return { html, basis: chosen, res, bs };
  }

  // Sistema compatible determinat [M | b] redactat (coordenades).
  function solveHTML(M, b, vars) {
    const aug = M.map((r, i) => r.concat([F(b[i])]));
    const res = gaussInt(aug, { augment: 1 });
    const bs = backSub(res, vars);
    let html = gaussChainHTML(res);
    if (bs.inconsistent) return { html: html + '<p>Hi ha una fila ' + m('(0 … 0 | c)') + ' amb ' + m('c ≠ 0') + ': el sistema és <strong>incompatible</strong>.</p>', sol: null };
    html += '<p>Substitució enrere:</p>' + backSubLinesHTML(bs);
    return { html, sol: bs.expr.map(e => e.c) };
  }


  // Ampliar una família independent a base de K^n, com a classe: esglaonar per files, mirar
  // les columnes amb pivot i afegir els vectors canònics e_j de les columnes SENSE pivot.
  function extendHTML(rowsIn, n) {
    const rows = rowsIn.map(r => r.map(x => F(x)));
    const res = gaussInt(rows);
    const E = res.E.filter(r => r.some(x => !x.isZero()));
    const pc = res.pivots.map(p => p.col);
    const added = [];
    for (let j = 0; j < n; j++) if (!pc.includes(j)) added.push(j);
    const e = j => Array.from({ length: n }, (_, k) => F(k === j ? 1 : 0));
    const all = E.map((r, i) => ({ r, c: pc[i] })).concat(added.map(j => ({ r: e(j), c: j }))).sort((a, b) => a.c - b.c).map(o => o.r);
    const cols = js => js.map(j => j + 1).join(', ');
    let html = `<p>Posem els vectors com a <strong>files</strong> i esglaonem:</p>${gaussChainHTML(res, { already: 'Ja és esglaonada.' })}`;
    html += `<p>Hi ha pivot ${pc.length === 1 ? 'a la columna' : 'a les columnes'} ${m(cols(pc))}${added.length ? '; falta pivot ' + (added.length === 1 ? 'a la columna' : 'a les columnes') + ' ' + m(cols(added)) : ''}. ${added.length ? 'Afegim ' + (added.length === 1 ? 'el vector canònic' : 'els vectors canònics') + ' ' + m(added.map(j => 'e<sub>' + (j + 1) + '</sub> = ' + vecHTML(e(j))).join(', ')) + ': cadascun posa un pivot on faltava, i la matriu (ordenant les files) queda esglaonada amb ' + n + ' pivots:' : 'Ja hi ha ' + n + ' pivots: no cal afegir res.'}</p>`;
    if (added.length) html += mc(matHTML(all)) + `<p>${m('rang = ' + n)}: són ${n} vectors linealment independents de ${m('K<sup>' + n + '</sup>')}, que té dimensió ${n}, per tant formen base.</p>`;
    return { html, added, addedVecs: added.map(e), echelon: E, pivots: pc, basis: rows.concat(added.map(e)) };
  }

  // Equacions implícites com a classe: base (en files) + vector genèric (x, y, z, …) com a
  // última fila; esglaonem i el que queda a l'última fila s'ha d'anul·lar.
  function implicitHTML(rowsIn, vars) {
    const n = rowsIn[0].length;
    vars = (vars || VARS).slice(0, n);
    const pre = gaussInt(rowsIn.map(r => r.map(x => F(x))));
    const E = pre.E.filter(r => r.some(x => !x.isZero()));
    const piv = pre.pivots;
    const r = E.length;
    let g = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, k) => F(j === k ? 1 : 0)));
    const lf = L => linForm(L, vars);
    const isZ = L => L.every(x => F(x).isZero());
    const snap = () => E.map(row => row.map(x => Fmt.fracHTML(x))).concat([g.map(lf)]);
    const stages = [{ ops: [], rows: snap() }];
    const gi = Fsub(r);
    piv.forEach(({ row: t, col: c }) => {
      let a = E[t][c], L = g[c];
      if (isZ(L)) return;
      if (a.n < 0) { a = a.neg(); L = L.map(x => x.neg()); }
      g = g.map((Lj, j) => Lj.map((coef, k) => coef.mul(a).sub(L[k].mul(E[t][j]))));
      const nz = L.filter(x => !x.isZero()).length;
      let term;
      if (nz === 1) {
        const k = L.findIndex(x => !x.isZero()), cf = L[k];
        term = (cf.n < 0 ? ' + ' : ' − ') + (cf.abs().isOne() ? '' : Fmt.fracHTML(cf.abs())) + vars[k] + Fsub(t);
      } else term = ' − (' + lf(L) + ')' + Fsub(t);
      stages.push({ ops: [gi + ' : ' + (a.isOne() ? '' : Fmt.fracHTML(a)) + gi + term], rows: snap() });
    });
    const eqs = [];
    for (let j = 0; j < n; j++) {
      if (piv.some(p => p.col === j)) continue;
      let L = g[j];
      if (isZ(L)) continue;
      const gg = L.reduce((acc, x) => igcd(acc, x.n), 0);
      if (gg > 1) L = L.map(x => x.div(F(gg)));
      if (L.find(x => !x.isZero()).n < 0) L = L.map(x => x.neg());
      eqs.push(L);
    }
    let html = '';
    if (pre.stages.length > 1) html += `<p>Primer esglaonem la base (en files):</p>${gaussChainHTML(pre)}`;
    html += `<p>Un vector ${m('(' + vars.join(', ') + ')')} és del subespai si i només si afegir-lo com a fila <strong>no</strong> augmenta el rang, és a dir, si en esglaonar l'última fila queda nul·la:</p>`;
    html += '<div class="gauss-chain">' + symMatHTML(stages[0].rows) + stages.slice(1).map(s =>
      `<span class="gauss-arrow"><span class="gauss-ops">${s.ops.join('<br>')}</span><span class="gauss-sym">⟶</span></span>${symMatHTML(s.rows)}`).join('') + '</div>';
    html += `<p>A les columnes sense pivot ${eqs.length === 1 ? 'queda' : 'queden'} ${eqs.length ? m(piv.length < n ? Array.from({ length: n }, (_, j) => j).filter(j => !piv.some(p => p.col === j) && !isZ(g[j])).map(j => lf(g[j])).join(', ') : '') : 'zeros'}: ${eqs.length === 1 ? 'ha' : 'han'} de valer 0.</p>`;
    return { html, eqs, rank: r };
  }

  /* ---------- polinomis (coeficients Frac, grau baix primer) ---------- */
  const PL = {
    norm(p) { p = p.map(x => F(x)); while (p.length > 1 && p[p.length - 1].isZero()) p.pop(); return p; },
    add(a, b) { return PL.norm(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => F(a[i] || 0).add(F(b[i] || 0)))); },
    scale(a, k) { return PL.norm(a.map(x => F(x).mul(F(k)))); },
    mul(a, b) { const r = Array(a.length + b.length - 1).fill(F(0)); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = r[i + j].add(F(x).mul(F(y))); })); return PL.norm(r); },
    isZero(a) { return a.every(x => F(x).isZero()); },
    html(a, v) { return polyHTML(a.slice().reverse(), v); },
    eval(a, x) { return a.reduceRight((s, c) => s.mul(F(x)).add(F(c)), F(0)); }
  };

  // Entrada (i, j) de A − xI com a polinomi i com a text
  const entryPoly = (A, i, j) => (i === j ? [F(A[i][j]), F(-1)] : [F(A[i][j])]);
  function entryText(A, i, j, v, paren) {
    if (i !== j) { const t = Fmt.fracHTML(F(A[i][j])); return paren && F(A[i][j]).n < 0 ? '(' + t + ')' : t; }
    const a = F(A[i][j]);
    const t = a.isZero() ? '−' + v : Fmt.fracHTML(a) + ' − ' + v;
    return paren ? '(' + t + ')' : t;
  }
  function minor2Text(A, rs, cs, v) {
    const [r1, r2] = rs, [c1, c2] = cs;
    const z = (i, j) => i !== j && F(A[i][j]).isZero();
    const mul = (a, b) => (a.endsWith(')') && b.startsWith('(') ? a + b : a + '·' + b);
    const t1 = z(r1, c1) || z(r2, c2) ? '' : mul(entryText(A, r1, c1, v, true), entryText(A, r2, c2, v, true));
    const t2 = z(r1, c2) || z(r2, c1) ? '' : mul(entryText(A, r1, c2, v, true), entryText(A, r2, c1, v, true));
    if (!t1 && !t2) return '0';
    if (!t2) return t1;
    return (t1 || '0') + ' − ' + t2;
  }
  const det2Poly = (A, rs, cs) => PL.add(PL.mul(entryPoly(A, rs[0], cs[0]), entryPoly(A, rs[1], cs[1])), PL.scale(PL.mul(entryPoly(A, rs[0], cs[1]), entryPoly(A, rs[1], cs[0])), -1));

  // Taula de Ruffini de p (grau alt primer) entre (x − r)
  function ruffiniHTML(desc, r) {
    const q = [desc[0]];
    for (let i = 1; i < desc.length; i++) q.push(F(desc[i]).add(F(r).mul(q[i - 1])));
    const mid = [''].concat(q.slice(0, -1).map(x => Fmt.fracHTML(F(r).mul(x))));
    return {
      quotient: q.slice(0, -1),
      html: `<table class="ruffini"><tr><td></td>${desc.map(c => '<td>' + Fmt.fracHTML(F(c)) + '</td>').join('')}</tr>
        <tr><td class="rr">${Fmt.fracHTML(F(r))}</td>${mid.map(c => '<td>' + c + '</td>').join('')}</tr>
        <tr class="rq"><td></td>${q.map((c, i) => '<td' + (i === q.length - 1 ? ' class="rrest"' : '') + '>' + Fmt.fracHTML(c) + '</td>').join('')}</tr></table>`
    };
  }

  // Arrels d'un polinomi de 2n grau (asc) amb la fórmula, si són racionals
  function quadRootsHTML(q, v, roots) {
    const [c, b, a] = q.map(x => F(x));
    const disc = b.mul(b).sub(F(4).mul(a).mul(c));
    const txt = `${m(PL.html(q, v) + ' = 0')} ⇒ ${m(v + ' = (' + Fmt.fracHTML(b.neg()) + ' ± √' + Fmt.fracHTML(disc) + ') / ' + Fmt.fracHTML(F(2).mul(a)))}`;
    if (disc.n < 0) return txt + ': discriminant negatiu, cap arrel real.';
    if (!roots || roots.length !== 2) return txt + '.';
    if (F(roots[0]).eq(F(roots[1]))) return txt + ' ⇒ ' + m(v + ' = ' + Fmt.fracHTML(F(roots[0]))) + ' (arrel doble).';
    return txt + ' ⇒ ' + m(roots.map(r => v + ' = ' + Fmt.fracHTML(F(r))).join(', ')) + '.';
  }

  // Redacció completa de p_A(x) = det(A − xI) per a 2×2 i 3×3.
  // eig: [{ value, alg }] arrels racionals. Retorna HTML.
  function charPolyHTML(A, eig, v) {
    v = v || 'x';
    const n = A.length;
    const bars = detBarsHTML(AminusX(A, v));
    const roots = []; eig.forEach(e => { for (let k = 0; k < e.alg; k++) roots.push(F(e.value)); });
    let out = '';
    let pAsc;
    if (n === 2) {
      pAsc = det2Poly(A, [0, 1], [0, 1]);
      out += mc('p<sub>A</sub>(' + v + ') = det(A − ' + v + 'I) = ' + bars + ' = ' + minor2Text(A, [0, 1], [0, 1], v) + ' = ' + PL.html(pAsc, v));
      out += `<p>(Drecera 2×2: ${m('p<sub>A</sub>(' + v + ') = ' + v + '<sup>2</sup> − tr(A)' + v + ' + det(A)')}.)</p>`;
      if (roots.length === 2) out += '<p>' + quadRootsHTML(pAsc, v, eig.flatMap(e => Array(e.alg).fill(e.value))) + '</p>';
      else out += '<p>' + quadRootsHTML(pAsc, v) + '</p>';
      return { html: out, poly: pAsc };
    }
    // 3×3: línia amb més zeros (només fora de la diagonal poden ser 0)
    const lines = [];
    for (let i = 0; i < 3; i++) lines.push({ kind: 'row', idx: i, cells: [0, 1, 2].map(j => [i, j]) });
    for (let j = 0; j < 3; j++) lines.push({ kind: 'col', idx: j, cells: [0, 1, 2].map(i => [i, j]) });
    const zeros = L => L.cells.filter(([i, j]) => i !== j && F(A[i][j]).isZero()).length;
    let best = lines[0];
    lines.forEach(L => { if (zeros(L) > zeros(best)) best = L; });
    const terms = best.cells.filter(([i, j]) => !(i !== j && F(A[i][j]).isZero())).map(([i, j]) => {
      const rs = [0, 1, 2].filter(x => x !== i), cs = [0, 1, 2].filter(x => x !== j);
      const sgn = (i + j) % 2 ? -1 : 1;
      const minorRows = rs.map(r => cs.map(c => entryText(A, r, c, v, false)));
      return { i, j, sgn, rs, cs, minorBars: detBarsHTML(minorRows), minorTxt: minor2Text(A, rs, cs, v), minorPoly: det2Poly(A, rs, cs), entry: entryText(A, i, j, v, true), entryPoly: entryPoly(A, i, j) };
    });
    const z = zeros(best);
    out += `<p>Desenvolupem per la ${best.kind === 'row' ? 'fila' : 'columna'} ${best.idx + 1}${z ? ' (té ' + (z === 1 ? 'un zero' : z + ' zeros') + ')' : ''}:</p>`;
    const join = (arr) => arr.map((t, k) => (t.sgn < 0 ? (k ? ' − ' : '−') : (k ? ' + ' : '')) + t.body).join('');
    out += mc('p<sub>A</sub>(' + v + ') = det(A − ' + v + 'I) = ' + bars + ' = ' + join(terms.map(t => ({ sgn: t.sgn, body: t.entry + '·' + t.minorBars }))));
    out += mc('= ' + join(terms.map(t => ({ sgn: t.sgn, body: t.entry + '·[' + t.minorTxt + ']' }))));
    const simp = terms.map(t => {
      let sgn = t.sgn, ent = t.entry;
      const off = t.i !== t.j, a = F(A[t.i][t.j]);
      if (off && a.abs().isOne()) { if (a.n < 0) sgn = -sgn; ent = ''; }
      else if (off && a.n < 0) { sgn = -sgn; ent = Fmt.fracHTML(a.abs()); }
      const mp = PL.html(t.minorPoly, v);
      const body = t.minorPoly.length > 1 ? ent + '(' + mp + ')' : (ent ? ent + '·' + (F(t.minorPoly[0]).n < 0 ? '(' + mp + ')' : mp) : (F(t.minorPoly[0]).n < 0 ? '(' + mp + ')' : mp));
      return { sgn, body };
    });
    out += mc('= ' + join(simp));
    pAsc = terms.reduce((acc, t) => PL.add(acc, PL.scale(PL.mul(t.entryPoly, t.minorPoly), t.sgn)), [F(0)]);
    if (terms.length === 1 && terms[0].i === terms[0].j) {
      // ja surt factoritzat: (a − x)·q(x)
      const t = terms[0];
      out += `<p>Ja tenim un factor: ${m(t.entry)}, que dona ${m(v + ' = ' + Fmt.fracHTML(F(A[t.i][t.j])))}. Falta el factor de 2n grau:</p>`;
      const r1 = F(A[t.i][t.j]);
      const others = roots.slice();
      const idx = others.findIndex(x => x.eq(r1));
      if (idx >= 0) others.splice(idx, 1);
      out += '<p>' + quadRootsHTML(t.minorPoly, v, roots.length === 3 ? others : null) + '</p>';
      return { html: out, poly: pAsc };
    }
    const lead = F(pAsc[pAsc.length - 1]);
    const monic = PL.scale(pAsc, F(1).div(lead));
    const pre = lead.eq(F(-1)) ? '−' : lead.isOne() ? '' : Fmt.fracHTML(lead);
    out += mc('= ' + PL.html(pAsc, v) + (lead.isOne() ? '' : ' = ' + pre + '(' + PL.html(monic, v) + ')'));
    if (!roots.length) return { html: out + '<p>No té arrels racionals.</p>', poly: pAsc };
    // Ruffini amb la primera arrel entera (sobre el polinomi mònic)
    const r = roots.find(x => x.isInt()) || roots[0];
    const desc = monic.slice().reverse();
    const ru = ruffiniHTML(desc, r);
    const c0 = F(monic[0]);
    out += `<p>Busquem arrels enteres entre els divisors del terme independent (${m(Fmt.fracHTML(c0))}). Provem ${m(v + ' = ' + Fmt.fracHTML(r))}: dona 0 ✓. Ruffini:</p>${ru.html}`;
    const q = ru.quotient.slice().reverse();
    out += mc('p<sub>A</sub>(' + v + ') = ' + pre + linFactor(r, 1, v) + '(' + PL.html(q, v) + ')');
    const rest = roots.slice(); rest.splice(rest.findIndex(x => x.eq(r)), 1);
    out += '<p>' + quadRootsHTML(q, v, roots.length === 3 ? rest : null) + '</p>';
    return { html: out, poly: pAsc };
  }

  global.G = {
    m, mc, fh, vecHTML, vecsHTML, spanHTML, matHTML, linForm, eqHTML, mapFormula, stepsHTML,
    polyHTML, linFactor, factoredCharPoly, detAminusX, AminusX, symMatHTML, detBarsHTML,
    powTerm, sumTerms, comboHTML, powerComponents, powerExact, choiceYesNo, VARS, sup,
    gaussInt, gaussChainHTML, backSub, backSubLinesHTML, kernelHTML, solveHTML, charPolyHTML, ruffiniHTML, PL, affineHTML, extendHTML, implicitHTML
  };
})(typeof window !== 'undefined' ? window : globalThis);
