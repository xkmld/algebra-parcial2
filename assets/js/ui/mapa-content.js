/* ============================================================
   Àlgebra · Parcial 2 — Mapa: arbre de conceptes, la regla
   "files o columnes" i el receptari pas a pas de cada tipus
   d'exercici. Els exemples es calculen amb el mateix motor
   que els exercicis (sempre surten bé).
   ============================================================ */
(function (global) {
  'use strict';

  function build() {
    const G = global.G, F = global.F, LA = global.LA;
    const L = global.LinMapEx, D = global.DiagEx;
    const { m, mc, matHTML, vecHTML, vecsHTML } = G;
    const T = (a) => a[0].map((_, j) => a.map(r => r[j])); // transposada
    const chip = k => ({
      files: '<span class="rc rc-files">FILES</span>',
      cols: '<span class="rc rc-cols">COLUMNES</span>',
      sis: '<span class="rc rc-sis">SISTEMA</span>',
      diag: '<span class="rc rc-diag">DIAGONAL</span>'
    })[k];
    const go = (id, txt) => `<a href="#mapa" class="mapa-jump" data-jump="${id}">${txt}</a>`;
    const safe = (fn) => { try { return fn(); } catch (e) { return '<p class="muted">(exemple no disponible)</p>'; } };

    /* ---------- exemples (exàmens reals) ---------- */
    const F26 = [[1, 0, -1], [-2, 1, 3], [-8, 4, 12], [0, 1, 1]];
    const GF26 = G.gaussInt(F26);
    const BF26 = GF26.E.filter(r => r.some(x => !x.isZero())).map(LA.cleanInts);
    const B25 = [[1, 2, 3, 4], [0, 1, 2, 3]];
    const u25 = [-2, 0, 2, 4];
    const A26 = [[-2, 0, 1], [6, 2, 0], [-3, -1, 0], [7, 3, 1]];
    const A24 = [[1, 1, 1, 1], [1, -2, 0, -1], [1, 7, 3, 5]];
    const u1 = [1, 2, 0], u2 = [0, 1, 3];

    /* ---------- 1. arbre ---------- */
    const tree = `
      <div class="mapa-tree">
        <div class="mt-root">Àlgebra lineal · 2n parcial</div>
        <div class="mt-branches">
          <div class="mt-branch">
            <div class="mt-head">1 · Subespais de ${m('K<sup>n</sup>')}</div>
            <ul>
              <li>Donat per <strong>generadors</strong> ${m('F = ⟨u<sub>1</sub>, …, u<sub>m</sub>⟩')}
                <ul>
                  <li>${go('r-base', 'Dimensió i base')} ${chip('files')}</li>
                  <li>${go('r-eqs', 'Equacions implícites')} ${chip('files')}</li>
                  <li>${go('r-ext', 'Ampliar a base de ' + m('K<sup>n</sup>'))} ${chip('files')}</li>
                  <li>${go('r-coord', 'És de F? Coordenades')} ${chip('cols')}</li>
                </ul>
              </li>
              <li>Donat per <strong>equacions</strong> ${m('F = {x : AX = 0}')}
                <ul><li>${go('r-sis', 'Base resolent el sistema')} ${chip('sis')}</li></ul>
              </li>
              <li>Dos subespais: ${go('r-grass', m('F + G') + ', ' + m('F ∩ G') + ', Grassmann')} ${chip('files')}</li>
            </ul>
          </div>
          <div class="mt-branch">
            <div class="mt-head">2 · Aplicacions lineals ${m('f : K<sup>n</sup> → K<sup>m</sup>')}</div>
            <ul>
              <li>${go('r-mat', 'Matriu ' + m('A'))}: columna ${m('j')} = ${m('f(e<sub>j</sub>)')} ${chip('cols')}</li>
              <li>${go('r-kerim', m('Ker f') + ' (sistema ' + m('AX = 0') + ')')} ${chip('sis')}</li>
              <li>${go('r-kerim', m('Im f = ⟨f(e<sub>1</sub>), …⟩'))} ${chip('files')}</li>
              <li>${go('r-inj', 'Injectiva / exhaustiva')}: ${m('dim Ker f + dim Im f = n')}</li>
              <li>${go('r-bases', 'Matriu en altres bases, canvi de base')} ${chip('cols')}</li>
            </ul>
          </div>
          <div class="mt-branch">
            <div class="mt-head">3 · Diagonalització ${m('f : K<sup>n</sup> → K<sup>n</sup>')}</div>
            <ul>
              <li>${go('r-diag', m('p<sub>A</sub>(λ) = det(A − λI)') + ' → valors propis')}</li>
              <li>${go('r-diag', m('E<sub>λ</sub> = Ker(A − λI)'))} ${chip('sis')}</li>
              <li>${go('r-diag', 'Diagonalitza? ' + m('dim E<sub>λ</sub> = m<sub>λ</sub>'))}</li>
              <li>${go('r-diag', m('P') + ' (vectors propis) i ' + m('D'))} ${chip('cols')} ${chip('diag')}</li>
              <li>${go('r-pow', m('f<sup>k</sup>(v)') + ', ' + m('A<sup>k</sup> = PD<sup>k</sup>P<sup>−1</sup>'))} ${chip('cols')}</li>
            </ul>
          </div>
        </div>
        <p class="mt-foot">Tot el parcial es redueix a <strong>esglaonar matrius</strong>. El que canvia d'un exercici a un altre és <strong>com col·loques els vectors</strong> abans d'esglaonar. La taula següent t'ho diu.</p>
      </div>`;

    /* ---------- 2. files o columnes ---------- */
    const rule = `
      <div class="mapa-rule">
        <div class="mr-visual">
          <div><div class="mr-lab">${chip('files')} cada vector és una fila</div>${mc(matHTML([u1, u2]))}<p class="muted">${m('u<sub>1</sub> = ' + vecHTML(u1))}, ${m('u<sub>2</sub> = ' + vecHTML(u2))}</p></div>
          <div><div class="mr-lab">${chip('cols')} cada vector és una columna</div>${mc(matHTML(T([u1, u2])))}<p class="muted">els mateixos vectors, drets</p></div>
        </div>
        <table class="mr-table">
          <thead><tr><th>Què et demanen</th><th>Com poses els vectors</th><th>Per què</th></tr></thead>
          <tbody>
            <tr><td>Dimensió i base de ${m('⟨u<sub>1</sub>, …, u<sub>m</sub>⟩')}; són LI?; ${m('F + G')}</td><td>${chip('files')} i esglaones</td><td>Les operacions de files <em>no canvien</em> el subespai que generen les files. Les files no nul·les de l'esglaonada són base.</td></tr>
            <tr><td>Ampliar a base de ${m('K<sup>n</sup>')}</td><td>${chip('files')}, esglaones, afegeixes ${m('e<sub>j</sub>')} on <em>no</em> hi ha pivot</td><td>Cada ${m('e<sub>j</sub>')} posa un pivot nou: el rang puja fins a ${m('n')}.</td></tr>
            <tr><td>Equacions implícites de ${m('F')}</td><td>${chip('files')}: base + el vector genèric ${m('(x, y, z, …)')} com a última fila</td><td>${m('(x, y, z) ∈ F')} ⇔ afegir-lo no fa pujar el rang ⇔ l'última fila queda tota zero.</td></tr>
            <tr><td>És ${m('u ∈ F')}? Coordenades de ${m('u')}</td><td>${chip('cols')} i ${m('u')} a la dreta: ${m('(u<sub>1</sub> … u<sub>r</sub> | u)')}</td><td>${m('α<sub>1</sub>u<sub>1</sub> + … + α<sub>r</sub>u<sub>r</sub> = u')} component a component és un sistema; les incògnites són les ${m('α')}.</td></tr>
            <tr><td>Matriu de ${m('f')}, matriu de canvi de base, la ${m('P')}</td><td>${chip('cols')}: columna ${m('j')} = coordenades de la imatge del ${m('j')}-èsim vector</td><td>${m('A·e<sub>j</sub>')} = columna ${m('j')} de ${m('A')}. La matriu actua sobre vectors-columna.</td></tr>
            <tr><td>${m('Ker f')}, ${m('E<sub>λ</sub>')}, subespai donat per equacions</td><td>${chip('sis')}: cada <em>equació</em> és una fila de coeficients</td><td>Resols ${m('AX = 0')}: rang, incògnites lliures, substitució enrere. La solució s'escriu com a vector ${m('(x, y, z)')}.</td></tr>
            <tr><td>La ${m('D')} de la diagonalització</td><td>${chip('diag')}: valors propis a la diagonal</td><td>En el <em>mateix ordre</em> que els vectors propis a les columnes de ${m('P')}.</td></tr>
          </tbody>
        </table>
        <div class="tip"><strong>Com recordar-ho:</strong> si et pregunten <em>què generen</em> uns vectors (base, dimensió, ampliar, equacions), els poses en <strong>files</strong>. Si et pregunten <em>amb quins nombres es combinen</em> (coordenades, matriu d'una aplicació, ${m('P')}), els poses en <strong>columnes</strong>. Si tens equacions, cada equació és una fila i <strong>resols el sistema</strong>.</div>
        <div class="note">Escriure ${m('(1, 2, 0)')} en horitzontal dins del text és només notació. Quan el multipliques per una matriu (${m('A·v')}, ${m('P<sup>−1</sup>v')}) el penses sempre com a columna.</div>
      </div>`;

    /* ---------- 3. receptari ---------- */
    const recipe = (id, title, when, steps, example, errors) => `
      <article class="mapa-recipe" id="${id}">
        <h3>${title}</h3>
        ${when ? `<p class="mr-when">${when}</p>` : ''}
        <ol class="mr-steps">${steps.map(s => '<li>' + s + '</li>').join('')}</ol>
        ${example ? `<details class="mr-ex"><summary>Exemple resolt pas a pas</summary><div class="solution-block">${example}</div></details>` : ''}
        ${errors ? `<div class="warn"><strong>Errors típics:</strong> ${errors}</div>` : ''}
      </article>`;

    const rBase = recipe('r-base', 'Dimensió i base d\'un subespai generat ' + chip('files'),
      'Surt al problema 1 de gairebé tots els parcials (gener 2026, gener 2025…).',
      ['Escriu els generadors com a <strong>files</strong> d\'una matriu.',
        'Esglaona per files. Escriu sota cada fletxa l\'operació, per exemple ' + m('F<sub>2</sub> : F<sub>2</sub> + 2F<sub>1</sub>') + ' o ' + m('F<sub>1</sub> ↔ F<sub>2</sub>') + '. Si veus dues files proporcionals, ratlla\'n una directament.',
        m('dim F') + ' = nombre de files no nul·les = rang.',
        'Base = les files no nul·les de l\'esglaonada (o bé els generadors originals que ocupen aquestes files).'],
      safe(() => `<p>${m('F = ⟨' + vecsHTML(F26) + '⟩')} (gener 2026). Generadors en files:</p>${G.gaussChainHTML(GF26)}<p>Queden ${BF26.length} files no nul·les:</p><p class="answer">${m('dim F = ' + BF26.length)}, &nbsp; ${m('B<sub>F</sub> = (' + vecsHTML(BF26) + ')')}</p>`),
      'posar els vectors en columnes i quedar-te les <em>files</em> de l\'esglaonada, que no són vectors de ' + m('F') + '. Una altra: donar com a base vectors que no has comprovat que siguin independents.');

    const rEqs = recipe('r-eqs', 'Equacions implícites (passar de generadors a equacions) ' + chip('files'),
      'Gener 2026 1(b), i també és el primer pas quan et demanen un paràmetre ' + m('a') + ' perquè un vector sigui de ' + m('F') + '.',
      ['Nombre d\'equacions = ' + m('n − dim F') + '.',
        'Matriu amb la base de ' + m('F') + ' en files i, a sota, el vector genèric ' + m('(x, y, z, …)') + '.',
        'Esglaona fent zeros a l\'última fila amb les files de dalt (per exemple ' + m('F<sub>3</sub> : F<sub>3</sub> − xF<sub>1</sub>') + ').',
        'El que queda a l\'última fila, a les columnes sense pivot, ha de ser 0: aquestes són les equacions.',
        'Comprova que tots els vectors de la base compleixen les equacions.'],
      safe(() => { const I = G.implicitHTML(BF26); return `<p>Amb la base de l'exemple anterior:</p>${I.html}<p class="answer">${I.eqs.map(e => m(G.eqHTML(e))).join(', ')}</p><div class="tip">A ${m('K<sup>3</sup>')} amb un pla també pots fer ${m('det(u, v, (x, y, z)) = 0')}. Surt la mateixa equació.</div>`; }),
      'donar més o menys equacions de ' + m('n − dim F') + ', o no comprovar-les amb la base.');

    const rExt = recipe('r-ext', 'Ampliar una base a base de ' + m('K<sup>n</sup>') + ' ' + chip('files'),
      'Gener 2025 1(b), gener 2026 2(c) (ampliar la base de la imatge).',
      ['Posa la base en files i esglaona.',
        'Mira a quines columnes hi ha pivot.',
        'Afegeix els vectors canònics ' + m('e<sub>j</sub>') + ' de les columnes <strong>sense</strong> pivot.',
        'Escriu la matriu final esglaonada: té ' + m('n') + ' pivots, per tant rang ' + m('n') + ' i és base.'],
      safe(() => `<p>${m('B<sub>F</sub> = (' + vecsHTML(B25) + ')')} a ${m('Q<sup>4</sup>')} (gener 2025):</p>${G.extendHTML(B25, 4).html}<p class="answer">${m('(' + vecsHTML(G.extendHTML(B25, 4).basis) + ')')}</p>`),
      'afegir ' + m('e<sub>1</sub>') + ' "perquè sí" sense mirar on falten pivots: pot ser que ja estigui al subespai.');

    const rCoord = recipe('r-coord', 'Pertany? Coordenades en una base ' + chip('cols'),
      'Gener 2026 1(c), gener 2025 1(c).',
      ['Planteja ' + m('u = α v<sub>1</sub> + β v<sub>2</sub> + …') + ' amb la base que has trobat.',
        'Component a component és un sistema: matriu ampliada amb els vectors de la base en <strong>columnes</strong> i ' + m('u') + ' a la dreta.',
        'Esglaona. Si surt una fila ' + m('(0 … 0 | c)') + ' amb ' + m('c ≠ 0') + ', aleshores ' + m('u ∉ F') + '. Si no, resol per substitució enrere.',
        'Coordenades = ' + m('(α, β, …)') + '. Comprova que ' + m('αv<sub>1</sub> + βv<sub>2</sub> + … = u') + '.'],
      safe(() => { const S = G.solveHTML(T(B25), u25, ['α', 'β']); return `<p>${m('u = ' + vecHTML(u25))} en la base ${m('(' + vecsHTML(B25) + ')')} (gener 2025):</p>${S.html}<p class="answer">${m('u = ' + G.comboHTML(S.sol, B25))} ⇒ coordenades ${m(vecHTML(S.sol))}</p>`; }),
      'posar els vectors en files (així no surt un sistema que tingui sentit). També, donar les coordenades en una base diferent de la que s\'ha trobat a l\'apartat anterior.');

    const rSis = recipe('r-sis', 'Base d\'un subespai donat per equacions ' + chip('sis'),
      'Subespais de polinomis o matrius (es passen a coordenades), ' + m('Ker f') + ', ' + m('E<sub>λ</sub>') + '.',
      ['Matriu de coeficients: cada <strong>equació</strong> és una fila.',
        'Esglaona: ' + m('dim = n − rang') + ' = nombre d\'incògnites lliures.',
        'Substitució enrere, de baix a dalt: aïlla les incògnites amb pivot en funció de les lliures.',
        'Solució general ' + m('(x, y, z, t) = y·(…) + t·(…)') + ': els vectors que multipliquen les lliures són la base. Pots triar valors (per exemple ' + m('t = 2') + ') per evitar fraccions.'],
      safe(() => `<p>${m('Ker f')} per a ${m(G.mapFormula(A24))} (gener 2024):</p>${G.kernelHTML(A24, ['x', 'y', 'z', 't']).html}`),
      'confondre el nombre d\'equacions amb la dimensió: la dimensió és ' + m('n − rang') + ', no el nombre d\'equacions que t\'han donat.');

    const rGrass = recipe('r-grass', 'Suma, intersecció i Grassmann ' + chip('files'),
      'Ex. tipus ' + m('Ker f + Im f') + ', o "estan en suma directa?".',
      ['Base de ' + m('F + G') + ': ajunta les dues bases en <strong>files</strong> i esglaona.',
        m('dim(F ∩ G) = dim F + dim G − dim(F + G)') + ' (Grassmann).',
        'Suma directa ⇔ ' + m('F ∩ G = {0}') + ' ⇔ ' + m('dim(F + G) = dim F + dim G') + '.',
        'Si et demanen una base de ' + m('F ∩ G') + ': posa ' + m('F') + ' en equacions i imposa-les als vectors de ' + m('G') + ' (o al revés).'],
      '', '');

    const rMat = recipe('r-mat', 'La matriu d\'una aplicació lineal ' + chip('cols'),
      'És el primer pas de qualsevol problema d\'aplicacions o de diagonalització.',
      ['Calcula ' + m('f(e<sub>1</sub>), f(e<sub>2</sub>), …') + ' i posa\'ls en <strong>columnes</strong>.',
        'Drecera: si ' + m('f(x, y, z) = (…, …, …)') + ', cada <em>component</em> dona una fila de coeficients. És la mateixa matriu.',
        'Comprova una columna: ' + m('A·e<sub>1</sub>') + ' ha de ser ' + m('f(e<sub>1</sub>)') + '.'],
      safe(() => `<p>${m(G.mapFormula(A26))} (gener 2026): ${m('f(e<sub>1</sub>) = ' + vecHTML(T(A26)[0]) + ', f(e<sub>2</sub>) = ' + vecHTML(T(A26)[1]) + ', f(e<sub>3</sub>) = ' + vecHTML(T(A26)[2]))}</p>${mc('A = ' + matHTML(A26))}`),
      'posar les imatges en files. ' + m('A') + ' ha de ser ' + m('m × n') + ' (arribada × sortida).');

    const rKerIm = recipe('r-kerim', 'Nucli i imatge ' + chip('sis') + ' ' + chip('files'),
      'Problema 2 de gener 2026 i gener 2025, problema 1 de gener 2024.',
      ['Esglaona ' + m('A') + ' per files <strong>una sola vegada</strong>: et serveix per a tot.',
        m('dim Im f = rang A') + ', ' + m('dim Ker f = n − rang A') + '.',
        m('Ker f') + ': resol ' + m('AX = 0') + ' (incògnites lliures, substitució enrere).',
        m('Im f') + ': les columnes de ' + m('A') + ' <em>original</em> que ocupen les posicions dels pivots. Alternativa igual de vàlida: posar les imatges en files (' + m('A<sup>t</sup>') + ') i esglaonar.',
        'Comprova: ' + m('A·v = 0') + ' per als vectors del nucli.'],
      safe(() => `<p>${m(G.mapFormula(A26))} (gener 2026):</p>${L.build({ A: A26, parts: ['dimsBases'] }).parts[0].solutionHTML}`),
      'agafar les columnes de l\'esglaonada en lloc de les de ' + m('A') + '. O bé confondre on viu cada subespai: ' + m('Ker f ⊂ K<sup>n</sup>') + ' (sortida), ' + m('Im f ⊂ K<sup>m</sup>') + ' (arribada).');

    const rInj = recipe('r-inj', 'Injectiva, exhaustiva, isomorfisme', '',
      ['Injectiva ⇔ ' + m('Ker f = {0}') + ' ⇔ ' + m('rang A = n') + ' (nombre de columnes).',
        'Exhaustiva ⇔ ' + m('Im f = K<sup>m</sup>') + ' ⇔ ' + m('rang A = m') + ' (nombre de files).',
        'Isomorfisme ⇔ totes dues ⇔ ' + m('A') + ' quadrada amb ' + m('det A ≠ 0') + '.',
        'Sense calcular: si ' + m('n &gt; m') + ' no pot ser injectiva; si ' + m('n &lt; m') + ' no pot ser exhaustiva.'],
      '', '');

    const rBases = recipe('r-bases', 'Matriu en altres bases i canvi de base ' + chip('cols'),
      'Gener 2024 1(c). La notació ' + m('M(C ← B)') + ' es llegeix de dreta a esquerra: entren coordenades en ' + m('B') + ' i surten en ' + m('C') + '.',
      [m('M(B<sub>can</sub> ← B)') + ' = els vectors de ' + m('B') + ' en <strong>columnes</strong>. Per tant ' + m('M(B ← B<sub>can</sub>) = M(B<sub>can</sub> ← B)<sup>−1</sup>') + '.',
        m('M(C ←<sup>f</sup> B)') + ': columna ' + m('j') + ' = coordenades de ' + m('f(b<sub>j</sub>)') + ' en la base ' + m('C') + '.',
        'Per calcular-les totes alhora: matriu ampliada ' + m('(c<sub>1</sub> … c<sub>m</sub> | f(b<sub>1</sub>) … f(b<sub>n</sub>))') + ' (tot en columnes) i esglaonar.',
        'Fórmula: ' + m('M(C ←<sup>f</sup> B) = M(C ← B<sub>can</sub>)·A·M(B<sub>can</sub> ← B) = Q<sup>−1</sup>AP') + '.'],
      safe(() => `<p>${m(G.mapFormula(A24))} i ${m('B = ((1, 0, 0), (1, 1, 0), (1, 1, 1))')} a l'arribada (gener 2024):</p>${L.build({ A: A24, Bout: [[1, 0, 0], [1, 1, 0], [1, 1, 1]], parts: ['matBases'] }).parts[0].solutionHTML}`),
      'posar els vectors de la base en files, o girar la fletxa (' + m('M(B ← C)') + ' és la inversa de ' + m('M(C ← B)') + ').');

    const rDiag = recipe('r-diag', 'Diagonalitzar ' + chip('sis') + ' ' + chip('cols') + ' ' + chip('diag'),
      'Problema 3 de tots els parcials.',
      ['Matriu ' + m('A') + ' en la base canònica (columnes = imatges).',
        m('p<sub>A</sub>(λ) = det(A − λI)') + ': desenvolupa per la fila o columna amb més zeros, factoritza (Ruffini) i escriu cada valor propi amb la seva multiplicitat algebraica. Comprova que la suma és ' + m('tr A') + ' i el producte ' + m('det A') + '.',
        'Comença pel valor propi <strong>repetit</strong>: ' + m('E<sub>λ</sub> = Ker(A − λI)') + ', ' + m('dim E<sub>λ</sub> = n − rang(A − λI)') + '. Si és més petita que la multiplicitat, ja pots dir que <strong>no</strong> diagonalitza.',
        'Per a cada ' + m('λ') + ', base de ' + m('E<sub>λ</sub>') + ' resolent el sistema ("prenent ' + m('z = 1') + '…"). Comprova ' + m('Av = λv') + '.',
        'La reunió de les bases és una base de vectors propis. ' + m('P') + ' = vectors propis en <strong>columnes</strong>, ' + m('D') + ' = valors propis a la diagonal en el mateix ordre, i ' + m('A = PDP<sup>−1</sup>') + '.'],
      safe(() => `<p>${m('f(x, y, z) = (12x − 64y − 25z, 2x − 12y − 5z, 3y + 2z)')} (gener 2026):</p>${D.build({ A: [[12, -64, -25], [2, -12, -5], [0, 3, 2]], parts: ['poly', 'eigBasis', 'PD'] }).solutionHTML}`),
      'restar ' + m('λ') + ' a tota la matriu en lloc de només a la diagonal. Posar els vectors propis en files a ' + m('P') + '. Desordenar ' + m('D') + ' respecte de ' + m('P') + '. Si ' + m('A − λI') + ' et surt de rang màxim, el ' + m('λ') + ' està mal calculat.');

    const rPow = recipe('r-pow', 'Potències: ' + m('f<sup>k</sup>(v)') + ' i ' + m('A<sup>k</sup>') + ' ' + chip('cols'),
      'Gener 2026 3(c), gener 2024 3(d) i 3(e): surt a quasi tots.',
      ['Coordenades de ' + m('v') + ' en la base de vectors propis: ' + m('v = c<sub>1</sub>v<sub>1</sub> + c<sub>2</sub>v<sub>2</sub> + c<sub>3</sub>v<sub>3</sub>') + ' (sistema amb els vectors propis en columnes).',
        'Aplica ' + m('f<sup>k</sup>') + ': cada vector propi es multiplica per ' + m('λ<sup>k</sup>') + ', és a dir ' + m('f<sup>k</sup>(v) = c<sub>1</sub>λ<sub>1</sub><sup>k</sup>v<sub>1</sub> + c<sub>2</sub>λ<sub>2</sub><sup>k</sup>v<sub>2</sub> + …') + '.',
        'Calcula ' + m('(−1)<sup>k</sup>') + ', ' + m('1<sup>k</sup> = 1') + ', ' + m('0<sup>k</sup> = 0') + '. Si ' + m('k') + ' és genèric (' + m('n') + '), separa ' + m('n') + ' parell i senar.',
        'Per a ' + m('A<sup>k</sup>') + ' sencera: ' + m('A<sup>k</sup> = PD<sup>k</sup>P<sup>−1</sup>') + ', amb ' + m('D<sup>k</sup>') + ' elevant cada element de la diagonal.'],
      '', 'calcular ' + m('A<sup>27</sup>') + ' multiplicant matrius, o oblidar que ' + m('λ = 0') + ' fa desaparèixer aquell terme.');

    const toc = `<div class="mapa-toc">${[['r-base', 'Base'], ['r-eqs', 'Equacions'], ['r-ext', 'Ampliar'], ['r-coord', 'Coordenades'], ['r-sis', 'Sistema → base'], ['r-grass', 'Grassmann'], ['r-mat', 'Matriu de f'], ['r-kerim', 'Ker i Im'], ['r-inj', 'Inj/exh'], ['r-bases', 'Canvi de base'], ['r-diag', 'Diagonalitzar'], ['r-pow', 'Potències']].map(([id, t]) => go(id, t)).join('')}</div>`;

    return `
      <section class="mapa-sec"><h2>1. L'arbre: com encaixa tot</h2>${tree}</section>
      <section class="mapa-sec"><h2>2. Vectors en files o en columnes?</h2>${rule}</section>
      <section class="mapa-sec"><h2>3. Receptari: cada tipus d'exercici, pas a pas</h2>
        <p class="muted">Cada recepta té els passos en l'ordre en què s'escriuen a l'examen, un exemple resolt d'un parcial real (desplega'l) i els errors que costen punts.</p>
        ${toc}${rBase}${rEqs}${rExt}${rCoord}${rSis}${rGrass}${rMat}${rKerIm}${rInj}${rBases}${rDiag}${rPow}
      </section>`;
  }

  function render(root) {
    if (!root || root.dataset.done) return;
    root.innerHTML = build();
    root.dataset.done = '1';
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-jump]');
      if (!a) return;
      e.preventDefault();
      const el = document.getElementById(a.dataset.jump);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('flash');
        setTimeout(() => el.classList.remove('flash'), 1200);
      }
    });
  }

  global.MapaContent = { render, build };
})(typeof window !== 'undefined' ? window : globalThis);
