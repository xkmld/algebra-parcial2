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
    const GA = G.gaussInt(A);
    const KH = G.kernelHTML(A, vars, { noChain: true });
    const kerB = KH.basis;
    const r = GA.rank;
    const pivCols = GA.pivots.map(p => p.col);
    const imB = pivCols.map(j => A.map(row => row[j]));
    const cols = Array.from({ length: n }, (_, j) => A.map(row => row[j]));
    const dom = d.domainName || (K + '<sup>' + n + '</sup>');
    const cod = d.codomainName || (K + '<sup>' + mm + '</sup>');
    const coordNote = d.coordNote || '';

    const parts = [], statements = [];
    let chainShown = false;
    const chainOnce = () => {
      if (chainShown) return '';
      chainShown = true;
      return `<p>Esglaonem ${m('A')} per files (les operacions elementals de files no canvien ni el rang ni les solucions de ${m('AX = 0')}):</p>${G.gaussChainHTML(GA)}`;
    };
    const matIntro = `<p>La matriu de ${m('f')} en les bases canòniques té per columnes les imatges ${m('f(e<sub>1</sub>), …, f(e<sub>' + n + '</sub>)')} (o, el que és el mateix, per files els coeficients de cada component):</p>${mc('A = ' + matHTML(A))}`;
    const pivWord = r === 1 ? 'pivot a la columna ' + m(String(pivCols[0] + 1)) : 'pivots a les columnes ' + m(pivCols.map(j => j + 1).join(', '));

    const dimsSol = () => `
      ${matIntro}
      ${chainOnce()}
      <p>Hi ha ${m(String(r))} files no nul·les (${pivWord}), per tant ${m('rang A = ' + r)}.</p>
      <p class="answer">${m('dim Im(f) = rang(A) = ' + r)}, &nbsp; ${m('dim Ker(f) = dim ' + dom + ' − dim Im(f) = ' + n + ' − ' + r + ' = ' + (n - r))}</p>
      <div class="note">Fórmula de les dimensions: ${m('dim E = dim Ker(f) + dim Im(f)')}, amb ${m('E = ' + dom)} l'espai de sortida.</div>`;

    const kerSol = () => {
      const before = chainShown;
      return `
      <p><strong>Nucli:</strong> ${m('Ker(f) = {v ∈ ' + dom + ' : f(v) = 0}')}: són les solucions del sistema homogeni ${m('A·(' + vars.join(', ') + ')<sup>t</sup> = 0')}.${before ? ' Partim de la forma esglaonada d\'abans.' : ''}</p>
      ${chainOnce()}
      ${KH.html}
      <p class="answer">${m('Ker(f) = ' + (kerB.length ? '⟨' + vecsHTML(kerB) + '⟩' : '{0}'))}${kerB.length ? ', base ' + m('(' + vecsHTML(kerB) + ')') + ', ' + m('dim Ker(f) = ' + kerB.length) : ' (base buida, dimensió 0)'}</p>
      ${kerB.length ? `<p class="sol-check">Comprovació: ${kerB.map(k => m('f' + vecHTML(k) + ' = ' + vecHTML(Mat.mulVec(A, k)))).join(', ')} ✓</p>` : ''}`;
    };

    const imSol = () => {
      const before = chainShown;
      return `
      <p><strong>Imatge:</strong> ${m('Im(f) = ⟨f(e<sub>1</sub>), …, f(e<sub>' + n + '</sub>)⟩')}, l'espai generat per les columnes de ${m('A')}.</p>
      ${chainOnce()}
      <p>A l'esglaonada${before ? ' d\'abans' : ''} hi ha ${pivWord}: les <em>mateixes</em> columnes de la matriu original ${m('A')} són linealment independents i generen la imatge (les operacions de files no canvien les relacions entre columnes).</p>
      <p class="answer">${m('Im(f) = ⟨' + vecsHTML(imB) + '⟩')}, base ${m('B′ = (' + vecsHTML(imB) + ')')}, ${m('dim Im(f) = ' + r)}</p>
      ${cols.length > imB.length ? `<p class="muted">Compte: els vectors de la base s'agafen de ${m('A')}, no de l'esglaonada. Alternativa igual de vàlida: esglaonar ${m('A<sup>t</sup>')} (les columnes posades com a files) i quedar-se amb les files no nul·les.</p>` : ''}`;
    };

    // vectors canònics que completen una família fins a una base de K^dim (greedy)
    // (entre totes les tries de vectors canònics, la de |det| més petit: així P⁻¹ no té fraccions si es pot)
    const completeWith = (fam, dim) => {
      const need = dim - fam.length;
      const E = i => Array.from({ length: dim }, (_, j) => F(i === j ? 1 : 0));
      let best = null, bestDet = Infinity;
      const rec = (start, pick) => {
        if (pick.length === need) {
          const all = fam.concat(pick.map(E));
          const dt = Math.abs(Mat.det(all).toNumber());
          if (dt > 0 && dt < bestDet) { bestDet = dt; best = pick.slice(); }
          return;
        }
        for (let i = start; i < dim; i++) { pick.push(i); rec(i + 1, pick); pick.pop(); }
      };
      if (need > 0) rec(0, []);
      return (best || []).map(E);
    };
    const rowsChain = rowsM => G.gaussChainHTML(G.gaussInt(rowsM), { already: 'Ja és esglaonada: es veu directament el rang.' });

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
          { type: 'vecs', key: 'BKer', n, maxRows: Math.max(1, n - 1), allowEmpty: true, label: 'Base del nucli' + coordNote + ':', validate: C.basisOf(kerB.length ? kerB : [Array(n).fill(0)], { name: 'Ker(f)' }) },
          { type: 'vecs', key: 'BIm', n: mm, maxRows: Math.min(n, mm), label: 'Base de la imatge' + coordNote + ':', validate: C.basisOf(imB, { name: 'Im(f)' }) }
        ], solutionHTML: kerSol() + imSol() });
      },
      ker() {
        statements.push(d.texts && d.texts.ker || `Calculeu una base i la dimensió del nucli ${m('Ker(f) ⊆ ' + dom)}.`);
        parts.push({ title: 'Nucli', fields: [
          { type: 'num', label: m('dim Ker(f) ='), answer: n - r },
          { type: 'vecs', key: 'BKer', n, maxRows: Math.max(1, n - 1), allowEmpty: true, label: 'Base de Ker(f):', validate: C.basisOf(kerB.length ? kerB : [Array(n).fill(0)], { name: 'Ker(f)' }) }
        ], solutionHTML: matIntro + kerSol() });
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
          { type: 'vecs', key: 'BKer', n, maxRows: Math.max(1, n - 1), allowEmpty: true, label: 'Base de Ker(f):', validate: C.basisOf(kerB.length ? kerB : [Array(n).fill(0)], { name: 'Ker(f)' }) }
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
          <p>${m('dim ' + cod + ' = ' + mm)} i ${m('dim Im(f) = ' + r)}: calen ${m(mm + ' − ' + r + ' = ' + (mm - r))} ${mm - r === 1 ? 'vector' : 'vectors'} més. Posem els vectors de ${m('B′')} com a files i hi afegim vectors de la base canònica que donin pivot nou:</p>
          ${rowsChain(ext.basis)}
          <p>Surten ${m(String(mm))} files no nul·les: rang ${mm}. Són ${mm} vectors linealment independents en un espai de dimensió ${mm}, per tant formen base.</p>
          <p class="answer">${m('(' + vecsHTML(ext.basis) + ')')} és base de ${m(cod)}.</p>
          <div class="note">Truc: tria els vectors canònics ${m('e<sub>j</sub>')} de les columnes on l'esglaonada de la base <em>no</em> té pivot; així el rang puja segur. Un determinant ${mm}×${mm} ≠ 0 també serveix de comprovació.</div>` });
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
        const canIn = !d.Bin;
        const eb = canIn ? 'e' : 'b';
        const aug = Q.map((row, i) => row.concat(imgs.map(w => w[i])));
        const GQ = G.gaussInt(aug, { augment: n });
        const col0 = { E: GQ.E.map(rw => rw.slice(0, mm).concat([rw[mm]])), cols: mm + 1, augment: 1, pivots: GQ.pivots };
        const bs0 = G.backSub(col0, M.map((_, i) => 'c<sub>' + (i + 1) + '</sub>'));
        const BoutF = Bout.map(v => v.map(x => F(x)));
        parts.push({ title: 'Matriu en altres bases', fields: [{ type: 'matrix', rows: mm, cols: n, answer: M, label: m('M =') }],
          solutionHTML: `
            <p>Per definició, la columna ${m('j')} de ${m('M(' + outName + ' ←<sup>f</sup> ' + inName + ')')} és el vector de coordenades de ${m('f(' + eb + '<sub>j</sub>)')} en la base d'arribada ${m(outName)}. Amb matrius de canvi de base:</p>
            ${mc('M(' + outName + ' ←<sup>f</sup> ' + inName + ') = M(' + outName + ' ← B<sub>can</sub>) · M(B<sub>can</sub> ←<sup>f</sup> B<sub>can</sub>)' + (canIn ? ' = Q<sup>−1</sup>·A' : ' · M(B<sub>can</sub> ← ' + inName + ') = Q<sup>−1</sup>·A·P'))}
            <p>on ${m('Q = M(B<sub>can</sub> ← ' + outName + ') = ' + matHTML(Q))} té per columnes els vectors de ${m(outName)}${canIn ? '' : ' i ' + m('P') + ' els de ' + m(inName)}. No cal calcular ${m('Q<sup>−1</sup>')}: resolem ${m('Q·c = f(' + eb + '<sub>j</sub>)')} per a totes les columnes alhora, amb la matriu ampliada ${m('(Q | f(' + eb + '<sub>1</sub>) … f(' + eb + '<sub>' + n + '</sub>))')}.</p>
            <p>Imatges: ${imgs.map((w, j) => m('f(' + eb + '<sub>' + (j + 1) + '</sub>) = ' + vecHTML(w))).join(', ')}${canIn ? ' (són les columnes de ' + m('A') + ')' : ''}.</p>
            ${G.gaussChainHTML(GQ, { already: m('Q') + ' ja és esglaonada (triangular): resolem directament de baix a dalt.' })}
            <p>Substitució enrere per a la primera columna:</p>
            ${G.backSubLinesHTML(bs0)}
            <p>Igual per a la resta:</p>
            <ul>${imgs.map((w, j) => `<li>${m('f(' + eb + '<sub>' + (j + 1) + '</sub>) = ' + vecHTML(w) + ' = ' + G.comboHTML(M.map(row => row[j]), BoutF))} → coordenades ${m(vecHTML(M.map(row => row[j])))}</li>`).join('')}</ul>
            <p class="answer">${m('M(' + outName + ' ←<sup>f</sup> ' + inName + ') = ' + matHTML(M))}</p>
            <p class="sol-check">Comprovació: ${m('Q·M = A' + (canIn ? '' : '·P'))} ✓</p>` });
      },
      extendKer() {
        const ext = kerB.concat(completeWith(kerB, n));
        statements.push(d.texts && d.texts.extendKer || `Amplieu la base del nucli que heu trobat a una base ${m('B')} de ${m(dom)}.`);
        parts.push({ title: 'Ampliar la base del nucli', fields: [
          { type: 'vecs', key: 'KerExt', n, maxRows: Math.max(1, n - kerB.length), allowEmpty: kerB.length === n, label: 'Vectors que afegeixes a la teva base de Ker(f):', validate: C.extensionOf(kerB, n, 'BKer') }
        ], solutionHTML: `
          <p>${m('dim Ker(f) = ' + kerB.length)}: calen ${m(n + ' − ' + kerB.length + ' = ' + (n - kerB.length))} vectors més. Posem la base del nucli en files i hi afegim vectors canònics que facin pujar el rang:</p>
          ${rowsChain(ext)}
          <p>Rang ${n}: són ${n} vectors independents de ${m(dom)}, per tant base.</p>
          <p class="answer">${m('B = (' + vecsHTML(ext) + ')')}</p>` });
      },
      kerInG() {
        const Gg = d.G.map(v => v.map(x => F(x)));
        const dG = LA.rank(Gg);
        const GB = G.gaussInt(Gg);
        const ext = kerB.slice();
        Gg.forEach(g => { if (ext.length < dG && LA.rank(ext.concat([g])) > LA.rank(ext)) ext.push(g); });
        const added = ext.slice(kerB.length);
        const gName = d.GName || 'G';
        statements.push(d.texts && d.texts.kerInG || `Comproveu que ${m('Ker(f)')} és un subespai de ${m(gName + ' = ⟨' + vecsHTML(Gg) + '⟩')} i amplieu la base de ${m('Ker(f)')} a una base de ${m(gName)}.`);
        const GgN = Gg.map(C.nv);
        parts.push({ title: 'Ker(f) ⊂ ' + gName + ' i ampliar', fields: [
          { type: 'vecs', n, maxRows: Math.max(1, dG - kerB.length), label: 'Vectors de ' + gName + ' que afegeixes a la teva base de Ker(f):', validate: (rows, ctx) => {
            const B = ctx && ctx.values.BKer ? ctx.values.BKer : kerB.map(C.nv);
            if (rows.some(x => !C.inSpan(x, GgN))) return { ok: false, msg: 'Algun dels vectors que afegeixes no és de ' + gName + '.' };
            const all = B.concat(rows);
            if (all.length !== dG) return { ok: false, msg: 'En total han de ser dim ' + gName + ' = ' + dG + ' vectors; en tens ' + all.length + '.' };
            if (C.rankNum(all) < dG) return { ok: false, msg: 'La família no és linealment independent.' };
            return null;
          } }
        ], solutionHTML: `
          <p><strong>Dimensió de ${m(gName)}:</strong> esglaonem els generadors en files.</p>
          ${G.gaussChainHTML(GB, { already: 'Ja és esglaonada.' })}
          <p>${m('dim ' + gName + ' = ' + dG)}.</p>
          <p><strong>${m('Ker(f) ⊂ ' + gName)}:</strong> n'hi ha prou de veure que cada vector de la base del nucli és de ${m(gName)}, és a dir, que afegir-lo als generadors no augmenta el rang: ${kerB.map(k => m('rang(' + gName + ' ∪ {' + vecHTML(k) + '}) = ' + LA.rank(Gg.concat([k])))).join(', ')} ${m('= dim ' + gName)} ✓.</p>
          <p><strong>Ampliar:</strong> calen ${m(dG + ' − ' + kerB.length + ' = ' + (dG - kerB.length))} ${dG - kerB.length === 1 ? 'vector' : 'vectors'} de ${m(gName)} independents amb la base del nucli. Provem amb els generadors de ${m(gName)}:</p>
          ${rowsChain(ext)}
          <p class="answer">${m('B<sub>' + gName + '</sub> = (' + vecsHTML(ext) + ')')} és base de ${m(gName)} (afegim ${m(vecsHTML(added))}).</p>` });
      },
      kerPlusIm() {
        const U = kerB.concat(imB);
        const GU = U.length ? G.gaussInt(U) : null;
        const sumB = GU ? GU.E.filter(rw => rw.some(x => !x.isZero())).map(LA.cleanInts) : [];
        const ds = sumB.length;
        const dInt = kerB.length + r - ds;
        statements.push(d.texts && d.texts.kerPlusIm || `Calculeu la dimensió i una base de ${m('Ker(f) + Im(f)')}. És ${m('Ker(f) ∩ Im(f) = {0}')}?`);
        parts.push({ title: 'Ker(f) + Im(f)', fields: [
          { type: 'num', label: m('dim (Ker f + Im f) ='), answer: ds },
          { type: 'vecs', n, maxRows: n, allowEmpty: !ds, label: 'Base de Ker(f) + Im(f):', validate: C.basisOf(sumB.length ? sumB : [Array(n).fill(0)], { name: 'Ker(f) + Im(f)' }) },
          G.choiceYesNo(m('Ker(f) ∩ Im(f) = {0}?'), dInt === 0)
        ], solutionHTML: `
          <p>La suma ${m('Ker(f) + Im(f)')} està generada per la unió de les dues bases. Les posem en files i esglaonem:</p>
          ${GU ? G.gaussChainHTML(GU, { already: 'Ja és esglaonada.' }) : ''}
          <p class="answer">${m('dim(Ker f + Im f) = ' + ds)}, base ${m('(' + vecsHTML(sumB) + ')')}</p>
          <p>Fórmula de Grassmann: ${m('dim(Ker f ∩ Im f) = dim Ker f + dim Im f − dim(Ker f + Im f) = ' + kerB.length + ' + ' + r + ' − ' + ds + ' = ' + dInt)}${dInt === 0 ? ': la intersecció és ' + m('{0}') + ' i la suma és directa' : ': la intersecció <strong>no</strong> és ' + m('{0}')}.</p>` });
      },
      matSameBasis() {
        const Bv = d.B ? d.B.map(v => v.map(x => F(x))) : kerB.concat(completeWith(kerB, n));
        const Pm = LA.transposeVecs(Bv);
        const M = LA.matrixInBases(A, Bv, Bv);
        const imgs = Bv.map(b => Mat.mulVec(A, b));
        statements.push(d.texts && d.texts.matSameBasis || `Calculeu la matriu ${m('M(B ←<sup>f</sup> B)')} de ${m('f')} en la base ${m('B')} ${d.B ? m('= (' + vecsHTML(Bv) + ')') : 'de l\'apartat anterior'}.`);
        const nK = d.B ? 0 : kerB.length;
        parts.push({ title: 'Matriu en la base B', fields: [
          { type: 'vmatrix', rows: n, cols: n, label: m('M(B ←<sup>f</sup> B) ='), validate: (X, ctx) => {
            const B = (!d.B && ctx && ctx.values.BKer && ctx.values.KerExt) ? ctx.values.BKer.concat(ctx.values.KerExt) : Bv.map(C.nv);
            if (B.length !== n || C.rankNum(B) < n) return { ok: false, msg: 'Primer cal una base B vàlida a l\'apartat anterior.' };
            // A·b_j = Σ_i X_ij b_i
            for (let j = 0; j < n; j++) {
              const Ab = C.mulVec(A, B[j]);
              for (let t = 0; t < n; t++) {
                const s = B.reduce((acc, b, i) => acc + X[i][j] * b[t], 0);
                if (Math.abs(s - Ab[t]) > 1e-6 * Math.max(1, Math.abs(Ab[t]))) return { ok: false, msg: 'La columna ' + (j + 1) + ' no són les coordenades de f(b' + (j + 1) + ') en la base B' + (ctx && ctx.values.BKer ? ' (la teva)' : '') + '.' };
              }
            }
            return null;
          } }
        ], solutionHTML: `
          <p>La columna ${m('j')} és ${m('(f(b<sub>j</sub>))<sub>B</sub>')}. ${nK === 1 ? `El primer vector de ${m('B')} és del nucli: ${m('f(b<sub>1</sub>) = 0')}, i per tant la primera columna és <strong>zero</strong> sense calcular res.` : nK ? `Els ${nK} primers vectors de ${m('B')} són del nucli: ${m('f(b<sub>j</sub>) = 0')}, i per tant les ${nK} primeres columnes són <strong>zero</strong> sense calcular res.` : ''}</p>
          ${mc('M(B ←<sup>f</sup> B) = M(B ← B<sub>can</sub>)·A·M(B<sub>can</sub> ← B) = P<sup>−1</sup>AP, &nbsp; P = ' + matHTML(Pm))}
          <ul>${imgs.map((w, j) => `<li>${m('f(b<sub>' + (j + 1) + '</sub>) = ' + vecHTML(w) + (j < nK ? '' : ' = ' + G.comboHTML(M.map(row => row[j]), Bv)))} → ${m(vecHTML(M.map(row => row[j])))}</li>`).join('')}</ul>
          <p class="muted">Cada combinació surt de resoldre ${m('P·c = f(b<sub>j</sub>)')} (Gauss amb la matriu ampliada ${m('(P | f(b<sub>j</sub>))')}).</p>
          <p class="answer">${m('M(B ←<sup>f</sup> B) = ' + matHTML(M))}</p>
          <p class="sol-check">Comprovació: ${m('P·M = A·P')} ✓</p>` });
      },
      inIm() {
        const w = d.inIm.map(x => F(x));
        const S = G.solveHTML(A, w, vars);
        const inside = LA.rank(imB.concat([w])) === r;
        statements.push(d.texts && d.texts.inIm || `Pertany el vector ${m(vecHTML(w))} a ${m('Im(f)')}?`);
        parts.push({ title: 'Vector a la imatge?', fields: [G.choiceYesNo(m(vecHTML(w) + ' ∈ Im(f)?'), inside)], solutionHTML: `
          <p>${m(vecHTML(w) + ' ∈ Im(f)')} si i només si existeix ${m('v')} amb ${m('f(v) = ' + vecHTML(w))}, és a dir, si el sistema ${m('AX = ' + vecHTML(w) + '<sup>t</sup>')} és compatible:</p>
          ${S.html.replace(/<p>Substitució enrere:<\/p>[\s\S]*$/, '')}
          <p class="answer">${inside ? 'Compatible: ' + m(vecHTML(w) + ' ∈ Im(f)') : 'Hi ha una fila ' + m('(0 … 0 | c)') + ' amb ' + m('c ≠ 0') + ': incompatible, ' + m(vecHTML(w) + ' ∉ Im(f)')}.</p>
          <div class="note">Alternativa: ${m(vecHTML(w) + ' ∈ Im(f) ⇔ rang(B′ ∪ {w}) = rang B′ = ' + r)}, o bé substituir-lo a les equacions implícites de la imatge.</div>` });
      },
      SinterIm() {
        const Sv = d.S.map(v => v.map(x => F(x)));
        const dS = LA.rank(Sv);
        const U = imB.concat(Sv);
        const GU = G.gaussInt(U);
        const dSum = GU.rank;
        const zero = dSum === r + dS;
        statements.push(d.texts && d.texts.SinterIm || `Sigui ${m('S = ⟨' + vecsHTML(Sv) + '⟩')}. És ${m('S ∩ Im(f) = {0}')}?`);
        parts.push({ title: 'S ∩ Im(f)', fields: [G.choiceYesNo(m('S ∩ Im(f) = {0}?'), zero)], solutionHTML: `
          <p>Per Grassmann, ${m('dim(S ∩ Im f) = dim S + dim Im f − dim(S + Im f)')}. La suma la generen la base de ${m('Im(f)')} i els generadors de ${m('S')}:</p>
          ${G.gaussChainHTML(GU, { already: 'Ja és esglaonada.' })}
          <p>${m('dim(S + Im f) = ' + dSum)}, ${m('dim S = ' + dS)}, ${m('dim Im f = ' + r)} ⇒ ${m('dim(S ∩ Im f) = ' + dS + ' + ' + r + ' − ' + dSum + ' = ' + (dS + r - dSum))}.</p>
          <p class="answer">${zero ? m('S ∩ Im(f) = {0}') + ' (la suma és directa)' : m('S ∩ Im(f) ≠ {0}')}</p>` });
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
    // (Barrejat: mateixa llista que quan es van crear els primers codis, perquè els codis A-X desats
    // continuïn donant el mateix exercici. Els models antics 2021, 2016 i 2014 es trien a part.)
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
      else if (tpl === '2021') { n = 4; mm = 3; r = 2; }
      else if (tpl === '2014' || tpl === '2016') { n = 4; mm = 4; r = rng.pick([2, 2, 3]); }
      else { n = rng.pick([3, 4]); mm = 3; r = 2; }
      if (rng.chance(0.25) && ['2026', '2024'].includes(tpl)) r = Math.min(n, mm) - (rng.chance(0.5) ? 0 : 1);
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
      if (tpl === '2021') {
        // G ⊃ Ker(f): 3 generadors = combinacions enteres (matriu unimodular) de k1, k2 i un w ∉ Ker
        const w = Array.from({ length: 4 }, () => rng.int(-1, 1));
        const kb = k.map(v => v.map(x => x.toNumber()));
        if (LA.rank(k.concat([w.map(x => F(x))])) !== 3) continue;
        const T = rng.pick([[[1, 0, 1], [0, 1, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 0], [1, 0, 1]], [[1, 0, 0], [1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 0, 1], [1, 1, 1]], [[1, -1, 0], [0, 1, 1], [1, 0, 1]]]);
        const base3 = [kb[0], kb[1], w];
        const Gg = T.map(t => base3[0].map((_, j) => t[0] * base3[0][j] + t[1] * base3[1][j] + t[2] * base3[2][j]));
        if (Gg.flat().some(x => Math.abs(x) > 7) || Gg.some(g => g.every(x => x === 0))) continue;
        if (Gg.some(g => kb.some(kv => LA.rank([g, kv].map(v => v.map(x => F(x)))) === 1))) continue;
        return build({ A, parts: ['dimsBases', 'injexh', 'kerInG'], G: Gg });
      }
      if (tpl === '2014') {
        return build({ A, parts: ['dimsBases', 'injexh', 'kerPlusIm', 'extendKer', 'matSameBasis'] });
      }
      if (tpl === '2016') {
        const imBn = Mat.rrefSteps(A.map(row => row.map(x => F(x)))).pivots.map(j => A.map(row => row[j]));
        const inside = rng.chance(0.5);
        let wv;
        if (inside) { const c = [rng.nonZero(-2, 2), rng.int(-2, 2)]; wv = imBn[0].map((_, i) => c[0] * imBn[0][i] + c[1] * imBn[1][i]); }
        else wv = Array.from({ length: 4 }, () => rng.int(-3, 3));
        if (wv.every(x => x === 0) || wv.some(x => Math.abs(x) > 12)) continue;
        if (!inside && LA.rank(imBn.concat([wv]).map(v => v.map(x => F(x)))) === LA.rank(imBn.map(v => v.map(x => F(x))))) continue;
        const S = [Array.from({ length: 4 }, () => rng.int(-3, 3)), Array.from({ length: 4 }, () => rng.int(-1, 1))];
        if (LA.rank(S.map(v => v.map(x => F(x)))) < 2) continue;
        return build({ A, parts: ['bases', 'injexh', 'inIm', 'SinterIm'], inIm: wv, S });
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
