// Generator voor dominovragen (oudere Selor-variant, vooral niveau A volgens kandidaten op fora).
// Een figuur bestaat uit een grote vorm met een kleine vorm erin. Tussen basis en eind staat een
// domino: de ene helft werkt op de grote figuur, de andere op de kleine. Welke helft op welke
// figuur werkt, moet je zelf afleiden. Elk aantal ogen staat voor één vaste bewerking; een lege
// helft doet niets. Elke vraag wordt gecontroleerd: alle verklaringen die met de voorbeelden
// kloppen, moeten hetzelfde antwoord geven.
(function (root) {
  'use strict';

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const list = (items, and) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`);

  const SHAPES = ['cirkel', 'vierkant', 'driehoek'];
  const SHAPE_NL = { cirkel: 'een cirkel', vierkant: 'een vierkant', driehoek: 'een driehoek' };
  const SHAPE_FR = { cirkel: 'un cercle', vierkant: 'un carré', driehoek: 'un triangle' };
  const LINES = ['v', 'h', 'd'];
  const LINE_NL = { v: 'verticale', h: 'horizontale', d: 'schuine' };
  const LINE_FR = { v: 'verticale', h: 'horizontale', d: 'oblique' };
  const toggle = (arr, x) => (arr.includes(x) ? arr.filter(y => y !== x) : [...arr, x].sort());

  // Bewerkingen op één figuur (groot of klein).
  const OPS = [
    {
      id: 'kleur', group: 'kleur', apply: f => ({ ...f, fill: !f.fill }),
      desc: { nl: 'wisselt de <b>kleur</b> van de figuur (wit ↔ gekleurd)', fr: 'change la <b>couleur</b> de la figure (blanc ↔ coloré)' },
    },
    ...SHAPES.map(s => ({
      id: `vorm-${s}`, group: 'vorm', apply: f => ({ ...f, shape: s }),
      desc: { nl: `maakt van de figuur <b>${SHAPE_NL[s]}</b>`, fr: `transforme la figure en <b>${SHAPE_FR[s]}</b>` },
    })),
    ...LINES.map(l => ({
      id: `lijn-${l}`, group: 'lijn', apply: f => ({ ...f, lines: toggle(f.lines, l) }),
      desc: {
        nl: `voegt een <b>${LINE_NL[l]} lijn</b> toe aan de figuur, of haalt ze weg als ze er al staat`,
        fr: `ajoute une <b>ligne ${LINE_FR[l]}</b> à la figure, ou l’enlève si elle y est déjà`,
      },
    })),
  ];

  const PARTS = ['outer', 'inner'];
  const PART_NL = { outer: 'grote', inner: 'kleine' };
  const PART_FR = { outer: 'grande', inner: 'petite' };
  const other = part => (part === 'outer' ? 'inner' : 'outer');

  const partKey = p => `${p.shape}/${p.fill ? 1 : 0}/${p.lines.join('')}`;
  const key = f => `${partKey(f.outer)}|${partKey(f.inner)}`;

  function randomPart() {
    return { shape: pick(SHAPES), fill: Math.random() < 0.3, lines: Math.random() < 0.15 ? [pick(LINES)] : [] };
  }
  const randomFigure = () => ({ outer: randomPart(), inner: randomPart() });

  // Pas een domino toe. topPart = de figuur waarop de bovenste helft werkt; ops[n] = bewerking van n ogen.
  function applyDomino(fig, domino, topPart, ops) {
    const out = { outer: fig.outer, inner: fig.inner };
    if (domino.top) out[topPart] = ops[domino.top].apply(out[topPart]);
    if (domino.bottom) out[other(topPart)] = ops[domino.bottom].apply(out[other(topPart)]);
    return out;
  }

  // ---------- Controle op één oplossing ----------

  function isUnique(rows, question, answer) {
    const pips = [...new Set(rows.flatMap(r => [r.domino.top, r.domino.bottom]).filter(Boolean))];
    const targets = rows.map(r => key(r.end));
    const answers = new Set();
    let nodes = 0;
    for (const topPart of PARTS) {
      const assign = {};
      const used = new Set();
      const rowOk = (r, i) => {
        const needed = [r.domino.top, r.domino.bottom].filter(Boolean);
        return !needed.every(p => assign[p]) || key(applyDomino(r.base, r.domino, topPart, assign)) === targets[i];
      };
      (function search(k) {
        if (answers.size > 1 || ++nodes > 100000) return;
        if (k === pips.length) {
          answers.add(key(applyDomino(question.base, question.domino, topPart, assign)));
          return;
        }
        for (const op of OPS) {
          if (used.has(op.id)) continue;
          assign[pips[k]] = op; used.add(op.id);
          if (rows.every(rowOk)) search(k + 1);
          delete assign[pips[k]]; used.delete(op.id);
        }
      })(0);
    }
    return nodes <= 100000 && answers.size === 1 && answers.has(key(answer));
  }

  // ---------- Generator ----------

  function randomDomino(allowBlank) {
    const top = Math.floor(Math.random() * 7);
    let bottom = Math.floor(Math.random() * 7);
    while (bottom === top) bottom = Math.floor(Math.random() * 7); // geen dubbele stenen
    if (!allowBlank && (top === 0 || bottom === 0)) return null;
    return { top, bottom };
  }

  function attempt(level) {
    const ops = Object.fromEntries(shuffle(OPS).slice(0, 6).map((op, i) => [i + 1, op]));
    const topPart = pick(PARTS);
    const visible = (fig, domino) => {
      // Elke niet-lege helft moet zichtbaar iets veranderen.
      const check = (n, part) => !n || partKey(ops[n].apply(fig[part])) !== partKey(fig[part]);
      return check(domino.top, topPart) && check(domino.bottom, other(topPart));
    };

    // Makkelijk: voorbeelden met één lege helft. Moeilijk: geen lege helften.
    const blanks = { easy: true, medium: Math.random() < 0.5, hard: false }[level];
    const rows = [];
    for (let i = 0; i < 3; i++) {
      let domino = randomDomino(true);
      if (level === 'easy' && domino.top && domino.bottom) domino = pick([{ top: domino.top, bottom: 0 }, { top: 0, bottom: domino.bottom }]);
      if (!blanks && (!domino.top || !domino.bottom)) return null;
      if (!domino.top && !domino.bottom) return null;
      const base = randomFigure();
      if (!visible(base, domino)) return null;
      rows.push({ base, domino, end: applyDomino(base, domino, topPart, ops) });
    }

    const seenPips = new Set(rows.flatMap(r => [r.domino.top, r.domino.bottom]).filter(Boolean));
    const qDomino = randomDomino(level !== 'hard');
    if (!qDomino || (!qDomino.top && !qDomino.bottom)) return null;
    if ([qDomino.top, qDomino.bottom].some(n => n && !seenPips.has(n))) return null;
    if (rows.some(r => r.domino.top === qDomino.top && r.domino.bottom === qDomino.bottom)) return null;
    const question = { base: randomFigure(), domino: qDomino };
    if (!visible(question.base, qDomino)) return null;
    const answer = applyDomino(question.base, qDomino, topPart, ops);
    if (!isUnique(rows, question, answer)) return null;

    // Uitlegpunten: eerst welke helft op welke figuur werkt, dan elk aantal ogen in de vraag.
    const halves = [['top', topPart], ['bottom', other(topPart)]].filter(([h]) => question.domino[h]);
    const rowsWith = n => rows.map((r, i) => (r.domino.top === n || r.domino.bottom === n ? i + 1 : 0)).filter(Boolean);
    const rules = [{
      key: 'helften', cat: CAT, changing: true,
      text: {
        nl: `De <b>bovenste helft</b> van de domino werkt op de <b>${PART_NL[topPart]} figuur</b>, de onderste helft op de ${PART_NL[other(topPart)]}.`,
        fr: `La <b>moitié supérieure</b> du domino agit sur la <b>${PART_FR[topPart]} figure</b>, la moitié inférieure sur la ${PART_FR[other(topPart)]}.`,
      },
    }];
    const ruleOf = {};
    for (const [half] of halves) {
      const n = question.domino[half];
      const nums = rowsWith(n).map(String);
      ruleOf[half] = rules.length;
      rules.push({
        key: `ogen-${n}`, cat: CAT, changing: true,
        text: {
          nl: `<b>${n} ${n === 1 ? 'oog' : 'ogen'}</b> ${ops[n].desc.nl}. Dat zie je in voorbeeld ${list(nums, 'en')}.`,
          fr: `<b>${n} point${n === 1 ? '' : 's'}</b> : ${ops[n].desc.fr}. On le voit dans ${nums.length > 1 ? 'les exemples' : 'l’exemple'} ${list(nums, 'et')}.`,
        },
      });
    }
    const blankHalf = ['top', 'bottom'].find(h => !question.domino[h]);
    if (blankHalf) {
      rules.push({ key: 'leeg', cat: CAT, changing: false, text: { nl: 'Een <b>lege helft</b> doet niets.', fr: 'Une <b>moitié vide</b> ne fait rien.' } });
    }

    // Afleiders: helften omgewisseld, een helft vergeten, of een verwante maar foute bewerking.
    const candidates = { swap: [], mis: [], alt: [] };
    const swapped = applyDomino(question.base, qDomino, other(topPart), ops);
    candidates.swap.push({ f: swapped, v: [0] });
    for (const [half, part] of halves) {
      const n = question.domino[half];
      const rest = { ...qDomino, [half]: 0 };
      candidates.mis.push({ f: applyDomino(question.base, rest, topPart, ops), v: [ruleOf[half]] });
      for (const alt of OPS.filter(o => o.group === ops[n].group && o.id !== ops[n].id)) {
        const f = applyDomino(question.base, rest, topPart, ops);
        candidates.alt.push({ f: { ...f, [part]: alt.apply(f[part]) }, v: [ruleOf[half]] });
      }
    }
    Object.keys(candidates).forEach(t => { candidates[t] = shuffle(candidates[t]); });
    const seen = new Set([key(answer)]);
    const picked = [];
    const types = shuffle(Object.keys(candidates));
    for (let round = 0; picked.length < 3 && round < 10; round++) {
      for (const t of types) {
        const c = candidates[t].shift();
        if (c && picked.length < 3 && !seen.has(key(c.f))) { seen.add(key(c.f)); picked.push(c); }
      }
    }
    if (picked.length < 3) return null;

    const options = shuffle([{ f: answer, v: [] }, ...picked]);
    const violations = options.map(o => o.v);
    const elimination = [];
    const gone = new Set();
    rules.forEach((_, ri) => {
      const hit = options.map((_, oi) => oi).filter(oi => !gone.has(oi) && violations[oi].includes(ri));
      hit.forEach(oi => gone.add(oi));
      if (hit.length) elimination.push({ rule: ri, options: hit });
    });

    return {
      kind: 'dominoes',
      level,
      rows,
      question,
      answer,
      options: options.map(o => o.f),
      correct: options.findIndex(o => o.v.length === 0),
      rules,
      violations,
      elimination,
    };
  }

  const CAT = 'Domino’s';

  function generate(level = 'medium') {
    for (let i = 0; i < 3000; i++) {
      const q = attempt(level);
      if (q) return q;
    }
    throw new Error('Geen dominovraag gevonden');
  }

  // ---------- Tekenen ----------

  function shapePath(shape, r) {
    switch (shape) {
      case 'cirkel': return `<circle cx="40" cy="40" r="${r}"/>`;
      case 'vierkant': { const s = r * 0.88; return `<rect x="${40 - s}" y="${40 - s}" width="${2 * s}" height="${2 * s}"/>`; }
      default: return `<path d="M40 ${40 - r} L${40 + r * 0.98} ${40 + r * 0.74} L${40 - r * 0.98} ${40 + r * 0.74} Z"/>`;
    }
  }

  // De lijnen van de grote figuur liggen naast de kleine figuur, zodat ze nooit samenvallen.
  const OUTER_LINES = { v: [22, 8, 22, 72], h: [8, 55, 72, 55], d: [8, 38, 38, 8] };
  const INNER_LINES = { v: [40, 25, 40, 55], h: [25, 40, 55, 40], d: [27, 53, 53, 27] };
  let clipId = 0;

  function draw(f, size = 64) {
    const line = ([x1, y1, x2, y2], stroke, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"/>`;
    const outer = `<g fill="${f.outer.fill ? '#c4c4c4' : '#fff'}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">${shapePath(f.outer.shape, 27)}</g>` +
      f.outer.lines.map(l => line(OUTER_LINES[l], 'currentColor', 2.2)).join('');
    const innerShape = shapePath(f.inner.shape, 12);
    const clip = `domino-clip-${++clipId}`;
    const halo = f.inner.fill && f.inner.lines.length
      ? `<clipPath id="${clip}">${innerShape}</clipPath><g clip-path="url(#${clip})">${f.inner.lines.map(l => line(INNER_LINES[l], '#fff', 6)).join('')}</g>`
      : '';
    const inner = `<g fill="${f.inner.fill ? 'currentColor' : '#fff'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">${innerShape}</g>` +
      halo + f.inner.lines.map(l => line(INNER_LINES[l], 'currentColor', 2.2)).join('');
    return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig" aria-hidden="true">${outer}${inner}</svg>`;
  }

  const PIPS = {
    0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
    5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
  };

  function dominoSvg(domino, height = 84) {
    const half = (n, cy) => PIPS[n].map(([c, r]) => `<circle cx="${14 + c * 11}" cy="${cy - 11 + r * 11}" r="3.6" fill="#111"/>`).join('');
    return `<svg viewBox="0 0 50 92" width="${Math.round(height * 50 / 92)}" height="${height}" class="domino" aria-hidden="true">
      <rect x="3" y="3" width="44" height="86" rx="7" fill="#fff" stroke="#111" stroke-width="2.2"/>
      <line x1="9" y1="46" x2="41" y2="46" stroke="#111" stroke-width="1.6"/>
      ${half(domino.top, 24.5)}${half(domino.bottom, 67.5)}</svg>`;
  }

  const api = { generate, draw, dominoSvg, key, CATEGORIES: [CAT] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Domino = api;
})(this);
