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

  function build(d) {
    const n = d.gens[0].length;
    const K = d.field || 'Q';
    const vars = d.vars || G.VARS.slice(0, n);
    const name = d.name || 'F';
    const gens = d.gens.map(v => v.map(x => F(x)));
    const echelon = LA.echelonBasis(gens).map(LA.cleanInts);
    const r = echelon.length;
    const BF = d.basis ? d.basis.map(v => v.map(x => F(x))) : echelon;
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
          { type: 'vecs', key: 'BF', n, maxRows: Math.min(gens.length, n), label: 'Una base:', validate: C.basisOf(gens, { name }) }
        ],
        solutionHTML: `
          <p>Posem els generadors com a <strong>files</strong> d'una matriu i l'esglaonem. Les operacions elementals per files no canvien el subespai generat per les files.</p>
          ${mc(matHTML(gens))}
          ${G.stepsHTML(gens)}
          <p>Forma esglaonada reduïda: ${m(matHTML(Mat.rref(gens)))}. Hi ha ${m(String(r))} files no nul·les, per tant</p>
          <p class="answer">${m('dim ' + name + ' = ' + r)}, &nbsp; base ${m('B<sub>' + name + '</sub> = (' + vecsHTML(BF) + ')')}</p>
          ${d.basis ? '' : '<p class="muted">(Hem multiplicat cada fila no nul·la per un enter per evitar fraccions: un múltiple no nul d\'un vector de la base continua donant una base.)</p>'}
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
      const W = LA.implicitEquations(BF, n);
      statements.push(d.texts && d.texts.eqs || `Doneu un sistema d'equacions lineals homogeni que tingui el subespai ${m(name)} com a conjunt de solucions.`);
      const sysRows = BF.map(b => G.linForm(b, ['a<sub>1</sub>', 'a<sub>2</sub>', 'a<sub>3</sub>', 'a<sub>4</sub>', 'a<sub>5</sub>'].slice(0, n)) + ' = 0');
      parts.push({
        title: 'Equacions implícites',
        fields: [{ type: 'eqs', vars, maxRows: Math.max(1, n - 1), allowEmpty: n === r, label: 'Equacions (una per casella):', validate: C.equationsFor(BF, n) }],
        solutionHTML: `
          <p>Calen ${m('n − dim ' + name + ' = ' + n + ' − ' + r + ' = ' + (n - r))} equacions independents. Busquem equacions ${m(vars.map((v, i) => 'a<sub>' + (i + 1) + '</sub>' + v).join(' + ') + ' = 0')} que s'anul·lin sobre tots els vectors de la base; els coeficients ${m('(a<sub>1</sub>, …, a<sub>' + n + '</sub>)')} han de complir:</p>
          <div class="eqsys">${sysRows.map(s => '<div>' + s + '</div>').join('')}</div>
          <p>Les solucions d'aquest sistema homogeni (base del seu nucli) són ${m(vecsHTML(W))}. Cada una dona una equació:</p>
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
        fields: [{ type: 'vecs', n, maxRows: n - r, allowEmpty: n === r, label: 'Vectors que afegeixes a la teva base de ' + m(name) + ':', validate: C.extensionOf(BF, n, 'BF') }],
        solutionHTML: `
          <p>Necessitem ${m(n + ' − ' + r + ' = ' + (n - r))} vectors més. Provem amb vectors de la base canònica que "omplin" les columnes sense pivot:</p>
          ${mc(matHTML(BF.concat(added)))}
          <p>Aquesta matriu té rang ${m(String(n))} (esglaonant surten ${n} pivots), per tant les files són independents i formen base:</p>
          <p class="answer">${m('(' + vecsHTML(ext.basis) + ')')}</p>
          <div class="note">Qualsevol tria serveix si en total tens ${n} vectors independents. Comprova-ho amb el rang o, si és quadrada, amb el determinant ≠ 0.</div>`
      });
    }

    function coordsPart() {
      const u = d.u.map(x => F(x));
      const c = LA.coords(u, BF);
      statements.push(d.texts && d.texts.coords || `Comproveu que el vector ${m('u = ' + vecHTML(u))} pertany a ${m(name)} i calculeu-ne les coordenades respecte de la base de ${m(name)} que heu trobat a l'apartat (a).`);
      const aug = Array.from({ length: n }, (_, i) => BF.map(b => b[i]).concat([u[i]]));
      parts.push({
        title: 'Pertinença i coordenades',
        fields: [
          G.choiceYesNo(m('u ∈ ' + name + '?'), !!c),
          { type: 'vector', n: r, label: 'Coordenades de ' + m('u') + ' en la teva base de (a):', validate: C.coordsIn(BF, u, 'BF') }
        ],
        solutionHTML: `
          <p>Busquem ${m('λ<sub>1</sub>, …, λ<sub>' + r + '</sub>')} amb ${m('u = ' + BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>v<sub>' + (i + 1) + '</sub>').join(' + '))}: és el sistema amb matriu ampliada (vectors de la base en columnes | u)</p>
          ${mc(matHTML(aug, { augment: r }))}
          ${G.stepsHTML(aug)}
          <p>${c ? 'És compatible' : 'És incompatible'}, per tant ${m('u ' + (c ? '∈' : '∉') + ' ' + name)}.</p>
          ${c ? `<p class="answer">${m('u = ' + c.map((x, i) => fh(x) + '·v<sub>' + (i + 1) + '</sub>').join(' + ').replace(/\+ −/g, '− ') + ' ⇒ (u)<sub>B</sub> = ' + vecHTML(c))}</p>
          <p>Comprovació: ${m(G.comboHTML(c, BF) + ' = ' + vecHTML(u))} ✓</p>` : ''}
          <div class="note">Les coordenades depenen de la base: si a (a) has triat una altra base, et sortiran unes altres coordenades (la correcció automàtica fa servir la teva base).</div>`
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
          ${lines.map(l => mc((l.ca.isOne() ? '' : fh(l.ca)) + 'a ' + (l.cst.n < 0 ? '− ' : '+ ') + fh(l.cst.abs()) + ' = 0')).join('')}
          <p class="answer">${m('a = ' + fh(aVal))}, i el vector és ${m('u = ' + vecHTML(u))}.</p>
          <p>Coordenades: resolem ${m('u = ' + BF.map((_, i) => 'λ<sub>' + (i + 1) + '</sub>v<sub>' + (i + 1) + '</sub>').join(' + '))} amb ${m('v<sub>i</sub>')} la base de (a):</p>
          <p class="answer">${m('(u)<sub>B</sub> = ' + vecHTML(c))}</p>
          <p>Comprovació: ${m(G.comboHTML(c, BF) + ' = ' + vecHTML(u))} ✓</p>`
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

    d.parts.forEach(p => ({ dimBase, eqs, extend, coords: coordsPart, param: paramPart, containing })[p]());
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

  function generate(rng, opts) {
    rng = rng || new global.Rand.RNG();
    opts = opts || {};
    for (let attempt = 0; attempt < 200; attempt++) {
      const n = rng.pick([3, 4, 4]);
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
      const template = opts.template || rng.pick(['2026', '2025', 'mix']);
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
      } else {
        parts = ['dimBase', 'eqs', 'extend', 'coords'];
      }
      return build({ gens: G2, u: uu, parts, field: 'Q' });
    }
    return build({ gens: [[1, 0, -1], [-2, 1, 3], [-8, 4, 12], [0, 1, 1]], u: ['a', 1, 1], parts: ['dimBase', 'eqs', 'param'] });
  }

  global.SubspaceEx = { build, generate };
})(typeof window !== 'undefined' ? window : globalThis);
