/* ============================================================
   Àlgebra · Parcial 2 — Segons parcials reals (Enginyeria
   Informàtica). Enunciats originals; les solucions es calculen
   amb aritmètica exacta amb els mateixos motors del generador.
   ============================================================ */
(function (global) {
  'use strict';
  const G = global.G, F = global.F, C = global.Checks, LA = global.LA;
  const { m, mc, matHTML, vecHTML } = G;
  const S = global.SubspaceEx, L = global.LinMapEx, D = global.DiagEx;

  const tf = (statementHTML, isTrue, explanationHTML) => ({ statementHTML, isTrue, explanationHTML });
  const ex = (built, pts, title) => Object.assign(built, { pts, title: title || built.title });
  const EXAMS = [];

  /* ======================= 2025/26 ======================= */
  EXAMS.push({
    id: '2026', course: '2025/26', date: '20 de gener de 2026',
    exercises: [
      ex(S.build({
        gens: [[1, 0, -1], [-2, 1, 3], [-8, 4, 12], [0, 1, 1]], u: ['a', 1, 1], parts: ['dimBase', 'eqs', 'param'],
        texts: {
          eqs: `Doneu un sistema d'equacions lineals homogeni que tingui el subespai ${m('F')} com a conjunt de solucions.`,
          param: `Determineu ${m('a ∈ Q')} tal que el vector ${m('(a, 1, 1)')} sigui dins ${m('F')}. Quines són les seves coordenades en la base de ${m('F')} que heu trobat en l'apartat (a)?`
        }
      }), 3, 'Subespai de Q³'),
      ex(L.build({ A: [[-2, 0, 1], [6, 2, 0], [-3, -1, 0], [7, 3, 1]], parts: ['dims', 'bases', 'extendIm', 'injexh'] }), 3, 'Aplicació lineal R³ → R⁴'),
      ex(D.build({
        A: [[12, -64, -25], [2, -12, -5], [0, 3, 2]], v: [5, -1, 5], k: 27, parts: ['poly', 'eigBasis', 'coordsPowK'],
        texts: { eigBasis: `Trobeu una base de vectors propis de ${m('f')}.`, coordsPowK: `Doneu les coordenades del vector ${m('(5, −1, 5)')} en la base que heu trobat a l'apartat anterior i calculeu ${m('f<sup>27</sup>(5, −1, 5)')}.` }
      }), 3, 'Diagonalització i f²⁷')
    ],
    theoryTitle: 'Teoria (1 punt)',
    theory: [
      tf(`Si una aplicació lineal ${m('f : Q<sup>2</sup> → Q<sup>3</sup>')} és injectiva aleshores també és exhaustiva.`, false,
        `<p><strong>FALS.</strong> ${m('dim Im(f) = 2 − dim Ker(f) ≤ 2 &lt; 3')}, així que mai no és exhaustiva. Exemple: ${m('f(x, y) = (x, y, 0)')} és injectiva (${m('Ker = {0}')}) i ${m('(0, 0, 1) ∉ Im(f)')}.</p>`),
      tf(`Per qualsevol matriu ${m('A ∈ M<sub>2×2</sub>(R)')} amb valors propis ${m('−1/2 + (√3/2)i')}, ${m('−1/2 − (√3/2)i')} es compleix ${m('A<sup>3</sup> = Id')}.`, true,
        `<p><strong>CERT.</strong> Són dos valors propis diferents (${m('ω = e<sup>2πi/3</sup>')} i ${m('ω̄')}), per tant ${m('A')} diagonalitza a ${m('C')}: ${m('A = P·diag(ω, ω̄)·P<sup>−1</sup>')}. Aleshores ${m('A<sup>3</sup> = P·diag(ω<sup>3</sup>, ω̄<sup>3</sup>)·P<sup>−1</sup> = P·I·P<sup>−1</sup> = Id')}, perquè ${m('ω<sup>3</sup> = e<sup>2πi</sup> = 1')}. (També: ${m('p(x) = x<sup>2</sup> + x + 1')} i per Cayley–Hamilton ${m('A<sup>2</sup> + A + I = 0')}; multiplicant per ${m('A − I')}, ${m('A<sup>3</sup> − I = 0')}.)</p>`),
      tf(`Tota matriu ${m('2 × 2')} amb un únic valor propi de multiplicitat 2 és no diagonalitzable.`, false,
        `<p><strong>FALS.</strong> ${m('Id = ' + matHTML([[1, 0], [0, 1]]))} té l'únic valor propi 1 amb multiplicitat 2 i ja és diagonal. (${m(matHTML([[1, 1], [0, 1]]))} sí que és un exemple de no diagonalitzable: no n'hi ha prou amb el polinomi, cal mirar ${m('dim E<sub>λ</sub>')}.)</p>`)
    ]
  });

  /* ======================= 2024/25 (penjat pel professor) ======================= */
  EXAMS.push({
    id: '2025', course: '2024/25', date: '16 de gener de 2025', teacher: true,
    exercises: [
      ex(S.build({
        gens: [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]], u: [-2, 0, 2, 4], parts: ['dimBase', 'extend', 'coords', 'containing'],
        texts: { coords: `Comproveu que el vector ${m('u = (−2, 0, 2, 4)')} pertany a ${m('F')} i calculeu les coordenades de ${m('u')} respecte de la base de ${m('F')} que heu trobat a l'apartat (a).` }
      }), 3, 'Subespai de Q⁴'),
      ex(L.buildCommutator([[1, 2], [0, 1]]), 3, 'Endomorfisme f(A) = AB − BA'),
      ex(D.buildParam({ A: [[-4, 3, 1], [-6, 5, 2], [0, 0, 'a']], parts: ['polyParam', 'eigAt', 'diagWhen', 'powNAt'], powAt: -1, v: [1, 1, 3], at: [2, -1] }), 3, 'Diagonalització amb paràmetre')
    ],
    theoryTitle: 'Teoria (1 punt)',
    theory: [
      tf(`Si ${m('f : Z<sub>2</sub><sup>2</sup> → Z<sub>2</sub><sup>2</sup>')} és una aplicació lineal tal que ${m('ker(f) = {0}')} llavors ${m('(1, 1) ∈ Im(f)')}.`, true,
        `<p><strong>CERT.</strong> ${m('Ker(f) = {0}')} ⇒ ${m('dim Im(f) = 2 − 0 = 2 = dim Z<sub>2</sub><sup>2</sup>')}, per tant ${m('Im(f) = Z<sub>2</sub><sup>2</sup>')} (és exhaustiva) i conté ${m('(1, 1)')}.</p>`),
      tf(`Per qualsevol matriu ${m('A ∈ M<sub>2×2</sub>(Q)')} amb valors propis 1 i −1 es compleix ${m('A<sup>2</sup> = Id')}.`, true,
        `<p><strong>CERT.</strong> Té dos valors propis diferents en dimensió 2 ⇒ diagonalitza: ${m('A = P·diag(1, −1)·P<sup>−1</sup>')}, i ${m('A<sup>2</sup> = P·diag(1, 1)·P<sup>−1</sup> = PP<sup>−1</sup> = Id')}.</p>`),
      tf(`Per qualsevol matriu ${m('A ∈ M<sub>3×3</sub>(C)')} amb valors propis 1 i −1 es compleix ${m('A<sup>2</sup> = Id')}.`, false,
        `<p><strong>FALS.</strong> En dimensió 3 un dels valors propis és doble i potser no diagonalitza. ${m('A = ' + matHTML([[1, 1, 0], [0, 1, 0], [0, 0, -1]]))} té valors propis 1 (doble) i −1, però ${m('A<sup>2</sup> = ' + matHTML([[1, 2, 0], [0, 1, 0], [0, 0, 1]]) + ' ≠ Id')}.</p>`)
    ]
  });

  /* ======================= 2023/24 (penjat pel professor) ======================= */
  const polyIntro = `<p>Considereu l'espai vectorial ${m('R<sub>3</sub>[x]')} de polinomis amb coeficients reals de grau com a molt 3. Aquest espai vectorial té una base canònica formada pels vectors ${m('(1, x, x<sup>2</sup>, x<sup>3</sup>)')}. Considereu els polinomis ${m('p<sub>1</sub>(x) = −2 + 4x − 8x<sup>2</sup> + 14x<sup>3</sup>')}, ${m('p<sub>2</sub>(x) = 5 − 8x + 18x<sup>2</sup> − 31x<sup>3</sup>')} i ${m('p<sub>3</sub>(x) = 2 − x + 5x<sup>2</sup> − 8x<sup>3</sup>')}.</p>`;
  const ex2024b = S.build({
    gens: [[-2, 4, -8, 14], [5, -8, 18, -31], [2, -1, 5, -8]], u: [3, -2, 8, -13], parts: ['dimBase', 'coords', 'extend'], name: 'V', field: 'R',
    introHTML: polyIntro,
    texts: {
      dimBase: `Trobeu una base i la dimensió del subespai ${m('V = ⟨p<sub>1</sub>(x), p<sub>2</sub>(x), p<sub>3</sub>(x)⟩')}, o sigui, el subespai generat pels polinomis anteriors. (Indicació: agafeu coordenades en la base ${m('(1, x, x<sup>2</sup>, x<sup>3</sup>)')}.)`,
      coords: `Trobeu les coordenades, en la base que heu trobat a l'apartat anterior, del polinomi ${m('p(x) = 3 − 2x + 8x<sup>2</sup> − 13x<sup>3</sup>')}.`,
      extend: `Amplieu la base de ${m('V')} a una base de ${m('R<sub>3</sub>[x]')}.`
    }
  });
  ex2024b.parts[0].solutionHTML = ex2024b.parts[0].solutionHTML.replace('<p>Posem els generadors', `<p>Treballem amb coordenades en ${m('(1, x, x<sup>2</sup>, x<sup>3</sup>)')}: ${m('p<sub>1</sub> ↔ (−2, 4, −8, 14)')}, ${m('p<sub>2</sub> ↔ (5, −8, 18, −31)')}, ${m('p<sub>3</sub> ↔ (2, −1, 5, −8)')}. Els vectors de la base que surten corresponen als polinomis ${m('1 + 2x<sup>2</sup> − 3x<sup>3</sup>')} i ${m('x − x<sup>2</sup> + 2x<sup>3</sup>')}.</p><p>Posem els generadors`);

  const ex2024c = D.build({
    A: [[0, 2, 0], [0, -1, 0], [2, 4, 1]], v: [-1, -1, 5], k: 47, parts: ['eigvals', 'eigBasis', 'matInEB', 'powK'],
    introHTML: `<p>Es considera l'aplicació ${m('f')} de ${m('R<sup>3</sup>')} a ${m('R<sup>3</sup>')} tal que</p>${mc('f(x, y, z) = (2y, −y, 2x + 4y + z).')}`,
    texts: { eigvals: `Calculeu els valors propis de ${m('f')}.`, eigBasis: `Doneu una base de ${m('R<sup>3</sup>')} formada per vectors propis de l'aplicació.`, matInEB: `Quina és la matriu de ${m('f')} en la base donada a l'apartat anterior?`, powK: `Calculeu ${m('f<sup>(47)</sup>(−1, −1, 5)')}.` },
    extra: [{
      statement: `Si ${m('f<sup>(n)</sup>(−1, −1, 5) = (x<sub>n</sub>, y<sub>n</sub>, z<sub>n</sub>)')} estudieu el valor de ${m('x<sub>n</sub>/y<sub>n</sub>')} (distingiu els casos quan ${m('n')} és parell i quan ${m('n')} és senar).`,
      title: 'Quocient xₙ/yₙ',
      fields: [
        { type: 'num', label: m('x<sub>n</sub>/y<sub>n</sub>') + ' amb ' + m('n') + ' parell =', answer: -2 },
        { type: 'num', label: m('x<sub>n</sub>/y<sub>n</sub>') + ' amb ' + m('n') + ' senar =', answer: -2 }
      ],
      solutionHTML: `<p>Amb ${m('v = (−1, −1, 5) = 1·(2, −1, 0) − 3·(1, 0, −2) − 1·(0, 0, 1)')} i valors propis ${m('−1, 0, 1')}:</p>
        ${mc('f<sup>n</sup>(v) = (−1)<sup>n</sup>(2, −1, 0) − 3·0<sup>n</sup>(1, 0, −2) − 1<sup>n</sup>(0, 0, 1) = (2(−1)<sup>n</sup>, −(−1)<sup>n</sup>, −1)')}
        <p>(per a ${m('n ≥ 1')}, ${m('0<sup>n</sup> = 0')}). Per tant</p>
        <p class="answer">${m('x<sub>n</sub>/y<sub>n</sub> = 2(−1)<sup>n</sup> / (−(−1)<sup>n</sup>) = −2')}, tant si ${m('n')} és parell com si és senar.</p>
        <p>Parell: ${m('(2, −1, −1)')} → ${m('−2')}; senar: ${m('(−2, 1, −1)')} → ${m('−2')}. El quocient no depèn de la paritat (el que canvia és el signe de les dues components alhora).</p>`
    }]
  });

  EXAMS.push({
    id: '2024', course: '2023/24', date: '16 de gener de 2024', teacher: true,
    exercises: [
      ex(L.build({
        A: [[1, 1, 1, 1], [1, -2, 0, -1], [1, 7, 3, 5]], parts: ['dimsBases', 'injexh', 'matBases'], Bout: [[1, 0, 0], [1, 1, 0], [1, 1, 1]],
        introHTML: `<p>Considera l'aplicació ${m('R')}-lineal ${m('f : R<sup>4</sup> → R<sup>3</sup>')} donada per</p>${mc('f(x, y, z, t) = (x + y + z + t, x − 2y − t, x + 7y + 3z + 5t).')}`,
        texts: { dimsBases: `Calcula la dimensió i una base de ${m('Im(f)')} i de ${m('Ker(f)')}.` }
      }), 3, 'Aplicació lineal R⁴ → R³'),
      ex(ex2024b, 2, 'Subespai de polinomis R₃[x]'),
      ex(ex2024c, 3, 'Diagonalització i f⁽⁴⁷⁾')
    ],
    theoryTitle: 'Teoria (2 punts)',
    theory: [
      tf(`Els vectors ${m('v<sub>1</sub> = (1, 2, 3)')}, ${m('v<sub>2</sub> = (4, 5, 6)')} i ${m('v<sub>3</sub> = (7, 8, 9)')} formen una base de ${m('R<sup>3</sup>')}.`, false,
        `<p><strong>FALS.</strong> ${m('v<sub>1</sub> − 2v<sub>2</sub> + v<sub>3</sub> = (1 − 8 + 7, 2 − 10 + 8, 3 − 12 + 9) = (0, 0, 0)')}: són linealment dependents (el determinant és 0).</p>`),
      tf(`Sigui ${m('f : R<sup>3</sup> → R<sup>2</sup>')} una aplicació lineal tal que ${m('Im(f) = R<sup>2</sup>')}. Llavors ${m('f')} és bijectiva.`, false,
        `<p><strong>FALS.</strong> ${m('dim Ker(f) = 3 − 2 = 1')}: no és injectiva. Per exemple ${m('f(x, y, z) = (x, y)')} és exhaustiva però ${m('f(0, 0, 1) = (0, 0)')}.</p>`),
      tf('Una matriu real tres per tres amb només dos valors propis diferents no pot ser diagonalitzable.', false,
        `<p><strong>FALS.</strong> ${m('diag(1, 1, 2)')} té exactament dos valors propis diferents i és diagonal.</p>`)
    ]
  });

  /* ======================= 2022/23 (penjat pel professor) ======================= */
  const r3x = `l'espai vectorial ${m('R<sub>3</sub>[x]')} de polinomis amb coeficients reals de grau com a molt 3. Aquest espai vectorial té una base canònica formada pels vectors ${m('(1, x, x<sup>2</sup>, x<sup>3</sup>)')}`;
  const ex2023a = S.build({
    conds: [
      { label: 'p(1) = p(−1)', expandHTML: 'a<sub>0</sub> + a<sub>1</sub> + a<sub>2</sub> + a<sub>3</sub> = a<sub>0</sub> − a<sub>1</sub> + a<sub>2</sub> − a<sub>3</sub>', row: [0, 1, 0, 1] },
      { label: 'p(2) = 0', expandHTML: 'a<sub>0</sub> + 2a<sub>1</sub> + 4a<sub>2</sub> + 8a<sub>3</sub> = 0', row: [1, 2, 4, 8] }
    ],
    u: [-42, -5, 3, 5], parts: ['solve', 'coordsOnly'], poly: true, name: 'V', field: 'R',
    introHTML: `<p>Considereu ${r3x}. Considereu el subespai ${m('V = {p(x) ∈ R<sub>3</sub>[x] | p(1) = p(−1) i a més p(2) = 0}')}.</p>`,
    texts: {
      solve: `Trobeu una base i la dimensió de ${m('V')}. (Indicació: feu servir coordenades en la base canònica anterior, en l'ordre donat.)`,
      coordsOnly: `Trobeu les coordenades, en la base que heu trobat a l'apartat anterior, del polinomi ${m('p(x) = −42 − 5x + 3x<sup>2</sup> + 5x<sup>3</sup>')}.`
    }
  });

  EXAMS.push({
    id: '2023', course: '2022/23', date: '26 de gener de 2023', teacher: true,
    exercises: [
      ex(ex2023a, 2, 'Subespai de polinomis R₃[x] donat per condicions'),
      ex(L.build({
        A: [[-3, 1, -1, 0], [-1, 4, 0, 1], [-11, 11, -3, 2], [-2, -3, -1, -1]], parts: ['kerDimImBase', 'injexh', 'matBases'],
        Bout: [[1, -1, 1, -1], [0, -1, -1, 1], [0, 0, -1, 1], [0, 0, 0, 1]],
        introHTML: `<p>Considereu l'aplicació ${m('R')}-lineal ${m('f : R<sup>4</sup> → R<sup>4</sup>')} donada per</p>${mc('f(x, y, z, t) = (−3x + y − z, −x + 4y + t, −11x + 11y − 3z + 2t, −2x − 3y − z − t)')}`,
        texts: { matBases: `Calculeu la matriu ${m('M(B ←<sup>f</sup> B<sub>can</sub>)')} de l'aplicació ${m('f')} en la base ${m('B<sub>can</sub>')} de sortida i la base ${m('B')} d'arribada, on ${m('B<sub>can</sub> = ((1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))')} i ${m('B = ((1, −1, 1, −1), (0, −1, −1, 1), (0, 0, −1, 1), (0, 0, 0, 1))')}.` }
      }), 3, 'Aplicació lineal R⁴ → R⁴'),
      ex(D.build({
        A: [[1, 2, -2], [0, -1, 3], [0, 0, 2]], v: [1, 1, 0], k: 99, isMatrix: true, parts: ['eigvals', 'PD', 'powK'],
        texts: { eigvals: `Calculeu tots els valors propis d'${m('A')}.`, powK: `Calculeu ${m('A<sup>99</sup> · (1, 1, 0)<sup>t</sup>')}.` }
      }), 3, 'Diagonalització i A⁹⁹v')
    ],
    note: `L'aplicació lineal és <strong>la mateixa</strong> que la del parcial de 2021/22, ara amb una altra base d'arribada: el professor reaprofita enunciats.`,
    theoryTitle: 'Teoria (2 punts)',
    theory: [
      tf(`El polinomi ${m('p(x) = x<sup>3</sup> + x<sup>2</sup> − 2ix − 2i')} té una arrel amb part imaginària igual a zero i dues arrels amb part imaginària no nul·la.`, true,
        `<p><strong>CERT.</strong> Traient factor comú: ${m('p(x) = x<sup>2</sup>(x + 1) − 2i(x + 1) = (x + 1)(x<sup>2</sup> − 2i)')}. Arrels: ${m('−1')} (real) i les arrels quadrades de ${m('2i')}, que són ${m('±(1 + i)')} perquè ${m('(1 + i)<sup>2</sup> = 1 + 2i − 1 = 2i')}. Aquestes dues tenen part imaginària ${m('±1 ≠ 0')}.</p>
         <p class="muted">És contingut de nombres complexos (primer parcial): la teoria del segon parcial també en pot preguntar.</p>`),
      tf(`Existeix una aplicació lineal exhaustiva ${m('f : R<sup>3</sup> → R<sup>4</sup>')}.`, false,
        `<p><strong>FALS.</strong> ${m('dim Im(f) = 3 − dim Ker(f) ≤ 3 &lt; 4 = dim R<sup>4</sup>')}, així que ${m('Im(f) ≠ R<sup>4</sup>')}.</p>`),
      tf(`Tota matriu invertible ${m('A ∈ C<sup>2×2</sup>')} és diagonalitzable.`, false,
        `<p><strong>FALS.</strong> ${m('A = ' + matHTML([[1, 1], [0, 1]]))} és invertible (${m('det A = 1')}), però l'únic valor propi és 1 (doble) i ${m('dim E<sub>1</sub> = 2 − rang' + matHTML([[0, 1], [0, 0]]) + ' = 1 &lt; 2')}: no diagonalitza.</p>`)
    ]
  });

  /* ======================= 2021/22 ======================= */
  const ex2022b = {
    title: 'Dimensió amb paràmetre', pts: 2,
    statementHTML: `<p>Considerem els vectors de ${m('R<sup>4</sup>')} següents: ${m('v<sub>1</sub> = (1, 1, 0, −1)')}, ${m('v<sub>2</sub> = (1, a + 1, 1, 1)')}, ${m('v<sub>3</sub> = (1, 1 − a, a, −3)')}.</p>
      <ol class="parts">
        <li>Trobeu la dimensió de ${m('V = ⟨v<sub>1</sub>, v<sub>2</sub>, v<sub>3</sub>⟩')} en funció del paràmetre ${m('a')}.</li>
        <li>Per a quins valors de ${m('a')} formen ${m('v<sub>2</sub>')} i ${m('v<sub>3</sub>')} una base de ${m('V')}? Per aquests valors, trobeu les coordenades de ${m('v<sub>1</sub>')} en aquesta base.</li>
      </ol>`,
    parts: [
      { title: 'Dimensió en funció de a', fields: [
        { type: 'num', label: m('dim V') + ' en general (per a gairebé tot ' + m('a') + ') =', answer: 3 },
        { type: 'num', label: 'Valor de ' + m('a') + ' on la dimensió baixa: ' + m('a ='), answer: -1 },
        { type: 'num', label: m('dim V') + ' per a aquest valor =', answer: 2 }
      ], solutionHTML: `<h4>(a) Dimensió en funció de a</h4>
        <p>Esglaonem amb ${m('v<sub>1</sub>')} com a pivot: ${m('v<sub>2</sub> − v<sub>1</sub> = (0, a, 1, 2)')} i ${m('v<sub>3</sub> − v<sub>1</sub> = (0, −a, a, −2)')}. Sumant aquestes dues: ${m('(0, 0, a + 1, 0)')}.</p>
        ${mc(matHTML([[1, 1, 0, -1], [0, 'a', 1, 2], [0, 0, 'a + 1', 0]]))}
        <p>La fila ${m('(0, a, 1, 2)')} no és mai nul·la (té un 2). La tercera s'anul·la si i només si ${m('a = −1')}.</p>
        <p class="answer">${m('dim V = 3')} si ${m('a ≠ −1')}; ${m('dim V = 2')} si ${m('a = −1')}.</p>` },
      { title: 'Base i coordenades', fields: [
        { type: 'num', label: m('a ='), answer: -1 },
        { type: 'vector', n: 2, label: 'Coordenades de ' + m('v<sub>1</sub>') + ' en ' + m('(v<sub>2</sub>, v<sub>3</sub>)') + ':', answer: [F(1, 2), F(1, 2)] }
      ], solutionHTML: `<h4>(b) Base i coordenades</h4>
        <p>Perquè dos vectors siguin base de ${m('V')} cal ${m('dim V = 2')}, és a dir ${m('a = −1')}. Llavors ${m('v<sub>2</sub> = (1, 0, 1, 1)')} i ${m('v<sub>3</sub> = (1, 2, −1, −3)')}, que no són proporcionals: són LI i generen ${m('V')}.</p>
        <p>${m('v<sub>2</sub> + v<sub>3</sub> = (2, 2, 0, −2) = 2v<sub>1</sub>')}, per tant</p>
        <p class="answer">${m('v<sub>1</sub> = ½v<sub>2</sub> + ½v<sub>3</sub>')}, coordenades ${m('(1/2, 1/2)')}.</p>
        <p class="muted">Si ${m('a ≠ −1')}, ${m('dim V = 3')} i dos vectors no poden generar ${m('V')}.</p>` }
    ]
  };
  ex2022b.solutionHTML = '<div class="solution-block">' + ex2022b.parts.map(p => p.solutionHTML).join('') + '</div>';

  EXAMS.push({
    id: '2022', course: '2021/22', date: '10 de gener de 2022',
    exercises: [
      ex(L.build({
        A: [[-3, 1, -1, 0], [-1, 4, 0, 1], [-11, 11, -3, 2], [-2, -3, -1, -1]], parts: ['dimsBases', 'injexh', 'matBases'],
        Bout: [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], Bin: [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], BinName: 'B',
        introHTML: `<p>Considera l'aplicació ${m('R')}-lineal ${m('f : R<sup>4</sup> → R<sup>4</sup>')} donada per</p>${mc('f(x, y, z, t) = (−3x + y − z, −x + 4y + t, −11x + 11y − 3z + 2t, −2x − 3y − z − t).')}`,
        texts: { dimsBases: `Calcula la dimensió i una base de ${m('Im(f)')} i de ${m('ker(f)')}.`, matBases: `Calculeu la matriu ${m('M(B ←<sup>f</sup> B)')} de l'aplicació ${m('f')} en la base ${m('B = ((1, 0, 0, 0), (1, 1, 0, 0), (1, 1, 1, 0), (1, 1, 1, 1))')} tant de sortida com d'arribada.` }
      }), 3, 'Aplicació lineal R⁴ → R⁴'),
      ex2022b,
      ex(D.build({
        A: [[1, 4, 0], [4, 1, 0], [0, 0, 5]], v: [1, -1, 0], k: 100, isMatrix: true, parts: ['eigvecs', 'diagPD', 'powK'],
        texts: { eigvecs: `Trobeu els valors propis i vectors propis de ${m('A')}.`, diagPD: `Decidiu si ${m('A')} diagonalitza a ${m('R')}, i en aquest cas trobeu ${m('P')} invertible i ${m('D')} diagonal amb ${m('A = PDP<sup>−1</sup>')}.`, powK: `Calculeu ${m('A<sup>100</sup>v')}, on ${m('v = (1, −1, 0)')}.` }
      }), 3, 'Diagonalització i A¹⁰⁰v')
    ],
    theoryTitle: 'Teoria (2 punts)',
    theory: [
      tf(`Quatre vectors ${m('v<sub>1</sub>, v<sub>2</sub>, v<sub>3</sub>, v<sub>4</sub>')} de ${m('R<sup>4</sup>')} són sempre linealment independents.`, false,
        `<p><strong>FALS.</strong> Per exemple ${m('v<sub>1</sub> = v<sub>2</sub> = v<sub>3</sub> = v<sub>4</sub> = (1, 0, 0, 0)')}, o qualsevol família que contingui el ${m('0')}.</p>`),
      tf(`Si ${m('f : E → F')} és una aplicació lineal amb ${m('dim(E) = dim(im(f))')}, llavors ${m('f')} és injectiva.`, true,
        `<p><strong>CERT.</strong> Fórmula de les dimensions: ${m('dim Ker(f) = dim E − dim Im(f) = 0')}, així que ${m('Ker(f) = {0}')}.</p>`),
      tf(`La matriu ${m('A = ' + matHTML([[0, 0], [1, 0]]) + ' ∈ M<sub>2</sub>(R)')} és diagonalitzable.`, false,
        `<p><strong>FALS.</strong> ${m('p(x) = x<sup>2</sup>')}: únic valor propi ${m('0')} amb ${m('m = 2')}. ${m('rang(A − 0I) = 1')} ⇒ ${m('dim E<sub>0</sub> = 1 &lt; 2')}. (Si diagonalitzés seria ${m('A = P·0·P<sup>−1</sup> = 0')}.)</p>`)
    ]
  });

  /* ======================= 2019/20 ======================= */
  const ex2020b = {
    title: 'Base de R² i canvi de base', pts: 2,
    statementHTML: `<p>Considereu ${m('R<sup>2</sup>')} com a ${m('R')}-espai vectorial i els vectors ${m('v<sub>1</sub> = (1, 1)')} i ${m('v<sub>2</sub> = (1, −1)')}.</p>
      <ol class="parts">
        <li>Proveu que ${m('v<sub>1</sub>')} i ${m('v<sub>2</sub>')} formen una base de ${m('R<sup>2</sup>')}.</li>
        <li>Suposem que ${m('v<sub>1</sub>')} i ${m('v<sub>2</sub>')} tenen coordenades ${m('(1, 2)')} i ${m('(1, 3)')} respectivament en una certa base formada per vectors ${m('u<sub>1</sub>')} i ${m('u<sub>2</sub>')} (en aquest ordre) de ${m('R<sup>2</sup>')}. Calculeu els vectors ${m('u<sub>1</sub>')} i ${m('u<sub>2</sub>')}.</li>
      </ol>`,
    parts: [
      { title: 'Són base', fields: [
        { type: 'num', label: m('det(v<sub>1</sub>, v<sub>2</sub>) ='), answer: -2 },
        G.choiceYesNo('Són base?', true)
      ], solutionHTML: `<h4>(a) Són base</h4><p>${m('det' + matHTML([[1, 1], [1, -1]]) + ' = −1 − 1 = −2 ≠ 0')}: són 2 vectors LI de ${m('R<sup>2</sup>')}, que té dimensió 2, per tant formen base.</p>` },
      { title: 'Trobar u₁ i u₂', fields: [
        { type: 'vector', n: 2, label: m('u<sub>1</sub> ='), answer: [1, 5] },
        { type: 'vector', n: 2, label: m('u<sub>2</sub> ='), answer: [0, -2] }
      ], solutionHTML: `<h4>(b) Trobar u₁ i u₂</h4>
        <p>Les coordenades diuen ${m('v<sub>1</sub> = u<sub>1</sub> + 2u<sub>2</sub>')} i ${m('v<sub>2</sub> = u<sub>1</sub> + 3u<sub>2</sub>')}. Restant: ${m('u<sub>2</sub> = v<sub>2</sub> − v<sub>1</sub> = (0, −2)')}. Llavors ${m('u<sub>1</sub> = v<sub>1</sub> − 2u<sub>2</sub> = (1, 1) − (0, −4) = (1, 5)')}.</p>
        <p class="answer">${m('u<sub>1</sub> = (1, 5)')}, ${m('u<sub>2</sub> = (0, −2)')}</p>
        <p>Comprovació: ${m('(1, 5) + 2(0, −2) = (1, 1)')} ✓ i ${m('(1, 5) + 3(0, −2) = (1, −1)')} ✓.</p>` }
    ]
  };
  ex2020b.solutionHTML = '<div class="solution-block">' + ex2020b.parts.map(p => p.solutionHTML).join('') + '</div>';

  EXAMS.push({
    id: '2020', course: '2019/20', date: '8 de gener de 2020',
    exercises: [
      ex(L.build({
        A: [[1, 2, 3, 0], [0, 1, 2, 1], [2, 5, 8, 1]], parts: ['ker', 'im', 'imParam'],
        imParam: { v0: [0, 2, 0], v1: [1, 1, 0], label: '(a, a + 2, 0)' },
        texts: { ker: `Calculeu una base i la dimensió del nucli ${m('Ker(f) ⊆ R<sup>4</sup>')}.`, im: `Calculeu una base i la dimensió de la imatge ${m('Im(f) ⊆ R<sup>3</sup>')}.` }
      }), 3, 'Aplicació lineal R⁴ → R³'),
      ex2020b,
      ex(D.build({ A: [[0, 1, 1], [1, 0, -1], [-1, -1, 0]], isMatrix: true, parts: ['eigvals', 'PD', 'powMatN'] }), 3, 'Diagonalització i Aᵐ')
    ],
    theoryTitle: 'Teoria (2 punts)',
    theory: [
      tf(`Una aplicació lineal ${m('f : R<sup>2</sup> → R<sup>2</sup>')} sempre diagonalitza.`, false,
        `<p><strong>FALS.</strong> El gir ${m('f(x, y) = (−y, x)')} té ${m('p(x) = x<sup>2</sup> + 1')}, sense arrels reals. I ${m('f(x, y) = (x + y, y)')} té ${m('p = (x − 1)<sup>2</sup>')} amb ${m('dim E<sub>1</sub> = 1')}.</p>`),
      tf(`Si tenim una aplicació lineal ${m('f : R<sup>2</sup> → R<sup>5</sup>')}, aleshores ${m('dim<sub>R</sub>(Im(f)) = 3')}.`, false,
        `<p><strong>FALS.</strong> ${m('dim Im(f) = 2 − dim Ker(f) ≤ 2')}.</p>`),
      tf(`Si ${m('rang' + matHTML([['2 − λ', 1], [4, '5 − λ']]) + ' ≠ 2')}, aleshores ${m('λ')} és un valor propi de ${m(matHTML([[2, 1], [4, 5]]))}.`, true,
        `<p><strong>CERT.</strong> Rang ${m('&lt; 2')} ⇔ ${m('det(A − λI) = 0')} ⇔ hi ha ${m('v ≠ 0')} amb ${m('(A − λI)v = 0')}, és a dir, ${m('λ')} és valor propi. (Aquí ${m('p(λ) = λ<sup>2</sup> − 7λ + 6 = (λ − 1)(λ − 6)')}.)</p>`)
    ]
  });

  global.PastExams = { list: EXAMS };
})(typeof window !== 'undefined' ? window : globalThis);
