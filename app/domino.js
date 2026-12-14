// Generator voor dominovragen (oudere Selor/Hudson-variant, vooral niveau A).
// Opbouw zoals in de oefenboeken van L. Dubois: een basisscherm met 2 à 3 voorbeeldrijen
// (basis → domino → eind) en daarna 2 vragen met dezelfde sleutel, elk met 5 antwoorden.
// Een figuur is een grote vorm met een kleine vorm erin. De ene helft van de domino werkt op
// de grote figuur, de andere op de kleine; welke helft op welke figuur werkt, moet je afleiden.
// Elk aantal ogen is één vaste bewerking (vorm, kleur, lijnen, X of +); een lege helft doet niets.
// Elke vraag wordt gecontroleerd: alle verklaringen die met de voorbeelden kloppen, moeten
// hetzelfde antwoord geven.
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

  const CAT = 'Domino’s';
  const TASKS_PER_SCREEN = 2;
  const OPTION_COUNT = 5;

  // ---------- Bewerkingen (één per aantal ogen) ----------

  const toggle = (lines, l) => (lines.includes(l) ? lines.filter(x => x !== l) : [...lines, l].sort());
  // X en + voegen twee lijnen tegelijk toe, of halen ze weg als ze er allebei al staan.
  const pair = (lines, two) => (two.every(l => lines.includes(l))
    ? lines.filter(l => !two.includes(l))
    : [...new Set([...lines, ...two])].sort());
  const lineOp = (id, l, nl, fr) => ({ id, group: 'lijn', apply: p => ({ ...p, lines: toggle(p.lines, l) }), desc: { nl, fr } });

  const OPS = [
    {
      id: 'F', group: 'vorm', apply: p => ({ ...p, shape: p.shape === 'vierkant' ? 'cirkel' : 'vierkant' }),
      desc: { nl: 'verandert de <b>vorm</b> (vierkant ↔ cirkel)', fr: 'change la <b>forme</b> (carré ↔ cercle)' },
    },
    {
      id: 'C', group: 'kleur', apply: p => ({ ...p, fill: !p.fill }),
      desc: { nl: 'verandert de <b>kleur</b> (wit ↔ zwart)', fr: 'change la <b>couleur</b> (blanc ↔ noir)' },
    },
    lineOp('H', 'h', 'zet een <b>horizontale lijn</b> in de figuur, of haalt ze weg', 'ajoute ou enlève une <b>ligne horizontale</b> dans la figure'),
    lineOp('V', 'v', 'zet een <b>verticale lijn</b> in de figuur, of haalt ze weg', 'ajoute ou enlève une <b>ligne verticale</b> dans la figure'),
    lineOp('\\', 'd', 'zet een <b>dalende schuine lijn (\\)</b> in de figuur, of haalt ze weg', 'ajoute ou enlève une <b>oblique descendante (\\)</b> dans la figure'),
    lineOp('/', 'a', 'zet een <b>stijgende schuine lijn (/)</b> in de figuur, of haalt ze weg', 'ajoute ou enlève une <b>oblique montante (/)</b> dans la figure'),
    {
      id: 'X', group: 'lijn', apply: p => ({ ...p, lines: pair(p.lines, ['a', 'd']) }),
      desc: { nl: 'zet een <b>kruis (X)</b> in de figuur, of haalt het weg', fr: 'ajoute ou enlève une <b>croix (X)</b> dans la figure' },
    },
    {
      id: '+', group: 'lijn', apply: p => ({ ...p, lines: pair(p.lines, ['h', 'v']) }),
      desc: { nl: 'zet een <b>plusteken (+)</b> in de figuur, of haalt het weg', fr: 'ajoute ou enlève un <b>signe plus (+)</b> dans la figure' },
    },
  ];

  const PARTS = ['outer', 'inner'];
  const PART_NL = { outer: 'grote', inner: 'kleine' };
  const PART_FR = { outer: 'grande', inner: 'petite' };
  const other = part => (part === 'outer' ? 'inner' : 'outer');

  const partKey = p => `${p.shape}/${p.fill ? 1 : 0}/${p.lines.join('')}`;
  const key = f => `${partKey(f.outer)}|${partKey(f.inner)}`;

  function randomPart() {
    return {
      shape: pick(['vierkant', 'cirkel']),
      fill: Math.random() < 0.3,
      lines: Math.random() < 0.25 ? [pick(['h', 'v', 'd', 'a'])] : [],
    };
  }
  const randomFigure = () => ({ outer: randomPart(), inner: randomPart() });

  // topPart = de figuur waarop de bovenste helft werkt; ops[n] = bewerking van n ogen.
  function applyDomino(fig, domino, topPart, ops) {
    const out = { outer: fig.outer, inner: fig.inner };
    if (domino.top) out[topPart] = ops[domino.top].apply(out[topPart]);
    if (domino.bottom) out[other(topPart)] = ops[domino.bottom].apply(out[other(topPart)]);
    return out;
  }

  const sameDomino = (a, b) => a.top === b.top && a.bottom === b.bottom;

  function randomDomino(level) {
    const top = Math.floor(Math.random() * 7);
    let bottom = Math.floor(Math.random() * 7);
    while (bottom === top) bottom = Math.floor(Math.random() * 7); // geen dubbele stenen
    if (level === 'hard' && (!top || !bottom)) return null;
    return { top, bottom };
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

  // ---------- Basisscherm en vragen ----------

  function makeScreen(level) {
    const ops = Object.fromEntries(shuffle(OPS).slice(0, 6).map((op, i) => [i + 1, op]));
    const topPart = pick(PARTS);
    const rowCount = level === 'hard' ? pick([2, 3]) : 3;
    const rows = [];
    for (let i = 0; i < rowCount; i++) {
      let domino = randomDomino(level);
      if (!domino || (!domino.top && !domino.bottom)) return null;
      // Makkelijk: in elk voorbeeld werkt maar één helft.
      if (level === 'easy' && domino.top && domino.bottom) domino = pick([{ top: domino.top, bottom: 0 }, { top: 0, bottom: domino.bottom }]);
      if (rows.some(r => sameDomino(r.domino, domino))) return null;
      const base = randomFigure();
      rows.push({ base, domino, end: applyDomino(base, domino, topPart, ops) });
    }
    const seen = new Set(rows.flatMap(r => [r.domino.top, r.domino.bottom]).filter(Boolean));
    if (seen.size < 3) return null;
    return { level, ops, topPart, rows, seen: [...seen] };
  }

  function makeTask(screen, taskNo, avoid) {
    const { level, ops, topPart, rows, seen } = screen;
    const pool = level === 'hard' ? seen : [0, ...seen];
    const top = pick(pool);
    const bottom = pick(pool.filter(p => p !== top));
    if (bottom === undefined || (!top && !bottom)) return null;
    const domino = { top, bottom };
    if (rows.some(r => sameDomino(r.domino, domino)) || avoid.some(d => sameDomino(d, domino))) return null;

    const question = { base: randomFigure(), domino };
    const answer = applyDomino(question.base, domino, topPart, ops);
    if (!isUnique(rows, question, answer)) return null;

    // Uitlegpunten: eerst welke helft op welke figuur werkt, dan elk aantal ogen in de vraag.
    const rowsWith = n => rows.map((r, i) => (r.domino.top === n || r.domino.bottom === n ? i + 1 : 0)).filter(Boolean);
    const rules = [{
      key: 'helften', cat: CAT, changing: true,
      text: {
        nl: `De <b>bovenste helft</b> van de domino werkt op de <b>${PART_NL[topPart]} figuur</b>, de onderste helft op de ${PART_NL[other(topPart)]}.`,
        fr: `La <b>moitié supérieure</b> du domino agit sur la <b>${PART_FR[topPart]} figure</b>, la moitié inférieure sur la ${PART_FR[other(topPart)]}.`,
      },
    }];
    const ruleOf = {};
    const halves = [['top', topPart], ['bottom', other(topPart)]].filter(([h]) => domino[h]);
    for (const [half] of halves) {
      const n = domino[half];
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
    if (!domino.top || !domino.bottom) {
      rules.push({ key: 'leeg', cat: CAT, changing: false, text: { nl: 'Een <b>lege helft</b> doet niets.', fr: 'Une <b>moitié vide</b> ne fait rien.' } });
    }

    // Afleiders: helften omgewisseld, een helft vergeten, of een andere bewerking voor een aantal ogen.
    const candidates = { swap: [], mis: [], alt: [] };
    candidates.swap.push({ f: applyDomino(question.base, domino, other(topPart), ops), v: [0] });
    for (const [half, part] of halves) {
      const rest = applyDomino(question.base, { ...domino, [half]: 0 }, topPart, ops);
      candidates.mis.push({ f: rest, v: [ruleOf[half]] });
      for (const alt of OPS.filter(o => o.id !== ops[domino[half]].id)) {
        candidates.alt.push({ f: { ...rest, [part]: alt.apply(rest[part]) }, v: [ruleOf[half]] });
      }
    }
    Object.keys(candidates).forEach(t => { candidates[t] = shuffle(candidates[t]); });
    const seenKeys = new Set([key(answer)]);
    const picked = [];
    const types = shuffle(Object.keys(candidates));
    for (let round = 0; picked.length < OPTION_COUNT - 1 && round < 12; round++) {
      for (const t of types) {
        const c = candidates[t].shift();
        if (c && picked.length < OPTION_COUNT - 1 && !seenKeys.has(key(c.f))) { seenKeys.add(key(c.f)); picked.push(c); }
      }
    }
    if (picked.length < OPTION_COUNT - 1) return null;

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
      screen,
      task: taskNo,
      tasks: TASKS_PER_SCREEN,
    };
  }

  // Nieuwe vraag op een nieuw basisscherm.
  function generate(level = 'medium') {
    for (let i = 0; i < 5000; i++) {
      const screen = makeScreen(level);
      const q = screen && makeTask(screen, 1, []);
      if (q) return q;
    }
    throw new Error('Geen dominovraag gevonden');
  }

  // Volgende vraag op hetzelfde basisscherm (zelfde sleutel), of een nieuw scherm als dat niet lukt.
  function nextTask(prev) {
    for (let i = 0; i < 2000; i++) {
      const q = makeTask(prev.screen, prev.task + 1, [prev.question.domino]);
      if (q) return q;
    }
    return generate(prev.level);
  }

  // ---------- Tekenen ----------

  function shapeEl(shape, size) {
    return shape === 'cirkel'
      ? `<circle cx="40" cy="40" r="${size}"/>`
      : `<rect x="${40 - size}" y="${40 - size}" width="${2 * size}" height="${2 * size}"/>`;
  }

  const LINE_SEGS = { h: [2, 40, 78, 40], v: [40, 2, 40, 78], d: [2, 2, 78, 78], a: [2, 78, 78, 2] };
  let clipId = 0;

  // Lijnen worden binnen hun eigen figuur getekend, wit op zwart en zwart op wit.
  // De kleine figuur ligt over de lijnen van de grote, zodat ze nooit samenvallen.
  function draw(f, size = 64) {
    const id = ++clipId;
    const ink = 'currentColor';
    const outer = shapeEl(f.outer.shape, f.outer.shape === 'cirkel' ? 29 : 26);
    const inner = shapeEl(f.inner.shape, f.inner.shape === 'cirkel' ? 12 : 11);
    const lines = (part, color) => part.lines.map(l => {
      const [x1, y1, x2, y2] = LINE_SEGS[l];
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2"/>`;
    }).join('');
    return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig" aria-hidden="true">
      <clipPath id="dom-o-${id}">${outer}</clipPath><clipPath id="dom-i-${id}">${inner}</clipPath>
      <g fill="${f.outer.fill ? ink : '#fff'}" stroke="${ink}" stroke-width="2.2">${outer}</g>
      <g clip-path="url(#dom-o-${id})">${lines(f.outer, f.outer.fill ? '#fff' : ink)}</g>
      <g fill="${f.inner.fill ? ink : '#fff'}" stroke="${f.outer.fill && f.inner.fill ? '#fff' : ink}" stroke-width="2">${inner}</g>
      <g clip-path="url(#dom-i-${id})">${lines(f.inner, f.inner.fill ? '#fff' : ink)}</g>
    </svg>`;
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

  const api = { generate, nextTask, draw, dominoSvg, key, CATEGORIES: [CAT] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Domino = api;
})(this);
