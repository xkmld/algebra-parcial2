/* ============================================================
   Àlgebra · Parcial 2 — Exercicis guiats
   Exemples i exercicis clau de diagonalització, amb camps
   de resposta i solució calculada.
   ============================================================ */
(function (global) {
  'use strict';
  const G = global.G, F = global.F, D = global.DiagEx, LA = global.LA;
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


  /* ============ Llista de problemes de classe (els ★ es van corregir a classe) ============ */
  const S = global.SubspaceEx, L = global.LinMapEx;
  const fT = x => F(x);
  const CLASS_DIAG = [];
  CLASS_DIAG.push(item('Llista 68 (i) ★', 'f(x, y) = (−x, x − y)', D.build({
    A: [[-1, 0], [1, -1]], parts: ['poly', 'eigvecs', 'diagQ'],
    introHTML: `<p>Estudieu si diagonalitza l'endomorfisme ${m('f : R<sup>2</sup> → R<sup>2</sup>')}, ${m('f(x, y) = (−x, x − y)')}.</p>`
  }), { note: 'Triangular amb la diagonal repetida: el valor propi és doble i cal mirar el rang de A − λI. Aquí rang 1 ⇒ dim E = 1 < 2.' }));
  CLASS_DIAG.push(item('Llista 68 (ii) ★', 'f(x, y) = (x − ½y, y − 2x)', D.build({
    A: [[1, F(-1, 2)], [-2, 1]], parts: ['poly', 'eigvecs', 'PD'],
    introHTML: `<p>Diagonalitzeu, si es pot, ${m('f : R<sup>2</sup> → R<sup>2</sup>')}, ${m('f(x, y) = (x − ½y, y − 2x)')}.</p>`
  }), { note: 'Amb fraccions, el primer pas de Gauss és multiplicar la fila per un enter (F ← 2F): a partir d\'aquí tot és enter.' }));
  CLASS_DIAG.push(item('Llista 69 (i) ★', 'f(x, y, z) = (−x + 2y + 2z, y + 4z, −2z)', D.build({
    A: [[-1, 2, 2], [0, 1, 4], [0, 0, -2]], parts: ['poly', 'eigvecs', 'diagPD'],
    introHTML: `<p>Diagonalitzeu, si es pot, ${m('f(x, y, z) = (−x + 2y + 2z, y + 4z, −2z)')}.</p>`
  }), { note: 'Triangular amb 3 valors diferents a la diagonal: diagonalitza segur. Els valors propis surten sense calcular res.' }));
  CLASS_DIAG.push(item('Llista 69 (iii) ★', 'f(x, y, z) = (3y + 9z, x/3 + 3z, x/9 + y/3)', D.build({
    A: [[0, 3, 9], [F(1, 3), 0, 3], [F(1, 9), F(1, 3), 0]], parts: ['poly', 'eigvecs', 'diagPD'],
    introHTML: `<p>Diagonalitzeu, si es pot, ${m('f(x, y, z) = (3y + 9z, x/3 + 3z, x/9 + y/3)')}.</p>`
  }), { note: 'Com a la solució penjada: desenvolupar per la primera fila, comprovar amb la traça (suma = 0) i el determinant (producte = 2), i estudiar primer el valor propi doble: si E₋₁ no tingués dimensió 2, ja no diagonalitzaria. Per a E₂, multiplica les files per 3 i per 9 per treure fraccions abans d\'esglaonar.' }));
  CLASS_DIAG.push(item('Llista 69 (iv) ★', 'f(x, y, z) = (6x − 7y − 20z, −8z, x − y)', D.build({
    A: [[6, -7, -20], [0, 0, -8], [1, -1, 0]], parts: ['poly', 'eigvecs', 'diagQ'],
    introHTML: `<p>Estudieu si diagonalitza ${m('f(x, y, z) = (6x − 7y − 20z, −8z, x − y)')}.</p>`
  }), { note: 'Valor propi triple: només diagonalitzaria si A − 2I fos la matriu zero (dim E = 3). Com que A ≠ 2I, no diagonalitza, sense fer més comptes.' }));
  CLASS_DIAG.push(item('Llista 71', 'Diagonalitza segons el paràmetre a', null, {
    statementHTML: `<p>Per a quins valors de ${m('a ∈ R')} diagonalitza ${m('A = ' + matHTML([[-1, -3, -3], [3, 5, 3], [-3, -3, 'a']]))}?</p>`,
    practice: { title: 'Resol-ho tu', parts: [
      { label: '(a)', title: 'Polinomi característic', fields: [{ type: 'charpoly', label: m('p<sub>A</sub>(x) ='), paramName: 'a', params: { a: 0 }, matrixAt: a => [[-1, -3, -3], [3, 5, 3], [-3, -3, a]], placeholder: 'p. ex. (2-x)^2(a-x)' }],
        solutionHTML: `<p>Abans de desenvolupar, simplifiquem el determinant (les operacions ${m('F<sub>i</sub> ← F<sub>i</sub> + F<sub>j</sub>')} i ${m('C<sub>i</sub> ← C<sub>i</sub> − C<sub>j</sub>')} no el canvien):</p>
          ${mc('det(A − xI) = ' + G.detBarsHTML([['−1 − x', '−3', '−3'], ['3', '5 − x', '3'], ['−3', '−3', 'a − x']]) + ' <sub>F<sub>1</sub> ← F<sub>1</sub> + F<sub>2</sub></sub>= ' + G.detBarsHTML([['2 − x', '2 − x', '0'], ['3', '5 − x', '3'], ['−3', '−3', 'a − x']]))}
          ${mc('= (2 − x)' + G.detBarsHTML([['1', '1', '0'], ['3', '5 − x', '3'], ['−3', '−3', 'a − x']]) + ' <sub>C<sub>2</sub> ← C<sub>2</sub> − C<sub>1</sub></sub>= (2 − x)' + G.detBarsHTML([['1', '0', '0'], ['3', '2 − x', '3'], ['−3', '0', 'a − x']]))}
          <p>Desenvolupant per la primera fila:</p>
          <p class="answer">${m('p<sub>A</sub>(x) = (2 − x)·[(2 − x)(a − x) − 3·0] = (2 − x)<sup>2</sup>(a − x)')}</p>
          <p>Valors propis: ${m('2')} (almenys doble) i ${m('a')}.</p>` },
      { label: '(b)', title: 'Quan diagonalitza', fields: [{ type: 'num', label: 'Diagonalitza només si ' + m('a ='), answer: -1 }],
        solutionHTML: `<p><strong>Cas ${m('a = 2')}:</strong> ${m('λ = 2')} triple. ${m('A − 2I = ' + matHTML([[-3, -3, -3], [3, 3, 3], [-3, -3, 0]]))} té rang 2 ⇒ ${m('dim E<sub>2</sub> = 1 &lt; 3')}: no diagonalitza.</p>
          <p><strong>Cas ${m('a ≠ 2')}:</strong> ${m('λ = 2')} doble i ${m('λ = a')} simple. Cal ${m('dim E<sub>2</sub> = 2')}, és a dir ${m('rang(A − 2I) = 1')}:</p>
          ${mc('A − 2I = ' + matHTML([[-3, -3, -3], [3, 3, 3], [-3, -3, 'a − 2']]))}
          <p>Les dues primeres files són proporcionals. La tercera ho és a ${m('(−3, −3, −3)')} si i només si ${m('a − 2 = −3')}, és a dir ${m('a = −1')}. Per a ${m('a ≠ −1')} el rang és 2 i no diagonalitza.</p>
          <p class="answer">Diagonalitza ${m('⇔ a = −1')}.</p>
          <p class="muted">Compte: tenir ${m('a ≠ 2')} no vol dir tenir 3 valors propis diferents (el 2 continua sent doble).</p>` }
    ] },
    note: 'Truc: si sumant dues files surt un factor comú (aquí 2 − x), treu-lo abans de desenvolupar. El polinomi surt ja factoritzat.'
  }));
  CLASS_DIAG.push(item('Llista 72 ★', 'R o C: depèn del cos', D.build({
    A: [[-5, -4, 1], [6, 6, -4], [8, 4, 2]], isMatrix: true, parts: ['poly', 'diagQ']
  }), { note: 'A R no diagonalitza perquè x² + 4 no té arrels reals. A C, en canvi, té 3 valors propis diferents (3, 2i, −2i) i per tant diagonalitza.' }));
  DIAG.unshift(...CLASS_DIAG);

  const ESP = [];
  ESP.push(item('Llista 43 ★', 'Quatre generadors amb patró', S.build({
    gens: [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]], u: [-1, 0, 1, 2], parts: ['dimBase', 'eqs', 'coords', 'extend']
  }), { note: 'És el mateix F del parcial de 2025 ★ (amb una altra u). Si els generadors van "de 1 en 1", resta files consecutives: totes donen (1, 1, 1, 1).' }));
  ESP.push(item('Llista 44 ★', 'Subespai donat per equacions', S.build({
    conds: [{ label: '−4x − 2z + t = 0', row: [-4, 0, -2, 1] }, { label: '2x + z − ½t = 0', row: [2, 0, 1, F(-1, 2)] }, { label: '3x + y + 2z = 0', row: [3, 1, 2, 0] }],
    u: [1, 1, -2, 0], name: 'V', field: 'R', parts: ['solve', 'coords'],
    introHTML: `<p>Sigui ${m('V ⊂ R<sup>4</sup>')} el conjunt de solucions del sistema homogeni amb matriu ${m(matHTML([[-4, 0, -2, 1], [2, 0, 1, F(-1, 2)], [3, 1, 2, 0]]))}.</p>`
  }), { note: 'Les dues primeres equacions són proporcionals (una és −½ de l\'altra): el rang és 2, no 3.' }));
  ESP.push(item('Llista 46 (a) ★', 'Polinomis generats: (x − 1)² ∈ F?', S.build({
    gens: [[-1, 0, 0, 1], [-1, 0, 1, 0], [-1, 1, 0, 0], [-2, -4, 1, 5]], u: [1, -2, 1, 0], poly: true, field: 'R', parts: ['dimBase', 'coords'],
    introHTML: `<p>A ${m('R<sub>3</sub>[x]')}, sigui ${m('F = ⟨x<sup>3</sup> − 1, x<sup>2</sup> − 1, x − 1, 5x<sup>3</sup> + x<sup>2</sup> − 4x − 2⟩')}.</p>`,
    texts: { coords: `Pertany ${m('(x − 1)<sup>2</sup> = 1 − 2x + x<sup>2</sup>')} a ${m('F')}? Si és així, doneu-ne les coordenades en la base de ${m('F')}.` }
  }), { note: 'Tots els generadors s\'anul·len a x = 1, però (x − 1)² també! Les coordenades en (1, x, x², x³) converteixen el problema en un de R⁴.' }));
  ESP.push(item('Llista 46 (b) ★', 'Polinomis amb condicions: p(1) = 0 = p′(1)', S.build({
    conds: [{ label: 'p(1) = 0', expandHTML: 'a<sub>0</sub> + a<sub>1</sub> + a<sub>2</sub> + a<sub>3</sub> = 0', row: [1, 1, 1, 1] }, { label: 'p′(1) = 0', expandHTML: 'a<sub>1</sub> + 2a<sub>2</sub> + 3a<sub>3</sub> = 0', row: [0, 1, 2, 3] }],
    poly: true, field: 'R', name: 'V', parts: ['solve'],
    introHTML: `<p>Sigui ${m('V = {p ∈ R<sub>3</sub>[x] | p(1) = 0 = p′(1)}')}.</p>`
  }), { note: 'Comprovació elegant: els polinomis de V són els múltiples de (x − 1)², per exemple (x − 1)² i x(x − 1)².' }));

  const LIN = [];
  LIN.push(item('Llista 55 (f₃) ★', 'Ker i Im de f : Q⁴ → Q³', L.build({
    A: [[1, -2, 0, 1], [0, -1, 1, 1], [1, 0, -2, -1]], field: 'Q', parts: ['dimsBases', 'injexh'],
    introHTML: `<p>Sigui ${m('f : Q<sup>4</sup> → Q<sup>3</sup>')}, ${m('f(x, y, z, t) = (x − 2y + t, z − y + t, x − 2z − t)')}.</p>`
  })));
  LIN.push(item('Llista 55 (f₅) ★', 'Ker i Im de f : R³ → R⁴', L.build({
    A: [[1, 2, 0], [2, 4, -2], [1, 2, -1], [1, 2, 0]], parts: ['dimsBases', 'injexh', 'extendIm'],
    introHTML: `<p>Sigui ${m('f : R<sup>3</sup> → R<sup>4</sup>')}, ${m('f(x, y, z) = (x + 2y, 2x + 4y − 2z, x + 2y − z, x + 2y)')}.</p>`
  }), { note: 'De R³ a R⁴ mai no pot ser exhaustiva. La 2a columna és el doble de la 1a: ho veus sense fer Gauss.' }));
  LIN.push(item('Llista 58 ★', 'Ker(f) ⊂ G i ampliar a base de G', L.build({
    A: [[1, 2, -3, -2], [1, 2, -1, -3], [-6, 5, 2, 3]], parts: ['dimsBases', 'kerInG'], G: [[2, 0, 2, 0], [1, -1, 2, -1], [-1, -1, 0, -1]],
    introHTML: `<p>Sigui ${m('f : R<sup>4</sup> → R<sup>3</sup>')}, ${m('f(x, y, z, t) = (x + 2y − 3z − 2t, x + 2y − z − 3t, −6x + 5y + 2z + 3t)')}.</p>`
  }), { note: 'És el tipus d\'apartat del parcial de 2021. Primer la dimensió de G (aquí el 3r generador és combinació dels altres dos).' }));
  const A66 = [[-2, 2, 0], [0, -4, 2], [3, -1, -1]];
  const B66 = [[1, 1, 0], [1, -1, 0], [-1, 1, 1]];
  const M66 = LA.matrixInBases(A66.map(r => r.map(fT)), B66, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  LIN.push(item('Llista 66 ★', 'Matrius de f en diferents bases', L.build({
    A: A66, parts: ['matBases', 'matSameBasis'], Bin: B66, Bout: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], BinName: 'B', BoutName: 'C', B: B66,
    introHTML: `<p>Sigui ${m('f(a, b, c) = (−2a + 2b, −4b + 2c, 3a − b − c)')}, ${m('C')} la base canònica de ${m('R<sup>3</sup>')} i ${m('B = ((1, 1, 0), (1, −1, 0), (−1, 1, 1))')}.</p>`,
    texts: { matBases: `Calculeu ${m('M(C ←<sup>f</sup> B)')}.`, matSameBasis: `Calculeu ${m('M(B ←<sup>f</sup> B)')}.` },
    extra: [{
      statement: `Calculeu ${m('M(B ←<sup>f</sup> C)')}.`, title: 'M(B ← C)',
      fields: [{ type: 'matrix', rows: 3, cols: 3, answer: M66, label: m('M(B ←<sup>f</sup> C) =') }],
      solutionHTML: `<p>La columna ${m('j')} són les coordenades de ${m('f(e<sub>j</sub>)')} (columna ${m('j')} de ${m('A')}) en la base ${m('B')}: ${m('M(B ←<sup>f</sup> C) = M(B ← C)·A = P<sup>−1</sup>A')}, amb ${m('P')} els vectors de ${m('B')} en columnes. Es resol ${m('(P | A)')} per Gauss.</p>
        <p class="answer">${m('M(B ←<sup>f</sup> C) = ' + matHTML(M66))}</p>
        <p class="sol-check">Comprovació: ${m('P·M = A')} ✓</p>`
    }]
  }), { note: 'Regla per no equivocar-se: M(B₂ ← B₁) "menja" coordenades en B₁ (a la dreta) i "treu" coordenades en B₂ (a l\'esquerra). M(B₂ ←f B₁) = M(B₂ ← C)·A·M(C ← B₁).' }));
  LIN.push(item('Llista 67 ★', 'Matriu de f en bases B₁ i B₂', L.build({
    A: [[1, 2, -3], [2, 4, -6]], parts: ['dimsBases', 'matBases'],
    Bin: [[1, 0, 1], [0, 1, 1], [1, 0, -1]], BinName: 'B<sub>1</sub>', Bout: [[1, 2], [-1, 1]], BoutName: 'B<sub>2</sub>',
    introHTML: `<p>Sigui ${m('f : R<sup>3</sup> → R<sup>2</sup>')}, ${m('f(x, y, z) = (x + 2y − 3z, 2x + 4y − 6z)')}, i les bases ${m('B<sub>1</sub> = ((1, 0, 1), (0, 1, 1), (1, 0, −1))')} de ${m('R<sup>3</sup>')} i ${m('B<sub>2</sub> = ((1, 2), (−1, 1))')} de ${m('R<sup>2</sup>')}.</p>`,
    texts: { matBases: `Calculeu ${m('M(B<sub>2</sub> ←<sup>f</sup> B<sub>1</sub>)')}.` }
  }), { note: 'Totes les imatges són múltiples de (1, 2), que és el primer vector de B₂: la segona fila de la matriu serà zero.' }));

  global.Dossier = { espais: ESP, lineals: LIN, diag: DIAG, aplicacions: APLI };
})(typeof window !== 'undefined' ? window : globalThis);
