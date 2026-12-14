// Generator voor knoppenvragen ("analogieën" in de officiële demo).
// Een paddenstoel heeft zes knoppen; elke knop voert één vaste bewerking uit.
// Drie voorbeeldrijen tonen basis → ingedrukte knoppen → eind. In de vierde rij moet je
// de ingedrukte knoppen zelf toepassen op een nieuwe basis.
// Er zijn twee varianten: bewerkingen op figuren en bewerkingen op lettercombinaties.
// Elke vraag wordt gecontroleerd: alle toewijzingen van bewerkingen aan knoppen die met de
// voorbeelden kloppen, moeten hetzelfde antwoord geven.
(function (root) {
  'use strict';

  const BUTTONS = [0, 1, 2, 3, 4, 5];
  const BTN_NAMES = ['linksboven', 'middenboven', 'rechtsboven', 'linksonder', 'middenonder', 'rechtsonder'];
  const BTN_FR = ['en haut à gauche', 'en haut au milieu', 'en haut à droite', 'en bas à gauche', 'en bas au milieu', 'en bas à droite'];
  const BTN_XY = [[33, 27], [50, 24], [67, 27], [32, 42], [50, 42], [68, 42]];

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

  // ---------- Figuren ----------

  const SHAPES = ['cirkel', 'vierkant', 'driehoek'];
  const SHAPE_ART = { cirkel: 'een cirkel', vierkant: 'een vierkant', driehoek: 'een driehoek' };
  const SHAPE_FR = { cirkel: 'un cercle', vierkant: 'un carré', driehoek: 'un triangle' };
  const FILL_FR = { wit: 'blanche', grijs: 'grise', zwart: 'noire' };
  const FILLS = { wit: '#fff', grijs: '#b3b3b3', zwart: 'currentColor' };
  const LINES = {
    midden: { seg: [10, 40, 70, 40], desc: { nl: 'voegt een <b>horizontale lijn door het midden</b> toe', fr: 'ajoute une <b>ligne horizontale au milieu</b>' } },
    verticaal: { seg: [40, 10, 40, 70], desc: { nl: 'voegt een <b>verticale lijn door het midden</b> toe', fr: 'ajoute une <b>ligne verticale au milieu</b>' } },
    schuin: { seg: [14, 66, 66, 14], desc: { nl: 'voegt een <b>schuine lijn</b> door de figuur toe', fr: 'ajoute une <b>ligne oblique</b> à travers la figure' } },
    onder: { seg: [14, 70, 66, 70], desc: { nl: 'zet een <b>lijn onder</b> de figuur', fr: 'place une <b>ligne sous</b> la figure' } },
    boven: { seg: [14, 10, 66, 10], desc: { nl: 'zet een <b>lijn boven</b> de figuur', fr: 'place une <b>ligne au-dessus</b> de la figure' } },
  };

  const FIG_OPS = [
    ...SHAPES.map(s => ({ id: `vorm-${s}`, cat: 'vorm', group: 'vorm', apply: f => ({ ...f, shape: s }), desc: { nl: `verandert de vorm in <b>${SHAPE_ART[s]}</b>`, fr: `transforme la forme en <b>${SHAPE_FR[s]}</b>` } })),
    ...Object.keys(FILLS).map(c => ({ id: `kleur-${c}`, cat: 'kleur', group: 'kleur', apply: f => ({ ...f, fill: c }), desc: { nl: `maakt de figuur <b>${c}</b>`, fr: `rend la figure <b>${FILL_FR[c]}</b>` } })),
    ...Object.keys(LINES).map(l => ({
      id: `lijn-${l}`, cat: `lijn-${l}`, group: 'lijn',
      apply: f => ({ ...f, lines: f.lines.includes(l) ? f.lines : [...f.lines, l].sort() }),
      desc: LINES[l].desc,
    })),
    { id: 'klein', cat: 'grootte', group: 'grootte', apply: f => ({ ...f, size: 'klein' }), desc: { nl: 'maakt de figuur <b>kleiner</b>', fr: 'rend la figure <b>plus petite</b>' } },
    { id: 'groot', cat: 'grootte', group: 'grootte', apply: f => ({ ...f, size: 'groot' }), desc: { nl: 'maakt de figuur <b>groter</b>', fr: 'rend la figure <b>plus grande</b>' } },
    { id: 'dik', cat: 'rand', group: 'rand', apply: f => ({ ...f, thick: true }), desc: { nl: 'geeft de figuur een <b>dikke rand</b>', fr: 'donne à la figure un <b>contour épais</b>' } },
  ];

  // De sleutel beschrijft wat je ziet: een dikke rand is onzichtbaar op een zwarte figuur
  // (de rand heeft dezelfde kleur als de vulling), dus die twee tellen als dezelfde figuur.
  const figKey = f => [f.shape, f.fill, f.size, f.thick && f.fill !== 'zwart' ? 'dik' : 'dun', f.lines.join('+')].join('|');

  function figBase() {
    return {
      shape: pick(SHAPES),
      fill: pick(['wit', 'wit', 'grijs', 'zwart']),
      size: Math.random() < 0.2 ? 'klein' : 'groot',
      thick: Math.random() < 0.15,
      lines: Math.random() < 0.2 ? [pick(Object.keys(LINES))] : [],
    };
  }

  let clipId = 0;

  function figDraw(f, size = 72) {
    const a = `fill="${FILLS[f.fill]}" stroke="currentColor" stroke-width="${f.thick ? 5 : 2.5}" stroke-linejoin="round"`;
    const shape = {
      cirkel: `<circle cx="40" cy="40" r="20" ${a}/>`,
      vierkant: `<rect x="21" y="21" width="38" height="38" ${a}/>`,
      driehoek: `<path d="M40 19 L62 59 L18 59 Z" ${a}/>`,
    }[f.shape];
    const line = (l, stroke, width) => {
      const [x1, y1, x2, y2] = LINES[l].seg;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;
    };
    // Binnen een grijze of zwarte figuur krijgen lijnen een witte rand, anders vallen ze weg.
    const clip = `knop-clip-${++clipId}`;
    const halo = f.fill === 'wit' || !f.lines.length ? ''
      : `<clipPath id="${clip}">${shape}</clipPath><g clip-path="url(#${clip})">${f.lines.map(l => line(l, '#fff', 7)).join('')}</g>`;
    const scale = f.size === 'klein' ? 0.6 : 1;
    return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig" aria-hidden="true">
      <g transform="translate(40 40) scale(${scale}) translate(-40 -40)">${shape}${halo}${f.lines.map(l => line(l, 'currentColor', 2.5)).join('')}</g></svg>`;
  }

  // ---------- Letters ----------

  const shiftLetters = (s, d) => [...s].map(c => String.fromCharCode(c.charCodeAt(0) + d)).join('');
  const LETTER_OPS = [
    { id: 'omkeren', cat: 'volgorde', group: 'volgorde', apply: s => [...s].reverse().join(''), desc: { nl: 'zet de letters in <b>omgekeerde volgorde</b>', fr: 'met les lettres dans l’<b>ordre inverse</b>' } },
    { id: 'links', cat: 'volgorde', group: 'volgorde', apply: s => s.slice(1) + s[0], desc: { nl: 'schuift alle letters <b>één plaats naar links</b>; de eerste letter gaat achteraan', fr: 'décale toutes les lettres <b>d’une place vers la gauche</b> ; la première lettre passe à la fin' } },
    { id: 'rechts', cat: 'volgorde', group: 'volgorde', apply: s => s.slice(-1) + s.slice(0, -1), desc: { nl: 'schuift alle letters <b>één plaats naar rechts</b>; de laatste letter komt vooraan', fr: 'décale toutes les lettres <b>d’une place vers la droite</b> ; la dernière lettre passe au début' } },
    { id: 'wissel-begin', cat: 'volgorde', group: 'volgorde', apply: s => s[1] + s[0] + s.slice(2), desc: { nl: 'wisselt de <b>eerste twee letters</b> van plaats', fr: 'échange les <b>deux premières lettres</b>' } },
    { id: 'wissel-eind', cat: 'volgorde', group: 'volgorde', apply: s => s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1), desc: { nl: 'wisselt de <b>laatste twee letters</b> van plaats', fr: 'échange les <b>deux dernières lettres</b>' } },
    { id: 'plus', cat: 'alfabet', group: 'alfabet', apply: s => shiftLetters(s, 1), desc: { nl: 'vervangt elke letter door de <b>volgende letter</b> in het alfabet (A → B)', fr: 'remplace chaque lettre par la <b>lettre suivante</b> de l’alphabet (A → B)' } },
    { id: 'min', cat: 'alfabet', group: 'alfabet', apply: s => shiftLetters(s, -1), desc: { nl: 'vervangt elke letter door de <b>vorige letter</b> in het alfabet (B → A)', fr: 'remplace chaque lettre par la <b>lettre précédente</b> de l’alphabet (B → A)' } },
  ];

  function letBase(level) {
    return shuffle([...'BCDEFGHJKLMNPRSTVWY']).slice(0, level === 'hard' ? 5 : 4).join('');
  }

  const letDraw = s => `<span class="letters">${s}</span>`;

  // ---------- Paddenstoel ----------

  function mushroomSvg(active, size = 88) {
    const on = new Set(active);
    const buttons = BTN_XY.map(([x, y], b) =>
      `<circle cx="${x}" cy="${y}" r="6.5" fill="${on.has(b) ? '#111' : '#fff'}" stroke="#111" stroke-width="1.6"/>`).join('');
    return `<svg viewBox="0 0 100 92" width="${size}" height="${Math.round(size * 0.92)}" class="mushroom" aria-hidden="true">
      <path d="M41 50 L41 76 Q41 88 50 88 Q59 88 59 76 L59 50" fill="#fff" stroke="#111" stroke-width="2"/>
      <path d="M10 52 Q10 8 50 8 Q90 8 90 52 Z" fill="#d6d6d6" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/>
      ${buttons}</svg>`;
  }

  // ---------- Dobbelstenen ----------
  // Variant voor niveau B/C volgens kandidaten: in plaats van knoppen staan er 1 tot 3 dobbelstenen.
  // Elk aantal ogen is één vaste bewerking; waar een dobbelsteen staat, maakt niet uit.
  // De figuur bestaat uit 1 tot 3 vormen naast elkaar; elke bewerking geldt voor alle vormen.

  const DICE_SHAPES = ['cirkel', 'vierkant', 'driehoek'];
  const toggleLine = (lines, l) => (lines.includes(l) ? lines.filter(x => x !== l) : [...lines, l].sort());
  const eachShape = fn => g => g.map(fn);
  const DICE_OPS = [
    {
      id: 'kleur', cat: 'kleur', group: 'kleur', apply: eachShape(x => ({ ...x, fill: !x.fill })),
      desc: { nl: 'keert de <b>kleur</b> van elke figuur om (wit ↔ zwart)', fr: 'inverse la <b>couleur</b> de chaque figure (blanc ↔ noir)' },
    },
    ...DICE_SHAPES.map(sh => ({
      id: `vorm-${sh}`, cat: 'vorm', group: 'vorm', apply: eachShape(x => ({ ...x, shape: sh })),
      desc: { nl: `maakt van elke figuur <b>${SHAPE_ART[sh]}</b>`, fr: `transforme chaque figure en <b>${SHAPE_FR[sh]}</b>` },
    })),
    {
      id: 'lijn-v', cat: 'lijn-v', group: 'lijn', apply: eachShape(x => ({ ...x, lines: toggleLine(x.lines, 'v') })),
      desc: { nl: 'zet een <b>verticale lijn</b> door elke figuur, of haalt ze weg', fr: 'ajoute une <b>ligne verticale</b> à chaque figure, ou l’enlève' },
    },
    {
      id: 'lijn-h', cat: 'lijn-h', group: 'lijn', apply: eachShape(x => ({ ...x, lines: toggleLine(x.lines, 'h') })),
      desc: { nl: 'zet een <b>horizontale lijn</b> door elke figuur, of haalt ze weg', fr: 'ajoute une <b>ligne horizontale</b> à chaque figure, ou l’enlève' },
    },
    {
      id: 'grootte', cat: 'grootte', group: 'grootte', apply: eachShape(x => ({ ...x, big: !x.big })),
      desc: { nl: 'maakt elke figuur <b>groter of kleiner</b> (groot ↔ klein)', fr: 'change la <b>taille</b> de chaque figure (grande ↔ petite)' },
    },
    {
      id: 'omkeren', cat: 'volgorde', group: 'volgorde', apply: g => [...g].reverse(),
      desc: { nl: 'zet de figuren in <b>omgekeerde volgorde</b>', fr: 'met les figures dans l’<b>ordre inverse</b>' },
    },
    {
      id: 'schuiven', cat: 'volgorde', group: 'volgorde', apply: g => [...g.slice(1), g[0]],
      desc: { nl: 'schuift de figuren <b>één plaats naar links</b>; de eerste gaat achteraan', fr: 'décale les figures <b>d’une place vers la gauche</b> ; la première passe à la fin' },
    },
  ];

  const diceKey = g => g.map(x => `${x.shape}/${x.fill ? 1 : 0}/${x.big ? 'g' : 'k'}/${x.lines.join('')}`).join(',');

  function diceBase(level) {
    const n = { easy: pick([1, 2]), medium: 2, hard: pick([2, 3]) }[level] || 2;
    return Array.from({ length: n }, () => ({
      shape: pick(DICE_SHAPES),
      fill: Math.random() < 0.35,
      big: Math.random() < 0.75,
      lines: Math.random() < 0.15 ? [pick(['v', 'h'])] : [],
    }));
  }

  let diceClip = 0;
  function groupDraw(g, size = 72) {
    const parts = g.map((x, i) => {
      const cx = 60 + (i - (g.length - 1) / 2) * 38;
      const r = x.big ? 14 : 8;
      const shape = {
        cirkel: `<circle cx="${cx}" cy="30" r="${r}"/>`,
        vierkant: `<rect x="${cx - r * 0.9}" y="${30 - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}"/>`,
        driehoek: `<path d="M${cx} ${30 - r} L${cx + r} ${30 + r * 0.75} L${cx - r} ${30 + r * 0.75} Z"/>`,
      }[x.shape];
      const seg = { v: [cx, 30 - r - 5, cx, 30 + r + 5], h: [cx - r - 5, 30, cx + r + 5, 30] };
      const line = (l, stroke, w) => { const [x1, y1, x2, y2] = seg[l]; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"/>`; };
      const clip = `dice-clip-${++diceClip}`;
      const halo = x.fill && x.lines.length
        ? `<clipPath id="${clip}">${shape}</clipPath><g clip-path="url(#${clip})">${x.lines.map(l => line(l, '#fff', 5)).join('')}</g>`
        : '';
      return `<g fill="${x.fill ? 'currentColor' : '#fff'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">${shape}</g>` +
        halo + x.lines.map(l => line(l, 'currentColor', 2.2)).join('');
    }).join('');
    return `<svg viewBox="0 0 120 60" width="${Math.round(size * 1.6)}" height="${Math.round(size * 0.8)}" class="fig" aria-hidden="true">${parts}</svg>`;
  }

  const DIE_PIPS = {
    1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
    5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
  };

  function diceSvg(pips, height = 40) {
    const w = pips.length * 36 + 2;
    const dice = pips.map((n, i) => {
      const x = 2 + i * 36;
      return `<rect x="${x}" y="2" width="32" height="32" rx="6" fill="#fff" stroke="#111" stroke-width="2"/>` +
        DIE_PIPS[n].map(([c, r]) => `<circle cx="${x + 7 + c * 9}" cy="${9 + r * 9}" r="3" fill="#111"/>`).join('');
    }).join('');
    return `<svg viewBox="0 0 ${w} 36" width="${Math.round(height * w / 36)}" height="${height}" class="dice" aria-hidden="true">${dice}</svg>`;
  }

  // ---------- Generator ----------

  const BUTTON_TEXTS = {
    label: b => ({ nl: `De knop <b>${BTN_NAMES[b]}</b>`, fr: `Le bouton <b>${BTN_FR[b]}</b>` }),
    same: { nl: ', waar precies dezelfde knoppen ingedrukt zijn.', fr: ', où exactement les mêmes boutons sont enfoncés.' },
    multi: {
      nl: '; daar zijn ook andere knoppen ingedrukt. Wat overblijft als je hun bewerking wegdenkt, is het werk van deze knop.',
      fr: ' ; d’autres boutons y sont aussi enfoncés. Ce qui reste quand vous retirez leur effet est le travail de ce bouton.',
    },
    extra: { nl: 'Knoppen die <b>niet ingedrukt</b> (wit) zijn, doen niets.', fr: 'Les boutons <b>non enfoncés</b> (blancs) ne font rien.' },
  };
  const DICE_TEXTS = {
    label: b => {
      const n = b + 1;
      return { nl: `Een dobbelsteen met <b>${n} ${n === 1 ? 'oog' : 'ogen'}</b>`, fr: `Un dé à <b>${n} point${n === 1 ? '' : 's'}</b>` };
    },
    same: { nl: ', met precies dezelfde dobbelstenen.', fr: ', avec exactement les mêmes dés.' },
    multi: {
      nl: '; daar staan ook andere dobbelstenen. Wat overblijft als je hun bewerking wegdenkt, is het werk van deze dobbelsteen.',
      fr: ' ; d’autres dés y figurent aussi. Ce qui reste quand vous retirez leur effet est le travail de ce dé.',
    },
    extra: { nl: 'Alleen de <b>dobbelstenen die er staan</b> tellen: andere bewerkingen gebeuren niet.', fr: 'Seuls les <b>dés présents</b> comptent : les autres opérations n’ont pas lieu.' },
  };

  const VARIANTS = {
    buttons: { ops: FIG_OPS, base: figBase, key: figKey, cat: 'Knoppen met figuren', maxPerRow: 3, texts: BUTTON_TEXTS },
    letters: { ops: LETTER_OPS, base: letBase, key: s => s, cat: 'Knoppen met letters', maxPerRow: 2, texts: BUTTON_TEXTS },
    dice: { ops: DICE_OPS, base: diceBase, key: diceKey, cat: 'Dobbelstenen', maxPerRow: 3, texts: DICE_TEXTS },
  };
  const CATEGORIES = Object.values(VARIANTS).map(v => v.cat);

  // Kies n knoppen waarvan de bewerkingen elk een andere eigenschap raken (dan maakt de volgorde niet uit).
  function chooseButtons(ops, n, preset = []) {
    const out = preset.slice(0, n);
    for (const b of shuffle(BUTTONS)) {
      if (out.length >= n) break;
      if (!out.includes(b) && !out.some(x => ops[x].cat === ops[b].cat)) out.push(b);
    }
    const distinct = new Set(out.map(b => ops[b].cat)).size === out.length;
    return out.length === n && distinct ? out.sort((a, b) => a - b) : null;
  }

  const applyOps = (opList, base) => opList.reduce((f, op) => op.apply(f), base);

  // Zoek alle toewijzingen van bewerkingen aan knoppen die met de voorbeelden kloppen.
  function isUnique(cfg, rows, question, answer) {
    const order = [...rows].sort((a, b) => a.buttons.length - b.buttons.length)
      .flatMap(r => r.buttons).filter((b, i, arr) => arr.indexOf(b) === i);
    const targets = rows.map(r => cfg.key(r.end));
    const assign = new Map();
    const usedOps = new Set();
    const answers = new Set();
    let nodes = 0;
    const rowOk = (r, i) => !r.buttons.every(b => assign.has(b)) ||
      cfg.key(applyOps(r.buttons.map(b => assign.get(b)), r.base)) === targets[i];
    (function search(k) {
      if (answers.size > 1 || ++nodes > 100000) return;
      if (k === order.length) {
        answers.add(cfg.key(applyOps(question.buttons.map(b => assign.get(b)), question.base)));
        return;
      }
      const b = order[k];
      for (const op of cfg.ops) {
        if (usedOps.has(op.id)) continue;
        assign.set(b, op); usedOps.add(op.id);
        if (rows.every(rowOk)) search(k + 1);
        assign.delete(b); usedOps.delete(op.id);
      }
    })(0);
    return nodes <= 100000 && answers.size === 1 && answers.has(cfg.key(answer));
  }

  function attempt(cfg, level) {
    const ops = shuffle(cfg.ops).slice(0, 6); // ops[b] = bewerking van knop b
    const changes = (b, base) => cfg.key(ops[b].apply(base)) !== cfg.key(base);
    const cap = n => Math.min(n, cfg.maxPerRow);
    const qSize = cap({ easy: pick([1, 2]), medium: 2, hard: pick([2, 3]) }[level] || 2);
    const rowSizes = ({ easy: [1, 1, 1], medium: shuffle([1, 2, 2]), hard: shuffle([2, 2, 3]) }[level] || [1, 2, 2]).map(cap);

    const pressed = chooseButtons(ops, qSize);
    if (!pressed) return null;
    const uncovered = new Set(pressed);
    const rows = [];
    for (const size of rowSizes) {
      const buttons = chooseButtons(ops, size, [...uncovered].slice(0, 1)); // één nieuwe vraagknop per voorbeeld
      if (!buttons) return null;
      buttons.forEach(b => uncovered.delete(b));
      const base = cfg.base(level);
      if (!buttons.every(b => changes(b, base))) return null;
      const end = applyOps(buttons.map(b => ops[b]), base);
      if (cfg.key(end) === cfg.key(base)) return null; // bewerkingen mogen elkaar niet opheffen
      rows.push({ base, buttons, end });
    }
    if (uncovered.size) return null;

    const sameAs = rows.findIndex(r => r.buttons.join() === pressed.join());
    if (sameAs >= 0 && level !== 'easy') return null; // anders kun je het antwoord gewoon overnemen
    const question = { base: cfg.base(level), buttons: pressed };
    if (!pressed.every(b => changes(b, question.base))) return null;
    const answer = applyOps(pressed.map(b => ops[b]), question.base);
    if (cfg.key(answer) === cfg.key(question.base)) return null;
    if (!isUnique(cfg, rows, question, answer)) return null;

    // Afleiders: een knop vergeten, een verwante maar foute bewerking, of een knop die niet ingedrukt is.
    const extraRule = pressed.length;
    const candidates = { mis: [], alt: [], extra: [] };
    pressed.forEach((b, ri) => {
      candidates.mis.push({ f: applyOps(pressed.filter(x => x !== b).map(x => ops[x]), question.base), v: [ri] });
      for (const alt of cfg.ops.filter(o => o.group === ops[b].group && o.id !== ops[b].id)) {
        candidates.alt.push({ f: applyOps(pressed.map(x => (x === b ? alt : ops[x])), question.base), v: [ri] });
      }
    });
    const seenButtons = BUTTONS.filter(b => !pressed.includes(b) && rows.some(r => r.buttons.includes(b)));
    for (const b of seenButtons) {
      if (pressed.some(x => ops[x].cat === ops[b].cat)) continue;
      candidates.extra.push({ f: applyOps([...pressed, b].map(x => ops[x]), question.base), v: [extraRule] });
    }
    Object.keys(candidates).forEach(t => { candidates[t] = shuffle(candidates[t]); });

    const seen = new Set([cfg.key(answer)]);
    const picked = [];
    const types = shuffle(Object.keys(candidates));
    for (let round = 0; picked.length < 3 && round < 20; round++) {
      for (const t of types) {
        const c = candidates[t].shift();
        if (c && picked.length < 3 && !seen.has(cfg.key(c.f))) { seen.add(cfg.key(c.f)); picked.push(c); }
      }
    }
    if (picked.length < 3) return null;

    const rowsWith = b => rows.map((r, i) => (r.buttons.includes(b) ? i + 1 : 0)).filter(Boolean);
    const rules = pressed.map(b => {
      const where = rowsWith(b);
      const alone = where.some(i => rows[i - 1].buttons.length === 1);
      const nums = where.map(String);
      const hint = alone ? { nl: '.', fr: '.' } : sameAs >= 0 ? cfg.texts.same : cfg.texts.multi;
      const label = cfg.texts.label(b);
      return {
        key: `knop-${b}`, cat: cfg.cat, changing: true,
        text: {
          nl: `${label.nl} ${ops[b].desc.nl}. Dat zie je in voorbeeld ${list(nums, 'en')}${hint.nl}`,
          fr: `${label.fr} ${ops[b].desc.fr}. On le voit dans ${nums.length > 1 ? 'les exemples' : 'l’exemple'} ${list(nums, 'et')}${hint.fr}`,
        },
      };
    });
    if (picked.some(c => c.v.includes(extraRule))) {
      rules.push({
        key: 'niet-ingedrukt', cat: cfg.cat, changing: false,
        text: cfg.texts.extra,
      });
    }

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

  function generate(kind, level = 'medium') {
    const cfg = VARIANTS[kind];
    for (let i = 0; i < 1000; i++) {
      const q = attempt(cfg, level);
      if (!q) continue;
      if (kind === 'dice') {
        // Knop b wordt een dobbelsteen met b + 1 ogen, in willekeurige volgorde naast elkaar.
        for (const r of [...q.rows, q.question]) r.dice = shuffle(r.buttons.map(b => b + 1));
      }
      return { kind, ...q };
    }
    throw new Error(`Geen ${kind}-vraag gevonden`);
  }

  const draw = (kind, f, size) => (kind === 'letters' ? letDraw(f) : kind === 'dice' ? groupDraw(f, size) : figDraw(f, size));

  const api = { generate, draw, mushroomSvg, diceSvg, CATEGORIES, keyOf: (kind, f) => VARIANTS[kind].key(f) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Knoppen = api;
})(this);
