/* ============================================================
   Àlgebra · Parcial 2 — Exercici 3: diagonalització
   Polinomi característic, valors i vectors propis, criteri,
   P i D, coordenades en la base de vectors propis, f^k(v),
   fórmula per a A^n i casos amb paràmetre.
   ============================================================ */
(function (global) {
  'use strict';
  const F = global.F, Fmt = global.Fmt, LA = global.LA, Mat = global.Mat, Frac = global.Frac;
  const G = global.G, C = global.Checks;
  const { m, mc, fh, vecHTML, vecsHTML, matHTML } = G;
  const LETTER = i => '(' + 'abcdefgh'[i] + ')';
  const num = x => F(x).toNumber();

  function tr2(A) {
    const n = A.length;
    let s = F(0);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s = s.add(F(A[i][i]).mul(F(A[j][j])).sub(F(A[i][j]).mul(F(A[j][i]))));
    return s;
  }
  const trace = A => A.reduce((s, r, i) => s.add(F(r[i])), F(0));

  const flatRoots = eig => eig.flatMap(e => Array(e.alg).fill(F(e.value)));
  const shiftName = l => { l = F(l); if (l.isZero()) return 'A'; const a = l.abs(); return 'A ' + (l.n < 0 ? '+ ' : '− ') + (a.isOne() ? '' : fh(a)) + 'I'; };
  // Base de cada E_λ amb la incògnita lliure positiva (com quan fas "prenent z = 1")
  function normalizeEigBases(A, dz) {
    dz.eig.forEach(e => {
      const fr = LA.kernel(LA.shift(A, e.value)).free;
      e.basis = e.basis.map((b, k) => (F(b[fr[k]]).n < 0 ? b.map(x => F(x).neg()) : b));
    });
    return dz;
  }

  // Solució del polinomi característic (reutilitzable), redactada com a classe:
  // desenvolupament per la fila/columna amb més zeros, Ruffini i comprovació tr/det.
  function polySolution(A, dz, v) {
    v = v || 'λ';
    const n = A.length;
    const eig = dz.eig;
    const rest = dz.rest && dz.rest.length > 1 ? dz.rest : null;
    const cp = G.charPolyHTML(A, eig, v);
    const roots = flatRoots(eig);
    const sum = roots.reduce((s, r) => s.add(r), F(0)), prod = roots.reduce((s, r) => s.mul(r), F(1));
    const check = roots.length === n
      ? `<p class="sol-check">Comprovació: la suma dels valors propis (comptant multiplicitats) és ${m(roots.map(r => (r.n < 0 ? '(' + fh(r) + ')' : fh(r))).join(' + ') + ' = ' + fh(sum))} ${m('= tr A')} ✓, i el producte és ${m(fh(prod) + ' = det A')} ✓.</p>`
      : '';
    return `
      ${cp.html}
      <p class="answer">${m('p<sub>A</sub>(' + v + ') = ' + G.factoredCharPoly(eig, n, rest, v))}</p>
      <p>${eig.length ? 'Per tant, els valors propis són ' + eig.map((e, i) => m('λ<sub>' + (i + 1) + '</sub> = ' + fh(e.value)) + ' (multiplicitat algebraica ' + e.alg + ')').join(', ') + '.' : 'No té valors propis racionals.'}${rest ? ' El factor ' + m(G.polyHTML(rest, v)) + ' no té arrels reals.' : ''}</p>
      ${check}`;
  }

  // Subespai propi E_λ = Ker(A − λI) redactat: esglaonar, rang, substitució enrere, base i comprovació.
  function eigSolution(A, e) {
    const n = A.length;
    const lam = F(e.value);
    const B = LA.shift(A, lam);
    const nm = shiftName(lam);
    const K = G.kernelHTML(B, G.VARS.slice(0, n), { chosen: e.basis });
    const rk = n - e.geo;
    const allMult = rk === 1 && n > 2 ? `<p>Observem que totes les files de ${m(nm)} són múltiples les unes de les altres (rang 1): ${m('E<sub>' + fh(lam) + '</sub>')} és el conjunt de solucions d'una sola equació.</p>` : '';
    return `
      <p><strong>${m('λ = ' + fh(lam))}</strong> (multiplicitat algebraica ${e.alg}): ${m('E<sub>' + fh(lam) + '</sub> = Ker(' + nm + ')')}. Esglaonem ${m(nm)}:</p>
      ${allMult}
      ${K.html}
      <p class="answer">${m('E<sub>' + fh(lam) + '</sub> = ⟨' + vecsHTML(e.basis) + '⟩')}, &nbsp; ${m('dim E<sub>' + fh(lam) + '</sub> = ' + n + ' − rang(' + nm + ') = ' + n + ' − ' + rk + ' = ' + e.geo)}</p>
      <p class="sol-check">Comprovació: ${e.basis.map(b => m('A' + vecHTML(b) + ' = ' + vecHTML(Mat.mulVec(A, b)) + ' = ' + (lam.n < 0 ? '(' + fh(lam) + ')' : fh(lam)) + '·' + vecHTML(b))).join('; ')} ✓</p>`;
  }

  function criterionHTML(dz, n) {
    if (!dz.splits) return `<p>El polinomi no descompon totalment a ${m('R')} (la suma de multiplicitats algebraiques és menor que ${n}), per tant <strong>no diagonalitza</strong> a ${m('R')}.</p>`;
    const rep = dz.eig.filter(e => e.alg > 1);
    const intro = rep.length
      ? `<p>Per a cada valor propi ${m('1 ≤ dim E<sub>λ</sub> ≤ m<sub>λ</sub>')}, així que els valors propis simples ja compleixen ${m('dim E<sub>λ</sub> = m<sub>λ</sub> = 1')}. Només cal mirar ${rep.map(e => m('λ = ' + fh(e.value)) + ' (m = ' + e.alg + ')').join(' i ')}: si la dimensió del seu subespai propi és ${rep.map(e => e.alg).join(' i ')}, diagonalitza; si és més petita, ja podem afirmar que no diagonalitza.</p>`
      : `<p>Té ${n} valors propis diferents: cada subespai propi té dimensió 1 i, ajuntant un vector propi de cada, tenim ${n} vectors linealment independents. Per tant diagonalitza.</p>`;
    const rows = dz.eig.map(e => `<li>${m('λ = ' + fh(e.value))}: multiplicitat algebraica ${m('m = ' + e.alg)}, ${m('dim E<sub>' + fh(e.value) + '</sub> = ' + e.geo)} ${e.alg === e.geo ? '✓' : '✗'}</li>`).join('');
    return `${intro}<ul>${rows}</ul>
      <p class="answer">${dz.diag ? 'Sí que diagonalitza' : 'NO diagonalitza'}${dz.diag ? ': existeix una base de ' + m('R<sup>' + n + '</sup>') + ' formada per vectors propis.' : ': no hi ha prou vectors propis independents per formar una base.'}</p>`;
  }

  function eigenBasisOf(dz) {
    const vecs = [], vals = [];
    dz.eig.forEach(e => e.basis.forEach(b => { vecs.push(b); vals.push(e.value); }));
    return { vecs, vals };
  }

  // Simplifica λ = −1, 1 per a exponents numèrics.
  function powerAtK(coefs, vals, vecs, k) {
    const c2 = [], l2 = [];
    coefs.forEach((c, i) => {
      const l = F(vals[i]);
      if (l.n < 0) { c2.push(k % 2 ? F(c).neg() : F(c)); l2.push(l.neg()); }
      else { c2.push(F(c)); l2.push(l); }
    });
    return G.powerComponents(c2, l2, vecs, String(k));
  }

  function build(d) {
    const A = d.A.map(r => r.map(x => F(x)));
    const n = A.length;
    const K = d.field || 'R';
    const vars = d.vars || G.VARS.slice(0, n);
    const dz = normalizeEigBases(A, LA.diagonalize(A));
    const { vecs: EB, vals } = eigenBasisOf(dz);
    const parts = [], statements = [];
    const v = d.v ? d.v.map(x => F(x)) : null;
    const name = d.name || 'f';
    const isMatrix = !!d.isMatrix;
    const obj = isMatrix ? 'A' : name;

    // Com el professor: primer el valor propi repetit (si no té prou dimensió, ja no diagonalitza)
    const eigOrder = () => dz.eig.slice().sort((a, b) => b.alg - a.alg);
    const matIntro = isMatrix ? '' : `<p>La matriu de ${m(name)} en la base canònica (per columnes, les imatges dels vectors de la base) és ${m('A = ' + matHTML(A))}.</p>`;
    const P = {
      poly() {
        statements.push(d.texts && d.texts.poly || `Calculeu el polinomi característic i els valors propis de ${m(obj)}.`);
        parts.push({ title: 'Polinomi característic i valors propis', fields: [
          { type: 'charpoly', label: m('p<sub>A</sub>(λ) =') + ' <span class="muted">(escriu λ com a x)</span>', matrixAt: () => A, placeholder: 'p. ex. -(x-1)(x-2)(x+1)' },
          { type: 'vecs', n: 1, maxRows: n, rowLabel: () => 'λ = ', label: 'Valors propis (diferents):', validate: C.numberSet(dz.eig.map(e => e.value)) }
        ], solutionHTML: matIntro + polySolution(A, dz) });
      },
      eigvals() {
        statements.push(d.texts && d.texts.eigvals || `Calculeu tots els valors propis de ${m(obj)}.`);
        parts.push({ title: 'Valors propis', fields: [
          { type: 'vecs', n: 1, maxRows: n, rowLabel: () => 'λ = ', label: 'Valors propis (diferents):', validate: C.numberSet(dz.eig.map(e => e.value)) }
        ], solutionHTML: matIntro + '<p>Els valors propis són les arrels del polinomi característic ' + m('p<sub>A</sub>(λ) = det(A − λI)') + '.</p>' + polySolution(A, dz) });
      },
      eigvecs() {
        statements.push(d.texts && d.texts.eigvecs || `Trobeu els vectors propis de ${m(obj)} (una base de cada subespai propi).`);
        parts.push({ title: 'Vectors propis', fields: dz.eig.map(e => ({
          type: 'vecs', n, maxRows: e.alg, label: 'Base de ' + m('E<sub>' + fh(e.value) + '</sub>') + ':', validate: C.eigenBasisFor(A, e.value)
        })), solutionHTML: '<p>Per a cada valor propi λ, els vectors propis són les solucions no nul·les del sistema homogeni ' + m('(A − λI)X = 0') + ', és a dir, ' + m('E<sub>λ</sub> = Ker(A − λI)') + '. Comencem pels valors propis amb multiplicitat més gran.</p>' + eigOrder().map(e => eigSolution(A, e)).join('') });
      },
      eigBasis() {
        statements.push(d.texts && d.texts.eigBasis || `Trobeu una base de ${m(K + '<sup>' + n + '</sup>')} formada per vectors propis de ${m(obj)}.`);
        parts.push({ title: 'Base de vectors propis', fields: [
          { type: 'vecs', key: 'EB', n, maxRows: n, label: 'Base:', validate: C.eigenBasis(A) }
        ], solutionHTML: eigOrder().map(e => eigSolution(A, e)).join('') + `
          <p>Ajuntant les bases dels subespais propis (vectors propis de valors propis diferents són independents) obtenim ${n} vectors independents:</p>
          <p class="answer">${m('B = (' + vecsHTML(EB) + ')')}</p>` });
      },
      diagQ() {
        statements.push(d.texts && d.texts.diagQ || `Decidiu si ${m(obj)} diagonalitza a ${m(K)}.`);
        parts.push({ title: 'Diagonalitza?', fields: [G.choiceYesNo('Diagonalitza?', dz.diag)], solutionHTML: criterionHTML(dz, n) });
      },
      diagPD() {
        statements.push(d.texts && d.texts.diagPD || `Decidiu si ${m(obj)} diagonalitza a ${m(K)} i, en aquest cas, trobeu ${m('P')} invertible i ${m('D')} diagonal amb ${m('A = PDP<sup>−1</sup>')}.`);
        const fields = [G.choiceYesNo('Diagonalitza?', dz.diag)];
        if (dz.diag) {
          fields.push({ type: 'vmatrix', key: 'P', rows: n, cols: n, label: m('P ='), validate: C.eigenP(A) });
          fields.push({ type: 'vmatrix', rows: n, cols: n, label: m('D ='), validate: C.diagD(A, 'P', vals) });
        }
        parts.push({ title: dz.diag ? 'Diagonalització: P i D' : 'Diagonalitza?', fields, solutionHTML: criterionHTML(dz, n) + (dz.diag ? pdHTML() : '') });
      },
      PD() {
        statements.push(d.texts && d.texts.PD || `Trobeu una matriu invertible ${m('P')} i una matriu diagonal ${m('D')} de manera que ${m('A = PDP<sup>−1</sup>')}.`);
        parts.push({ title: 'P i D', fields: [
          { type: 'vmatrix', key: 'P', rows: n, cols: n, label: m('P ='), validate: C.eigenP(A) },
          { type: 'vmatrix', rows: n, cols: n, label: m('D ='), validate: C.diagD(A, 'P', vals) }
        ], solutionHTML: eigOrder().map(e => eigSolution(A, e)).join('') + criterionHTML(dz, n) + pdHTML() });
      },
      matInEB() {
        statements.push(d.texts && d.texts.matInEB || `Quina és la matriu de ${m(obj)} en la base donada a l'apartat anterior?`);
        parts.push({ title: 'Matriu en la base de vectors propis', fields: [
          { type: 'vmatrix', rows: n, cols: n, label: m('M(f; B) ='), validate: (D, ctx) => {
            const B = ctx.values.EB;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && Math.abs(D[i][j]) > 1e-9) return { ok: false, msg: 'Ha de ser diagonal: f(v_j) = λ_j v_j.' };
            if (!B) return C.diagD(A, null, vals)(D, ctx);
            for (let j = 0; j < n; j++) {
              const Av = C.mulVec(A, B[j]);
              if (!Av.every((x, i) => Math.abs(x - D[j][j] * B[j][i]) < 1e-7)) return { ok: false, msg: 'L\'entrada (' + (j + 1) + ',' + (j + 1) + ') ha de ser el valor propi del vector ' + (j + 1) + ' de la teva base.' };
            }
            return null;
          } }
        ], solutionHTML: `<p>En una base de vectors propis, ${m('f(v<sub>j</sub>) = λ<sub>j</sub>v<sub>j</sub>')}: la columna ${m('j')} té només ${m('λ<sub>j</sub>')} a la diagonal.</p>
          <p class="answer">${m('M(f; B) = ' + matHTML(diagM(vals)))}</p><p class="muted">L'ordre dels valors propis és el dels vectors de la base.</p>` });
      },
      coords() {
        const c = LA.coords(v, EB);
        statements.push(d.texts && d.texts.coords || `Doneu les coordenades del vector ${m(vecHTML(v))} en la base que heu trobat a l'apartat anterior.`);
        parts.push({ title: 'Coordenades en la base de vectors propis', fields: [
          { type: 'vector', n, label: 'Coordenades:', validate: C.coordsIn(EB, v, 'EB') }
        ], solutionHTML: coordsSol(c) });
      },
      coordsPowK() {
        const k = d.k;
        const c = LA.coords(v, EB);
        const comps = powerAtK(c, vals, EB, k);
        const exact = G.powerExact(c, vals, EB);
        const scale = c.reduce((s, ci, i) => Math.max(s, Math.abs(num(ci)) * Math.pow(Math.abs(num(vals[i])), k) * Math.max(...EB[i].map(x => Math.abs(num(x))))), 1);
        statements.push(d.texts && d.texts.coordsPowK || `Doneu les coordenades del vector ${m(vecHTML(v))} en la base que heu trobat a l'apartat anterior i calculeu ${m(name + '<sup>' + k + '</sup>' + vecHTML(v))}.`);
        parts.push({ title: 'Coordenades i potència ' + k, fields: [
          { type: 'vector', n, label: 'Coordenades:', validate: C.coordsIn(EB, v, 'EB') },
          { type: 'vector', n, label: m(name + '<sup>' + k + '</sup>(v) ='), validate: x => {
            const t = exact(k);
            return x.every((xi, i) => Math.abs(xi - t[i]) <= 1e-9 * scale + 1e-9) ? null : { ok: false, msg: 'No és correcte. Pots escriure potències: 2^' + k + '.' };
          } }
        ], solutionHTML: coordsSol(c) + powLines(c, k, name) + `
          <p class="answer">${m(name + '<sup>' + k + '</sup>' + vecHTML(v) + ' = (' + comps.join(', ') + ')')}</p>` });
      },
      powK() {
        const k = d.k;
        const c = LA.coords(v, EB);
        const comps = powerAtK(c, vals, EB, k);
        const exact = G.powerExact(c, vals, EB);
        statements.push(d.texts && d.texts.powK || `Calculeu ${m((isMatrix ? 'A' : name) + '<sup>' + k + '</sup>' + (isMatrix ? 'v' : vecHTML(v)))}${isMatrix ? ', on ' + m('v = ' + vecHTML(v)) : ''}.`);
        const scale = c.reduce((s, ci, i) => Math.max(s, Math.abs(num(ci)) * Math.pow(Math.abs(num(vals[i])), k) * Math.max(...EB[i].map(x => Math.abs(num(x))))), 1);
        parts.push({ title: 'Potència ' + k, fields: [
          { type: 'vector', n, label: m((isMatrix ? 'A' : name) + '<sup>' + k + '</sup>(v) ='), placeholder: '', validate: x => {
            const t = exact(k);
            return x.every((xi, i) => Math.abs(xi - t[i]) <= 1e-9 * scale + 1e-9) ? null : { ok: false, msg: 'No és correcte. Pots escriure potències: 2^' + k + '.' };
          } }
        ], solutionHTML: (d.parts.includes('coords') ? '' : coordsSol(c)) + powLines(c, k, isMatrix ? 'A' : name) + `
          <p class="answer">${m((isMatrix ? 'A<sup>' + k + '</sup>v' : name + '<sup>' + k + '</sup>' + vecHTML(v)) + ' = (' + comps.join(', ') + ')')}</p>
          <div class="note">No cal (ni es pot sense calculadora) desenvolupar les potències: deixa-les indicades. Recorda ${m('(−a)<sup>k</sup> = a<sup>k</sup>')} si ${m('k')} és parell i ${m('−a<sup>k</sup>')} si és senar. Alternativa equivalent: ${m((isMatrix ? 'A' : name) + '<sup>' + k + '</sup>v = PD<sup>' + k + '</sup>P<sup>−1</sup>v')}, on ${m('P<sup>−1</sup>v')} són justament les coordenades ${m('(v)<sub>B</sub>')}.</div>` });
      },
      powN() {
        const c = LA.coords(v, EB);
        const comps = G.powerComponents(c, vals, EB, 'n');
        statements.push(d.texts && d.texts.powN || `Trobeu ${m(name + '<sup>n</sup>' + vecHTML(v))} per a qualsevol nombre natural ${m('n')}.`);
        parts.push({ title: 'Fórmula per a fⁿ(v)', fields: [
          { type: 'nvector', n, label: m(name + '<sup>n</sup>(v) ='), exact: G.powerExact(c, vals, EB) }
        ], solutionHTML: coordsSol(c) + `
          <p>${m(name + '<sup>n</sup>(v) = ' + c.map((ci, i) => '(' + fh(ci) + ')·(' + fh(vals[i]) + ')<sup>n</sup>v<sub>' + (i + 1) + '</sub>').join(' + '))}:</p>
          <p class="answer">${m(name + '<sup>n</sup>' + vecHTML(v) + ' = (' + comps.join(', ') + ')')}</p>
          <p>Comprovació amb ${m('n = 1')}: ha de donar ${m(name + vecHTML(v) + ' = ' + vecHTML(Mat.mulVec(A, v)))}.</p>` });
      },
      powMatN() {
        const Pm = LA.transposeVecs(EB);
        const Pi = Mat.inverse(Pm);
        // A^n = Σ_i λ_i^n · (col_i(P) · fila_i(P^{-1}))
        const entry = (i, j) => G.sumTerms(groupTerms(vals.map((l, t) => ({ l, c: F(Pm[i][t]).mul(Pi[t][j]) }))));
        const exactRow = i => nn => Array.from({ length: n }, (_, j) => vals.reduce((s, l, t) => s + num(Pm[i][t]) * num(Pi[t][j]) * Math.pow(num(l), nn), 0));
        const An = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => entry(i, j)));
        statements.push(d.texts && d.texts.powMatN || `Doneu una fórmula explícita per a les components de ${m('A<sup>m</sup>')}, amb ${m('m')} un nombre natural.`);
        parts.push({ title: 'Fórmula per a Aⁿ', fields: Array.from({ length: n }, (_, i) => ({
          type: 'nvector', n, label: 'Fila ' + (i + 1) + ' de ' + m('A<sup>n</sup>') + ':', exact: exactRow(i)
        })), solutionHTML: `
          <p>${m('A = PDP<sup>−1</sup> ⇒ A<sup>n</sup> = PD<sup>n</sup>P<sup>−1</sup>')}, i ${m('D<sup>n</sup>')} és la diagonal amb les potències ${m('λ<sub>i</sub><sup>n</sup>')}.</p>
          <p>${m('P = ' + matHTML(Pm))}, &nbsp; ${m('P<sup>−1</sup> = ' + matHTML(Pi))}, &nbsp; ${m('D<sup>n</sup> = diag(' + vals.map(l => '(' + fh(l) + ')<sup>n</sup>').join(', ') + ')')}</p>
          <p class="answer">${m('A<sup>n</sup> = ' + G.symMatHTML(An))}</p>
          <p>Comprovació: amb ${m('n = 1')} ha de sortir ${m('A')}.</p>` });
      }
    };

    function groupTerms(list) {
      const g = [];
      list.forEach(({ l, c }) => {
        let e = g.find(x => F(x.l).eq(F(l)));
        if (!e) { e = { l: F(l), c: F(0) }; g.push(e); }
        e.c = e.c.add(F(c));
      });
      return g.map(e => G.powTerm(e.c, e.l, 'n'));
    }

    function diagM(list) { return list.map((x, i) => list.map((_, j) => (i === j ? F(x) : F(0)))); }

    function pdHTML() {
      const Pm = LA.transposeVecs(EB);
      const D = diagM(vals);
      return `<p>La unió de les bases dels subespais propis, ${m('B = {' + vecsHTML(EB) + '}')}, és una base de ${m(K + '<sup>' + n + '</sup>')} formada per vectors propis. Posant aquests vectors en columna obtenim</p>
        <p class="answer">${m('P = ' + matHTML(Pm))}, &nbsp; ${m('D = ' + matHTML(D))}, &nbsp; ${m('A = PDP<sup>−1</sup>')}</p>
        <p class="muted">L'ordre dels valors propis a ${m('D')} ha de ser el mateix que el dels vectors propis a les columnes de ${m('P')}.</p>
        <p class="sol-check">Comprovació sense calcular ${m('P<sup>−1</sup>')}: ${m('AP = ' + matHTML(Mat.mul(A, Pm)) + ' = PD')} ✓</p>`;
    }

    const uNames = EB.map((_, i) => 'u<sub>' + (i + 1) + '</sub>');
    function coordsSol(c) {
      const M = Array.from({ length: n }, (_, i) => EB.map(b => F(b[i])));
      const S = G.solveHTML(M, v, EB.map((_, i) => 'c<sub>' + (i + 1) + '</sub>'));
      return `<p>Escrivim ${m('v = ' + vecHTML(v))} en la base de vectors propis ${m('u<sub>1</sub> = ' + vecHTML(EB[0]) + EB.slice(1).map((b, i) => ', u<sub>' + (i + 2) + '</sub> = ' + vecHTML(b)).join(''))}: ${m('v = ' + uNames.map((u, i) => 'c<sub>' + (i + 1) + '</sub>' + u).join(' + '))}. Component a component és un sistema amb els vectors propis en columna:</p>
        ${S.html}
        <p class="answer">${m('v = ' + G.sumTerms(c.map((ci, i) => { ci = F(ci); if (ci.isZero()) return null; return { neg: ci.n < 0, body: (ci.abs().isOne() ? '' : fh(ci.abs())) + uNames[i] }; })) + ' ⇒ (v)<sub>B</sub> = ' + vecHTML(c))}</p>
        <p class="sol-check">Comprovació: ${m(G.comboHTML(c, EB) + ' = ' + vecHTML(v))} ✓</p>`;
    }

    // fᵏ(v) = Σ cᵢ λᵢᵏ uᵢ, amb simplificació de 1, −1 i 0
    function powLines(c, k, obj) {
      const terms = c.map((ci, i) => ({ c: F(ci), l: F(vals[i]), u: uNames[i], vec: EB[i] })).filter(t => !t.c.isZero());
      const first = terms.map((t, idx) => {
        const coef = t.c.abs().isOne() ? '' : fh(t.c.abs()) + '·';
        const body = coef + (t.l.n < 0 || !t.l.isInt() ? '(' + fh(t.l) + ')' : fh(t.l)) + '<sup>' + k + '</sup>' + t.u;
        return (idx ? (t.c.n < 0 ? ' − ' : ' + ') : (t.c.n < 0 ? '−' : '')) + body;
      }).join('');
      const simp = terms.map(t => {
        if (t.l.isZero()) return null;
        if (t.l.abs().isOne()) { const sgn = t.l.n < 0 && k % 2 ? t.c.neg() : t.c; return { neg: sgn.n < 0, body: (sgn.abs().isOne() ? '' : fh(sgn.abs())) + vecHTML(t.vec) }; }
        return { neg: t.c.n < 0, body: (t.c.abs().isOne() ? '' : fh(t.c.abs()) + '·') + fh(t.l.abs()) + '<sup>' + k + '</sup>' + (t.l.n < 0 && k % 2 ? '' : '') + vecHTML(t.vec) };
      });
      // potències de bases negatives ≠ −1: el signe va a la potència
      const simpFix = terms.map((t, i) => {
        if (!simp[i]) return null;
        if (!t.l.isZero() && !t.l.abs().isOne() && t.l.n < 0 && k % 2) return { neg: !simp[i].neg, body: simp[i].body };
        return simp[i];
      });
      const ap = (o, x) => (o === 'A' ? o + x : o + '(' + x + ')');
      return `<p>Com que ${m(ap(obj, 'u<sub>i</sub>') + ' = λ<sub>i</sub>u<sub>i</sub>')}, aplicant-ho ${k} vegades ${m(ap(obj + '<sup>' + k + '</sup>', 'u<sub>i</sub>') + ' = λ<sub>i</sub><sup>' + k + '</sup>u<sub>i</sub>')}. Per linealitat:</p>
        ${mc(ap(obj + '<sup>' + k + '</sup>', 'v') + ' = ' + first)}
        ${mc('= ' + G.sumTerms(simpFix))}
        ${terms.some(t => t.l.isZero()) ? '<p class="muted">(El terme amb ' + m('λ = 0') + ' desapareix: ' + m('0<sup>' + k + '</sup> = 0') + '.)</p>' : ''}`;
    }

    d.parts.forEach(p => P[p]());
    (d.extra || []).forEach(x => { statements.push(x.statement); parts.push(x); });
    const intro = d.introHTML || (isMatrix
      ? `<p>Considereu la matriu</p>${mc('A = ' + matHTML(A) + ' ∈ M<sub>' + n + '</sub>(' + K + ').')}`
      : `<p>Considereu l'aplicació lineal ${m(name + ' : ' + K + '<sup>' + n + '</sup> → ' + K + '<sup>' + n + '</sup>')} donada per</p>${mc(G.mapFormula(A, vars, name) + '.')}`);
    parts.forEach((p, i) => { p.solutionHTML = '<h4>' + LETTER(i) + ' ' + p.title + '</h4>' + p.solutionHTML; });
    return {
      topic: 'diagonalitzacio',
      title: d.title || (dz.diag ? 'Diagonalització i potències' : 'Diagonalització'),
      statementHTML: intro + '<ol class="parts">' + statements.map(s => '<li>' + s + '</li>').join('') + '</ol>',
      parts,
      solutionHTML: '<div class="solution-block">' + parts.map(p => p.solutionHTML).join('') + '</div>',
      data: { A, dz, EB, vals }
    };
  }

  /* ---------- versió amb paràmetre (patró 2025) ---------- */
  function buildParam(d) {
    const pn = d.pname || 'a';
    const A0 = d.A; // matriu amb el símbol pn en alguna casella
    const at = a => A0.map(r => r.map(x => (x === pn ? F(a) : F(x))));
    const n = A0.length;
    const vars = G.VARS.slice(0, n);
    // valors propis fixos: els de la matriu sense la fila/columna del paràmetre (bloc)
    const k = A0.findIndex(r => r.includes(pn));
    const fixedA = at(0);
    // p(x) = (a − x)·det(bloc − xI) quan la fila del paràmetre només té a
    const block = fixedA.filter((_, i) => i !== k).map(r => r.filter((_, j) => j !== k));
    const bz = LA.diagonalize(block);
    const fixed = bz.eig.map(e => e.value);
    const cases = fixed.map(l => {
      const Aa = at(l);
      return { a: l, A: Aa, dz: LA.diagonalize(Aa) };
    });
    const bad = cases.filter(c => !c.dz.diag).map(c => c.a);
    const parts = [], statements = [];
    const name = d.name || 'f';

    const blockPoly = G.factoredCharPoly(bz.eig, 2, null, 'λ').replace(/^−/, '');
    const generic = `
      <p>Desenvolupem ${m('det(A − λI)')} per la fila ${k + 1}, que només té l'entrada ${m(pn + ' − λ')}:</p>
      ${mc('p(λ) = (' + pn + ' − λ)·' + G.detBarsHTML(G.AminusX(block, 'λ')) + ' = (' + pn + ' − λ)(' + G.polyHTML(G.detAminusX(bz.poly), 'λ') + ')')}
      <p class="answer">${m('p(λ) = (' + pn + ' − λ)' + blockPoly)}</p>
      <p>Valors propis: ${fixed.map(l => m(fh(l))).join(', ')} i ${m(pn)}.</p>`;

    d.parts.forEach(p => {
      if (p === 'polyParam') {
        statements.push(`Calculeu el polinomi característic i els valors propis de ${m(name)} en funció del paràmetre ${m(pn)}.`);
        parts.push({ title: 'Polinomi característic en funció de ' + pn, fields: [
          { type: 'charpoly', label: m('p(λ) =') + ' <span class="muted">(escriu λ com a x)</span>', paramName: pn, params: { [pn]: 0 }, matrixAt: a => at(a), placeholder: 'p. ex. (a-x)(x-1)(x-2)' },
          { type: 'vecs', n: 1, maxRows: 2, rowLabel: () => 'λ = ', label: 'Valors propis que no depenen de ' + m(pn) + ':', validate: C.numberSet(fixed) }
        ], solutionHTML: generic });
      }
      if (p === 'eigAt') {
        const list = d.at || fixed;
        statements.push(`Trobeu els vectors propis de ${m(name)} quan ${list.map(a => m(pn + ' = ' + fh(a))).join(' i quan ')}.`);
        const fields = [], sols = [];
        list.forEach(a => {
          const Aa = at(a), dz = LA.diagonalize(Aa);
          dz.eig.forEach(e => fields.push({ type: 'vecs', n, maxRows: e.alg, label: m(pn + ' = ' + fh(a)) + ', base de ' + m('E<sub>' + fh(e.value) + '</sub>') + ':', validate: C.eigenBasisFor(Aa, e.value) }));
          sols.push(`<h5>${m(pn + ' = ' + fh(a))}</h5>` + dz.eig.map(e => eigSolution(Aa, e)).join(''));
        });
        parts.push({ title: 'Vectors propis per a valors concrets', fields, solutionHTML: sols.join('') });
      }
      if (p === 'diagWhen') {
        statements.push(`Digueu per quins valors del paràmetre ${m(pn)} l'endomorfisme ${m(name)} és diagonalitzable.`);
        parts.push({ title: 'Quan diagonalitza', fields: [
          { type: 'vecs', n: 1, maxRows: 3, allowEmpty: true, rowLabel: () => pn + ' = ', label: 'Valors de ' + m(pn) + ' per als quals NO diagonalitza:', validate: C.numberSet(bad) }
        ], solutionHTML: `
          <ul>
            <li>Si ${m(pn + ' ∉ {' + fixed.map(fh).join(', ') + '}')}: hi ha ${n} valors propis diferents ⇒ <strong>diagonalitza</strong>.</li>
            ${cases.map(c => {
              const e = c.dz.eig.find(x => F(x.value).eq(F(c.a)));
              return `<li>Si ${m(pn + ' = ' + fh(c.a))}: ${m('λ = ' + fh(c.a))} és doble (${m('m = 2')}). ${m('A − (' + fh(c.a) + ')I = ' + matHTML(LA.shift(c.A, c.a)))} té rang ${n - e.geo}, per tant ${m('g = ' + e.geo)} ⇒ ${c.dz.diag ? '<strong>diagonalitza</strong>' : '<strong>no diagonalitza</strong>'}.</li>`;
            }).join('')}
          </ul>
          <p class="answer">Diagonalitza ${bad.length ? 'per a tot ' + m(pn + ' ∉ {' + bad.map(fh).join(', ') + '}') : 'per a qualsevol valor de ' + m(pn)}.</p>` });
      }
      if (p === 'powNAt') {
        const a = d.powAt;
        const inner = build({ A: at(a), v: d.v, parts: ['powN'], name });
        statements.push(`Trobeu ${m(name + '<sup>n</sup>' + vecHTML(d.v.map(x => F(x))))} quan ${m(pn + ' = ' + fh(a))} per a qualsevol nombre natural ${m('n')}.`);
        const ip = inner.parts[0];
        ip.title = 'fⁿ(v) amb ' + pn + ' = ' + fh(a);
        ip.solutionHTML = ip.solutionHTML.replace(/^<h4>.*?<\/h4>/, '') ;
        ip.solutionHTML = `<p>Amb ${m(pn + ' = ' + fh(a))} diagonalitza. Base de vectors propis ${m('(' + vecsHTML(inner.data.EB) + ')')}.</p>` + ip.solutionHTML;
        parts.push(ip);
      }
    });

    const shown = A0.map(r => r.map(x => (x === pn ? pn : F(x))));
    const intro = `<p>Es considera l'aplicació ${m(name)} de ${m('R<sup>' + n + '</sup>')} a ${m('R<sup>' + n + '</sup>')} tal que</p>${mc(G.mapFormula(shown.map(r => r.map(x => (x === pn ? 0 : x))), vars, name).replace(/\)$/, ')').replace(/, 0\)$/, ', ' + pn + vars[k] + ')'))}`;
    parts.forEach((p, i) => { p.solutionHTML = '<h4>' + LETTER(i) + ' ' + p.title + '</h4>' + p.solutionHTML; });
    return {
      topic: 'diagonalitzacio',
      title: 'Diagonalització amb paràmetre',
      statementHTML: intro + '<ol class="parts">' + statements.map(s => '<li>' + s + '</li>').join('') + '</ol>',
      parts,
      solutionHTML: '<div class="solution-block">' + parts.map(p => p.solutionHTML).join('') + '</div>',
      data: { fixed, bad }
    };
  }

  /* ---------- generador aleatori ---------- */
  function unimodular(rng, n) {
    for (let t = 0; t < 200; t++) {
      let P = Mat.identity(n);
      const ops = rng.int(2, 4);
      for (let k = 0; k < ops; k++) {
        const i = rng.int(0, n - 1), j = rng.int(0, n - 1);
        if (i === j) continue;
        const c = rng.pick([-2, -1, 1, 1, 2]);
        for (let col = 0; col < n; col++) P[i][col] = P[i][col].add(P[j][col].mul(F(c)));
      }
      if (rng.chance(0.5)) { const i = rng.int(0, n - 1), j = (i + 1) % n; [P[i], P[j]] = [P[j], P[i]]; }
      if (P.flat().some(x => Math.abs(x.toNumber()) > 3)) continue;
      if (P.flat().filter(x => x.isZero()).length > n * n - n - 1) continue;
      return P;
    }
    return Mat.identity(n);
  }

  function randomMatrix(rng, n, kind) {
    for (let t = 0; t < 400; t++) {
      const P = unimodular(rng, n);
      const Pi = Mat.inverse(P);
      let D;
      const pool = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
      if (kind === 'distinct') {
        const ls = rng.sample(pool, n);
        D = Mat.zeros(n, n); ls.forEach((l, i) => { D[i][i] = F(l); });
      } else if (kind === 'repeated') {
        const [a, b] = rng.sample(pool.filter(x => x !== 0), 2);
        D = Mat.zeros(n, n); D[0][0] = F(a); D[1][1] = F(a); if (n > 2) D[2][2] = F(b);
      } else { // jordan: no diagonalitza
        const [a, b] = rng.sample(pool.filter(x => x !== 0), 2);
        D = Mat.zeros(n, n); D[0][0] = F(a); D[1][1] = F(a); D[0][1] = F(1); if (n > 2) D[2][2] = F(b);
      }
      const A = Mat.mul(Mat.mul(P, D), Pi);
      const nums = A.flat().map(x => x.toNumber());
      if (nums.some(x => !Number.isInteger(x) || Math.abs(x) > 12)) continue;
      if (nums.filter(x => x === 0).length > (n === 3 ? 4 : 1)) continue;
      return A.map(r => r.map(x => x.toNumber()));
    }
    return n === 3 ? [[0, 1, 1], [1, 0, -1], [-1, -1, 0]] : [[1, 1], [-2, 4]];
  }

  function generate(rng, opts) {
    rng = rng || new global.Rand.RNG();
    opts = opts || {};
    // Pes extra als models dels parcials que ha penjat el professor (2023, 2024, 2025 = param).
    const tpl = opts.template || rng.pick(['2026', '2026', 'param', 'param', '2024', '2023', '2022', '2020', 'nodiag']);
    if (tpl === 'param') return generateParam(rng);
    if (tpl === '2023') return generateTriangular(rng);
    const n = tpl === 'nodiag' && rng.chance(0.3) ? 2 : 3;
    const kind = tpl === 'nodiag' ? 'jordan' : rng.chance(0.3) ? 'repeated' : 'distinct';
    const A = randomMatrix(rng, n, kind);
    const dz = LA.diagonalize(A.map(r => r.map(x => F(x))));
    const { vecs: EB } = eigenBasisOf(dz);
    let v = null;
    if (dz.diag) {
      const c = Array.from({ length: n }, () => rng.nonZero(-2, 2));
      v = LA.combo(c, EB).map(x => x.toNumber());
    }
    const k = rng.pick([27, 47, 100, 33, 50]);
    if (tpl === 'nodiag') return build({ A, parts: ['poly', 'eigvecs', 'diagQ'], title: 'Diagonalitza o no?' });
    if (tpl === '2026') return build({ A, v, k, parts: ['poly', 'eigBasis', 'coords', 'powK'] });
    if (tpl === '2024') return build({ A, v, k, parts: ['eigvals', 'eigBasis', 'matInEB', 'powK'] });
    if (tpl === '2022') return build({ A, v, k: 100, isMatrix: true, parts: ['eigvecs', 'diagPD', 'powK'], texts: { eigvecs: `Trobeu els valors propis i vectors propis de ${m('A')}.` } });
    return build({ A, isMatrix: true, parts: ['eigvals', 'PD', 'powMatN'] });
  }

  // Plantilla 2023 (parcial penjat pel professor): A triangular 3×3, P i D, Aᵏ·v amb k gran
  function generateTriangular(rng) {
    for (let t = 0; t < 300; t++) {
      const ls = rng.sample([-1, 1, 2, -2, 3], 3);
      const A = [[ls[0], rng.int(-3, 3), rng.int(-3, 3)], [0, ls[1], rng.int(-3, 3)], [0, 0, ls[2]]];
      if (A[0][1] === 0 && A[0][2] === 0 && A[1][2] === 0) continue;
      const dz = LA.diagonalize(A.map(r => r.map(x => F(x))));
      if (!dz.diag) continue;
      const EB = eigenBasisOf(dz).vecs;
      if (EB.some(v => v.some(x => Math.abs(x.toNumber()) > 4 || !x.isInt()))) continue;
      const c = rng.shuffle([rng.nonZero(-2, 2), rng.nonZero(-2, 2), rng.chance(0.5) ? 0 : rng.nonZero(-1, 1)]);
      const v = LA.combo(c, EB).map(x => x.toNumber());
      if (v.some(x => Math.abs(x) > 6) || v.every(x => x === 0)) continue;
      const k = rng.pick([99, 101, 75, 49]);
      return build({
        A, v, k, isMatrix: true, parts: ['eigvals', 'PD', 'powK'],
        texts: { eigvals: `Calculeu tots els valors propis d'${m('A')}.`, powK: `Calculeu ${m('A<sup>' + k + '</sup> · ' + vecHTML(v) + '<sup>t</sup>')}.` }
      });
    }
    return build({ A: [[1, 2, -2], [0, -1, 3], [0, 0, 2]], v: [1, 1, 0], k: 99, isMatrix: true, parts: ['eigvals', 'PD', 'powK'] });
  }

  function generateParam(rng) {
    for (let t = 0; t < 300; t++) {
      const Q = unimodular(rng, 2);
      const [l1, l2] = rng.sample([-3, -2, -1, 1, 2, 3, 4], 2);
      const B = Mat.mul(Mat.mul(Q, [[F(l1), F(0)], [F(0), F(l2)]]), Mat.inverse(Q)).map(r => r.map(x => x.toNumber()));
      if (B.flat().some(x => Math.abs(x) > 9 || !Number.isInteger(x))) continue;
      const c = [rng.int(-2, 2), rng.int(-2, 2)];
      const A = [[B[0][0], B[0][1], c[0]], [B[1][0], B[1][1], c[1]], [0, 0, 'a']];
      const d = buildParam({ A, parts: [] });
      if (d.data.bad.length !== 1) continue; // com a l'examen: un cas sí i un cas no
      const good = d.data.fixed.find(l => !d.data.bad.some(b => F(b).eq(F(l))));
      // vector per a fⁿ: combinació de vectors propis amb a = good
      const Ag = A.map(r => r.map(x => (x === 'a' ? good : x)));
      const dz = LA.diagonalize(Ag.map(r => r.map(x => F(x))));
      const EB = eigenBasisOf(dz).vecs;
      const v = LA.combo([rng.nonZero(-1, 2), 1, rng.nonZero(-1, 1)], EB).map(x => x.toNumber());
      if (v.some(x => Math.abs(x) > 9)) continue;
      return buildParam({ A, parts: ['polyParam', 'eigAt', 'diagWhen', 'powNAt'], powAt: good, v, at: d.data.fixed });
    }
    return buildParam({ A: [[-4, 3, 1], [-6, 5, 2], [0, 0, 'a']], parts: ['polyParam', 'eigAt', 'diagWhen', 'powNAt'], powAt: -1, v: [1, 1, 3], at: [2, -1] });
  }

  global.DiagEx = { build, buildParam, generate, polySolution, eigSolution, criterionHTML };
})(typeof window !== 'undefined' ? window : globalThis);
