// Uitvoeren met: node app/tests/domino.test.js
const assert = require('assert');
const { generate, draw, dominoSvg, key, CATEGORIES } = require('../domino.js');

const RUNS = 500;
for (const level of ['easy', 'medium', 'hard']) {
  const t0 = Date.now();
  for (let n = 0; n < RUNS; n++) {
    const q = generate(level);

    assert.strictEqual(q.rows.length, 3);
    assert.strictEqual(q.options.length, 4);
    assert.strictEqual(new Set(q.options.map(key)).size, 4, `${level}: opties moeten verschillen`);
    assert.strictEqual(key(q.options[q.correct]), key(q.answer));
    assert.notStrictEqual(key(q.answer), key(q.question.base), 'antwoord moet verschillen van de basis');

    // Geen dubbele stenen, nooit twee lege helften, en elk aantal ogen in de vraag komt in een voorbeeld voor.
    const dominoes = [...q.rows.map(r => r.domino), q.question.domino];
    for (const d of dominoes) {
      assert.notStrictEqual(d.top, d.bottom, 'dubbele steen');
      assert.ok(d.top >= 0 && d.top <= 6 && d.bottom >= 0 && d.bottom <= 6);
    }
    const seen = new Set(q.rows.flatMap(r => [r.domino.top, r.domino.bottom]));
    for (const p of [q.question.domino.top, q.question.domino.bottom]) if (p) assert.ok(seen.has(p), `ogen ${p} niet in voorbeelden`);
    for (const r of q.rows) assert.notStrictEqual(key(r.base), key(r.end), 'voorbeeld zonder zichtbare verandering');
    if (level === 'easy') for (const r of q.rows) assert.ok(!r.domino.top || !r.domino.bottom, 'makkelijk: één lege helft per voorbeeld');
    if (level === 'hard') for (const d of dominoes) assert.ok(d.top && d.bottom, 'moeilijk: geen lege helften');

    q.options.forEach((_, i) => {
      if (i === q.correct) assert.deepStrictEqual(q.violations[i], []);
      else assert.ok(q.violations[i].length >= 1 && q.violations[i].every(ri => ri < q.rules.length));
    });
    assert.deepStrictEqual(q.elimination.flatMap(s => s.options).sort(), [0, 1, 2, 3].filter(i => i !== q.correct));

    q.rules.forEach(r => {
      assert.ok(CATEGORIES.includes(r.cat));
      for (const lang of ['nl', 'fr']) assert.ok(r.text[lang].length > 10 && !/undefined|NaN|\[object/.test(r.text[lang]), `${lang}: ${r.text[lang]}`);
    });
    for (const f of q.options) assert.ok(draw(f).includes('<svg'));
    for (const d of dominoes) assert.ok(dominoSvg(d).includes('<svg'));
  }
  const ms = (Date.now() - t0) / RUNS;
  assert.ok(ms < 50, `${level}: te traag (${ms.toFixed(1)} ms per vraag)`);
  console.log(`domino/${level}: ${RUNS} vragen OK, ${ms.toFixed(1)} ms per vraag`);
}
