/* ============================================================
   Àlgebra · Parcial 2 — Generador de qüestions cert/fals
   Espais vectorials, aplicacions lineals i diagonalització.
   Moltes són les dels parcials reals (2020–2026) amb variacions.
   ============================================================ */
(function (global) {
  'use strict';
  const F = global.F, Fmt = global.Fmt, LA = global.LA, Mat = global.Mat;
  const G = global.G;
  const { m, vecHTML, matHTML, fh } = G;
  const EV = 'Espais vectorials', AL = 'Aplicacions lineals', DG = 'Diagonalització', CX = 'Polinomis i complexos';
  const q = (topic, isTrue, statementHTML, explanationHTML) => ({ topic, isTrue, statementHTML, explanationHTML: (isTrue ? '<p><strong>CERTA.</strong> ' : '<p><strong>FALSA.</strong> ') + explanationHTML + '</p>' });
  const Rn = n => 'R<sup>' + n + '</sup>';

  const T = [];

  /* ------------------------- Espais vectorials ------------------------- */
  T.push(function threeVectorsBasis(rng) {
    let vs;
    if (rng.chance(0.4)) { const a = rng.int(1, 3), d = rng.int(1, 3); vs = [[a, a + d, a + 2 * d], [a + 3 * d, a + 4 * d, a + 5 * d], [a + 6 * d, a + 7 * d, a + 8 * d]]; }
    else vs = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => rng.int(-2, 3)));
    const d = Mat.det(vs);
    const t = !d.isZero();
    return q(EV, t, `Els vectors ${m(vs.map((v, i) => 'v<sub>' + (i + 1) + '</sub> = ' + vecHTML(v)).join(', '))} formen una base de ${m(Rn(3))}.`,
      `Tres vectors de ${m(Rn(3))} són base ${m('⇔')} són LI ${m('⇔')} el determinant de la matriu que formen és ≠ 0. Aquí ${m('det = ' + fh(d))}${t ? ' ≠ 0' : ': són dependents.'}${!t && vs[2][0] - vs[1][0] === vs[1][0] - vs[0][0] ? ' (Fixa\'t que ' + m('v<sub>3</sub> − v<sub>2</sub> = v<sub>2</sub> − v<sub>1</sub>') + ', és a dir ' + m('v<sub>1</sub> − 2v<sub>2</sub> + v<sub>3</sub> = 0') + '.)' : ''}`);
  });
  T.push(rng => {
    const n = rng.pick([2, 3, 4]);
    const k = n + rng.int(1, 2);
    return q(EV, false, `Es poden trobar ${k} vectors linealment independents a ${m(Rn(n))}.`,
      `A un espai de dimensió ${n}, qualsevol família LI té com a molt ${n} vectors (lema de Steinitz). ${k} vectors de ${m(Rn(n))} sempre són dependents.`);
  });
  T.push(() => q(EV, false, `Quatre vectors ${m('v<sub>1</sub>, v<sub>2</sub>, v<sub>3</sub>, v<sub>4</sub>')} de ${m(Rn(4))} són sempre linealment independents.`,
    `Contraexemple: si ${m('v<sub>1</sub> = v<sub>2</sub>')}, o si algun és ${m('0')}, són dependents. Ser-ne exactament ${m('dim = 4')} no ho garanteix: cal comprovar ${m('det ≠ 0')}.`));
  T.push(() => q(EV, true, `Si ${m('{u, v, w}')} és una família linealment independent, aleshores ${m('{u, v}')} també ho és.`,
    `Si ${m('αu + βv = 0')} amb ${m('(α, β) ≠ (0, 0)')}, aleshores ${m('αu + βv + 0w = 0')} seria una relació no trivial entre ${m('u, v, w')}. Tota subfamília d'una família LI és LI.`));
  T.push(() => q(EV, false, `Si ${m('{u, v}')} i ${m('{v, w}')} són famílies linealment independents, aleshores ${m('{u, v, w}')} també ho és.`,
    `Contraexemple a ${m(Rn(2))}: ${m('u = (1, 0)')}, ${m('v = (0, 1)')}, ${m('w = (1, 1)')}. Les dues parelles són LI, però tres vectors de ${m(Rn(2))} mai no ho són (${m('w = u + v')}).`));
  T.push(() => q(EV, false, `La unió de dos subespais vectorials de ${m(Rn(2))} és sempre un subespai vectorial.`,
    `${m('F = ⟨(1, 0)⟩')} i ${m('G = ⟨(0, 1)⟩')}: ${m('(1, 0) + (0, 1) = (1, 1) ∉ F ∪ G')}, que no és tancat per la suma. (La intersecció sí que és sempre subespai.)`));
  T.push(() => q(EV, true, `La intersecció de dos subespais vectorials d'un espai ${m('E')} és un subespai vectorial.`,
    `Conté el ${m('0')} i, si ${m('u, v ∈ F ∩ G')}, ${m('αu + βv')} és a ${m('F')} i a ${m('G')} (tots dos són subespais), per tant és a ${m('F ∩ G')}.`));
  T.push(rng => {
    const c = rng.chance(0.4) ? 0 : rng.nonZero(-3, 3);
    const a = rng.nonZero(-3, 3), b = rng.nonZero(-3, 3);
    const t = c === 0;
    const eq = G.linForm([a, b], ['x', 'y']) + ' = ' + c;
    return q(EV, t, `El conjunt ${m('{(x, y) ∈ ' + Rn(2) + ' : ' + eq + '}')} és un subespai vectorial de ${m(Rn(2))}.`,
      t ? `És el conjunt de solucions d'un sistema homogeni (una recta per l'origen), i el nucli d'una aplicació lineal sempre és subespai.` : `Un subespai ha de contenir el ${m('0')}, i ${m('(0, 0)')} no compleix ${m(eq)} perquè ${m(String(c).replace('-', '−') + ' ≠ 0')}.`);
  });
  T.push(rng => {
    const n = rng.pick([3, 4, 5]);
    const a = rng.int(1, n - 1), b = rng.int(1, n - 1);
    const lo = a + b - n;
    const t = lo > 0;
    return q(EV, t, `Si ${m('F, G ⊂ ' + Rn(n))} són subespais amb ${m('dim F = ' + a)} i ${m('dim G = ' + b)}, aleshores ${m('F ∩ G ≠ {0}')}.`,
      t ? `Fórmula de Grassmann: ${m('dim(F ∩ G) = dim F + dim G − dim(F + G) ≥ ' + a + ' + ' + b + ' − ' + n + ' = ' + lo + ' &gt; 0')}.`
        : `Grassmann només dona ${m('dim(F ∩ G) ≥ ' + a + ' + ' + b + ' − ' + n + ' = ' + lo)}, que no obliga res. Per exemple, subespais generats per vectors canònics disjunts es tallen només en ${m('0')}.`);
  });
  T.push(rng => {
    const n = rng.int(2, 5);
    const t = rng.chance(0.5);
    const claim = t ? n + 1 : n;
    return q(EV, t, `L'espai ${m('R<sub>' + n + '</sub>[x]')} dels polinomis de grau com a molt ${n} té dimensió ${claim}.`,
      `Una base és ${m('(1, x, …, x<sup>' + n + '</sup>)')}, que té ${m(String(n + 1))} vectors. ${t ? '' : 'No és ' + n + ': cal comptar el terme independent.'}`);
  });
  T.push(rng => {
    const r = rng.int(2, 3), c = rng.int(2, 4);
    return q(EV, true, `L'espai ${m('M<sub>' + r + '×' + c + '</sub>(R)')} té dimensió ${r * c}.`, `Les matrius ${m('E<sub>ij</sub>')} (un 1 a la posició ${m('(i, j)')} i zeros a la resta) en formen base: n'hi ha ${m(r + '·' + c + ' = ' + r * c)}.`);
  });
  T.push(rng => {
    const n = rng.int(2, 4);
    const t = rng.chance(0.6);
    return q(EV, t, `L'espai vectorial ${m('Z<sub>2</sub><sup>' + n + '</sup>')} té exactament ${t ? Math.pow(2, n) : 2 * n} vectors.`,
      `Cada component pot valer ${m('0')} o ${m('1')}, per tant hi ha ${m('2<sup>' + n + '</sup> = ' + Math.pow(2, n))} vectors.`);
  });
  T.push(() => q(EV, true, `Les coordenades d'un vector en una base fixada són úniques.`,
    `Si ${m('u = Σa<sub>i</sub>v<sub>i</sub> = Σb<sub>i</sub>v<sub>i</sub>')}, restant ${m('Σ(a<sub>i</sub> − b<sub>i</sub>)v<sub>i</sub> = 0')} i, com que la base és LI, ${m('a<sub>i</sub> = b<sub>i</sub>')}.`));
  T.push(rng => {
    const v = [rng.nonZero(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
    const k = rng.pick([2, 3, -2]);
    const w = v.map(x => k * x);
    const t = rng.chance(0.5);
    const third = t ? [0, 0, 0] : [v[0], v[1] + 1, v[2]];
    const fam = [v, w, third];
    const rk = LA.rank(fam);
    const claim = 2;
    return q(EV, rk === claim, `El subespai ${m('⟨' + fam.map(vecHTML).join(', ') + '⟩ ⊂ ' + Rn(3))} té dimensió 2.`,
      `Esglaonant, la matriu dels tres vectors té rang ${rk}: ${m(vecHTML(w) + ' = ' + k + '·' + vecHTML(v))}${t ? ' i el tercer és el vector zero' : ', i el tercer no n\'és múltiple'}. Per tant la dimensió és ${rk}.`);
  });
  T.push(() => q(EV, true, `Si ${m('u<sub>1</sub>, …, u<sub>k</sub>')} generen ${m('F')} i ${m('w ∈ F')}, aleshores ${m('u<sub>1</sub>, …, u<sub>k</sub>, w')} també generen ${m('F')}.`,
    `Afegir a un sistema de generadors un vector que ja és combinació lineal d'ells no canvia el subespai generat.`));

  /* ------------------------- Aplicacions lineals ------------------------- */
  T.push(rng => {
    const n = rng.int(3, 4), mm = rng.int(2, n - 1);
    return q(AL, false, `Sigui ${m('f : ' + Rn(n) + ' → ' + Rn(mm))} una aplicació lineal tal que ${m('Im(f) = ' + Rn(mm))}. Llavors ${m('f')} és bijectiva.`,
      `${m('dim Ker(f) = ' + n + ' − ' + mm + ' = ' + (n - mm) + ' ≠ 0')}, així que no és injectiva. Per exemple ${m('f(x, y, z) = (x, y)')} és exhaustiva i ${m('f(0, 0, 1) = 0')}.`);
  });
  T.push(rng => {
    const n = rng.int(1, 2), mm = n + rng.int(1, 2);
    const K = rng.pick(['Q', 'R']);
    return q(AL, false, `Si una aplicació lineal ${m('f : ' + K + '<sup>' + n + '</sup> → ' + K + '<sup>' + mm + '</sup>')} és injectiva aleshores també és exhaustiva.`,
      `${m('dim Im(f) = ' + n + ' − dim Ker(f) ≤ ' + n + ' &lt; ' + mm)}: la imatge mai no pot ser tot ${m(K + '<sup>' + mm + '</sup>')}. Exemple: ${m('f(x' + (n === 2 ? ', y' : '') + ') = (x' + (n === 2 ? ', y' : '') + ', 0' + (mm - n > 1 ? ', 0' : '') + ')')} és injectiva i no exhaustiva.`);
  });
  T.push(rng => {
    const n = rng.int(2, 3), mm = rng.int(4, 6), c = rng.int(n + 1, mm);
    return q(AL, false, `Si tenim una aplicació lineal ${m('f : ' + Rn(n) + ' → ' + Rn(mm))}, aleshores ${m('dim<sub>R</sub>(Im(f)) = ' + c)}.`,
      `${m('dim Im(f) = ' + n + ' − dim Ker(f) ≤ ' + n + ' &lt; ' + c)}. La imatge la generen les imatges de ${n} vectors d'una base.`);
  });
  T.push(() => q(AL, true, `Si ${m('f : E → F')} és una aplicació lineal amb ${m('dim(E) = dim(Im(f))')}, llavors ${m('f')} és injectiva.`,
    `Per la fórmula de les dimensions, ${m('dim Ker(f) = dim E − dim Im(f) = 0')}, així que ${m('Ker(f) = {0}')} i ${m('f')} és injectiva.`));
  T.push(() => q(AL, true, `Un endomorfisme injectiu d'un espai vectorial de dimensió finita és bijectiu.`,
    `${m('dim Im(f) = dim E − dim Ker(f) = dim E')}, i un subespai de la mateixa dimensió que ${m('E')} és ${m('E')}: és exhaustiu.`));
  T.push(rng => {
    const c = rng.chance(0.4) ? 0 : rng.nonZero(-3, 3);
    const a = rng.nonZero(-2, 3);
    const t = c === 0;
    const comp = G.linForm([a, 1], ['x', 'y']) + (c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : '');
    return q(AL, t, `L'aplicació ${m('f : ' + Rn(2) + ' → ' + Rn(2))} donada per ${m('f(x, y) = (' + comp + ', y)')} és lineal.`,
      t ? `Cada component és una combinació lineal de ${m('x, y')} sense terme independent: és lineal (té matriu ${m(matHTML([[a, 1], [0, 1]]))}).` : `Tota aplicació lineal compleix ${m('f(0) = 0')}, però ${m('f(0, 0) = (' + String(c).replace('-', '−') + ', 0) ≠ (0, 0)')}.`);
  });
  T.push(() => q(AL, true, `Si ${m('f : Z<sub>2</sub><sup>2</sup> → Z<sub>2</sub><sup>2</sup>')} és una aplicació lineal tal que ${m('ker(f) = {0}')}, llavors ${m('(1, 1) ∈ Im(f)')}.`,
    `${m('f')} és injectiva, per tant ${m('dim Im(f) = 2')} i ${m('Im(f) = Z<sub>2</sub><sup>2</sup>')}: hi és qualsevol vector, en particular ${m('(1, 1)')}.`));
  T.push(() => q(AL, true, `Si ${m('f : E → F')} i ${m('g : F → G')} són lineals, aleshores ${m('Ker(f) ⊂ Ker(g ∘ f)')}.`,
    `Si ${m('f(u) = 0')} llavors ${m('g(f(u)) = g(0) = 0')}.`));
  T.push(rng => {
    const n = rng.int(3, 5), mm = rng.int(2, 4), k = rng.int(Math.max(0, n - mm), n - 1);
    const t = rng.chance(0.5);
    const claim = t ? n - k : n - k + 1;
    return q(AL, t, `Si ${m('f : ' + Rn(n) + ' → ' + Rn(mm))} és lineal amb ${m('dim Ker(f) = ' + k)}, aleshores ${m('dim Im(f) = ' + claim)}.`,
      `Fórmula de les dimensions: ${m('dim Im(f) = ' + n + ' − ' + k + ' = ' + (n - k))}.`);
  });
  T.push(() => q(AL, true, `La imatge d'una aplicació lineal ${m('f : E → F')} està generada per les imatges dels vectors de qualsevol base de ${m('E')}.`,
    `Si ${m('u = Σa<sub>i</sub>e<sub>i</sub>')}, ${m('f(u) = Σa<sub>i</sub>f(e<sub>i</sub>)')}. Per això la imatge la generen les columnes de la matriu.`));
  T.push(rng => {
    const k = rng.int(2, 4);
    return q(AL, false, `Si ${m('v<sub>1</sub>, …, v<sub>' + k + '</sub>')} són linealment independents i ${m('f')} és lineal, aleshores ${m('f(v<sub>1</sub>), …, f(v<sub>' + k + '</sub>)')} són linealment independents.`,
      `Només és cert si ${m('f')} és injectiva. Contraexemple: ${m('f = 0')} envia tots els vectors a ${m('0')}.`);
  });

  /* ------------------------- Diagonalització ------------------------- */
  T.push(() => q(DG, false, `Una aplicació lineal ${m('f : ' + Rn(2) + ' → ' + Rn(2))} sempre diagonalitza.`,
    `${m(matHTML([[1, 1], [0, 1]]))} té ${m('p(x) = (x − 1)<sup>2</sup>')} i ${m('dim E<sub>1</sub> = 1 &lt; 2')}. També el gir ${m(matHTML([[0, -1], [1, 0]]))} (${m('p(x) = x<sup>2</sup> + 1')}, sense valors propis reals).`));
  T.push(() => q(DG, false, `Una matriu real ${m('3 × 3')} amb només dos valors propis diferents no pot ser diagonalitzable.`,
    `${m('A = ' + matHTML([[1, 0, 0], [0, 1, 0], [0, 0, 2]]))} ja és diagonal i té només els valors propis 1 i 2. El que importa és que ${m('dim E<sub>λ</sub> = m<sub>λ</sub>')} per a cada valor propi.`));
  T.push(rng => {
    const a = rng.pick([1, 2, -1]);
    return q(DG, false, `La matriu ${m('A = ' + matHTML([[0, 0], [a, 0]]) + ' ∈ M<sub>2</sub>(R)')} és diagonalitzable.`,
      `${m('p(x) = x<sup>2</sup>')}, valor propi ${m('0')} doble, i ${m('rang(A − 0I) = 1')}, així que ${m('dim E<sub>0</sub> = 1 &lt; 2')}. (Si diagonalitzés, seria semblant a ${m('D = 0')} i per tant ${m('A = P0P<sup>−1</sup> = 0')}.)`);
  });
  T.push(rng => {
    const n = rng.int(2, 4);
    return q(DG, true, `Si ${m('A ∈ M<sub>' + n + '</sub>(R)')} té ${n} valors propis reals diferents, aleshores diagonalitza.`,
      `Vectors propis de valors propis diferents són linealment independents: n'obtenim ${n} d'independents, que són base.`);
  });
  T.push(rng => {
    const A = [[rng.int(-2, 4), rng.int(-3, 3)], [rng.int(-3, 3), rng.int(-2, 4)]];
    const lam = rng.int(-2, 3);
    const B = [[A[0][0] - lam, A[0][1]], [A[1][0], A[1][1] - lam]];
    const rk = LA.rank(B);
    const t = true;
    const sym = (x, s) => (x === 0 ? s + '−λ' : x + ' − λ');
    return q(DG, true, `Si ${m('rang' + matHTML([[(A[0][0] + ' − λ'), A[0][1]], [A[1][0], (A[1][1] + ' − λ')]]) + ' ≠ 2')}, aleshores ${m('λ')} és un valor propi de ${m(matHTML(A))}.`,
      `Rang ${m('≠ 2')} vol dir ${m('det(A − λI) = 0')}, és a dir, ${m('Ker(A − λI) ≠ {0}')}: hi ha un vector no nul amb ${m('Av = λv')}.`);
  });
  T.push(() => q(DG, true, `Per qualsevol matriu ${m('A ∈ M<sub>2×2</sub>(Q)')} amb valors propis 1 i −1 es compleix ${m('A<sup>2</sup> = Id')}.`,
    `Dos valors propis diferents en dimensió 2 ⇒ diagonalitza: ${m('A = P·diag(1, −1)·P<sup>−1</sup>')} i ${m('A<sup>2</sup> = P·diag(1, 1)·P<sup>−1</sup> = Id')}.`));
  T.push(() => q(DG, false, `Per qualsevol matriu ${m('A ∈ M<sub>3×3</sub>(C)')} amb valors propis 1 i −1 es compleix ${m('A<sup>2</sup> = Id')}.`,
    `En dimensió 3 un dels dos és doble i potser no diagonalitza: ${m('A = ' + matHTML([[1, 1, 0], [0, 1, 0], [0, 0, -1]]))} té ${m('A<sup>2</sup> = ' + matHTML([[1, 2, 0], [0, 1, 0], [0, 0, 1]]) + ' ≠ Id')}.`));
  T.push(() => q(DG, true, `Per qualsevol matriu ${m('A ∈ M<sub>2×2</sub>(R)')} amb valors propis ${m('−1/2 + (√3/2)i')} i ${m('−1/2 − (√3/2)i')} es compleix ${m('A<sup>3</sup> = Id')}.`,
    `Els valors propis ${m('ω = e<sup>2πi/3</sup>')} i ${m('ω̄')} són diferents, així que ${m('A')} diagonalitza a ${m('C')}: ${m('A = P·diag(ω, ω̄)·P<sup>−1</sup>')} i ${m('A<sup>3</sup> = P·diag(ω<sup>3</sup>, ω̄<sup>3</sup>)·P<sup>−1</sup> = Id')} perquè ${m('ω<sup>3</sup> = 1')}.`));
  T.push(() => q(DG, false, `Tota matriu ${m('2 × 2')} amb un únic valor propi de multiplicitat 2 és no diagonalitzable.`,
    `${m('Id = ' + matHTML([[1, 0], [0, 1]]))} té l'únic valor propi 1 doble i ja és diagonal. (Les que tenen un únic valor propi i diagonalitzen són exactament les ${m('λ·Id')}.)`));
  T.push(() => q(DG, true, `Tota matriu real simètrica diagonalitza a ${m('R')}.`,
    `És el teorema espectral: una matriu real simètrica té tots els valors propis reals i diagonalitza, fins i tot amb una base ortonormal (${m('P<sup>−1</sup> = P<sup>t</sup>')}).`));
  T.push(rng => {
    const ls = rng.sample([-2, -1, 1, 2, 3], 3);
    const prod = ls[0] * ls[1] * ls[2], sum = ls[0] + ls[1] + ls[2];
    const which = rng.chance(0.5);
    const t = rng.chance(0.6);
    const claim = which ? (t ? prod : -prod) : (t ? sum : prod);
    return q(DG, claim === (which ? prod : sum), `Si ${m('A ∈ M<sub>3</sub>(R)')} té valors propis ${m(ls.join(', ').replace(/-/g, '−'))}, aleshores ${m((which ? 'det(A)' : 'tr(A)') + ' = ' + String(claim).replace('-', '−'))}.`,
      `${m('p(x) = (x − λ<sub>1</sub>)(x − λ<sub>2</sub>)(x − λ<sub>3</sub>) = x<sup>3</sup> − tr(A)x<sup>2</sup> + … − det(A)')}: ${m('tr(A) = Σλ<sub>i</sub> = ' + String(sum).replace('-', '−'))} i ${m('det(A) = Πλ<sub>i</sub> = ' + String(prod).replace('-', '−'))}.`);
  });
  T.push(() => q(DG, true, `Una matriu quadrada ${m('A')} és invertible si i només si ${m('0')} no és valor propi de ${m('A')}.`,
    `${m('0')} és valor propi ${m('⇔ det(A − 0I) = det(A) = 0 ⇔')} ${m('A')} no és invertible.`));
  T.push(() => q(DG, false, `Si dues matrius tenen el mateix polinomi característic, aleshores són semblants.`,
    `${m(matHTML([[1, 0], [0, 1]]))} i ${m(matHTML([[1, 1], [0, 1]]))} tenen ${m('p(x) = (x − 1)<sup>2</sup>')}, però l'única matriu semblant a la identitat és ella mateixa (${m('PIP<sup>−1</sup> = I')}).`));
  T.push(() => q(DG, true, `Dues matrius semblants (${m('B = PAP<sup>−1</sup>')}) tenen el mateix polinomi característic.`,
    `${m('det(xI − PAP<sup>−1</sup>) = det(P(xI − A)P<sup>−1</sup>) = det(P)det(xI − A)det(P)<sup>−1</sup> = det(xI − A)')}.`));
  T.push(rng => {
    // triangular 3x3 amb valor repetit: diagonalitza segons l'entrada de dalt
    const a = rng.pick([1, 2, -1, 3]), b = rng.pick([4, -2, 5]).valueOf();
    const c = rng.chance(0.5) ? 0 : rng.nonZero(-2, 2);
    const A = [[a, c, rng.int(-2, 2)], [0, a, rng.int(-2, 2)], [0, 0, b === a ? a + 1 : b]];
    const dz = LA.diagonalize(A);
    const e = dz.eig.find(x => x.value.eq(F(a)));
    return q(DG, dz.diag, `La matriu ${m('A = ' + matHTML(A))} diagonalitza.`,
      `És triangular: valors propis ${m(fh(a))} (doble) i ${m(fh(A[2][2]))}. Per a ${m('λ = ' + fh(a))}: ${m('A − ' + fh(a) + 'I = ' + matHTML(LA.shift(A, a)))} té rang ${3 - e.geo}, per tant ${m('dim E<sub>' + fh(a) + '</sub> = ' + e.geo)} ${dz.diag ? '= 2 = m: diagonalitza.' : '&lt; 2 = m: no diagonalitza.'}`);
  });
  T.push(rng => {
    const a = rng.int(-2, 3), b = rng.int(1, 4), c = rng.int(-3, 3), d = rng.int(-2, 3);
    const A = [[a, b], [c, d]];
    const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
    let t, why;
    if (disc > 0) { t = true; why = `${m('p(x) = x<sup>2</sup> − ' + tr + 'x + ' + det)} té discriminant ${m(disc + ' &gt; 0')}: dos valors propis reals diferents ⇒ diagonalitza.`; }
    else if (disc < 0) { t = false; why = `${m('p(x) = x<sup>2</sup> − ' + tr + 'x + ' + det)} té discriminant ${m(disc + ' &lt; 0')}: no té valors propis reals, no diagonalitza a ${m('R')}.`; }
    else { t = b === 0 && c === 0; why = `Discriminant 0: valor propi doble ${m(String(tr / 2))}; ${t ? 'la matriu ja és diagonal.' : 'com que no és ' + m('λI') + ', ' + m('dim E<sub>λ</sub> = 1 &lt; 2') + '.'}`; }
    return q(DG, t, `La matriu ${m('A = ' + matHTML(A) + ' ∈ M<sub>2</sub>(R)')} diagonalitza a ${m('R')}.`, why.replace(/x \+ -/g, 'x − ').replace(/− -/g, '+ '));
  });
  T.push(() => q(DG, true, `Si ${m('v')} és un vector propi de ${m('A')} de valor propi ${m('λ')}, aleshores ${m('v')} és vector propi de ${m('A<sup>k</sup>')} de valor propi ${m('λ<sup>k</sup>')}.`,
    `${m('A<sup>2</sup>v = A(λv) = λAv = λ<sup>2</sup>v')}, i per inducció ${m('A<sup>k</sup>v = λ<sup>k</sup>v')}.`));
  T.push(() => q(DG, false, `La suma de dos vectors propis de ${m('A')} és sempre un vector propi de ${m('A')}.`,
    `Si són de valors propis diferents no: amb ${m('A = diag(1, 2)')}, ${m('e<sub>1</sub> + e<sub>2</sub> = (1, 1)')} i ${m('A(1, 1) = (1, 2)')}, que no és múltiple de ${m('(1, 1)')}.`));

  /* ---------- Del parcial de 2023 (penjat pel professor) ---------- */
  T.push(rng => {
    // n → m: exhaustiva existeix ⇔ n ≥ m; injectiva existeix ⇔ n ≤ m
    let n = rng.int(2, 5), mm = rng.int(2, 5);
    if (n === mm) mm = n + 1;
    const exh = rng.chance(0.5);
    const t = exh ? n >= mm : n <= mm;
    const ex = exh
      ? (t ? `${m('f(x<sub>1</sub>, …, x<sub>' + n + '</sub>) = (x<sub>1</sub>, …, x<sub>' + mm + '</sub>)')} (oblidar les últimes coordenades) és lineal i exhaustiva.` : `${m('dim Im(f) ≤ dim ' + Rn(n) + ' = ' + n + ' &lt; ' + mm)}, així que ${m('Im(f) ≠ ' + Rn(mm))}.`)
      : (t ? `${m('f(x<sub>1</sub>, …, x<sub>' + n + '</sub>) = (x<sub>1</sub>, …, x<sub>' + n + '</sub>, 0, …, 0)')} és lineal i injectiva.` : `${m('dim Ker(f) = ' + n + ' − dim Im(f) ≥ ' + n + ' − ' + mm + ' &gt; 0')}, així que el nucli mai no és ${m('{0}')}.`);
    return q(AL, t, `Existeix una aplicació lineal ${exh ? 'exhaustiva' : 'injectiva'} ${m('f : ' + Rn(n) + ' → ' + Rn(mm))}.`, ex);
  });
  T.push(rng => {
    const v = rng.int(0, 3);
    if (v === 0) return q(DG, false, `Tota matriu invertible ${m('A ∈ C<sup>2×2</sup>')} és diagonalitzable.`,
      `${m('A = ' + matHTML([[1, 1], [0, 1]]))} té ${m('det A = 1 ≠ 0')} (és invertible), però l'únic valor propi és 1 (doble) i ${m('dim E<sub>1</sub> = 2 − rang' + matHTML([[0, 1], [0, 0]]) + ' = 1 &lt; 2')}. Ser invertible i diagonalitzar són coses independents.`);
    if (v === 1) return q(DG, false, `Tota matriu diagonalitzable ${m('A ∈ R<sup>2×2</sup>')} és invertible.`,
      `${m('A = ' + matHTML([[1, 0], [0, 0]]))} ja és diagonal i té ${m('det A = 0')}. Invertible ${m('⇔')} 0 no és valor propi, i diagonalitzar no diu res d'això.`);
    if (v === 2) return q(DG, true, `Tota matriu ${m('A ∈ C<sup>2×2</sup>')} amb dos valors propis diferents és diagonalitzable.`,
      `Cada valor propi té ${m('1 ≤ dim E<sub>λ</sub> ≤ m<sub>λ</sub> = 1')}, així que hi ha 2 vectors propis independents: una base de vectors propis de ${m('C<sup>2</sup>')}.`);
    return q(DG, true, `Tota matriu ${m('A ∈ C<sup>2×2</sup>')} té almenys un valor propi.`,
      `El polinomi característic té grau 2 i, a ${m('C')}, tot polinomi de grau ≥ 1 té arrel (teorema fonamental de l'àlgebra). A ${m('R')} seria fals: el gir ${m(matHTML([[0, -1], [1, 0]]))} no en té.`);
  });
  T.push(rng => {
    // p(x) = (x − r)(x² − c) amb c real o imaginari pur
    const r = rng.pick([-1, 1, 2, -2]);
    const cs = [
      { re: 0, im: 2, roots: '±(1 + i)', why: '(1 + i)<sup>2</sup> = 1 + 2i − 1 = 2i', nonreal: true },
      { re: 0, im: -2, roots: '±(1 − i)', why: '(1 − i)<sup>2</sup> = 1 − 2i − 1 = −2i', nonreal: true },
      { re: 0, im: 8, roots: '±(2 + 2i)', why: '(2 + 2i)<sup>2</sup> = 4 + 8i − 4 = 8i', nonreal: true },
      { re: -4, im: 0, roots: '±2i', why: '(2i)<sup>2</sup> = −4', nonreal: true },
      { re: 4, im: 0, roots: '±2', why: '2<sup>2</sup> = 4', nonreal: false },
      { re: 9, im: 0, roots: '±3', why: '3<sup>2</sup> = 9', nonreal: false }
    ];
    const c = rng.pick(cs);
    const term = (re, im, mon, first) => {
      const val = re || im;
      if (!val) return '';
      const unit = im ? 'i' : '';
      const a = Math.abs(val);
      const body = (a === 1 && unit ? '' : (a === 1 && mon ? '' : String(a))) + unit + mon;
      return first ? (val < 0 ? '−' : '') + body : (val < 0 ? ' − ' : ' + ') + body;
    };
    // x³ − r x² − c x + r c
    const poly = 'x<sup>3</sup>' + term(-r, 0, 'x<sup>2</sup>') + term(-c.re, -c.im, 'x') + term(r * c.re, r * c.im, '');
    const t = c.nonreal;
    const cTxt = c.im ? (c.im < 0 ? '−' : '') + Math.abs(c.im) + 'i' : String(c.re).replace('-', '−');
    return q(CX, t, `El polinomi ${m('p(x) = ' + poly)} té una arrel amb part imaginària igual a zero i dues arrels amb part imaginària no nul·la.`,
      `Traient factor comú: ${m('p(x) = x<sup>2</sup>(x ' + (r < 0 ? '+ ' + (-r) : '− ' + r) + ') − (' + cTxt + ')(x ' + (r < 0 ? '+ ' + (-r) : '− ' + r) + ') = (x ' + (r < 0 ? '+ ' + (-r) : '− ' + r) + ')(x<sup>2</sup> − (' + cTxt + '))')}. Arrels: ${m(String(r).replace('-', '−'))} (real) i les arrels quadrades de ${m(cTxt)}, que són ${m(c.roots)} perquè ${m(c.why)}. ${t ? 'Aquestes dues tenen part imaginària no nul·la' : 'Aquestes dues també són reals: les tres arrels tenen part imaginària 0'}.`);
  });

  const TEMPLATES = T;

  function generateSet(count, rng, filterTopic) {
    rng = rng || new global.Rand.RNG();
    let pool = TEMPLATES;
    if (filterTopic) {
      const map = { espais: EV, aplicacions: AL, diagonalitzacio: DG };
      const want = map[filterTopic] || filterTopic;
      pool = TEMPLATES.filter(t => t(new global.Rand.RNG(7)).topic === want);
    }
    if (!filterTopic && count >= 3) {
      // com a l'examen: una de cada bloc com a mínim
      const by = [EV, AL, DG].map(tp => TEMPLATES.filter(t => t(new global.Rand.RNG(7)).topic === tp));
      const chosen = by.map(list => rng.pick(list));
      const rest = rng.shuffle(TEMPLATES.filter(t => !chosen.includes(t))).slice(0, count - 3);
      return rng.shuffle(chosen.concat(rest)).map(t => t(rng));
    }
    return rng.sample(pool, Math.min(count, pool.length)).map(t => t(rng));
  }

  global.TheoryGen = { generateSet, TEMPLATES };
})(typeof window !== 'undefined' ? window : globalThis);
