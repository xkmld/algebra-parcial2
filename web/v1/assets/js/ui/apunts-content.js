/* ============================================================
   Àlgebra · Parcial 2 — Apunts (resum de teoria)
   Espais vectorials, aplicacions lineals i diagonalització,
   amb les demostracions i els exemples clau.
   ============================================================ */
(function (global) {
  'use strict';
  const G = global.G;
  const { m, mc, matHTML } = G;
  const classe = (title, body) => `<div class="classe"><div class="classe-tag">Clau</div><strong>${title}</strong>${body}</div>`;

  const CONTENT = {
    ev: {
      title: 'Espais i subespais vectorials',
      subtitle: 'Definicions, subespais i subespai generat',
      html: `
        <p class="lead">Fixem un cos ${m('K')}. Un ${m('K')}-espai vectorial és un conjunt ${m('E')} amb una operació interna (suma) i una d'externa (producte per escalars ${m('K × E → E')}) que compleixen: associativa, commutativa, element neutre ${m('0<sub>E</sub>')}, oposat ${m('−u')}, ${m('(ab)u = a(bu)')}, ${m('(a + b)u = au + bu')}, ${m('a(u + v) = au + av')}, ${m('1u = u')}.</p>
        <p>Conseqüències: ${m('0·u = 0<sub>E</sub>')}, ${m('a·0<sub>E</sub> = 0<sub>E</sub>')}, ${m('(−a)u = −(au)')}, i ${m('au = 0 ⇒ a = 0')} o ${m('u = 0')}.</p>

        <h3>Exemples</h3>
        <ul>
          <li>${m('K<sup>n</sup>')}, amb operacions component a component.</li>
          <li>${m('K<sup>m×n</sup>')}, les matrices; ${m('K<sup>n</sup>')} n'és el cas ${m('n × 1')}.</li>
          <li>${m('K[x]')}, polinomis, i ${m('K<sub>n</sub>[x]')}, els de grau ${m('≤ n')}.</li>
          <li>Funcions ${m('X → K')} amb les operacions punt a punt.</li>
          <li>${m('Z<sub>2</sub><sup>n</sup>')}: és finit, amb ${m('2<sup>n</sup>')} elements.</li>
        </ul>

        <h3>Subespais</h3>
        <p>${m('F ⊂ E')} és subespai si és tancat per combinacions lineals: ${m('u, v ∈ F, a ∈ K ⇒ u + v ∈ F, au ∈ F')}. Amb les operacions de ${m('E')}, ${m('F')} és un espai vectorial. El més petit és ${m('{0}')} i el més gran, ${m('E')}.</p>
        <p>Exemple: a ${m('R<sup>3</sup>')} els subespais són ${m('{0}')}, les rectes i els plans que passen per l'origen, i ${m('R<sup>3</sup>')}.</p>

        <h3>Subespai generat</h3>
        <p>${m('⟨u<sub>1</sub>, …, u<sub>m</sub>⟩')} és el conjunt de totes les combinacions lineals ${m('a<sub>1</sub>u<sub>1</sub> + … + a<sub>m</sub>u<sub>m</sub>')}. És el subespai més petit que conté els ${m('u<sub>i</sub>')}. Els ${m('u<sub>i</sub>')} en són <strong>generadors</strong> (no únics).</p>
        <ul>
          <li><strong>Generadors sobrers.</strong> Un vector sobrer d'un sistema de generadors, si és combinació dels altres, es pot treure: el subespai no canvia. Si ${m('u ∈ ⟨u<sub>1</sub>, …, u<sub>m</sub>⟩')}, aleshores ${m('⟨u<sub>1</sub>, …, u<sub>m</sub>, u⟩ = ⟨u<sub>1</sub>, …, u<sub>m</sub>⟩')}.</li>
          <li><strong>Files d'una matriu.</strong> Si ${m('P')} és invertible, les files de ${m('PA')} generen el mateix subespai que les d'${m('A')}. Per això Gauss per files no canvia el subespai, i les files no nul·les de la forma esglaonada en són una base.</li>
          <li>Les solucions d'un sistema homogeni ${m('AX = 0')} formen un subespai de ${m('K<sup>n</sup>')} de dimensió ${m('n − rang(A)')}. Si ${m('b ≠ 0')}, ${m('AX = b')} no és subespai.</li>
        </ul>
      `
    },

    bases: {
      title: 'Bases, dimensió i coordenades',
      subtitle: 'Independència, Steinitz, dimensió, suma directa',
      html: `
        <h3>Independència lineal</h3>
        <p>${m('u<sub>1</sub>, …, u<sub>m</sub>')} són <strong>LI</strong> si ${m('a<sub>1</sub>u<sub>1</sub> + … + a<sub>m</sub>u<sub>m</sub> = 0 ⇒ a<sub>1</sub> = … = a<sub>m</sub> = 0')}. Si no, són LD i algun és combinació dels altres.</p>
        <ul>
          <li>El conjunt buit és LI; ${m('{u}')} és LI ${m('⇔ u ≠ 0')}.</li>
          <li><strong>Criteri d'independència:</strong> si ${m('u<sub>1</sub>, …, u<sub>m</sub>')} són LI i ${m('u ∉ ⟨u<sub>1</sub>, …, u<sub>m</sub>⟩')}, aleshores ${m('u<sub>1</sub>, …, u<sub>m</sub>, u')} són LI.</li>
          <li>A ${m('K<sup>n</sup>')}: ${m('m')} vectors són LI ${m('⇔')} la matriu que formen té rang ${m('m')} (Rouché).</li>
        </ul>

        <h3>Bases i coordenades</h3>
        <p>Una <strong>base</strong> és una família LI que genera. Si ${m('B = (v<sub>1</sub>, …, v<sub>n</sub>)')} és base, cada ${m('u')} s'escriu de manera <strong>única</strong> com ${m('u = Σa<sub>i</sub>v<sub>i</sub>')}: els ${m('(a<sub>1</sub>, …, a<sub>n</sub>)')} són les coordenades de ${m('u')} en ${m('B')}. L'aplicació ${m('u ↦ (u)<sub>B</sub>')} és un isomorfisme ${m('E ≅ K<sup>n</sup>')}.</p>

        <h3>Lema de Steinitz i dimensió</h3>
        <ul>
          <li><strong>Lema de l'intercanvi.</strong> Si ${m('u = Σa<sub>i</sub>v<sub>i</sub>')} amb ${m('a<sub>j</sub> ≠ 0')}, substituint ${m('v<sub>j</sub>')} per ${m('u')} es continua tenint una base.</li>
          <li><strong>Steinitz.</strong> Si ${m('E')} té una base de ${m('n')} vectors, tota família LI té ${m('≤ n')} vectors i es pot completar a una base.</li>
          <li>Totes les bases tenen el mateix nombre de vectors: ${m('dim E')}.</li>
          <li>Si ${m('dim E = n')}: ${m('n')} vectors LI ${m('⇔')} ${m('n')} generadors ${m('⇔')} base.</li>
          <li>${m('F ⊂ E')} subespai ${m('⇒ dim F ≤ dim E')}, i amb igualtat ${m('F = E')}.</li>
        </ul>

        <h3>Suma, intersecció i suma directa</h3>
        <p>${m('F + G = {u + v : u ∈ F, v ∈ G}')} i ${m('F ∩ G')} són subespais (la unió, en general, no). <strong>Fórmula de Grassmann:</strong> ${m('dim(F + G) + dim(F ∩ G) = dim F + dim G')}.</p>
        <p>${m('F')} i ${m('G')} estan en <strong>suma directa</strong>, ${m('F ⊕ G')}, si ${m('F ∩ G = {0}')}. Equivalent: si ${m('u + v = 0')} amb ${m('u ∈ F, v ∈ G')}, aleshores ${m('u = v = 0')}. També equivalent: ajuntant bases s'obté una base de ${m('F + G')}.</p>
        <div class="warn">Amb tres o més subespais no n'hi ha prou que les interseccions dos a dos siguin ${m('{0}')}: tres rectes diferents de ${m('R<sup>2</sup>')} es tallen dues a dues només a l'origen, però no estan en suma directa.</div>
      `
    },

    alin: {
      title: 'Aplicacions lineals',
      subtitle: 'Nucli, imatge, matriu associada i canvi de base',
      html: `
        <p class="lead">${m('f : E → F')} és lineal si ${m('f(u + v) = f(u) + f(v)')} i ${m('f(au) = af(u)')}. Llavors ${m('f(0) = 0')} i ${m('f(Σa<sub>i</sub>u<sub>i</sub>) = Σa<sub>i</sub>f(u<sub>i</sub>)')}. Un endomorfisme és una aplicació lineal ${m('E → E')}.</p>

        <h3>Nucli i imatge</h3>
        <ul>
          <li>${m('Ker f = {u ∈ E : f(u) = 0}')} és subespai de ${m('E')}. ${m('f')} és injectiva ${m('⇔ Ker f = {0}')}.</li>
          <li>${m('Im f = f(E)')} és subespai de ${m('F')}; si ${m('e<sub>1</sub>, …, e<sub>n</sub>')} és base de ${m('E')}, ${m('Im f = ⟨f(e<sub>1</sub>), …, f(e<sub>n</sub>)⟩')}.</li>
          <li><strong>Fórmula de les dimensions:</strong> ${m('dim E = dim Ker f + dim Im f')}.</li>
          <li>Conseqüència: si ${m('dim E = dim F')}, injectiva ${m('⇔')} exhaustiva ${m('⇔')} isomorfisme.</li>
          <li>Si ${m('f')} és injectiva, envia famílies LI a famílies LI. Si és exhaustiva, envia generadors a generadors.</li>
        </ul>

        <h3>Matriu associada</h3>
        <p>Fixades bases ${m('B = (e<sub>j</sub>)')} de ${m('E')} i ${m('B′')} de ${m('F')}, ${m('M(B′ ←<sup>f</sup> B)')} té per columna ${m('j')} les coordenades de ${m('f(e<sub>j</sub>)')} en ${m('B′')}. Llavors ${m('(f(u))<sub>B′</sub> = M·(u)<sub>B</sub>')} i ${m('rang M = dim Im f')}.</p>
        <ul>
          <li>Composició: ${m('M(g ∘ f) = M(g)·M(f)')}.</li>
          <li>Canvi de base: ${m('M(C ← B) = M(B ← C)<sup>−1</sup>')}, i ${m('M(C′ ←<sup>f</sup> C) = M(C′ ← B′)·M(B′ ←<sup>f</sup> B)·M(B ← C)')}.</li>
          <li>Per a un endomorfisme amb ${m('P = M(B ← C)')}: ${m('M(f; C) = P<sup>−1</sup>M(f; B)P')}. Les matrius d'un mateix endomorfisme en bases diferents són <strong>semblants</strong>.</li>
        </ul>
      `
    },

    vaps: {
      title: 'Valors i vectors propis',
      subtitle: 'Polinomi característic, subespais propis, multiplicitats',
      html: `
        <p class="lead">${m('λ ∈ K')} és valor propi de ${m('f')} si existeix ${m('e ≠ 0')} amb ${m('f(e) = λe')}. ${m('E<sub>λ</sub> = {e : f(e) = λe} = Ker(A − λI)')}, amb ${m('dim E<sub>λ</sub> = n − rang(A − λI)')} (Rouché).</p>

        <h3>Polinomi característic</h3>
        <p>${m('P<sub>A</sub>(x) = det(xI<sub>n</sub> − A) = (−1)<sup>n</sup>det(A − xI<sub>n</sub>)')}, mònic de grau ${m('n')}. <strong>No depèn de la base:</strong> ${m('det(xI − PAP<sup>−1</sup>) = det(P)det(xI − A)det(P)<sup>−1</sup>')}.</p>
        <p><strong>Proposició.</strong> (1) Els valors propis són les arrels de ${m('P<sub>f</sub>(x)')} (com a molt ${m('n')}). (2) ${m('E<sub>λ</sub>')} és el conjunt de solucions del sistema homogeni ${m('(A − λI)X = 0')}.</p>
        <p>Fórmules: ${m('n = 2')}: ${m('x<sup>2</sup> − tr(A)x + det(A)')}. ${m('n = 3')}: ${m('x<sup>3</sup> − tr(A)x<sup>2</sup> + tr<sub>2</sub>(A)x − det(A)')}.</p>

        <h3>Multiplicitats</h3>
        <p>Algebraica ${m('m<sub>λ</sub>')}: el màxim ${m('m')} tal que ${m('(x − λ)<sup>m</sup>')} divideix ${m('P<sub>f</sub>')}. Geomètrica ${m('g<sub>λ</sub> = dim E<sub>λ</sub>')}.</p>
        <p><strong>Proposició (multiplicitats).</strong> ${m('1 ≤ g<sub>λ</sub> ≤ m<sub>λ</sub>')}.</p>
        ${classe('Demostració: 1 ≤ g ≤ m', `
          <ol>
            <li>${m('g ≥ 1')}: ${m('λ')} és valor propi, per tant ${m('E<sub>λ</sub> ≠ {0}')}.</li>
            <li>Agafem una base ${m('e<sub>1</sub>, …, e<sub>g</sub>')} de ${m('E<sub>λ</sub>')} i la completem a una base ${m('B')} de ${m('E')}.</li>
            <li>Com que ${m('f(e<sub>i</sub>) = λe<sub>i</sub>')}, ${m('M(f; B) = ' + matHTML([['λI<sub>g</sub>', 'C'], ['0', 'B']]))}.</li>
            <li>Determinant per blocs: ${m('P<sub>f</sub>(x) = (x − λ)<sup>g</sup>·P<sub>B</sub>(x)')}.</li>
            <li>Per tant ${m('(x − λ)<sup>g</sup>')} divideix ${m('P<sub>f</sub>')}, i ${m('m<sub>λ</sub> ≥ g')}. ■</li>
          </ol>`)}
        <p>Conseqüència pràctica: si ${m('m<sub>λ</sub> = 1')}, automàticament ${m('g<sub>λ</sub> = 1')}.</p>
      `
    },

    criteris: {
      title: 'Criteris de diagonalització',
      subtitle: 'Base de vectors propis, suma directa dels subespais propis i criteris',
      html: `
        <p><strong>Matriu diagonal ⇔ base de vectors propis.</strong> ${m('M(f; B) = diag(λ<sub>1</sub>, …, λ<sub>n</sub>)')} ${m('⇔')} cada ${m('e<sub>i</sub>')} és vector propi de valor propi ${m('λ<sub>i</sub>')}. És a dir: ${m('f')} diagonalitza ${m('⇔')} existeix una base de vectors propis.</p>

        <h3>Els subespais propis estan en suma directa</h3>
        ${classe('Amb dos valors propis (prova per la intersecció)', `
          <p>Si ${m('e ∈ E<sub>λ<sub>1</sub></sub> ∩ E<sub>λ<sub>2</sub></sub>')}: ${m('f(e) = λ<sub>1</sub>e = λ<sub>2</sub>e ⇒ (λ<sub>1</sub> − λ<sub>2</sub>)e = 0')}, i com que ${m('λ<sub>1</sub> ≠ λ<sub>2</sub>')}, ${m('e = 0')}. Un mateix vector no pot ser multiplicat per ${m('λ<sub>1</sub>')} i per ${m('λ<sub>2</sub>')} alhora.</p>`)}
        <p><strong>Cas general.</strong> Si ${m('e<sub>1</sub> + … + e<sub>r</sub> = 0')} amb ${m('e<sub>i</sub> ∈ E<sub>λ<sub>i</sub></sub>')}, apliquem ${m('f, f<sup>2</sup>, …, f<sup>r−1</sup>')}: ${m('Σλ<sub>i</sub><sup>k</sup>e<sub>i</sub> = 0')}. La matriu de Vandermonde de coeficients té ${m('det = Π<sub>i&lt;j</sub>(λ<sub>j</sub> − λ<sub>i</sub>) ≠ 0')}, per tant tots els ${m('e<sub>i</sub> = 0')}.</p>
        ${classe('Vectors propis de valors propis diferents', `
          <ol>
            <li>Són linealment independents.</li>
            <li>Ajuntant bases dels ${m('E<sub>λ<sub>i</sub></sub>')} s'obté una família LI, amb ${m('dim(ΣE<sub>λ<sub>i</sub></sub>) = Σdim E<sub>λ<sub>i</sub></sub>')}.</li>
            <li>Si ${m('f')} té ${m('n = dim E')} valors propis diferents, diagonalitza.</li>
          </ol>`)}

        <h3>Criteris</h3>
        <ul>
          <li><strong>Primer criteri.</strong> ${m('f')} diagonalitza ${m('⇔ Σ<sub>λ</sub> dim E<sub>λ</sub> = n')}.</li>
          <li><strong>Segon criteri (el pràctic).</strong> ${m('f')} diagonalitza ${m('⇔')} ${m('P<sub>f</sub>')} descompon totalment a ${m('K')} i ${m('dim E<sub>λ</sub> = m<sub>λ</sub>')} per a tot ${m('λ')}.</li>
          <li>Si diagonalitza, ${m('A = PDP<sup>−1</sup>')} amb ${m('P')} = vectors propis en columnes.</li>
        </ul>
        ${classe('Algorisme de diagonalització', `
          <ol>
            <li>(i) ${m('P<sub>A</sub>(x)')}, arrels ${m('λ<sub>i</sub>')} i multiplicitats ${m('m<sub>i</sub>')}. Si ${m('Σm<sub>i</sub> &lt; n')}: no diagonalitza.</li>
            <li>(ii) Per a cada ${m('λ<sub>i</sub>')}: ${m('E<sub>λ<sub>i</sub></sub> = Ker(A − λ<sub>i</sub>I)')} i ${m('g<sub>i</sub> = n − rang(A − λ<sub>i</sub>I)')}.</li>
            <li>(iii) Si ${m('g<sub>i</sub> = m<sub>i</sub>')} per a tot ${m('i')}: diagonalitza. Si algun ${m('g<sub>i</sub> &lt; m<sub>i</sub>')}: no.</li>
            <li>(iv) ${m('P')} = bases dels ${m('E<sub>λ<sub>i</sub></sub>')} en columnes, ${m('D')} = valors propis en el mateix ordre. Comprova ${m('AP = PD')}.</li>
          </ol>`)}
        <h3>Matrius triangulars</h3>
        <p>Els valors propis són la diagonal. Si són tots diferents, diagonalitza; si n'hi ha de repetits, cal mirar ${m('rang(A − λI)')}. ${m(matHTML([[2, 1], [0, 2]]))} <strong>no</strong> diagonalitza; ${m(matHTML([[2, 0, 1], [0, 2, 0], [0, 0, 3]]))} <strong>sí</strong>.</p>
      `
    },

    aplicacions: {
      title: 'Aplicacions de la diagonalització',
      subtitle: 'Potències, recurrències, canvis d\'estat',
      html: `
        <p class="lead">Un problema difícil per a ${m('A')} es passa a ${m('D = P<sup>−1</sup>AP')}, on és fàcil, i després es torna a ${m('A = PDP<sup>−1</sup>')}.</p>
        ${classe('Potències', `<p>${m('A<sup>m</sup> = PDP<sup>−1</sup>PDP<sup>−1</sup>···PDP<sup>−1</sup> = PD<sup>m</sup>P<sup>−1</sup>')}, i ${m('D<sup>m</sup>')} s'obté elevant la diagonal.</p>
          <p>Exemple: ${m('A = ' + matHTML([[1, 1], [-2, 4]]))}, ${m('P = ' + matHTML([[1, 1], [1, 2]]))}, ${m('D = diag(2, 3)')}, ${m('P<sup>−1</sup> = ' + matHTML([[2, -1], [-1, 1]]))}:</p>
          ${mc('A<sup>m</sup> = ' + G.symMatHTML([['2<sup>m+1</sup> − 3<sup>m</sup>', '−2<sup>m</sup> + 3<sup>m</sup>'], ['2<sup>m+1</sup> − 2·3<sup>m</sup>', '−2<sup>m</sup> + 2·3<sup>m</sup>']]))}`)}
        ${classe('Recurrències', `<p>${m('x<sub>0</sub> = 0, x<sub>1</sub> = 1, x<sub>n+1</sub> = 3x<sub>n</sub> − 2x<sub>n−1</sub>')}. Amb ${m('v<sub>n</sub> = (x<sub>n+1</sub>, x<sub>n</sub>)<sup>t</sup> = B·v<sub>n−1</sub>')}, ${m('B = ' + matHTML([[3, -2], [1, 0]]))}: valors propis 1 i 2, ${m('u<sub>1</sub> = (1, 1)')}, ${m('u<sub>2</sub> = (2, 1)')}, ${m('v<sub>0</sub> = −u<sub>1</sub> + u<sub>2</sub>')}, i ${m('v<sub>n</sub> = −u<sub>1</sub> + 2<sup>n</sup>u<sub>2</sub>')}. Resultat: ${m('x<sub>n</sub> = 2<sup>n</sup> − 1')}.</p>
          <p><strong>Truc:</strong> si ${m('Bu = λu')}, ${m('B<sup>n</sup>u = λ<sup>n</sup>u')}. Escrivint el vector inicial en la base de vectors propis no cal ${m('P<sup>−1</sup>')}.</p>`)}
        ${classe('Canvis d\'estat', `<p>${m('M = ' + matHTML([['0,9', '0,2'], ['0,1', '0,8']]))} (columna = d'on surten). Valors propis 1 i 0,7. Si al principi tots són a ${m('S<sub>1</sub>')}: ${m('x<sub>n</sub> = (N/3)(2 + 0,7<sup>n</sup>)')}, ${m('y<sub>n</sub> = (N/3)(1 − 0,7<sup>n</sup>)')}. A llarg termini: ${m('2N/3')} i ${m('N/3')} (el vector propi de valor propi 1).</p>`)}
      `
    },

    espectral: {
      title: 'Matrius simètriques i teorema espectral',
      subtitle: 'Producte escalar, Gram–Schmidt, diagonalització ortogonal',
      html: `
        <p>A ${m('R<sup>n</sup>')} amb el producte escalar ${m('u·v = Σu<sub>i</sub>v<sub>i</sub>')}: ${m('u ⊥ v ⇔ u·v = 0')}. Una base és <strong>ortonormal</strong> si els vectors són ortogonals dos a dos i de norma 1. Una matriu ${m('P')} és ortogonal si ${m('P<sup>t</sup>P = I')}, és a dir, ${m('P<sup>−1</sup> = P<sup>t</sup>')}.</p>
        <p><strong>Gram–Schmidt.</strong> Tota família LI ${m('u<sub>1</sub>, …, u<sub>k</sub>')} dona una família ortonormal que genera el mateix: ${m('w<sub>j</sub> = u<sub>j</sub> − Σ<sub>i&lt;j</sub>(u<sub>j</sub>·w<sub>i</sub>)w<sub>i</sub>')}, i es normalitza. Per tant, tot subespai de ${m('R<sup>n</sup>')} té bases ortonormals.</p>
        <ul>
          <li>Si ${m('A')} és real simètrica, ${m('P<sub>A</sub>')} descompon a ${m('R')} (tots els valors propis són reals), i vectors propis de valors propis diferents són ortogonals.</li>
          <li>Una matriu real simètrica diagonalitza.</li>
          <li><strong>Teorema espectral.</strong> ${m('A ∈ M<sub>n</sub>(R)')} és simètrica ${m('⇔')} existeix ${m('P')} ortogonal amb ${m('P<sup>t</sup>AP')} diagonal.</li>
        </ul>
        <p>Recepta: valors propis, base de cada ${m('E<sub>λ</sub>')}, Gram–Schmidt dins de cada ${m('E<sub>λ</sub>')} (només si ${m('dim ≥ 2')}), normalitzar, i posar-los en columnes a ${m('P')}.</p>
        <div class="note">Als parcials reals (2020–2026) no s'ha demanat mai diagonalitzar ortogonalment. Pot sortir com a afirmació de teoria: "tota matriu real simètrica diagonalitza" és <strong>certa</strong>.</div>
      `
    }
  };

  function getApunts() { return CONTENT; }
  function getSection(id) { return CONTENT[id] || CONTENT.ev; }
  global.ApuntsContent = { getApunts, getSection };
})(typeof window !== 'undefined' ? window : globalThis);
