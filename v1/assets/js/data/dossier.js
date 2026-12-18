/* ============================================================
   Àlgebra · Parcial 2 — Exercicis guiats
   Exemples i exercicis clau de diagonalització, amb camps
   de resposta i solució calculada.
   ============================================================ */
(function (global) {
  'use strict';
  const G = global.G, F = global.F, D = global.DiagEx;
  const { m, mc, matHTML } = G;

  const item = (num, title, built, opts) => Object.assign({ num, title, built }, opts || {});
  const DIAG = [];

  DIAG.push(item('Ex. triangular 1', 'Triangular que no diagonalitza', D.build({
    A: [[2, 1], [0, 2]], isMatrix: true, parts: ['poly', 'eigvecs', 'diagQ']
  }), { note: 'Ser triangular només et dona els valors propis gratis: no vol dir que diagonalitzi.' }));

  DIAG.push(item('Ex. triangular 2', 'Triangular que sí diagonalitza', D.build({
    A: [[2, 0, 1], [0, 2, 0], [0, 0, 3]], isMatrix: true, parts: ['poly', 'eigvecs', 'PD']
  })));

  DIAG.push(item('Ex. 3×3 (1)', 'Triangular inferior 3×3 completa', D.build({
    A: [[1, 0, 0], [1, 2, 0], [1, 0, 2]], isMatrix: true, parts: ['poly', 'eigvecs', 'diagQ', 'PD']
  }), { note: 'Mètode ràpid: escriu B − λI i ratlla les files que sobren (zero o repetides). Les que queden són les equacions.' }));

  DIAG.push(item('Ex. 3×3 (2)', '3×3 que no diagonalitza', D.build({
    A: [[1, 1, 0], [-1, 3, 0], [0, 0, 2]], isMatrix: true, parts: ['poly', 'eigvecs', 'diagQ']
  }), { note: 'Truc: desenvolupa el determinant per la fila o columna amb més zeros.' }));

  DIAG.push(item('Ex. R vs C', 'No diagonalitza a R però sí a C', null, {
    statementHTML: `<p>Sigui ${m('A = ' + matHTML([[0, -1], [1, 0]]))}. Diagonalitza a ${m('R')}? I a ${m('C')}?</p>`,
    solutionHTML: `<p>${m('p(x) = det(A − xI) = x<sup>2</sup> + 1')}.</p>
      <ul>
        <li>A ${m('R')} no descompon (no té arrels reals): ${m('Σm<sub>i</sub> = 0 &lt; 2')} ⇒ <strong>no diagonalitza</strong>.</li>
        <li>A ${m('C')}: ${m('p(x) = (x − i)(x + i)')}, dos valors propis diferents ⇒ <strong>diagonalitza</strong>.</li>
      </ul>
      <p>${m('E<sub>i</sub>')}: ${m('A − iI = ' + matHTML([['−i', -1], [1, '−i']]))} ⇒ ${m('y = −ix')}, ${m('E<sub>i</sub> = ⟨(1, −i)⟩')}. ${m('E<sub>−i</sub> = ⟨(1, i)⟩')}.</p>
      <p class="answer">${m('D = ' + matHTML([['i', 0], [0, '−i']]))}, ${m('P = ' + matHTML([[1, 1], ['−i', 'i']]))}</p>
      <p>Comprovació: ${m('A(1, −i) = (i, 1) = i·(1, −i)')} ✓.</p>`
  }));

  DIAG.push(item('Ex. que diagonalitza', 'Diagonalitzar una 2×2 i comprovar', D.build({
    A: [[1, 1], [-2, 4]], isMatrix: true, parts: ['poly', 'eigvecs', 'PD']
  }), { note: 'Drecera 2×2: p(x) = x² − tr(A)x + det(A). Busca dos nombres que sumin la traça i multipliquin el determinant.' }));

  DIAG.push(item('Exercici 1', 'Valors propis, base i totes les P', D.build({
    A: [[5, 4], [-1, 0]], isMatrix: true, parts: ['poly', 'eigBasis', 'PD'],
    extra: [{
      statement: `Trobeu <strong>totes</strong> les ${m('P')} amb ${m('P<sup>−1</sup>AP = D = diag(1, 4)')}.`,
      title: 'Totes les P', self: true, selfNote: 'és una resposta general amb paràmetres', fields: [],
      solutionHTML: `<p>${m('P<sup>−1</sup>AP = D ⇔ AP = PD')}: columna a columna, ${m('A·(col<sub>i</sub>) = λ<sub>i</sub>·(col<sub>i</sub>)')}. Cada columna ha de ser un vector propi (no nul) del valor propi que hi ha a la mateixa posició de ${m('D')}.</p>
        <p class="answer">${m('P = ' + matHTML([['a', '4b'], ['−a', '−b']]))}, amb ${m('a ≠ 0, b ≠ 0')}</p>
        <p>${m('det P = −ab + 4ab = 3ab ≠ 0')} ✓. Amb ${m('D = diag(4, 1)')} s'intercanvien les columnes.</p>`
    }]
  })));

  ['(a)', '(b)', '(c)'].forEach((lab, i) => {
    const A = [[[1, 2], [0, 3]], [[3, 1], [0, 3]], [[2, 0], [0, 2]]][i];
    DIAG.push(item('Exercici 2 ' + lab, 'Són diagonalitzables?', D.build({ A, isMatrix: true, parts: ['poly', 'diagQ'] }),
      { note: i === 2 ? 'Idea clau: (b) i (c) tenen tots dos un valor propi doble, però només (c) diagonalitza. El que decideix és el rang de A − λI.' : '' }));
  });

  const APLI = [];
  APLI.push(item('Aplicació 1', 'Expressió general d\'Aᵐ', D.build({
    A: [[1, 1], [-2, 4]], isMatrix: true, parts: ['PD', 'powMatN']
  }), { note: 'Recepta: (1) diagonalitzar (P, D); (2) calcular P⁻¹; (3) elevar la diagonal de D; (4) multiplicar P·Dᵐ·P⁻¹. Comprova amb m = 1.' }));

  APLI.push(item('Aplicació 2', 'Recurrències: xₙ₊₁ = 3xₙ − 2xₙ₋₁', null, {
    statementHTML: `<p>Sigui ${m('x<sub>0</sub> = 0')}, ${m('x<sub>1</sub> = 1')}, ${m('x<sub>n+1</sub> = 3x<sub>n</sub> − 2x<sub>n−1</sub>')} (0, 1, 3, 7, 15, …). Trobeu una fórmula per a ${m('x<sub>n</sub>')}.</p>`,
    practice: { title: 'Resol-ho tu', parts: [
      { label: '(a)', title: 'Matriu de la recurrència', fields: [{ type: 'matrix', rows: 2, cols: 2, answer: [[3, -2], [1, 0]], label: m('B =') + ' amb ' + m('(x<sub>n+1</sub>, x<sub>n</sub>)<sup>t</sup> = B(x<sub>n</sub>, x<sub>n−1</sub>)<sup>t</sup>') }],
        solutionHTML: `<p>${m('v<sub>n</sub> = (x<sub>n+1</sub>, x<sub>n</sub>)<sup>t</sup> = ' + matHTML([[3, -2], [1, 0]]) + 'v<sub>n−1</sub>')}: la fila 1 és la recurrència i la fila 2 diu ${m('x<sub>n</sub> = x<sub>n</sub>')}.</p>` },
      { label: '(b)', title: 'Fórmula', fields: [{ type: 'nvector', n: 1, label: m('x<sub>n</sub> ='), exact: n => [Math.pow(2, n) - 1] }],
        solutionHTML: `<p>${m('p<sub>B</sub>(x) = x<sup>2</sup> − 3x + 2 = (x − 1)(x − 2)')}. ${m('E<sub>1</sub> = ⟨u<sub>1</sub> = (1, 1)⟩')}, ${m('E<sub>2</sub> = ⟨u<sub>2</sub> = (2, 1)⟩')}.</p>
          <p>${m('v<sub>0</sub> = (1, 0) = −u<sub>1</sub> + u<sub>2</sub>')}, i per tant ${m('v<sub>n</sub> = B<sup>n</sup>v<sub>0</sub> = −1<sup>n</sup>u<sub>1</sub> + 2<sup>n</sup>u<sub>2</sub> = (2<sup>n+1</sup> − 1, 2<sup>n</sup> − 1)')}.</p>
          <p class="answer">${m('x<sub>n</sub> = 2<sup>n</sup> − 1')}</p><p>Comprovació: 0, 1, 3, 7, 15 ✓.</p>` }
    ] },
    note: 'Truc dels vectors propis: si escrius v₀ com a combinació de vectors propis, Bⁿv₀ és immediat i no cal P⁻¹.'
  }));

  APLI.push(item('Aplicació 3', 'Canvis d\'estat (cadena de Markov)', null, {
    statementHTML: `<p>Dos estats ${m('S<sub>1</sub>, S<sub>2</sub>')}. A cada pas: ${m('S<sub>1</sub> → S<sub>1</sub>')} 0,9; ${m('S<sub>1</sub> → S<sub>2</sub>')} 0,1; ${m('S<sub>2</sub> → S<sub>1</sub>')} 0,2; ${m('S<sub>2</sub> → S<sub>2</sub>')} 0,8. Si al principi n'hi ha ${m('N')} a ${m('S<sub>1</sub>')} i cap a ${m('S<sub>2</sub>')}, quants n'hi ha a cada estat al cap de ${m('n')} passos? I a llarg termini?</p>`,
    solutionHTML: `<p>${m('(x<sub>n+1</sub>, y<sub>n+1</sub>)<sup>t</sup> = M(x<sub>n</sub>, y<sub>n</sub>)<sup>t</sup>')}, amb ${m('M = ' + matHTML([['0,9', '0,2'], ['0,1', '0,8']]))} (cada columna és "d'on surten").</p>
      <p>${m('p(x) = x<sup>2</sup> − 1,7x + 0,7 = (x − 1)(x − 0,7)')}. ${m('E<sub>1</sub> = ⟨(2, 1)⟩')}, ${m('E<sub>0,7</sub> = ⟨(1, −1)⟩')}.</p>
      <p>${m('(N, 0) = (N/3)(2, 1) + (N/3)(1, −1)')}, per tant</p>
      <p class="answer">${m('x<sub>n</sub> = (N/3)(2 + 0,7<sup>n</sup>)')}, &nbsp; ${m('y<sub>n</sub> = (N/3)(1 − 0,7<sup>n</sup>)')}</p>
      <p>A llarg termini ${m('0,7<sup>n</sup> → 0')}: ${m('2N/3')} a ${m('S<sub>1</sub>')} i ${m('N/3')} a ${m('S<sub>2</sub>')}. El vector propi de valor propi 1 dona l'estat estacionari.</p>`
  }));

  global.Dossier = { diag: DIAG, aplicacions: APLI };
})(typeof window !== 'undefined' ? window : globalThis);
