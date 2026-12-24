/* ============================================================
   Àlgebra · Parcial 2 — Exercici 1: subespais vectorials
   F = ⟨v1, …, vk⟩ ⊂ K^n: dimensió i base, equacions implícites,
   ampliar a base, pertinença i coordenades, base que contingui u.
   ============================================================ */
(function (global) {
  'use strict';
  const F = global.F, Fmt = global.Fmt, LA = global.LA, Mat = global.Mat;
  const G = global.G, C = global.Checks;
  const { m, mc, fh, vecHTML, vecsHTML, spanHTML, matHTML } = G;
  const LETTER = i => '(' + 'abcdefgh'[i] + ')';

  // Polinomi a partir de les coordenades en (1, x, x², …), en ordre creixent: −42 − 5x + 3x²
  function polyAsc(v, x) {
    x = x || 'x';
    const out = [];
    v.forEach((c, p) => {
      c = F(c);
      if (c.isZero()) return;
      const a = c.abs();
      const body = p === 0 ? Fmt.fracHTML(a) : (a.isOne() ? '' : Fmt.fracHTML(a)) + x + (p > 1 ? '<sup>' + p + '</sup>' : '');
      out.push(out.length ? (c.n < 0 ? ' − ' : ' + ') + body : (c.n < 0 ? '−' : '') + body);
    });
    return out.join('') || '0';
  }
  const POLY_VARS = ['a<sub>0</sub>', 'a<sub>1</sub>', 'a<sub>2</sub>', 'a<sub>3</sub>', 'a<sub>4</sub>'];

  function build(d) {
    // Subespai donat per generadors (d.gens) o per condicions lineals (d.conds: [{ label, row }])
    const eqRows = d.conds ? d.conds.map(c => c.row.map(x => F(x))) : null;
    const kerInfo = eqRows ? LA.kernel(eqRows) : null;
    // (base del nucli: variable lliure = 1, després només traiem denominadors, sense canviar el signe)
    const srcGens = eqRows ? kerInfo.basis.map((b, i) => { const c = LA.cleanInts(b); return c[kerInfo.free[i]].n < 0 ? c.map(x => x.neg()) : c; }) : d.gens;
    const n = (d.gens || d.conds.map(c => c.row))[0].length;
    const K = d.field || 'Q';
    const vars = d.vars || (d.poly ? POLY_VARS.slice(0, n) : G.VARS.slice(0, n));
    const name = d.name || 'F';
    const coordNote = d.poly ? ' (coordenades en ' + m('(1, x' + (n > 2 ? ', x<sup>2</sup>' : '') + (n > 3 ? ', x<sup>3</sup>' : '') + ')') + ')' : '';
    const asPoly = v => (d.poly ? m(polyAsc(v)) : '');
    const gens = srcGens.map(v => v.map(x => F(x)));
    // Esglaonament "a mà" dels generadors (com a files): la base són les files no nul·les
    const GG = G.gaussInt(gens);
    const echelon = GG.E.filter(row => row.some(x => !x.isZero())).map(LA.cleanInts);
    const r = echelon.length;
    const BF = d.basis ? d.basis.map(v => v.map(x => F(x))) : (eqRows ? gens : echelon);
    const pivSub = LA.pivotSubset(gens);
    const uVec = d.u ? d.u.map(x => (x === 'a' ? null : F(x))) : null;

    const parts = [];
    const statements = [];

    function dimBase() {
      statements.push(d.texts && d.texts.dimBase || `Trobeu la dimensió i una base de ${m(name)}.`);
      parts.push({
        title: 'Dimensió i base',
        fields: [
          { type: 'num', label: m('dim ' + name + ' ='), answer: r },
          { type: 'vecs', key: 'BF', n, maxRows: Math.min(gens.length, n), label: 'Una base' + coordNote + ':', validate: C.basisOf(gens, { name }) }
        ],
        solutionHTML: `
          ${d.poly && !d.skipPolyIntro ? `<p>Passem a coordenades en ${m('(1, x' + (n > 2 ? ', x<sup>2</sup>' : '') + (n > 3 ? ', x<sup>3</sup>' : '') + ')')}: ${d.gens.map((g, i) => m('p<sub>' + (i + 1) + '</sub> ↔ ' + vecHTML(g))).join(', ')}.</p>` : ''}
          <p>${m(name + ' = ' + spanHTML(gens, K))}: els generadors generen, però potser no són independents. Els posem com a <strong>files</strong> d'una matriu i l'esglaonem (les operacions elementals per files no canvien el subespai generat per les files):</p>
          ${G.gaussChainHTML(GG)}
          <p>Queden ${m(String(r))} files no nul·les, i les files no nul·les d'una matriu esglaonada són linealment independents. Per tant ${m('rang = ' + r)} i</p>
          <p class="answer">${m('dim ' + name + ' = ' + r)}, &nbsp; base ${m('B<sub>' + name + '</sub> = (' + vecsHTML(BF) + ')')}</p>
          ${d.poly ? '<p>En polinomis, la base és ' + BF.map(asPoly).join(', ') + '.</p>' : ''}
          ${gens.length > r ? `<p>Com que ${m('dim ' + name + ' = ' + r + ' &lt; ' + gens.length)}, els ${gens.length} generadors <strong>no</strong> són linealment independents.</p>` : `<p>Com que ${m('dim ' + name + ' = ' + r)} és el nombre de generadors, els generadors ja eren linealment independents.</p>`}
          <div class="note">També és base qualsevol subconjunt de ${m(String(r))} generadors independents, per exemple ${m(pivSub.map(i => vecHTML(gens[i])).join(', '))}. La base no és única; la dimensió sí.</div>
          ${quickRemark()}`
      });
    }

    function quickRemark() {
      const props = [];
      for (let i = 0; i < gens.length; i++) for (let j = 0; j < i; j++) {
        if (LA.rank([gens[i], gens[j]]) === 1 && !LA.isZeroVec(gens[i])) props.push([j, i]);
      }
      if (!props.length) return '';
      const [a, b] = props[0];
      return `<div class="tip">Truc ràpid: ${m(vecHTML(gens[b]))} és múltiple de ${m(vecHTML(gens[a]))}, així que es pot ratllar de seguida.</div>`;
    }

    function eqs() {
      const avars = ['a<sub>1</sub>', 'a<sub>2</sub>', 'a<sub>3</sub>', 'a<sub>4</sub>', 'a<sub>5</sub>'].slice(0, n);
      const KW = G.kernelHTML(BF, avars);
      const W = KW.basis;
      statements.push(d.texts && d.texts.eqs || `Doneu un sistema d'equacions lineals homogeni que tingui el subespai ${m(name)} com a conjunt de solucions.`);
      const sysRows = BF.map(b => G.linForm(b, avars) + ' = 0');
      parts.push({
        title: 'Equacions implícites',
        fields: [{ type: 'eqs', vars, maxRows: Math.max(1, n - 1), allowEmpty: n === r, label: 'Equacions (una per casella):', validate: C.equationsFor(BF, n) }],
        solutionHTML: `
          <p>Calen ${m('n − dim ' + name + ' = ' + n + ' − ' + r + ' = ' + (n - r))} equacions independents. Busquem equacions ${m(vars.map((v, i) => 'a<sub>' + (i + 1) + '</sub>' + v).join(' + ') + ' = 0')} que s'anul·lin sobre tots els vectors de la base; els coeficients ${m('(a<sub>1</sub>, …, a<sub>' + n + '</sub>)')} han de complir:</p>
          <div class="eqsys">${sysRows.map(s => '<div>' + m(s) + '</div>').join('')}</div>
          <p>És un sistema homogeni: esglaonem la matriu que té per files els vectors de la base.</p>
          ${KW.html}
          <p>${W.length === 1 ? 'Aquest vector dona' : 'Cada un d\'aquests vectors dona'} una equació (els seus components són els coeficients):</p>
          <div class="eqsys answer">${W.map(w => '<div>' + G.eqHTML(w, vars) + '</div>').join('') || '<div>cap equació: ' + name + ' = ' + K + '<sup>' + n + '</sup></div>'}</div>
          <p>Comprovació: substituint cada vector de la base a cada equació surt 0 ✓.</p>
          ${n === 3 && r === 2 ? `<div class="tip"><strong>Drecera a ${m(K + '<sup>3</sup>')}:</strong> un pla ${m('⟨u, v⟩')} té equació ${m('det(u, v, (x, y, z)) = 0')}, o bé normal ${m('u × v')}. Aquí ${m(vecHTML(BF[0]) + ' × ' + vecHTML(BF[1]) + ' = ' + vecHTML(cross(BF[0], BF[1])))}.</div>` : ''}
          <div class="note">Mètode alternatiu: posa la base i el vector genèric ${m('(' + vars.join(', ') + ')')} en una matriu i imposa ${m('rang = ' + r)} (els menors d'ordre ${r + 1} s'han d'anul·lar).</div>`
      });
    }

    function extend() {
      const ext = LA.extendBasis(BF, n);
      const added = ext.added.map(i => Array.from({ length: n }, (_, j) => F(i === j ? 1 : 0)));
      statements.push(d.texts && d.texts.extend || `Amplieu aquesta base de ${m(name)} a una base de ${m(K + '<sup>' + n + '</sup>')}.`);
      parts.push({
        title: 'Ampliar a base de ' + K + '<sup>' + n + '</sup>',
        fields: [{ type: 'vecs', n, maxRows: n - r, allowEmpty: n === r, label: 'Vectors que afegeixes a la teva base de ' + m(name) + coordNote + ':', validate: C.extensionOf(BF, n, 'BF') }],
        solutionHTML: `
          <p>${m('dim ' + K + '<sup>' + n + '</sup> = ' + n)} i ${m('dim ' + name + ' = ' + r)}: necessitem ${m(n + ' − ' + r + ' = ' + (n - r))} ${n - r === 1 ? 'vector' : 'vectors'} més. A l'esglaonada de la base falten pivots a ${n - r === 1 ? 'la columna' : 'les columnes'} ${m(ext.added.map(i => i + 1).join(', '))}: hi afegim ${m(ext.added.map(i => 'e<sub>' + (i + 1) + '</sub>').join(', '))} i comprovem el rang posant-ho tot en files:</p>
          ${G.gaussChainHTML(G.gaussInt(BF.concat(added)), { already: 'Ja és esglaonada: es veu directament el rang.' })}
          <p>Surten ${n} files no nul·les: rang ${m(String(n))}. Són ${n} vectors independents en un espai de dimensió ${n}, per tant formen base:</p>
          <p class="answer">${m('(' + vecsHTML(ext.basis) + ')')}</p>
          ${d.poly ? '<p>En polinomis: ' + ext.basis.map(asPoly).join(', ') + '.</p>' : ''}
          <div class="note">Qualsevol tria serveix si en total tens ${n} vectors independents. Comprova-ho amb el rang o, si és quadrada, amb el determinant ≠ 0.</div>`
      });
    }

    function coordsSol(u, c) {
      const SV = G.solveHTML(Array.from({ length: n }, (_, i) => BF.map(b => F(b[i]))), u, BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>'));
      return `
          ${d.poly ? `<p>En coordenades, ${m('p(x) = ' + polyAsc(u) + ' ↔ u = ' + vecHTML(u))}.</p>` : ''}
          <p>${m('u ∈ ' + name)} si i només si és combinació lineal de la base: busquem ${m(BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>').join(', '))} amb ${m('u = ' + BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>v<sub>' + (i + 1) + '</sub>').join(' + '))}. Component a component és el sistema amb matriu ampliada (vectors de la base en columnes | u):</p>
          ${SV.html}
          <p>${c ? 'El sistema és compatible (cap fila del tipus ' + m('(0 … 0 | c ≠ 0)') + ')' : 'El sistema és incompatible'}, per tant ${m('u ' + (c ? '∈' : '∉') + ' ' + name)}.</p>
          ${c ? `<p class="answer">${m('u = ' + G.sumTerms(c.map((x, i) => (F(x).isZero() ? null : { neg: F(x).n < 0, body: (F(x).abs().isOne() ? '' : fh(F(x).abs())) + 'v<sub>' + (i + 1) + '</sub>' }))) + ' ⇒ (u)<sub>B</sub> = ' + vecHTML(c))}</p>
          <p>Comprovació: ${m(G.comboHTML(c, BF) + ' = ' + vecHTML(u))} ✓</p>` : ''}
          <div class="note">Les coordenades depenen de la base: si a (a) has triat una altra base, et sortiran unes altres coordenades (la correcció automàtica fa servir la teva base).</div>`;
    }

    function coordsPart() {
      const u = d.u.map(x => F(x));
      const c = LA.coords(u, BF);
      statements.push(d.texts && d.texts.coords || `Comproveu que el vector ${m('u = ' + vecHTML(u))} pertany a ${m(name)} i calculeu-ne les coordenades respecte de la base de ${m(name)} que heu trobat a l'apartat (a).`);
      parts.push({
        title: 'Pertinença i coordenades',
        fields: [
          G.choiceYesNo(m((d.poly ? 'p' : 'u') + ' ∈ ' + name + '?'), !!c),
          { type: 'vector', n: r, label: 'Coordenades de ' + m(d.poly ? 'p(x)' : 'u') + ' en la teva base de (a):', validate: C.coordsIn(BF, u, 'BF') }
        ],
        solutionHTML: coordsSol(u, c)
      });
      return c;
    }

    function paramPart() {
      // u té una component desconeguda 'a'
      const k = d.u.indexOf('a');
      const W = LA.implicitEquations(BF, n);
      // cada equació: w_k·a + Σ w_j u_j = 0
      let aVal = null;
      const lines = W.map(w => {
        const ca = F(w[k]);
        let cst = F(0);
        d.u.forEach((x, j) => { if (j !== k) cst = cst.add(F(w[j]).mul(F(x))); });
        if (!ca.isZero() && aVal === null) aVal = cst.neg().div(ca);
        return { ca, cst };
      });
      const u = d.u.map(x => (x === 'a' ? aVal : F(x)));
      const c = LA.coords(u, BF);
      const substLine = w => G.sumTerms(w.map((wj, j) => {
        wj = F(wj); if (wj.isZero()) return null;
        const val = j === k ? 'a' : (F(d.u[j]).n < 0 ? '(' + fh(d.u[j]) + ')' : fh(d.u[j]));
        return { neg: wj.n < 0, body: (wj.abs().isOne() ? '' : fh(wj.abs()) + '·') + val };
      }));
      const uTxt = '(' + d.u.map(x => (x === 'a' ? 'a' : fh(x))).join(', ') + ')';
      statements.push(d.texts && d.texts.param || `Determineu ${m('a ∈ ' + K)} tal que el vector ${m(uTxt)} sigui de ${m(name)}. Quines són les seves coordenades en la base de ${m(name)} que heu trobat a l'apartat (a)?`);
      parts.push({
        title: 'Paràmetre i coordenades',
        fields: [
          { type: 'num', label: m('a ='), answer: aVal },
          { type: 'vector', n: r, label: 'Coordenades en la teva base de (a):', validate: C.coordsIn(BF, u, 'BF') }
        ],
        solutionHTML: `
          <p>El vector és de ${m(name)} si i només si compleix les equacions implícites ${W.map(w => m(G.eqHTML(w, vars))).join(', ')}. Substituint ${m(vars.map((v, j) => v + ' = ' + (j === k ? 'a' : fh(d.u[j]))).join(', '))}:</p>
          ${lines.map((l, t) => mc(substLine(W[t]) + ' = 0 &nbsp;⇒&nbsp; ' + G.affineHTML(l.cst, [l.ca], ['a']) + ' = 0')).join('')}
          <p class="answer">${m('a = ' + fh(aVal))}, i el vector és ${m('u = ' + vecHTML(u))}.</p>
          <p>Coordenades: resolem ${m('u = ' + BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>v<sub>' + (i + 1) + '</sub>').join(' + '))} amb ${m('v<sub>i</sub>')} la base de (a):</p>
          ${G.solveHTML(Array.from({ length: n }, (_, i) => BF.map(b => F(b[i]))), u, BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>')).html}
          <p class="answer">${m('(u)<sub>B</sub> = ' + vecHTML(c))}</p>
          <p>Comprovació: ${m(G.comboHTML(c, BF) + ' = ' + vecHTML(u))} ✓</p>`
      });
    }

    function coordsOnly() {
      const u = d.u.map(x => F(x));
      const c = LA.coords(u, BF);
      statements.push(d.texts && d.texts.coordsOnly || `Trobeu les coordenades, en la base que heu trobat a l'apartat anterior, del vector ${m('u = ' + vecHTML(u))}.`);
      parts.push({
        title: 'Coordenades',
        fields: [{ type: 'vector', n: r, label: 'Coordenades de ' + m(d.poly ? 'p(x)' : 'u') + ' en la teva base de (a):', validate: C.coordsIn(BF, u, 'BF') }],
        solutionHTML: coordsSol(u, c)
      });
    }

    function solvePart() {
      const J = Mat.rref(eqRows);
      const rk = n - r;
      const free = kerInfo.free.map(j => vars[j]);
      statements.push(d.texts && d.texts.solve || `Trobeu una base i la dimensió de ${m(name)}.`);
      parts.push({
        title: 'Base i dimensió',
        fields: [
          { type: 'num', label: m('dim ' + name + ' ='), answer: r },
          { type: 'vecs', key: 'BF', n, maxRows: n, label: 'Una base' + coordNote + ':', validate: C.basisOf(gens, { name }) }
        ],
        solutionHTML: `
          <p>${d.poly ? 'Escrivim ' + m('p(x) = ' + vars.map((v, i) => v + (i ? 'x' + (i > 1 ? '<sup>' + i + '</sup>' : '') : '')).join(' + ')) + '. ' : ''}Cada condició és una equació lineal homogènia en les coordenades:</p>
          <div class="eqsys">${d.conds.map(cd => '<div>' + m(cd.label) + (cd.expandHTML ? ' ⇔ ' + m(cd.expandHTML) : '') + ' ⇔ ' + m(G.eqHTML(cd.row, vars)) + '</div>').join('')}</div>
          <p>${m(name)} és el conjunt de solucions d'aquest sistema homogeni. Esglaonem la matriu de coeficients:</p>
          ${G.kernelHTML(eqRows, vars, { chosen: gens }).html}
          <p class="answer">${m('dim ' + name + ' = ' + r)}, &nbsp; base ${m('(' + vecsHTML(BF) + ')')}</p>
          ${d.poly ? '<p>En polinomis, la base és ' + BF.map(asPoly).join(', ') + '.</p>' : ''}
          <p>Comprovació: cada vector de la base compleix totes les condicions ✓.</p>
          <div class="note">La base no és única: ${r === 1 ? 'qualsevol solució no nul·la del sistema també és base' : 'qualsevol família de ' + r + ' solucions independents del sistema també és base'}.</div>`
      });
    }

    function containing() {
      const u = d.u.map(x => F(x));
      const c = LA.coords(u, BF);
      const i = c.findIndex(x => !x.isZero());
      const nb = BF.slice(); nb[i] = u;
      statements.push(d.texts && d.texts.containing || `Trobeu una base de ${m(name)} que contingui ${m('u')} entre els seus membres.`);
      parts.push({
        title: 'Base que contingui u',
        fields: [{ type: 'vecs', n, maxRows: r, label: 'Base:', validate: C.basisContaining(BF, u) }],
        solutionHTML: `
          <p>Lema de l'intercanvi (Steinitz): com que ${m('u = ' + c.map((x, j) => fh(x) + '·v<sub>' + (j + 1) + '</sub>').join(' + ').replace(/\+ −/g, '− '))} i el coeficient de ${m('v<sub>' + (i + 1) + '</sub>')} és ${m(fh(c[i]) + ' ≠ 0')}, podem substituir ${m('v<sub>' + (i + 1) + '</sub>')} per ${m('u')}:</p>
          <p class="answer">${m('(' + vecsHTML(nb) + ')')}</p>
          <p>Continuen sent ${r} vectors de ${m(name)} linealment independents, per tant és base.</p>`
      });
    }

    function cross(a, b) {
      a = a.map(x => F(x)); b = b.map(x => F(x));
      return [a[1].mul(b[2]).sub(a[2].mul(b[1])), a[2].mul(b[0]).sub(a[0].mul(b[2])), a[0].mul(b[1]).sub(a[1].mul(b[0]))];
    }

    d.parts.forEach(p => ({ dimBase, eqs, extend, coords: coordsPart, coordsOnly, solve: solvePart, param: paramPart, containing })[p]());
    (d.extra || []).forEach(x => { statements.push(x.statement); parts.push(x); });

    const intro = d.introHTML || `<p>Considereu el subespai vectorial</p>${mc(name + ' = ' + spanHTML(gens, K) + ' ⊂ ' + K + '<sup>' + n + '</sup>.')}`;
    const statementHTML = intro + '<ol class="parts">' + statements.map(s => '<li>' + s + '</li>').join('') + '</ol>';
    parts.forEach((p, i) => { p.solutionHTML = '<h4>' + LETTER(i) + ' ' + p.title + '</h4>' + p.solutionHTML; });
    return {
      topic: 'subespais',
      title: d.title || 'Subespai generat: base, equacions i coordenades',
      statementHTML,
      parts,
      solutionHTML: '<div class="solution-block">' + parts.map(p => p.solutionHTML).join('') + '</div>',
      data: { gens, BF, r, n }
    };
  }

  /* ---------- generador aleatori ---------- */
  function smallVec(rng, n, lim) { return Array.from({ length: n }, () => rng.int(-lim, lim)); }

  const R3X = `l'espai vectorial ${m('R<sub>3</sub>[x]')} de polinomis amb coeficients reals de grau com a molt 3. Aquest espai vectorial té una base canònica formada pels vectors ${m('(1, x, x<sup>2</sup>, x<sup>3</sup>)')}`;
  const sgn = t => (t < 0 ? '−' + Math.abs(t) : String(t));

  // Plantilla 2023 (parcial penjat pel professor): V = {p ∈ R₃[x] | condicions}
  function generatePolyConditions(rng) {
    const ev = t => [1, t, t * t, t * t * t];
    for (let attempt = 0; attempt < 300; attempt++) {
      const kind = rng.pick(['eq-root', 'eq-root', 'root-root', 'eq-eq']);
      const conds = [];
      const used = new Set();
      const mkEq = () => {
        let a = rng.int(-2, 2), b = rng.int(-2, 2);
        if (a === b || used.has(a + '=' + b) || used.has(b + '=' + a)) return null;
        if (a < b && rng.chance(0.7)) [a, b] = [b, a];
        used.add(a + '=' + b);
        const row = ev(a).map((x, j) => x - ev(b)[j]);
        const label = 'p(' + sgn(a) + ') = p(' + sgn(b) + ')';
        return { label, row: LA.cleanInts(row.map(x => F(x))).map(x => x.toNumber()) };
      };
      const mkRoot = () => {
        const c = rng.pick([-2, -1, 1, 2, 3, 0]);
        if (used.has('r' + c)) return null;
        used.add('r' + c);
        return { label: 'p(' + sgn(c) + ') = 0', row: ev(c) };
      };
      const plan = kind === 'eq-root' ? [mkEq, mkRoot] : kind === 'root-root' ? [mkRoot, mkRoot] : [mkEq, mkEq];
      let okPlan = true;
      plan.forEach(f => { const c = f(); if (!c) okPlan = false; else conds.push(c); });
      if (!okPlan) continue;
      const rows = conds.map(c => c.row.map(x => F(x)));
      if (LA.rank(rows) !== 2) continue;
      const BF = LA.kernel(rows).basis.map(LA.cleanInts);
      if (BF.some(v => v.some(x => Math.abs(x.toNumber()) > 9))) continue;
      const cf = [rng.nonZero(-4, 5), rng.nonZero(-4, 5)];
      const u = LA.combo(cf, BF).map(x => x.toNumber());
      if (u.some(x => Math.abs(x) > 60) || u.filter(x => x !== 0).length < 3) continue;
      const condTxt = conds.map(c => c.label).join(' i a més ');
      const parts = ['solve', 'coordsOnly'];
      if (rng.chance(0.4)) parts.push('extend');
      return build({
        conds, u, parts, poly: true, name: 'V', field: 'R',
        title: 'Subespai de polinomis donat per condicions',
        introHTML: `<p>Considereu ${R3X}. Considereu el subespai ${m('V = {p(x) ∈ R<sub>3</sub>[x] | ' + condTxt + '}')}.</p>`,
        texts: {
          solve: `Trobeu una base i la dimensió de ${m('V')}. (Indicació: feu servir coordenades en la base canònica anterior, en l'ordre donat.)`,
          coordsOnly: `Trobeu les coordenades, en la base que heu trobat a l'apartat anterior, del polinomi ${m('p(x) = ' + polyAsc(u))}.`,
          extend: `Amplieu la base de ${m('V')} a una base de ${m('R<sub>3</sub>[x]')}.`
        }
      });
    }
    return build({
      conds: [{ label: 'p(1) = p(−1)', row: [0, 1, 0, 1] }, { label: 'p(2) = 0', row: [1, 2, 4, 8] }], u: [-42, -5, 3, 5],
      parts: ['solve', 'coordsOnly'], poly: true, name: 'V', field: 'R', title: 'Subespai de polinomis donat per condicions',
      introHTML: `<p>Considereu ${R3X}. Considereu el subespai ${m('V = {p(x) ∈ R<sub>3</sub>[x] | p(1) = p(−1) i a més p(2) = 0}')}.</p>`
    });
  }

  function generate(rng, opts) {
    rng = rng || new global.Rand.RNG();
    opts = opts || {};
    // Pes extra als models dels parcials que ha penjat el professor (2023, 2024, 2025).
    const template = opts.template || rng.pick(['2026', '2026', '2025', '2025', '2024', '2023', 'mix']);
    if (template === '2023') return generatePolyConditions(rng);
    for (let attempt = 0; attempt < 200; attempt++) {
      const n = template === '2024' ? 4 : rng.pick([3, 4, 4]);
      const r = n === 3 ? 2 : rng.pick([2, 2, 3]);
      const base = [];
      while (base.length < r) {
        const v = smallVec(rng, n, 2);
        if (LA.isZeroVec(v)) continue;
        if (LA.rank(base.concat([v])) === base.length + 1) base.push(v);
      }
      const gens = base.map(v => v.slice());
      // generadors redundants: un múltiple i una combinació
      const k = rng.pick([2, 3, -2, 4, -3]);
      const which = rng.int(0, r - 1);
      gens.push(base[which].map(x => k * x));
      if (r + 1 < n + 1 && rng.chance(0.7)) {
        const a = rng.nonZero(-2, 2), b = rng.nonZero(-2, 2);
        gens.push(base[0].map((x, j) => a * x + b * base[1][j]));
      }
      let G2 = rng.shuffle(gens);
      if (G2.some(v => v.some(x => Math.abs(x) > 14))) continue;
      if (G2.some(v => LA.isZeroVec(v))) continue;
      // coordenades enteres respecte de la base esglaonada
      const BF = LA.echelonBasis(G2).map(LA.cleanInts);
      if (BF.some(v => v.some(x => Math.abs(x.toNumber()) > 6))) continue;
      const cf = Array.from({ length: r }, () => rng.nonZero(-2, 2));
      const u = LA.combo(cf, BF).map(x => x.toNumber());
      if (u.some(x => Math.abs(x) > 12) || LA.isZeroVec(u)) continue;
      let parts, uu = u;
      if (template === '2026') {
        if (n - r < 1) continue;
        const kk = rng.int(0, n - 1);
        // el paràmetre ha d'aparèixer a alguna equació
        const W = LA.implicitEquations(BF, n);
        if (W.every(w => F(w[kk]).isZero())) continue;
        uu = u.map((x, j) => (j === kk ? 'a' : x));
        parts = ['dimBase', 'eqs', 'param'];
      } else if (template === '2025') {
        parts = ['dimBase', 'extend', 'coords', 'containing'];
      } else if (template === '2024') {
        // Plantilla 2024 (parcial penjat pel professor): polinomis de R₃[x] donats per generadors
        if (G2.length > 4) G2 = G2.slice(0, 4);
        if (LA.rank(G2.map(v => v.map(x => F(x)))) !== r) continue;
        if (G2.some(v => v.filter(x => x !== 0).length < 2)) continue;
        if (G2.every(v => v[3] === 0) || u.every((x, j) => j < 3 || x === 0) && rng.chance(0.5)) continue;
        const names = G2.map((_, i) => 'p<sub>' + (i + 1) + '</sub>');
        return build({
          gens: G2, u, parts: ['dimBase', 'coords', 'extend'], poly: true, name: 'V', field: 'R',
          title: 'Subespai de polinomis generat',
          introHTML: `<p>Considereu ${R3X}. Considereu els polinomis ${G2.map((g, i) => m(names[i] + '(x) = ' + polyAsc(g))).join(', ').replace(/, ([^,]*)$/, ' i $1')}.</p>`,
          texts: {
            dimBase: `Trobeu una base i la dimensió del subespai ${m('V = ⟨' + names.map(x => x + '(x)').join(', ') + '⟩')}, o sigui, el subespai generat pels polinomis anteriors. (Indicació: agafeu coordenades en la base ${m('(1, x, x<sup>2</sup>, x<sup>3</sup>)')}.)`,
            coords: `Trobeu les coordenades, en la base que heu trobat a l'apartat anterior, del polinomi ${m('p(x) = ' + polyAsc(u))}.`,
            extend: `Amplieu la base de ${m('V')} a una base de ${m('R<sub>3</sub>[x]')}.`
          }
        });
      } else {
        parts = ['dimBase', 'eqs', 'extend', 'coords'];
      }
      return build({ gens: G2, u: uu, parts, field: 'Q' });
    }
    return build({ gens: [[1, 0, -1], [-2, 1, 3], [-8, 4, 12], [0, 1, 1]], u: ['a', 1, 1], parts: ['dimBase', 'eqs', 'param'] });
  }

  global.SubspaceEx = { build, generate, polyAsc };
})(typeof window !== 'undefined' ? window : globalThis);
