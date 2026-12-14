// Uitvoeren met: node app/tests/knoppen.test.js
const assert = require('assert');
const { generate, draw, keyOf, CATEGORIES } = require('../knoppen.js');

const RUNS = 400;
for (const kind of ['buttons', 'letters', 'dice']) {
  for (const level of ['easy', 'medium', 'hard']) {
    const t0 = Date.now();
    for (let n = 0; n < RUNS; n++) {
      const q = generate(kind, level);
      const key = f => keyOf(kind, f);

      assert.strictEqual(q.rows.length, 3);
      assert.strictEqual(q.options.length, 4);
      assert.strictEqual(new Set(q.options.map(key)).size, 4, `${kind}/${level}: opties moeten verschillen`);
      if (kind === 'buttons') {
        // Twee opties die alleen verschillen in een dikke rand op een zwarte figuur zien er hetzelfde uit.
        const visible = f => JSON.stringify({ ...f, thick: f.fill === 'zwart' ? false : f.thick });
        assert.strictEqual(new Set(q.options.map(visible)).size, 4, 'twee opties zien er hetzelfde uit');
        for (const r of q.rows) assert.notStrictEqual(visible(r.base), visible(r.end), 'voorbeeld zonder zichtbare verandering');
      }
      assert.strictEqual(key(q.options[q.correct]), key(q.answer));
      assert.notStrictEqual(key(q.answer), key(q.question.base), 'antwoord moet verschillen van de basis');

      if (kind === 'dice') {
        // 1 tot 3 verschillende dobbelstenen (1–6 ogen) per rij; elke figuur telt 1 tot 3 vormen.
        for (const r of q.rows) assert.notStrictEqual(key(r.base), key(r.end), 'voorbeeld zonder zichtbare verandering');
        for (const r of [...q.rows, q.question]) {
          assert.ok(r.dice.length >= 1 && r.dice.length <= 3, 'aantal dobbelstenen');
          assert.strictEqual(new Set(r.dice).size, r.dice.length, 'dubbele dobbelsteen in één rij');
          assert.deepStrictEqual([...r.dice].sort(), r.buttons.map(b => b + 1).sort(), 'ogen horen bij de bewerkingen');
          assert.ok(r.base.length >= 1 && r.base.length <= 3, 'aantal vormen');
        }
      }

      // Elke ingedrukte knop in de vraag komt in minstens één voorbeeld voor.
      for (const b of q.question.buttons) assert.ok(q.rows.some(r => r.buttons.includes(b)), 'knop niet te leren uit voorbeelden');

      q.options.forEach((_, i) => {
        if (i === q.correct) assert.deepStrictEqual(q.violations[i], []);
        else assert.ok(q.violations[i].length >= 1 && q.violations[i].every(ri => ri < q.rules.length));
      });
      const eliminated = q.elimination.flatMap(s => s.options).sort();
      assert.deepStrictEqual(eliminated, [0, 1, 2, 3].filter(i => i !== q.correct));

      q.rules.forEach(r => {
        assert.ok(CATEGORIES.includes(r.cat));
        for (const lang of ['nl', 'fr']) assert.ok(r.text[lang].length > 10 && !/undefined|NaN|\[object/.test(r.text[lang]), `${lang}: ${r.text[lang]}`);
      });
      for (const f of [...q.options, ...q.rows.flatMap(r => [r.base, r.end])]) {
        assert.ok(draw(kind, f, 60).length > 10);
        if (kind === 'letters') assert.match(f, /^[A-Z]+$/, `ongeldige letters ${f}`);
      }
    }
    const ms = (Date.now() - t0) / RUNS;
    assert.ok(ms < 50, `${kind}/${level}: te traag (${ms.toFixed(1)} ms per vraag)`);
    console.log(`${kind}/${level}: ${RUNS} vragen OK, ${ms.toFixed(1)} ms per vraag`);
  }
}
