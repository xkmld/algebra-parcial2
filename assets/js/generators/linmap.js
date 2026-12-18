/* ============================================================
   Àlgebra · Parcial 2 — Exercici 2: aplicacions lineals
   Nucli, imatge, dimensions, injectiva/exhaustiva, ampliar base
   de la imatge, matriu en altres bases, vector a la imatge.
   ============================================================ */
(function (global) {
  'use strict';
  const F = global.F, Fmt = global.Fmt, LA = global.LA, Mat = global.Mat;
  const G = global.G, C = global.Checks;
  const { m, mc, fh, vecHTML, vecsHTML, matHTML } = G;
  const LETTER = i => '(' + 'abcdefgh'[i] + ')';

  function build(d) {
    const A = d.A.map(r => r.map(x => F(x)));
    const mm = A.length, n = A[0].length;
    const K = d.field || 'R';
    const vars = d.vars || G.VARS.slice(0, n);
    const ker = LA.kernel(A);
    const kerB = ker.basis.map(LA.cleanInts);
    const r = n - kerB.length;
    const pivCols = Mat.rrefSteps(A).pivots;
    const imB = pivCols.map(j => A.map(row => row[j]));
    const cols = Array.from({ length: n }, (_, j) => A.map(row => row[j]));
    const dom = d.domainName || (K + '<sup>' + n + '</sup>');
    const cod = d.codomainName || (K + '<sup>' + mm + '</sup>');
    const coordNote = d.coordNote || '';

    const parts = [], statements = [];

    const dimsSol = () => `
      <p>La matriu de ${m('f')} en les bases canòniques té per columnes les imatges dels vectors de la base (o, el que és el mateix, per files els coeficients de cada component):</p>
      ${mc('A = ' + matHTML(A))}
      ${G.stepsHTML(A)}
      <p>Forma esglaonada reduïda: ${m(matHTML(Mat.rref(A), { pivotCols: pivCols }))}, amb ${m(String(r))} pivots. Per tant</p>
      <p class="answer">${m('dim Im(f) = rang(A) = ' + r)}, &nbsp; ${m('dim Ker(f) = ' + n + ' − ' + r + ' = ' + (n - r))}</p>
      <div class="note">Fórmula de les dimensions: ${m('dim E = dim Ker(f) + dim Im(f)')}, amb ${m('E = ' + dom)} l'espai de sortida.</div>`;

    const kerSol = () => {
      const Jk = Mat.rref(A);
      const sol = Mat.solveRREF(Jk, Array(mm).fill(0));
      const free = sol.freeCols.map(j => vars[j]);
      return `
        <p><strong>Nucli:</strong> resolem ${m('A·(' + vars.join(', ') + ')<sup>t</sup> = 0')}. De la forma reduïda surten les equacions</p>
        <div class="eqsys">${Jk.filter(row => !LA.isZeroVec(row)).map(row => '<div>' + G.linForm(row, vars) + ' = 0</div>').join('')}</div>
        ${free.length ? `<p>Incògnites lliures: ${m(free.join(', '))}. Solució general: ${m('(' + vars.join(', ') + ') = ' + sol.basis.map((b, i) => free[i] + vecHTML(b.vector)).join(' + '))}.</p>` : '<p>Només hi ha la solució trivial.</p>'}
        <p class="answer">${m('Ker(f) = ' + (kerB.length ? '⟨' + vecsHTML(kerB) + '⟩' : '{0}'))}${kerB.length ? ', base ' + m('(' + vecsHTML(kerB) + ')') : ' (base buida)'}</p>
        ${kerB.length ? `<p>Comprovació: ${m('f' + vecHTML(kerB[0]) + ' = ' + vecHTML(Mat.mulVec(A, kerB[0])))} ✓</p>` : ''}`;
    };
    const imSol = () => `
      <p><strong>Imatge:</strong> la generen les columnes de ${m('A')} (les imatges ${m('f(e<sub>j</sub>)')}). Les columnes on hi ha pivot són independents i en formen base:</p>
      <p class="answer">${m('Im(f) = ⟨' + vecsHTML(imB) + '⟩')}, base ${m('B′ = (' + vecsHTML(imB) + ')')}</p>
      ${cols.length > imB.length ? `<p class="muted">Les altres columnes en són combinació lineal (no hi tenen pivot).</p>` : ''}`;

    const P = {
      matrix() {
        statements.push(d.texts && d.texts.matrix || `Escriviu la matriu de ${m('f')} en les bases canòniques.`);
        parts.push({ title: 'Matriu de f', fields: [{ type: 'matrix', rows: mm, cols: n, answer: A, label: m('A =') }],
          solutionHTML: `<p>Columna ${m('j')} = ${m('f(e<sub>j</sub>)')}:</p>${mc('A = ' + matHTML(A))}` });
      },
      dims() {
        statements.push(d.texts && d.texts.dims || `Calculeu la dimensió del nucli i la dimensió de la imatge de ${m('f')}.`);
        parts.push({ title: 'Dimensions del nucli i la imatge', fields: [
          { type: 'num', label: m('dim Ker(f) ='), answer: n - r },
          { type: 'num', label: m('dim Im(f) ='), answer: r }
        ], solutionHTML: dimsSol() });
      },
      bases() {
        statements.push(d.texts && d.texts.bases || `Trobeu una base ${m('B')} del nucli de ${m('f')} i una base ${m('B′')} de la imatge de ${m('f')}.`);
        parts.push({ title: 'Bases del nucli i la imatge', fields: [
          { type: 'vecs', n, maxRows: Math.max(1, n - 1), allowEmpty: true, label: 'Base del nucli' + coordNote + ':', validate: C.basisOf(kerB.length ? kerB : [Array(n).fill(0)], { name: 'Ker(f)' }) },
          { type: 'vecs', key: 'BIm', n: mm, maxRows: Math.min(n, mm), label: 'Base de la imatge' + coordNote + ':', validate: C.basisOf(imB, { name: 'Im(f)' }) }
        ], solutionHTML: kerSol() + imSol() });
      },
      ker() {
        statements.push(d.texts && d.texts.ker || `Calculeu una base i la dimensió del nucli ${m('Ker(f) ⊆ ' + dom)}.`);
        parts.push({ title: 'Nucli', fields: [
          { type: 'num', label: m('dim Ker(f) ='), answer: n - r },
          { type: 'vecs', n, maxRows: Math.max(1, n - 1), allowEmpty: true, label: 'Base de Ker(f):', validate: C.basisOf(kerB.length ? kerB : [Array(n).fill(0)], { name: 'Ker(f)' }) }
        ], solutionHTML: kerSol() + `<p>${m('dim Ker(f) = ' + (n - r))}.</p>` });
      },
      im() {
        statements.push(d.texts && d.texts.im || `Calculeu una base i la dimensió de la imatge ${m('Im(f) ⊆ ' + cod)}.`);
        parts.push({ title: 'Imatge', fields: [
          { type: 'num', label: m('dim Im(f) ='), answer: r },
          { type: 'vecs', key: 'BIm', n: mm, maxRows: Math.min(n, mm), label: 'Base de Im(f):', validate: C.basisOf(imB, { name: 'Im(f)' }) }
        ], solutionHTML: dimsSol() + imSol() });
      },
      dimsBases() {
        statements.push(d.texts && d.texts.dimsBases || `Calculeu la dimensió i una base de ${m('Im(f)')} i de ${m('Ker(f)')}.`);
        parts.push({ title: 'Dimensió i base de Im(f) i Ker(f)', fields: [
          { type: 'num', label: m('dim Im(f) ='), answer: r },
          { type: 'vecs', key: 'BIm', n: mm, maxRows: Math.min(n, mm), label: 'Base de Im(f):', validate: C.basisOf(imB, { name: 'Im(f)' }) },
          { type: 'num', label: m('dim Ker(f) ='), answer: n - r },
          { type: 'vecs', n, maxRows: Math.max(1, n - 1), allowEmpty: true, label: 'Base de Ker(f):', validate: C.basisOf(kerB.length ? kerB : [Array(n).fill(0)], { name: 'Ker(f)' }) }
        ], solutionHTML: dimsSol() + kerSol() + imSol() });
      },
      kerDimImBase() {
        statements.push(d.texts && d.texts.kerDimImBase || `Calculeu la dimensió de ${m('ker(f)')} i una base de ${m('Im(f)')}.`);
        parts.push({ title: 'dim Ker(f) i base de Im(f)', fields: [
          { type: 'num', label: m('dim Ker(f) ='), answer: n - r },
          { type: 'vecs', key: 'BIm', n: mm, maxRows: Math.min(n, mm), label: 'Base de Im(f):', validate: C.basisOf(imB, { name: 'Im(f)' }) }
        ], solutionHTML: dimsSol() + imSol() });
      },
      injexh() {
        statements.push(d.texts && d.texts.injexh || `És ${m('f')} injectiva? És ${m('f')} exhaustiva? Per què?`);
        const inj = r === n, exh = r === mm;
        parts.push({ title: 'Injectiva i exhaustiva', fields: [
          G.choiceYesNo('Injectiva?', inj), G.choiceYesNo('Exhaustiva?', exh)
        ], solutionHTML: `
          <ul>
            <li><strong>Injectiva ${inj ? 'SÍ' : 'NO'}:</strong> ${m('f')} és injectiva ${m('⇔ Ker(f) = {0} ⇔ dim Ker(f) = 0')}. Aquí ${m('dim Ker(f) = ' + (n - r))}${inj ? '' : ': hi ha vectors no nuls que van a 0'}.</li>
            <li><strong>Exhaustiva ${exh ? 'SÍ' : 'NO'}:</strong> ${m('f')} és exhaustiva ${m('⇔ Im(f) = ' + cod + ' ⇔ dim Im(f) = ' + mm)}. Aquí ${m('dim Im(f) = ' + r)}.</li>
          </ul>
          ${n !== mm ? `<div class="tip">Sense fer càlculs: ${n < mm ? `com que ${m('dim Im(f) ≤ ' + n + ' &lt; ' + mm)}, una aplicació ${m(K + '<sup>' + n + '</sup> → ' + K + '<sup>' + mm + '</sup>')} mai no pot ser exhaustiva` : `com que ${m('dim Ker(f) ≥ ' + n + ' − ' + mm + ' &gt; 0')}, una aplicació ${m(K + '<sup>' + n + '</sup> → ' + K + '<sup>' + mm + '</sup>')} mai no pot ser injectiva`}.</div>` : ''}` });
      },
      extendIm() {
        const ext = LA.extendBasis(imB, mm);
        statements.push(d.texts && d.texts.extendIm || `Amplieu la base ${m('B′')} que heu trobat a l'apartat anterior a una base de ${m(cod)}.`);
        parts.push({ title: 'Ampliar la base de la imatge', fields: [
          { type: 'vecs', n: mm, maxRows: Math.max(1, mm - r), allowEmpty: mm === r, label: 'Vectors que afegeixes a la teva base de Im(f):', validate: C.extensionOf(imB, mm, 'BIm') }
        ], solutionHTML: `
          <p>Calen ${m(mm + ' − ' + r + ' = ' + (mm - r))} vectors més. Afegim vectors de la base canònica i comprovem que el conjunt té rang ${mm}:</p>
          ${mc(matHTML(ext.basis))}
          <p class="answer">${m('(' + vecsHTML(ext.basis) + ')')} és base de ${m(cod)}.</p>
          <div class="note">Comprova-ho amb un determinant ${mm}×${mm} ≠ 0 o esglaonant. Si un vector canònic no funciona, prova'n un altre.</div>` });
      },
      matBases() {
        const Bin = d.Bin || Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
        const Bout = d.Bout;
        const M = LA.matrixInBases(A, Bout, Bin);
        const inName = d.BinName || 'B<sub>can</sub>';
        const outName = d.BoutName || 'B';
        statements.push(d.texts && d.texts.matBases || `Calculeu la matriu ${m('M(' + outName + ' ←<sup>f</sup> ' + inName + ')')} de l'aplicació ${m('f')} en la base ${m(inName)} de sortida i la base ${m(outName)} d'arribada, on ${m(outName + ' = (' + vecsHTML(Bout) + ')')}.`);
        const imgs = Bin.map(b => Mat.mulVec(A, b.map(x => F(x))));
        const Q = LA.transposeVecs(Bout.map(v => v.map(x => F(x))));
        parts.push({ title: 'Matriu en altres bases', fields: [{ type: 'matrix', rows: mm, cols: n, answer: M, label: m('M =') }],
          solutionHTML: `
            <p>La columna ${m('j')} és el vector de coordenades de ${m('f(b<sub>j</sub>)')} en la base d'arribada ${m(outName)}.</p>
            <p>${d.Bin ? m('M(' + outName + ' ←<sup>f</sup> ' + inName + ') = Q<sup>−1</sup> · A · P') + ', on ' + m('P') + ' té per columnes els vectors de ' + m(inName) : m('M(' + outName + ' ←<sup>f</sup> ' + inName + ') = M(' + outName + ' ← B<sub>can</sub>) · A = Q<sup>−1</sup> · A')}, i ${m('Q = ' + matHTML(Q))} té per columnes els vectors de ${m(outName)}. A la pràctica: calcula ${m('f(b<sub>j</sub>)')} i resol el sistema per trobar-ne les coordenades.</p>
            <ul>${imgs.map((w, j) => `<li>${m('f(b<sub>' + (j + 1) + '</sub>) = ' + vecHTML(w) + ' → coordenades ' + vecHTML(M.map(row => row[j])))}</li>`).join('')}</ul>
            <p class="answer">${m('M = ' + matHTML(M))}</p>
            <p>Comprovació: ${m('Q·M = A' + (d.Bin ? '·P' : ''))} ✓</p>` });
      },
      imParam() {
        // vector v0 + a·v1 a la imatge
        const v0 = d.imParam.v0.map(x => F(x)), v1 = d.imParam.v1.map(x => F(x));
        const W = LA.implicitEquations(imB, mm);
        let aVal = null, lines = [];
        W.forEach(w => {
          let ca = F(0), cst = F(0);
          w.forEach((wi, i) => { ca = ca.add(F(wi).mul(v1[i])); cst = cst.add(F(wi).mul(v0[i])); });
          lines.push({ w, ca, cst });
          if (!ca.isZero() && aVal === null) aVal = cst.neg().div(ca);
        });
        const notIn = LA.extendBasis(imB, mm).basis[r];
        statements.push(d.texts && d.texts.imParam || `Trobeu els valors del paràmetre ${m('a ∈ ' + K)} per tal que el vector ${m(d.imParam.label)} sigui de la imatge ${m('Im(f)')}. Poseu un exemple d'un vector de ${m(cod)} que no sigui de ${m('Im(f)')}.`);
        parts.push({ title: 'Vector a la imatge', fields: [
          { type: 'num', label: m('a ='), answer: aVal },
          { type: 'vector', n: mm, label: 'Un vector que no sigui de Im(f):', validate: x => (C.inSpan(x, imB.map(C.nv)) ? { ok: false, msg: 'Aquest vector sí que és de la imatge.' } : null) }
        ], solutionHTML: `
          <p>${m('Im(f) = ⟨' + vecsHTML(imB) + '⟩')} té ${W.length === 1 ? 'equació' : 'equacions'} ${W.map(w => m(G.eqHTML(w, G.VARS))).join(', ')} (vectors ${m('w')} amb ${m('w·b = 0')} per a tota la base).</p>
          <p>Substituint ${m(d.imParam.label)}:</p>
          ${lines.map(l => mc(fh(l.ca) + 'a ' + (l.cst.n < 0 ? '− ' : '+ ') + fh(l.cst.abs()) + ' = 0')).join('')}
          <p class="answer">${m('a = ' + fh(aVal))}</p>
          <p>Un vector que no és de la imatge és qualsevol que no compleixi l'equació, per exemple ${m(vecHTML(notIn))}.</p>` });
      }
    };

    d.parts.forEach(p => P[p]());
    (d.extra || []).forEach(x => { statements.push(x.statement); parts.push(x); });
    const intro = d.introHTML || `<p>Considereu l'aplicació lineal ${m('f : ' + dom + ' → ' + cod)} donada per</p>${mc(G.mapFormula(A, vars) + '.')}`;
    parts.forEach((p, i) => { p.solutionHTML = '<h4>' + LETTER(i) + ' ' + p.title + '</h4>' + p.solutionHTML; });
    return {
      topic: 'aplicacions',
      title: d.title || 'Aplicació lineal: nucli, imatge i bases',
      statementHTML: intro + '<ol class="parts">' + statements.map(s => '<li>' + s + '</li>').join('') + '</ol>',
      parts,
      solutionHTML: '<div class="solution-block">' + parts.map(p => p.solutionHTML).join('') + '</div>',
      data: { A, r, kerB, imB }
    };
  }

  /* ---------- f(A) = AB − BA a M2×2 ---------- */
  function commutatorMatrix(B) {
    const E = [[[1, 0], [0, 0]], [[0, 1], [0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]]];
    const cols = E.map(X => {
      const XB = Mat.mul(X, B), BX = Mat.mul(B, X);
      return [XB[0][0].sub(BX[0][0]), XB[0][1].sub(BX[0][1]), XB[1][0].sub(BX[1][0]), XB[1][1].sub(BX[1][1])];
    });
    return Array.from({ length: 4 }, (_, i) => cols.map(c => c[i]));
  }
  const fx = x => (typeof x === 'string' ? x : F(x));
  const m22 = v => Fmt.matHTML([[fx(v[0]), fx(v[1])], [fx(v[2]), fx(v[3])]]);

  function buildCommutator(Bnum, opts) {
    opts = opts || {};
    const B = Bnum.map(r => r.map(x => F(x)));
    const M = commutatorMatrix(B);
    const base = build({
      A: M, field: 'R', vars: ['a', 'b', 'c', 'd'],
      domainName: 'M<sub>2×2</sub>(R)', codomainName: 'M<sub>2×2</sub>(R)',
      coordNote: ' (coordenades en la base B)',
      parts: ['matrix', 'dimsBases', 'injexh'],
      introHTML: `<p>Considereu la matriu real ${m('B = ' + matHTML(B))} i l'aplicació ${m('f : M<sub>2×2</sub>(R) → M<sub>2×2</sub>(R)')} definida per ${m('f(A) = AB − BA')}.</p>`,
      texts: {
        matrix: `Proveu que ${m('f')} és una aplicació lineal i escriviu la matriu de l'endomorfisme ${m('f')} en la base ${m('B = (E<sub>11</sub>, E<sub>12</sub>, E<sub>21</sub>, E<sub>22</sub>)')} de ${m('M<sub>2×2</sub>(R)')}.`,
        dimsBases: `Trobeu la dimensió i una base del nucli i de la imatge de ${m('f')}.`
      },
      title: 'Endomorfisme f(A) = AB − BA'
    });
    const kerB = base.data.kerB;
    // apartat extra: matrius que commuten amb B
    base.statementHTML = base.statementHTML.replace('</ol>', `<li>Trobeu totes les matrius ${m('A ∈ M<sub>2×2</sub>(R)')} que commuten amb ${m('B')}, és a dir, que compleixen ${m('AB = BA')}.</li></ol>`);
    const sol = `<h4>(${'abcd'[base.parts.length]}) Matrius que commuten amb B</h4>
      <p>${m('AB = BA ⇔ f(A) = 0 ⇔ A ∈ Ker(f)')}. Per tant són exactament les combinacions lineals de la base del nucli:</p>
      <p class="answer">${m('A = ' + kerB.map((v, i) => ['λ', 'μ', 'ν'][i] + m22(v)).join(' + '))}, &nbsp; ${m(kerB.map((_, i) => ['λ', 'μ', 'ν'][i]).join(', ') + ' ∈ R')}</p>
      <p>En particular hi són sempre ${m('Id')} i ${m('B')} mateixa.</p>`;
    base.parts.push({ title: 'Matrius que commuten amb B', fields: [
      { type: 'vecs', n: 4, maxRows: 3, label: 'Base (coordenades a, b, c, d de cada matriu):', validate: C.basisOf(kerB, { name: 'el conjunt de matrius que commuten amb B' }) }
    ], solutionHTML: sol });
    base.parts[0].solutionHTML = base.parts[0].solutionHTML.replace('<p>Columna', `<p><strong>Linealitat:</strong> ${m('f(λA + μC) = (λA + μC)B − B(λA + μC) = λ(AB − BA) + μ(CB − BC) = λf(A) + μf(C)')}.</p><p>Si ${m('A = ' + m22(['a', 'b', 'c', 'd']))}, calculem ${m('f(E<sub>ij</sub>)')} i n'escrivim les coordenades en columna. Columna`);
    base.solutionHTML = '<div class="solution-block">' + base.parts.map(p => p.solutionHTML).join('') + '</div>';
    base.topic = 'aplicacions';
    return base;
  }

  /* ---------- generador aleatori ---------- */
  function generate(rng, opts) {
    rng = rng || new global.Rand.RNG();
    opts = opts || {};
    // Pes extra als models dels parcials que ha penjat el professor (2023, 2024, 2025 = m2).
    const tpl = opts.template || rng.pick(['2026', '2026', '2024', '2023', 'm2', '2020']);
    if (tpl === 'm2') {
      for (let t = 0; t < 50; t++) {
        const B = [[rng.int(-2, 3), rng.nonZero(-3, 3)], [rng.chance(0.5) ? 0 : rng.int(-2, 2), rng.int(-2, 3)]];
        if (B[1][0] === 0 && B[0][0] === B[1][1] && B[0][1] === 0) continue;
        return buildCommutator(B);
      }
    }
    for (let attempt = 0; attempt < 300; attempt++) {
      let n, mm, r;
      if (tpl === '2026') { n = 3; mm = 4; r = 2; }
      else if (tpl === '2024') { n = 4; mm = 3; r = 2; }
      else if (tpl === '2023') { n = 4; mm = 4; r = rng.pick([2, 3, 3]); }
      else { n = rng.pick([3, 4]); mm = 3; r = 2; }
      if (rng.chance(0.25) && tpl !== '2020' && tpl !== '2023') r = Math.min(n, mm) - (rng.chance(0.5) ? 0 : 1);
      const L = Array.from({ length: mm }, () => Array.from({ length: r }, () => rng.int(-2, 3)));
      const R = Array.from({ length: r }, () => Array.from({ length: n }, () => rng.int(-2, 2)));
      if (LA.rank(L) < r || LA.rank(R) < r) continue;
      const A = Mat.mul(L.map(x => x.map(y => F(y))), R.map(x => x.map(y => F(y)))).map(row => row.map(x => x.toNumber()));
      if (A.flat().some(x => Math.abs(x) > 12)) continue;
      if (A.some(row => row.every(x => x === 0))) continue;
      if (A.flat().filter(x => x === 0).length > A.flat().length * 0.45) continue;
      if (LA.rank(A) !== r) continue;
      const k = LA.kernel(A.map(row => row.map(x => F(x)))).basis.map(LA.cleanInts);
      if (k.some(v => v.some(x => Math.abs(x.toNumber()) > 6))) continue;
      if (tpl === '2026') {
        const parts = ['dims', 'bases'];
        if (r < mm) parts.push('extendIm');
        parts.push('injexh');
        return build({ A, parts });
      }
      if (tpl === '2024') {
        const Bout = rng.pick([
          [[1, 0, 0], [1, 1, 0], [1, 1, 1]],
          [[1, 1, 0], [0, 1, 1], [0, 0, 1]],
          [[1, 0, 1], [0, 1, 0], [0, 0, 1]],
          [[1, 0, 0], [0, 1, 0], [1, 1, 1]]
        ]);
        return build({ A, parts: ['dimsBases', 'injexh', 'matBases'], Bout });
      }
      if (tpl === '2023') {
        // Base d'arribada "triangular" amb ±1 a la diagonal, com al parcial: M té entrades enteres
        const Bout = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (j < i ? 0 : j === i ? rng.pick([1, -1]) : rng.int(-1, 1))));
        const I4 = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (i === j ? 1 : 0)));
        const M = LA.matrixInBases(A.map(row => row.map(x => F(x))), Bout, I4);
        if (M.flat().some(x => Math.abs(x.toNumber()) > 30)) continue;
        return build({ A, parts: ['kerDimImBase', 'injexh', 'matBases'], Bout });
      }
      // 2020: vector (a, a + k, c) a la imatge
      const imB = Mat.rrefSteps(A.map(row => row.map(x => F(x)))).pivots.map(j => A.map(row => row[j]));
      const W = LA.implicitEquations(imB.map(v => v.map(x => F(x))), mm);
      if (W.length !== 1) continue;
      const kk = rng.nonZero(-3, 3), cc = rng.int(-2, 2);
      const v0 = [0, kk, cc], v1 = [1, 1, 0];
      const ca = W[0].reduce((s, w, i) => s.add(F(w).mul(F(v1[i]))), F(0));
      if (ca.isZero()) continue;
      const cst = W[0].reduce((s, w, i) => s.add(F(w).mul(F(v0[i]))), F(0));
      if (!cst.div(ca).isInt()) continue;
      const label = '(a, a ' + (kk < 0 ? '− ' : '+ ') + Math.abs(kk) + ', ' + Fmt.fracHTML(F(cc)) + ')';
      return build({ A, parts: ['bases', 'injexh', 'imParam'], imParam: { v0, v1, label } });
    }
    return build({ A: [[-2, 0, 1], [6, 2, 0], [-3, -1, 0], [7, 3, 1]], parts: ['dims', 'bases', 'extendIm', 'injexh'] });
  }

  global.LinMapEx = { build, buildCommutator, generate, commutatorMatrix };
})(typeof window !== 'undefined' ? window : globalThis);
