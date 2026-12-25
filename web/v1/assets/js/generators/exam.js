/* ============================================================
   Àlgebra · Parcial 2 — Generador de parcials complets
   Estructura dels últims anys: 3 + 3 + 3 punts de problemes
   i 1 punt de teoria (3 afirmacions), 150 minuts.
   ============================================================ */
(function (global) {
  'use strict';

  function generate(rng) {
    rng = rng || new global.Rand.RNG();
    const sub = global.SubspaceEx.generate(rng);
    const lin = global.LinMapEx.generate(rng);
    const diag = global.DiagEx.generate(rng, { template: rng.pick(['2026', '2024', 'param', '2022', '2026', 'param']) });
    const theory = global.TheoryGen.generateSet(3, rng);
    const blocks = [
      { key: 'sub', ex: sub, pts: 3 },
      { key: 'lin', ex: lin, pts: 3 },
      { key: 'diag', ex: diag, pts: 3 }
    ];

    const theoryHTML = theory.map((q, i) => `
      <div class="exam-theory-item" data-theory-index="${i}">
        <div class="exam-theory-head"><span class="q-letter">(${String.fromCharCode(97 + i)})</span> <span>${q.statementHTML}</span></div>
        <div class="tf-actions" data-answer="${q.isTrue}">
          <button type="button" class="btn tiny tf" data-val="true">Certa</button>
          <button type="button" class="btn tiny tf" data-val="false">Falsa</button>
        </div>
        <div class="theory-feedback" hidden></div>
        <div class="theory-explanation" hidden>${q.explanationHTML}</div>
      </div>`).join('');

    return {
      rngSeed: rng.seed,
      blocks,
      theory,
      statementHTML: `
        <div class="exam-paper-head">
          <div class="exam-meta">
            <div><strong>Àlgebra</strong> · Grau en Enginyeria Informàtica</div>
            <div class="muted">Segon parcial</div>
          </div>
          <div class="exam-meta right">
            <div>Curs 2026/2027</div>
            <div class="muted">Durada: 150 minuts · Sense calculadora</div>
          </div>
        </div>
        <div class="exam-title">SEGON PARCIAL</div>
        <div class="exam-sub">Preguntes generades automàticament · mateix patró que els parcials de 2024, 2025 i 2026</div>
        <div class="student-fields">
          <span>Nom i cognoms: ______________________________</span>
          <span>NIU: ____________________</span>
        </div>
        ${blocks.map((b, i) => `
        <section class="exam-exercise">
          <h2>${i + 1}.– <span class="pts">(${b.pts} punts)</span></h2>
          ${b.ex.statementHTML}
          <div class="practice-slot" data-slot="${b.key}"></div>
        </section>`).join('')}
        <section class="exam-exercise">
          <h2>4.– Teoria <span class="pts">(1 punt)</span></h2>
          <p class="muted">Per a cadascuna de les afirmacions següents, determineu si és certa o falsa. Justifiqueu la vostra decisió en cada cas amb un breu argument o bé amb un contraexemple.</p>
          ${theoryHTML}
        </section>
        <p class="exam-foot">Totes les respostes han d'estar degudament justificades. No es pot fer servir calculadora.</p>`,
      solutionHTML: `
        <div class="solution-block exam-solutions">
          <h2>Solucions del parcial</h2>
          ${blocks.map((b, i) => `<section><h3>${i + 1}. ${b.ex.title}</h3>${b.ex.solutionHTML}</section>`).join('')}
          <section>
            <h3>4. Teoria</h3>
            ${theory.map((q, i) => `
              <div class="theory-solution">
                <h4>(${String.fromCharCode(97 + i)}) ${q.isTrue ? 'CERTA' : 'FALSA'}</h4>
                ${q.explanationHTML}
              </div>`).join('')}
          </section>
        </div>`
    };
  }

  // Full de respostes (Practice) a partir d'un exercici construït.
  function spec(ex, opts) {
    opts = opts || {};
    return {
      title: opts.title || 'Resol-ho tu',
      exam: !!opts.exam,
      parts: ex.parts.map((p, i) => Object.assign({ label: '(' + 'abcdefgh'[i] + ')' }, p))
    };
  }

  global.ExamGen = { generate, spec };
})(typeof window !== 'undefined' ? window : globalThis);
