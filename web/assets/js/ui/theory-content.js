/* ============================================================
   Àlgebra · Parcial 2 — Contingut teòric (català)
   Espais vectorials, aplicacions lineals i diagonalització.
   ============================================================ */
(function (global) {
  'use strict';
  const G = global.G;
  const { m, mc, matHTML } = G;

  const CONTENT = {
    espais: {
      title: 'Espais vectorials',
      subtitle: 'Subespais, generadors, independència lineal, base i dimensió',
      html: `
        <p class="lead">Un ${m('K')}-espai vectorial és un conjunt ${m('E')} on es poden sumar vectors i multiplicar-los per escalars de ${m('K')} (${m('Q, R, C')} o ${m('Z<sub>2</sub>')}), amb les propietats habituals. Al parcial gairebé sempre treballaràs a ${m('K<sup>n</sup>')}, però també poden sortir polinomis o matrius.</p>

        <h3>1. Els espais que surten a l'examen</h3>
        <div class="formula-grid">
          <div class="formula"><span class="formula-title">${m('K<sup>n</sup>')}</span><span class="math">dim = n</span><p>Base canònica ${m('e<sub>1</sub>, …, e<sub>n</sub>')}.</p></div>
          <div class="formula"><span class="formula-title">${m('K<sub>n</sub>[x]')}</span><span class="math">dim = n + 1</span><p>Base ${m('(1, x, …, x<sup>n</sup>)')}. Un polinomi ↔ vector de coeficients.</p></div>
          <div class="formula"><span class="formula-title">${m('M<sub>m×n</sub>(K)')}</span><span class="math">dim = m·n</span><p>Base ${m('E<sub>ij</sub>')}. Una matriu 2×2 ↔ ${m('(a, b, c, d)')}.</p></div>
          <div class="formula"><span class="formula-title">${m('Z<sub>2</sub><sup>n</sup>')}</span><span class="math">2<sup>n</sup> vectors</span><p>Aquí ${m('1 + 1 = 0')}.</p></div>
        </div>
        <div class="tip"><strong>Truc clau:</strong> si l'exercici és de polinomis o de matrius, passa a <strong>coordenades</strong> en la base canònica i treballa a ${m('K<sup>n</sup>')}. L'examen de 2024 ho deia explícitament.</div>
        <div class="note"><strong>Subespai donat per condicions</strong> (parcial de 2023 ★): ${m('V = {p ∈ R<sub>3</sub>[x] | p(1) = p(−1), p(2) = 0}')}. Escriu ${m('p = a<sub>0</sub> + a<sub>1</sub>x + a<sub>2</sub>x<sup>2</sup> + a<sub>3</sub>x<sup>3</sup>')}; cada condició és una equació lineal homogènia (${m('p(1) = p(−1) ⇔ a<sub>1</sub> + a<sub>3</sub> = 0')}, ${m('p(2) = 0 ⇔ a<sub>0</sub> + 2a<sub>1</sub> + 4a<sub>2</sub> + 8a<sub>3</sub> = 0')}). La base de ${m('V')} és la base de solucions del sistema: ${m('(−4 + x<sup>2</sup>, −6 − x + x<sup>3</sup>)')}, i ${m('dim V = 4 − 2 = 2')}.</div>

        <h3>2. Subespais</h3>
        <p>${m('F ⊂ E')} és subespai si és no buit i és tancat per combinacions lineals: ${m('u, v ∈ F ⇒ αu + βv ∈ F')}. Sempre conté el ${m('0')}.</p>
        <ul>
          <li><strong>Sí que són subespais:</strong> ${m('⟨v<sub>1</sub>, …, v<sub>k</sub>⟩')} (tot el que es genera), el conjunt de solucions d'un sistema <strong>homogeni</strong>, ${m('Ker(f)')}, ${m('Im(f)')}, ${m('F ∩ G')}, ${m('F + G')}.</li>
          <li><strong>No ho són en general:</strong> ${m('F ∪ G')}, solucions d'un sistema no homogeni (no conté el 0), ${m('{(x, y) : xy = 0}')}.</li>
        </ul>

        <h3>3. Generadors i independència lineal</h3>
        <div class="two-col">
          <div>
            <p><strong>Generen</strong> ${m('F')}: tot vector de ${m('F')} és combinació lineal d'ells.</p>
            <p><strong>Linealment independents (LI):</strong> ${m('a<sub>1</sub>v<sub>1</sub> + … + a<sub>k</sub>v<sub>k</sub> = 0 ⇒')} tots els ${m('a<sub>i</sub> = 0')}.</p>
            <p>A la pràctica: posa els vectors en files (o columnes) i calcula el <strong>rang</strong>.</p>
            <ul>
              <li>LI ${m('⇔ rang = nombre de vectors')}.</li>
              <li>${m('dim⟨v<sub>1</sub>, …, v<sub>k</sub>⟩ = rang')}.</li>
              <li>${m('n')} vectors de ${m('K<sup>n</sup>')}: LI ${m('⇔ det ≠ 0')}.</li>
            </ul>
          </div>
          <div class="warn"><strong>Trampa típica:</strong> ${m('(1, 2, 3), (4, 5, 6), (7, 8, 9)')} <em>no</em> són base de ${m('R<sup>3</sup>')}: ${m('v<sub>1</sub> − 2v<sub>2</sub> + v<sub>3</sub> = 0')}. Quan els vectors són "progressions", sospita.</div>
        </div>

        <h3>4. Base, dimensió i coordenades</h3>
        <p>Una <strong>base</strong> és una família LI que genera. Totes les bases d'un espai tenen el mateix nombre de vectors: la <strong>dimensió</strong>.</p>
        <div class="formula-grid">
          <div class="formula"><span class="formula-title">Lema de Steinitz</span><span class="math">#LI ≤ dim ≤ #generadors</span><p>A ${m('K<sup>n</sup>')} mai hi ha més de ${m('n')} vectors LI.</p></div>
          <div class="formula"><span class="formula-title">Si ja tens dim vectors</span><span class="math">LI ⇔ generen ⇔ base</span><p>Només cal comprovar una de les dues coses.</p></div>
          <div class="formula"><span class="formula-title">Coordenades</span><span class="math">u = Σλ<sub>i</sub>v<sub>i</sub></span><p>Els ${m('λ<sub>i</sub>')} són únics; depenen de la base i del seu ordre.</p></div>
          <div class="formula"><span class="formula-title">Grassmann</span><span class="math">dim(F+G) = dim F + dim G − dim(F∩G)</span></div>
        </div>
        <p>Exemple: ${m('F = ⟨(1, 0, −1), (−2, 1, 3), (−8, 4, 12), (0, 1, 1)⟩')} (parcial 2026). El tercer és ${m('4·')}el segon, i esglaonant queda ${m('dim F = 2')} amb base ${m('(1, 0, −1), (0, 1, 1)')}.</p>
      `
    },

    subespais: {
      title: 'Calcular amb subespais',
      subtitle: 'Les receptes de l\'exercici 1: base, equacions, ampliar, coordenades',
      html: `
        <p class="lead">L'exercici 1 del parcial sempre és un subespai ${m('F = ⟨v<sub>1</sub>, …, v<sub>k</sub>⟩')}. Hi ha cinc preguntes possibles, i totes es resolen amb Gauss.</p>

        <h3>0. Gauss a mà, com s'escriu a l'examen</h3>
        <p>Totes les receptes d'aquest tema (i del nucli, la imatge i els vectors propis) acaben en esglaonar una matriu. Per fer-ho sense fraccions i que es pugui seguir:</p>
        <ol>
          <li>Si hi ha fraccions, primer multiplica la fila per un enter: ${m('F<sub>2</sub> : 3F<sub>2</sub>')}.</li>
          <li>Tria com a pivot un ${m('±1')} si n'hi ha (intercanvia files: ${m('F<sub>1</sub> ↔ F<sub>2</sub>')}).</li>
          <li>Fes zeros a sota amb ${m('F<sub>i</sub> : F<sub>i</sub> − kF<sub>1</sub>')}; si no és múltiple, ${m('F<sub>i</sub> : aF<sub>i</sub> − bF<sub>1</sub>')} (sense fraccions) i, si pots, divideix la fila per un factor comú.</li>
          <li>Escriu l'operació a sobre de cada fletxa (${m('F<sub>2</sub> : F<sub>2</sub> + 2F<sub>1</sub>')} vol dir «la nova fila 2 és la fila 2 més dues vegades la fila 1»). Si t'equivoques, el corrector veu on.</li>
          <li>Per resoldre el sistema, <strong>substitució enrere</strong>: de l'última fila no nul·la cap amunt, aïlla la incògnita del pivot en funció de les lliures.</li>
        </ol>
        <div class="tip">El rang és el nombre de files no nul·les de l'esglaonada. En un sistema homogeni amb ${m('n')} incògnites hi ha ${m('n − rang')} incògnites lliures (graus de llibertat), i aquest és la dimensió de l'espai de solucions.</div>

        <h3>1. Dimensió i base de F</h3>
        <ol>
          <li>Posa els generadors com a <strong>files</strong> d'una matriu.</li>
          <li>Esglaona. Les operacions per files no canvien el subespai generat.</li>
          <li>Les <strong>files no nul·les</strong> són una base; el seu nombre és ${m('dim F')}.</li>
        </ol>
        <div class="tip">Abans de fer Gauss, mira si algun generador és múltiple d'un altre (o la suma de dos): el pots ratllar de seguida.</div>

        <h3>2. Equacions implícites (sistema homogeni que defineix F)</h3>
        <p>Calen exactament ${m('n − dim F')} equacions independents.</p>
        <ol>
          <li>Posa la base de ${m('F')} en <strong>files</strong> i, com a última fila, el vector genèric ${m('(x, y, z, …)')}.</li>
          <li>Esglaona fent zeros a l'última fila amb les files de dalt (per exemple ${m('F<sub>3</sub> : F<sub>3</sub> − xF<sub>1</sub>')}).</li>
          <li>${m('(x, y, z, …) ∈ F')} ⇔ afegir-lo no fa pujar el rang ⇔ l'última fila queda nul·la. El que hi queda a les columnes sense pivot <strong>són les equacions</strong> (igualades a 0).</li>
          <li>Comprova que tots els vectors de la base compleixen les equacions.</li>
        </ol>
        <p>A ${m('R<sup>3</sup>')} amb ${m('dim F = 2')} també pots fer ${m('det(u, v, (x, y, z)) = 0')}: surt la mateixa equació. Ho tens fet amb exemples a ${'<a href="#mapa" data-view-link="mapa">Mapa → Equacions</a>'}.</p>

        <h3>3. Ampliar una base de F a base de Kⁿ</h3>
        <p>Afegeix vectors de la base canònica ${m('e<sub>i</sub>')}, triant-los a les columnes <strong>sense pivot</strong> de la forma esglaonada. Comprova que el total té rang ${m('n')} (o ${m('det ≠ 0')}).</p>

        <h3>4. Pertinença i coordenades</h3>
        <p>${m('u ∈ F ⇔')} el sistema ${m('λ<sub>1</sub>v<sub>1</sub> + … + λ<sub>r</sub>v<sub>r</sub> = u')} és compatible (o bé ${m('u')} compleix les equacions implícites). La solució ${m('(λ<sub>1</sub>, …, λ<sub>r</sub>)')} són les coordenades.</p>
        <p>Si ${m('u')} té un paràmetre ${m('a')}, com ${m('(a, 1, 1)')} el 2026: substitueix-lo a les equacions implícites i aïlla ${m('a')}.</p>

        <h3>5. Base de F que contingui u (Steinitz)</h3>
        <p>Escriu ${m('u = Σλ<sub>i</sub>v<sub>i</sub>')}. Tria un ${m('v<sub>j</sub>')} amb ${m('λ<sub>j</sub> ≠ 0')} i substitueix-lo per ${m('u')}: la família continua sent base.</p>

        <h3>6. Suma i intersecció (pot sortir a teoria)</h3>
        <ul>
          <li>${m('F + G = {u + w : u ∈ F, w ∈ G}')}: la generen les dues bases juntes. Ajunta-les en files i esglaona.</li>
          <li>${m('F ∩ G')}: ajunta les equacions implícites de tots dos.</li>
          <li>Suma directa ${m('F ⊕ G ⇔ F ∩ G = {0} ⇔ dim(F + G) = dim F + dim G')}.</li>
          <li><strong>Complementari</strong>: ${m('G')} és complementari de ${m('F')} a ${m('K<sup>n</sup>')} si ${m('F ⊕ G = K<sup>n</sup>')}. Els vectors que afegeixes per ampliar una base de ${m('F')} generen un complementari.</li>
        </ul>
        <div class="formula"><span class="formula-title">Fórmula de Grassmann</span><span class="math">dim(F + G) = dim F + dim G − dim(F ∩ G)</span><p>Serveix per calcular la intersecció sense equacions: calcula ${m('dim(F + G)')} amb Gauss i aïlla ${m('dim(F ∩ G)')}. Ha sortit com ${m('Ker f + Im f')} (2014) i ${m('S ∩ Im f = {0}')}? (2016).</p></div>

        <h3>7. És un subespai?</h3>
        <p>Un conjunt definit per equacions lineals és subespai si i només si les equacions són <strong>homogènies</strong> (terme independent 0). Si n'hi ha alguna amb terme independent, el ${m('0')} no hi és i ja no és subespai: és el que passava amb ${m('V<sub>2</sub> = {2x = y + 1, y = 4z}')} el 2021.</p>
      `
    },

    aplicacions: {
      title: 'Aplicacions lineals',
      subtitle: 'Matriu, nucli, imatge, injectiva/exhaustiva i canvi de base',
      html: `
        <p class="lead">${m('f : E → F')} és lineal si ${m('f(αu + βv) = αf(u) + βf(v)')}. A ${m('K<sup>n</sup>')} vol dir que cada component és una combinació lineal de les variables <strong>sense terme independent</strong>.</p>

        <h3>1. La matriu de f</h3>
        <p>La columna ${m('j')} és ${m('f(e<sub>j</sub>)')}. Si ${m('f(x, y, z) = (−2x + z, 6x + 2y, …)')}, la matriu té per <strong>files</strong> els coeficients de cada component:</p>
        ${mc('f(x, y, z) = (−2x + z, 6x + 2y, −3x − y, 7x + 3y + z) ⇒ A = ' + matHTML([[-2, 0, 1], [6, 2, 0], [-3, -1, 0], [7, 3, 1]]))}

        <h3>2. Nucli i imatge</h3>
        <div class="two-col">
          <div>
            <p><strong>Nucli</strong> ${m('Ker(f) = {v : f(v) = 0}')}: resol el sistema homogeni ${m('AX = 0')}. Les incògnites lliures donen la base.</p>
            <p><strong>Imatge</strong> ${m('Im(f)')}: la generen les <strong>columnes</strong> de ${m('A')}. Una base: les columnes amb pivot de ${m('A')} (les originals, no les de la forma esglaonada).</p>
          </div>
          <div class="formula"><span class="formula-title">Fórmula de les dimensions</span><span class="math">dim E = dim Ker(f) + dim Im(f)</span><p>${m('dim Im(f) = rang(A)')}.</p></div>
        </div>

        <h3>3. Injectiva, exhaustiva i bijectiva</h3>
        <table class="year-table">
          <thead><tr><th></th><th>Condició</th><th>Amb el rang (${m('A')} és ${m('m × n')})</th></tr></thead>
          <tbody>
            <tr><td>Injectiva</td><td>${m('Ker(f) = {0}')}</td><td>${m('rang = n')} (dimensió de sortida)</td></tr>
            <tr><td>Exhaustiva</td><td>${m('Im(f) = F')}</td><td>${m('rang = m')} (dimensió d'arribada)</td></tr>
            <tr><td>Bijectiva</td><td>les dues</td><td>${m('n = m = rang')} (${m('det ≠ 0')})</td></tr>
          </tbody>
        </table>
        <div class="tip"><strong>Sense calcular:</strong> si ${m('n &lt; m')}, mai és exhaustiva; si ${m('n &gt; m')}, mai és injectiva. Per a un endomorfisme (${m('n = m')}): injectiva ${m('⇔')} exhaustiva ${m('⇔')} bijectiva.</div>

        <h3>4. Matriu en altres bases</h3>
        <p>${m('M(B′ ←<sup>f</sup> B)')}: la columna ${m('j')} és el vector de <strong>coordenades en B′</strong> de ${m('f(b<sub>j</sub>)')}.</p>
        ${mc('M(B′ ← B) = Q<sup>−1</sup> · A · P')}
        <p>${m('P')} té per columnes els vectors de ${m('B')} i ${m('Q')} els de ${m('B′')}. Si la sortida és la canònica, ${m('P = I')}.</p>
        <div class="tip">A la pràctica, calcula ${m('f(b<sub>j</sub>)')} i resol ${m('Q·c = f(b<sub>j</sub>)')} per a cada ${m('j')}. Amb bases "esglaonades" com ${m('((1, 0, 0), (1, 1, 0), (1, 1, 1))')} el sistema es resol de baix a dalt.</div>

        <h3>5. Matrius de canvi de base</h3>
        <p>Si ${m('B = (b<sub>1</sub>, …, b<sub>n</sub>)')} és una base de ${m('K<sup>n</sup>')} i ${m('C')} la canònica, la matriu de canvi de base ${m('M(C ← B)')} té per columnes els vectors ${m('b<sub>j</sub>')}. Converteix coordenades en ${m('B')} en coordenades canòniques:</p>
        ${mc('v = M(C ← B)·(v)<sub>B</sub>, &nbsp; (v)<sub>B</sub> = M(B ← C)·v, &nbsp; M(B ← C) = M(C ← B)<sup>−1</sup>')}
        <p>I la matriu d'una aplicació en bases qualssevol és la composició de canvis de base amb la matriu en les canòniques:</p>
        ${mc('M(B<sub>2</sub> ←<sup>f</sup> B<sub>1</sub>) = M(B<sub>2</sub> ← C) · M(C ←<sup>f</sup> C) · M(C ← B<sub>1</sub>)')}
        <div class="tip">Truc per no equivocar-se: llegeix de dreta a esquerra. Entres amb coordenades en ${m('B<sub>1</sub>')}, passes a canòniques, apliques ${m('f')} i passes a ${m('B<sub>2</sub>')}. Si ${m('B<sub>1</sub> = B<sub>2</sub> = B')}: ${m('M(B ←<sup>f</sup> B) = P<sup>−1</sup>AP')}.</div>
        <p>Si ${m('B')} comença per una base del nucli (com als parcials de 2014: «amplieu la base de ${m('ker f')} a una base ${m('B')} i calculeu ${m('M(B ←<sup>f</sup> B)')}»), les primeres columnes són zero sense calcular res, perquè ${m('f(b<sub>j</sub>) = 0')}.</p>

        <h3>6. Isomorfismes i existència d'aplicacions</h3>
        <ul>
          <li>Un <strong>isomorfisme</strong> és una aplicació lineal bijectiva. Llavors la inversa també és lineal i la seva matriu és ${m('A<sup>−1</sup>')}.</li>
          <li>${m('f : K<sup>n</sup> → K<sup>m</sup>')} pot ser isomorfisme només si ${m('n = m')}, i ho és ${m('⇔ det A ≠ 0')}.</li>
          <li>Dos espais de dimensió finita són isomorfs ${m('⇔')} tenen la mateixa dimensió (per exemple, ${m('R<sub>3</sub>[x] ≅ R<sup>4</sup> ≅ M<sub>2×2</sub>(R)')}: per això podem treballar amb coordenades).</li>
          <li>Una aplicació lineal queda <strong>determinada per les imatges d'una base</strong>, i aquestes es poden triar lliurement. Així es responen els «existeix una ${m('f')} amb…?»: si els vectors de sortida són base, existeix i és única; si són dependents, les imatges han de complir la mateixa relació.</li>
        </ul>

        <h3>7. Endomorfismes de matrius i polinomis</h3>
        <p>Exemple del 2025: ${m('f(A) = AB − BA')} a ${m('M<sub>2×2</sub>(R)')}. Calcula ${m('f(E<sub>11</sub>), f(E<sub>12</sub>), f(E<sub>21</sub>), f(E<sub>22</sub>)')}, escriu-ne les coordenades en columna i ja tens una matriu 4×4. ${m('Ker(f)')} són les matrius que commuten amb ${m('B')}; sempre hi són ${m('I')} i ${m('B')}.</p>
      `
    },

    diagonalitzacio: {
      title: 'Diagonalització',
      subtitle: 'Valors i vectors propis, multiplicitats, criteri, P i D',
      html: `
        <p class="lead">${m('λ')} és <strong>valor propi</strong> de ${m('f')} si hi ha un ${m('v ≠ 0')} amb ${m('f(v) = λv')}; aquest ${m('v')} és un <strong>vector propi</strong>. Diagonalitzar és trobar una base de vectors propis: en aquesta base la matriu és diagonal.</p>

        <h3>1. Polinomi característic</h3>
        ${mc('p(x) = det(A − xI)')}
        <p>Les seves arrels són els valors propis. (També es pot fer servir ${m('det(xI − A)')}: només canvia el signe global.)</p>
        <div class="formula-grid">
          <div class="formula"><span class="formula-title">Drecera 2×2</span><span class="math">x<sup>2</sup> − tr(A)x + det(A)</span><p>Dos nombres que sumin la traça i multipliquin el determinant.</p></div>
          <div class="formula"><span class="formula-title">Drecera 3×3</span><span class="math">x<sup>3</sup> − tr·x<sup>2</sup> + tr<sub>2</sub>·x − det</span><p>${m('tr<sub>2</sub>')} = suma dels 3 menors principals 2×2.</p></div>
          <div class="formula"><span class="formula-title">Triangular</span><span class="math">p(x) = Π(a<sub>ii</sub> − x)</span><p>Els valors propis són a la diagonal.</p></div>
          <div class="formula"><span class="formula-title">Comprovació</span><span class="math">Σλ = tr(A), Πλ = det(A)</span></div>
        </div>
        <div class="tip"><strong>Per factoritzar sense calculadora:</strong> desenvolupa per la fila o columna amb més zeros (així ja surt un factor), i prova Ruffini amb els divisors del terme independent.</div>

        <h3>2. Vectors propis</h3>
        <p>${m('E<sub>λ</sub> = Ker(A − λI)')}: resta ${m('λ')} <em>només a la diagonal</em>, esglaona i resol el sistema homogeni. ${m('dim E<sub>λ</sub> = n − rang(A − λI)')}.</p>
        <div class="warn">Si ${m('A − λI')} té rang ${m('n')} (només solució 0), el ${m('λ')} està mal calculat.</div>

        <h3>3. Multiplicitats i criteri</h3>
        <div class="two-col">
          <div>
            <ul>
              <li><strong>Algebraica</strong> ${m('m<sub>λ</sub>')}: quantes vegades surt ${m('λ')} al polinomi.</li>
              <li><strong>Geomètrica</strong> ${m('g<sub>λ</sub> = dim E<sub>λ</sub>')}.</li>
              <li>Sempre ${m('1 ≤ g<sub>λ</sub> ≤ m<sub>λ</sub>')} .</li>
            </ul>
          </div>
          <div class="formula"><span class="formula-title">Criteri de diagonalització</span><span class="math">diagonalitza ⇔ Σm<sub>λ</sub> = n i g<sub>λ</sub> = m<sub>λ</sub> ∀λ</span><p>Només cal comprovar els valors propis repetits.</p></div>
        </div>
        <ul>
          <li>${m('n')} valors propis diferents ${m('⇒')} diagonalitza segur.</li>
          <li>Polinomi amb factors sense arrels reals (${m('x<sup>2</sup> + 1')}) ${m('⇒')} no diagonalitza a ${m('R')} (potser sí a ${m('C')}).</li>
          <li>Valor propi doble: diagonalitza ${m('⇔ rang(A − λI) = n − 2')}.</li>
        </ul>

        <h3>3 bis. Com redactar-ho a l'examen</h3>
        <ol>
          <li>Escriu la matriu ${m('A')} de ${m('f')} en la base canònica (columnes = imatges dels ${m('e<sub>j</sub>')}).</li>
          <li>${m('p<sub>A</sub>(x) = det(A − xI)')}: desenvolupa per la fila o columna amb més zeros, escrivint els menors 2×2. Factoritza (Ruffini o equació de 2n grau).</li>
          <li><strong>Comprova</strong>: suma de valors propis (amb multiplicitat) ${m('= tr A')}, producte ${m('= det A')}.</li>
          <li>Comença pel valor propi <strong>repetit</strong>: si ${m('dim E<sub>λ</sub> &lt; m<sub>λ</sub>')}, ja pots dir que no diagonalitza i t'estalvies la resta.</li>
          <li>Per a cada ${m('λ')}: ${m('E<sub>λ</sub> = Ker(A − λI)')}, Gauss a mà, rang, incògnites lliures, «prenent ${m('z = 1')}…», i comprova ${m('Av = λv')}.</li>
          <li>${m('P')} amb els vectors propis en columnes i ${m('D')} amb els valors propis <strong>en el mateix ordre</strong>.</li>
        </ol>

        <h3>4. P i D</h3>
        <p>${m('P')} té per <strong>columnes</strong> els vectors propis; ${m('D')} té a la diagonal els valors propis <strong>en el mateix ordre</strong>.</p>
        ${mc('A = PDP<sup>−1</sup> ⇔ AP = PD')}
        <div class="tip">Comprova ${m('AP = PD')}: és més ràpid que calcular ${m('P<sup>−1</sup>')}.</div>

        <h3>5. Exemple ràpid</h3>
        <p>${m('A = ' + matHTML([[1, 1], [-2, 4]]))}: ${m('tr = 5')}, ${m('det = 6')} ⇒ ${m('p = (x − 2)(x − 3)')}. ${m('E<sub>2</sub> = ⟨(1, 1)⟩')}, ${m('E<sub>3</sub> = ⟨(1, 2)⟩')}. ${m('P = ' + matHTML([[1, 1], [1, 2]]))}, ${m('D = diag(2, 3)')}.</p>
      `
    },

    potencies: {
      title: 'Potències i paràmetres',
      subtitle: 'fᵏ(v), Aⁿ, recurrències i diagonalitzar en funció d\'un paràmetre',
      html: `
        <p class="lead">L'últim apartat de l'exercici de diagonalització gairebé sempre demana una potència: ${m('f<sup>27</sup>(v)')} (2026), ${m('f<sup>47</sup>(v)')} (2024), ${m('A<sup>100</sup>v')} (2022) o ${m('f<sup>n</sup>(v)')} per a tot ${m('n')} (2025).</p>

        <h3>1. fᵏ(v): el truc dels vectors propis</h3>
        <ol>
          <li>Base de vectors propis ${m('v<sub>1</sub>, …, v<sub>n</sub>')} amb valors propis ${m('λ<sub>i</sub>')}.</li>
          <li>Coordenades: ${m('v = c<sub>1</sub>v<sub>1</sub> + … + c<sub>n</sub>v<sub>n</sub>')}.</li>
          <li>${m('f<sup>k</sup>(v) = c<sub>1</sub>λ<sub>1</sub><sup>k</sup>v<sub>1</sub> + … + c<sub>n</sub>λ<sub>n</sub><sup>k</sup>v<sub>n</sub>')}.</li>
        </ol>
        <p>No cal ${m('P<sup>−1</sup>')}! Deixa les potències indicades (${m('2<sup>27</sup>')}) i simplifica ${m('(−1)<sup>k</sup>')} i ${m('0<sup>k</sup> = 0')} (${m('k ≥ 1')}).</p>
        <div class="tip">Truc d'examen: sovint ${m('v')} és combinació de pocs vectors propis, o un vector propi directament (2022: ${m('v = (1, −1, 0)')} ⇒ ${m('A<sup>100</sup>v = (−3)<sup>100</sup>v')}).</div>

        <h3>2. Aⁿ completa</h3>
        ${mc('A<sup>n</sup> = P·D<sup>n</sup>·P<sup>−1</sup>, &nbsp; D<sup>n</sup> = diag(λ<sub>1</sub><sup>n</sup>, …, λ<sub>k</sub><sup>n</sup>)')}
        <p>Calcula primer ${m('PD<sup>n</sup>')} (cada columna de ${m('P')} per la seva potència) i després multiplica per ${m('P<sup>−1</sup>')}. Comprova amb ${m('n = 1')}.</p>

        <h3>3. Diagonalitzar amb paràmetre</h3>
        <p>Patró del 2025: ${m('f(x, y, z) = (−4x + 3y + z, −6x + 5y + 2z, az)')}.</p>
        <ol>
          <li>Desenvolupa per la fila del paràmetre: ${m('p(x) = (a − x)·p<sub>bloc</sub>(x)')}. Valors propis: els del bloc 2×2 i ${m('a')}.</li>
          <li>Si ${m('a')} no coincideix amb cap valor del bloc ⇒ 3 valors diferents ⇒ diagonalitza.</li>
          <li>Per a cada ${m('a')} que coincideix, el valor propi és doble: calcula ${m('rang(A − aI)')}. Si ${m('g = 2')} diagonalitza; si ${m('g = 1')} no.</li>
        </ol>
        <p>Al 2025: valors propis ${m('−1, 2, a')}. Amb ${m('a = −1')} diagonalitza (${m('g = 2')}); amb ${m('a = 2')} no (${m('g = 1')}).</p>

        <h3>4. Quocients i paritat</h3>
        <p>Si demanen ${m('x<sub>n</sub>/y<sub>n</sub>')} "distingint n parell i senar" (2024), escriu ${m('f<sup>n</sup>(v)')} en general i simplifica ${m('(−1)<sup>n</sup>')}. Pot passar que no depengui de la paritat!</p>

        <h3>5. Recurrències</h3>
        <p>${m('x<sub>n+1</sub> = ax<sub>n</sub> + bx<sub>n−1</sub>')}: amb ${m('v<sub>n</sub> = (x<sub>n+1</sub>, x<sub>n</sub>)<sup>t</sup>')} i ${m('B = ' + matHTML([['a', 'b'], [1, 0]]))}, ${m('v<sub>n</sub> = B<sup>n</sup>v<sub>0</sub>')}. Diagonalitza ${m('B')} i fes servir el truc del punt 1.</p>
      `
    },

    teoria: {
      title: 'Cert o fals',
      subtitle: 'Les afirmacions típiques i els contraexemples que has de tenir a punt',
      html: `
        <p class="lead">L'apartat de teoria val 1–2 punts amb 3 afirmacions. Cal <strong>justificar</strong>: un argument curt si és certa, un contraexemple concret si és falsa.</p>

        <h3>Contraexemples que convé saber de memòria</h3>
        <div class="formula-grid">
          <div class="formula"><span class="formula-title">No diagonalitza (Jordan)</span><span class="math">${matHTML([[1, 1], [0, 1]])}</span><p>Valor propi 1 doble, ${m('dim E<sub>1</sub> = 1')}.</p></div>
          <div class="formula"><span class="formula-title">Nilpotent</span><span class="math">${matHTML([[0, 0], [1, 0]])}</span><p>${m('p = x<sup>2</sup>')}, no diagonalitza.</p></div>
          <div class="formula"><span class="formula-title">Sense valors propis reals</span><span class="math">${matHTML([[0, -1], [1, 0]])}</span><p>Gir de 90°: ${m('x<sup>2</sup> + 1')}.</p></div>
          <div class="formula"><span class="formula-title">Diagonal amb valor repetit</span><span class="math">diag(1, 1, 2), Id</span><p>Valor propi repetit i sí que diagonalitza.</p></div>
          <div class="formula"><span class="formula-title">Exhaustiva, no injectiva</span><span class="math">f(x, y, z) = (x, y)</span></div>
          <div class="formula"><span class="formula-title">Injectiva, no exhaustiva</span><span class="math">f(x, y) = (x, y, 0)</span></div>
        </div>

        <h3>Afirmacions reals dels parcials</h3>
        <table class="year-table">
          <thead><tr><th>Afirmació</th><th>Resposta</th><th>Per què</th></tr></thead>
          <tbody>
            <tr><td>${m('f: R<sup>2</sup>→R<sup>2</sup>')} sempre diagonalitza (2020)</td><td>Falsa</td><td>Gir o Jordan</td></tr>
            <tr><td>${m('f: R<sup>2</sup>→R<sup>5</sup>')} ⇒ ${m('dim Im = 3')} (2020)</td><td>Falsa</td><td>${m('dim Im ≤ 2')}</td></tr>
            <tr><td>${m('rang(A − λI) ≠ 2 ⇒ λ')} valor propi (2020)</td><td>Certa</td><td>${m('det(A − λI) = 0')}</td></tr>
            <tr><td>4 vectors de ${m('R<sup>4</sup>')} sempre LI (2022)</td><td>Falsa</td><td>dos d'iguals</td></tr>
            <tr><td>${m('dim E = dim Im(f) ⇒')} injectiva (2022)</td><td>Certa</td><td>${m('dim Ker = 0')}</td></tr>
            <tr><td>${m(matHTML([[0, 0], [1, 0]]))} diagonalitza (2022)</td><td>Falsa</td><td>nilpotent</td></tr>
            <tr><td>(1,2,3),(4,5,6),(7,8,9) base (2024)</td><td>Falsa</td><td>${m('v<sub>1</sub> − 2v<sub>2</sub> + v<sub>3</sub> = 0')}</td></tr>
            <tr><td>${m('f: R<sup>3</sup>→R<sup>2</sup>')} exhaustiva ⇒ bijectiva (2024)</td><td>Falsa</td><td>${m('dim Ker = 1')}</td></tr>
            <tr><td>3×3 amb 2 valors propis no diagonalitza (2024)</td><td>Falsa</td><td>${m('diag(1, 1, 2)')}</td></tr>
            <tr><td>${m('Z<sub>2</sub><sup>2</sup>')}, ${m('ker = 0 ⇒ (1,1) ∈ Im')} (2025)</td><td>Certa</td><td>bijectiva</td></tr>
            <tr><td>2×2 amb vaps 1, −1 ⇒ ${m('A<sup>2</sup> = Id')} (2025)</td><td>Certa</td><td>diagonalitza</td></tr>
            <tr><td>3×3 amb vaps 1, −1 ⇒ ${m('A<sup>2</sup> = Id')} (2025)</td><td>Falsa</td><td>bloc de Jordan</td></tr>
            <tr><td>${m('Q<sup>2</sup>→Q<sup>3</sup>')} injectiva ⇒ exhaustiva (2026)</td><td>Falsa</td><td>${m('dim Im ≤ 2')}</td></tr>
            <tr><td>vaps ${m('e<sup>±2πi/3</sup>')} ⇒ ${m('A<sup>3</sup> = Id')} (2026)</td><td>Certa</td><td>diagonalitza a C</td></tr>
            <tr><td>2×2 amb un únic vap doble no diagonalitza (2026)</td><td>Falsa</td><td>${m('Id')}</td></tr>
          </tbody>
        </table>

        <h3>Resultats que pots citar</h3>
        <ul>
          <li>Fórmula de les dimensions: ${m('dim E = dim Ker f + dim Im f')}.</li>
          <li>Vectors propis de valors propis diferents són LI.</li>
          <li>${m('n')} valors propis diferents ${m('⇒')} diagonalitza.</li>
          <li>${m('1 ≤ dim E<sub>λ</sub> ≤ m<sub>λ</sub>')}.</li>
          <li>Matrius semblants tenen el mateix polinomi característic (però el recíproc és fals).</li>
          <li>Teorema espectral: tota matriu real simètrica diagonalitza.</li>
          <li>Si ${m('A = PDP<sup>−1</sup>')}, aleshores ${m('A<sup>k</sup> = PD<sup>k</sup>P<sup>−1</sup>')}: les identitats amb potències es comproven sobre ${m('D')}.</li>
        </ul>
      `
    },

    estrategia: {
      title: 'Estratègia d\'examen',
      subtitle: '150 minuts, sense calculadora, exercicis en fulls separats',
      html: `
        <p class="lead">Des del 2025 l'estructura és <strong>3 + 3 + 3 + 1</strong>: subespai, aplicació lineal, diagonalització i 3 afirmacions de teoria. Durada: <strong>150 minuts</strong>. Cal entregar cada exercici en un full separat, amb nom i NIU.</p>

        <h3>1. Repartiment del temps</h3>
        <div class="timeline">
          <div><span class="time">0–5'</span><div>Llegeix tot l'examen. Identifica el patró de cada exercici.</div></div>
          <div><span class="time">5–45'</span><div><strong>Diagonalització</strong> (exercici 3): és el més llarg i el que més es repeteix. Fes-lo primer si el domines.</div></div>
          <div><span class="time">45–80'</span><div><strong>Subespai</strong>: Gauss, equacions i coordenades.</div></div>
          <div><span class="time">80–115'</span><div><strong>Aplicació lineal</strong>: nucli, imatge, injectiva/exhaustiva.</div></div>
          <div><span class="time">115–135'</span><div><strong>Teoria</strong>: 3 afirmacions amb justificació.</div></div>
          <div><span class="time">135–150'</span><div>Comprovacions: ${m('AP = PD')}, ${m('f(v) = λv')}, substituir a les equacions.</div></div>
        </div>

        <h3>2. Comprovacions que salven punts</h3>
        <ul>
          <li>Cada vector propi: ${m('Av = λv')} (10 segons).</li>
          <li>${m('Σλ = tr(A)')} i ${m('Πλ = det(A)')}.</li>
          <li>Les equacions implícites: els vectors de la base les compleixen.</li>
          <li>${m('dim Ker + dim Im = dim')} de sortida.</li>
          <li>Coordenades: refés la combinació lineal.</li>
          <li>${m('f<sup>n</sup>(v)')}: amb ${m('n = 1')} ha de donar ${m('f(v)')}.</li>
        </ul>

        <h3>3. Errors típics</h3>
        <ul>
          <li>Restar ${m('λ')} a tota la matriu en lloc de només a la diagonal.</li>
          <li>Donar una base de la imatge amb les columnes de la matriu <em>esglaonada</em> (han de ser les originals).</li>
          <li>Posar a ${m('P')} els vectors propis en files en lloc de columnes, o en un ordre diferent del de ${m('D')}.</li>
          <li>Dir "diagonalitza" només perquè el polinomi descompon: cal ${m('g = m')}.</li>
          <li>Oblidar que una base del nucli pot ser buida (${m('Ker = {0}')}).</li>
          <li>Afirmar "cert" a teoria sense argument: no puntua.</li>
        </ul>
      `
    }
  };

  function getTheory() { return CONTENT; }
  function getSection(id) { return CONTENT[id] || CONTENT.espais; }
  global.TheoryContent = { getTheory, getSection };
})(typeof window !== 'undefined' ? window : globalThis);
