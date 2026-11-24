// Uitvoeren met: node app/tests/puzzles.test.js
const assert = require('assert');
const { generate, figSvg, CATEGORIES, N } = require('../puzzles.js');

const RUNS = 3000;
const changingCounts = { easy: new Set(), medium: new Set(), hard: new Set() };

for (const level of ['easy', 'medium', 'hard']) {
  for (let n = 0; n < RUNS; n++) {
    const q = generate(level);
    const keys = q.rules.map(r => r.key);
    const id = f => keys.map(k => String(f[k])).join('|');

    assert.strictEqual(q.series.length, N);
    assert.strictEqual(q.options.length, 4, `${level}: 4 opties verwacht`);
    assert.strictEqual(new Set(q.options.map(id)).size, 4, `${level}: opties moeten verschillen`);
    assert.strictEqual(id(q.options[q.correct]), id(q.answer));
    assert.notStrictEqual(id(q.answer), id(q.series[N - 1]), 'antwoord mag niet gelijk zijn aan de laatste figuur');

    q.options.forEach((o, i) => {
      if (i === q.correct) assert.deepStrictEqual(q.violations[i], []);
      else assert.ok(q.violations[i].length >= 1, 'foute optie moet een regel schenden');
    });

    const eliminated = q.elimination.flatMap(s => s.options).sort();
    const wrong = [0, 1, 2, 3].filter(i => i !== q.correct);
    assert.deepStrictEqual(eliminated, wrong, 'strategie moet alle foute opties schrappen');

    for (const f of [...q.series, ...q.options]) {
      if ('pos' in f) assert.ok(f.pos >= 0 && f.pos < 8);
      if ('rot' in f) assert.ok(f.rot >= 0 && f.rot < 360 && f.rot % 45 === 0);
      if ('count' in f) assert.ok(f.count >= 1 && f.count <= 9, `aantal ${f.count} buiten bereik`);
      if ('lines' in f) assert.ok(f.lines >= 0 && f.lines <= 4, `lijnen ${f.lines} buiten bereik`);
      if ('size' in f) assert.ok(f.size >= 0 && f.size <= 4, `grootte ${f.size} buiten bereik`);
      assert.ok(figSvg(f).includes('<svg'));
    }

    q.rules.forEach(r => {
      assert.ok(CATEGORIES.includes(r.cat));
      for (const lang of ['nl', 'fr']) assert.ok(r.text[lang].length > 10 && !/undefined|NaN/.test(r.text[lang]), `${lang}: ${r.text[lang]}`);
    });
    changingCounts[level].add(q.rules.filter(r => r.changing).length);
  }
}

assert.deepStrictEqual([...changingCounts.easy], [2]);
assert.deepStrictEqual([...changingCounts.medium], [3]);
assert.deepStrictEqual([...changingCounts.hard].sort(), [3, 4]);
console.log(`OK: ${RUNS * 3} vragen gecontroleerd`);
