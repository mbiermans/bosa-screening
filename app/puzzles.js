// Generator voor reeksvragen (abstract redeneren).
// Zoals in de officiële demo: vier figuren, de vijfde moet je kiezen uit vier antwoorden (A–D).
// Een figuur bestaat uit een vierkant kader met optioneel een bolletje langs de rand,
// en een element in het midden (pijl, vorm of blokjes), eventueel met lijnen door het kader.
// Elke eigenschap volgt een regel: ofwel verandert ze volgens een patroon, ofwel blijft ze gelijk.
// Elk fout antwoord schendt precies de regel(s) die in de uitleg genoemd worden.
(function (root) {
  'use strict';

  const N = 4; // aantal getoonde figuren; figuur N + 1 is het antwoord
  const POS_XY = [[16, 16], [40, 16], [64, 16], [64, 40], [64, 64], [40, 64], [16, 64], [16, 40]];
  const POS_NAMES = ['linksboven', 'boven', 'rechtsboven', 'rechts', 'rechtsonder', 'onder', 'linksonder', 'links'];
  const DIR_NAMES = ['boven', 'rechtsboven', 'rechts', 'rechtsonder', 'onder', 'linksonder', 'links', 'linksboven'];
  const SHAPES = ['cirkel', 'vierkant', 'driehoek', 'ruit'];
  const ARTICLE = { cirkel: 'de', vierkant: 'het', driehoek: 'de', ruit: 'de' };
  const SHADES = ['wit', 'grijs', 'zwart'];
  const SHADE_FILL = { wit: 'none', grijs: '#a8a29a', zwart: 'currentColor' };
  const SIZES = [0.55, 0.66, 0.77, 0.88, 1];
  const LINE_SEGS = [[40, 6, 40, 74], [6, 40, 74, 40], [6, 6, 74, 74], [74, 6, 6, 74]];
  const DOT_GRID = [30, 40, 50];
  const DOT_PATTERNS = {
    1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  };
  const TEMPLATES = [
    ['pos', 'fill', 'rot'],
    ['pos', 'fill', 'shape', 'shade'],
    ['pos', 'fill', 'count'],
    ['shape', 'shade', 'lines'],
    ['shape', 'size', 'shade'],
    ['shape', 'size', 'lines'],
    ['shape', 'shade', 'lines', 'size'],
  ];
  const CATEGORIES = ['Positie', 'Vol / leeg', 'Rotatie', 'Volgorde van vormen', 'Kleur', 'Aantal', 'Lijnen', 'Grootte'];

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const coin = () => Math.random() < 0.5;
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const mod = (n, m) => ((n % m) + m) % m;
  const cleanWrongs = (list, correct) => [...new Set(list)].filter(w => w !== correct);
  const steps = (level, opts) => opts[level] || opts.medium;
  const direction = step => (step > 0 ? 'met de klok mee' : 'tegen de klok in');
  const shown = value => Array.from({ length: N }, (_, i) => value(i));

  // ---------- Regels ----------
  // Elke uitleg bestaat in het Nederlands en het Frans: text = { nl, fr }.

  const POS_FR = ['en haut à gauche', 'en haut', 'en haut à droite', 'à droite', 'en bas à droite', 'en bas', 'en bas à gauche', 'à gauche'];
  const DIR_FR = ['le haut', 'le haut à droite', 'la droite', 'le bas à droite', 'le bas', 'le bas à gauche', 'la gauche', 'le haut à gauche'];
  const SHAPE_FR = { cirkel: 'cercle', vierkant: 'carré', driehoek: 'triangle', ruit: 'losange' };
  const SHADE_FR = { wit: 'blanche', grijs: 'grise', zwart: 'noire' }; // bijvoeglijk, bij "la forme"
  const COLOR_FR = { wit: 'le blanc', grijs: 'le gris', zwart: 'le noir' }; // zelfstandig
  const directionFr = step => (step > 0 ? 'dans le sens des aiguilles d’une montre' : 'dans le sens inverse des aiguilles d’une montre');
  const lijnen = n => (n === 1 ? 'lijn' : 'lijnen');
  const lignes = n => (n === 1 ? 'ligne' : 'lignes');

  function buildPos(changing, level) {
    const start = rnd(0, 7);
    if (!changing) {
      return {
        key: 'pos', cat: 'Positie', changing, value: () => start,
        wrongs: cleanWrongs([mod(start + 1, 8), mod(start - 1, 8), mod(start + 4, 8)], start),
        text: {
          nl: `Het <b>bolletje</b> blijft altijd op dezelfde plaats (${POS_NAMES[start]}).`,
          fr: `Le <b>point</b> reste toujours au même endroit (${POS_FR[start]}).`,
        },
      };
    }
    const step = pick(steps(level, { easy: [1], medium: [1, -1], hard: [1, -1, 2, -2] }));
    const value = i => mod(start + step * i, 8);
    const v = value(N), prev = value(N - 1);
    const one = Math.abs(step) === 1;
    return {
      key: 'pos', cat: 'Positie', changing, value,
      wrongs: cleanWrongs([prev, value(N + 1), mod(v + 4, 8), mod(prev - step, 8)], v),
      text: {
        nl: `Het <b>bolletje</b> schuift telkens <b>${one ? 'één plaats' : 'twee plaatsen'} ${direction(step)}</b> langs de rand. ` +
          `Het stond ${POS_NAMES[prev]}, dus nu staat het <b>${POS_NAMES[v]}</b>.`,
        fr: `Le <b>point</b> avance chaque fois <b>${one ? 'd’une place' : 'de deux places'} ${directionFr(step)}</b> le long du bord. ` +
          `Il était ${POS_FR[prev]}, il est donc maintenant <b>${POS_FR[v]}</b>.`,
      },
    };
  }

  function buildFill(changing) {
    const start = coin();
    const word = b => (b ? 'vol' : 'leeg');
    const mot = b => (b ? 'plein' : 'vide');
    if (!changing) {
      return {
        key: 'fill', cat: 'Vol / leeg', changing, value: () => start, wrongs: [!start],
        text: {
          nl: `Het <b>bolletje</b> is altijd <b>${word(start)}</b>.`,
          fr: `Le <b>point</b> est toujours <b>${mot(start)}</b>.`,
        },
      };
    }
    const value = i => (i % 2 === 0 ? start : !start);
    return {
      key: 'fill', cat: 'Vol / leeg', changing, value, wrongs: [!value(N)],
      text: {
        nl: `Het <b>bolletje</b> is <b>afwisselend vol en leeg</b>. In figuur ${N} was het ${word(value(N - 1))}, dus nu is het <b>${word(value(N))}</b>.`,
        fr: `Le <b>point</b> est <b>alternativement plein et vide</b>. Dans la figure ${N}, il était ${mot(value(N - 1))}, il est donc maintenant <b>${mot(value(N))}</b>.`,
      },
    };
  }

  function buildRot(changing, level) {
    const start = rnd(0, 7) * 45;
    const dir = deg => DIR_NAMES[mod(deg, 360) / 45];
    const dirFr = deg => DIR_FR[mod(deg, 360) / 45];
    if (!changing) {
      return {
        key: 'rot', cat: 'Rotatie', changing, value: () => start,
        wrongs: cleanWrongs([mod(start + 90, 360), mod(start + 180, 360), mod(start + 45, 360)], start),
        text: {
          nl: `De <b>pijl</b> wijst altijd dezelfde kant op (naar ${dir(start)}).`,
          fr: `La <b>flèche</b> pointe toujours dans la même direction (vers ${dirFr(start)}).`,
        },
      };
    }
    const step = pick(steps(level, { easy: [45, 90], medium: [45, 90, -45, -90], hard: [45, -45, 90, -90, 135, -135] }));
    const value = i => mod(start + step * i, 360);
    const v = value(N), prev = value(N - 1);
    return {
      key: 'rot', cat: 'Rotatie', changing, value,
      wrongs: cleanWrongs([prev, value(N + 1), mod(v + 180, 360), mod(prev - step, 360)], v),
      text: {
        nl: `De <b>pijl</b> draait telkens <b>${Math.abs(step)}° ${direction(step)}</b>. Hij wees naar ${dir(prev)}, dus nu wijst hij naar <b>${dir(v)}</b>.`,
        fr: `La <b>flèche</b> tourne chaque fois de <b>${Math.abs(step)}° ${directionFr(step)}</b>. Elle pointait vers ${dirFr(prev)}, elle pointe donc maintenant vers <b>${dirFr(v)}</b>.`,
      },
    };
  }

  function buildShape(changing) {
    const pool = shuffle(SHAPES);
    const seq = pool.slice(0, 3);
    if (!changing) {
      return {
        key: 'shape', cat: 'Volgorde van vormen', changing, value: () => seq[0], wrongs: [seq[1], seq[2]],
        text: {
          nl: `De <b>vorm in het midden</b> is altijd ${ARTICLE[seq[0]]} ${seq[0]}.`,
          fr: `La <b>forme au centre</b> est toujours un ${SHAPE_FR[seq[0]]}.`,
        },
      };
    }
    const value = i => seq[i % 3];
    const prev = value(N - 1), v = value(N);
    return {
      key: 'shape', cat: 'Volgorde van vormen', changing, value, wrongs: cleanWrongs([prev, value(N + 1), pool[3]], v),
      text: {
        nl: `De <b>vorm</b> volgt een vaste volgorde: ${seq.join(' → ')} → … Na ${ARTICLE[prev]} ${prev} komt dus <b>${ARTICLE[v]} ${v}</b>.`,
        fr: `La <b>forme</b> suit un ordre fixe : ${seq.map(s => SHAPE_FR[s]).join(' → ')} → … Après le ${SHAPE_FR[prev]} vient donc <b>le ${SHAPE_FR[v]}</b>.`,
      },
    };
  }

  function buildShade(changing) {
    const cols = shuffle(SHADES);
    if (!changing) {
      return {
        key: 'shade', cat: 'Kleur', changing, value: () => cols[0], wrongs: [cols[1], cols[2]],
        text: {
          nl: `De vorm is altijd <b>${cols[0]}</b>.`,
          fr: `La forme est toujours <b>${SHADE_FR[cols[0]]}</b>.`,
        },
      };
    }
    if (coin()) {
      const value = i => cols[i % 3];
      return {
        key: 'shade', cat: 'Kleur', changing, value, wrongs: cleanWrongs([value(N - 1), value(N + 1)], value(N)),
        text: {
          nl: `De <b>kleur</b> van de vorm volgt een vaste volgorde: ${cols.join(' → ')} → … Na ${value(N - 1)} komt dus <b>${value(N)}</b>.`,
          fr: `La <b>couleur</b> de la forme suit un ordre fixe : ${cols.map(c => COLOR_FR[c].slice(3)).join(' → ')} → … Après ${COLOR_FR[value(N - 1)]} vient donc <b>${COLOR_FR[value(N)]}</b>.`,
        },
      };
    }
    const value = i => cols[i % 2];
    return {
      key: 'shade', cat: 'Kleur', changing, value, wrongs: [value(N - 1), cols[2]],
      text: {
        nl: `De <b>kleur</b> van de vorm is <b>afwisselend ${cols[0]} en ${cols[1]}</b>. In figuur ${N} was ze ${value(N - 1)}, dus nu is ze <b>${value(N)}</b>.`,
        fr: `La forme est <b>alternativement ${SHADE_FR[cols[0]]} et ${SHADE_FR[cols[1]]}</b>. Dans la figure ${N}, elle était ${SHADE_FR[value(N - 1)]}, elle est donc maintenant <b>${SHADE_FR[value(N)]}</b>.`,
      },
    };
  }

  function buildCount(changing) {
    if (!changing) {
      const n = rnd(2, 7);
      return {
        key: 'count', cat: 'Aantal', changing, value: () => n, wrongs: [n + 1, n - 1],
        text: {
          nl: `Het <b>aantal blokjes</b> blijft altijd ${n}.`,
          fr: `Le <b>nombre de blocs</b> reste toujours ${n}.`,
        },
      };
    }
    const up = coin();
    const step = up ? 1 : -1;
    const start = up ? rnd(1, 5) : rnd(5, 9);
    const value = i => start + step * i;
    const v = value(N);
    return {
      key: 'count', cat: 'Aantal', changing, value,
      wrongs: cleanWrongs([value(N - 1), value(N + 1), value(N - 2), value(N + 2)].filter(n => n >= 1 && n <= 9), v),
      text: {
        nl: `Het <b>aantal blokjes</b> neemt telkens <b>met één ${up ? 'toe' : 'af'}</b>: ${shown(value).join(', ')} → dus <b>${v}</b>.`,
        fr: `Le <b>nombre de blocs</b> ${up ? 'augmente' : 'diminue'} chaque fois <b>d’un</b> : ${shown(value).join(', ')} → donc <b>${v}</b>.`,
      },
    };
  }

  function buildLines(changing) {
    if (!changing) {
      const n = rnd(1, 3);
      return {
        key: 'lines', cat: 'Lijnen', changing, value: () => n, wrongs: [n + 1, n - 1],
        text: {
          nl: `Er staan altijd <b>${n} ${lijnen(n)}</b> door het kader.`,
          fr: `Il y a toujours <b>${n} ${lignes(n)}</b> dans le cadre.`,
        },
      };
    }
    const up = coin();
    const value = i => (up ? i : 4 - i);
    const v = value(N);
    return {
      key: 'lines', cat: 'Lijnen', changing, value, wrongs: cleanWrongs([value(N - 1), value(N - 2)], v),
      text: {
        nl: `Er komt telkens <b>één lijn ${up ? 'bij' : 'minder'}</b> door het kader: ${shown(value).join(', ')} → dus <b>${v} ${lijnen(v)}</b>.`,
        fr: `Il y a chaque fois <b>une ligne ${up ? 'de plus' : 'de moins'}</b> dans le cadre : ${shown(value).join(', ')} → donc <b>${v} ${lignes(v)}</b>.`,
      },
    };
  }

  function buildSize(changing) {
    if (!changing) {
      const s = rnd(1, 3);
      return {
        key: 'size', cat: 'Grootte', changing, value: () => s, wrongs: [s + 1, s - 1],
        text: { nl: 'De vorm blijft altijd <b>even groot</b>.', fr: 'La forme garde toujours <b>la même taille</b>.' },
      };
    }
    const variant = pick(['up', 'down', 'alt']);
    if (variant === 'alt') {
      const value = i => (i % 2 === 0 ? 4 : 1);
      const nl = s => (s === 4 ? 'groot' : 'klein');
      const fr = s => (s === 4 ? 'grande' : 'petite');
      return {
        key: 'size', cat: 'Grootte', changing, value, wrongs: cleanWrongs([value(N - 1), 2], value(N)),
        text: {
          nl: `De vorm is <b>afwisselend groot en klein</b>. In figuur ${N} was ze ${nl(value(N - 1))}, dus nu is ze <b>${nl(value(N))}</b>.`,
          fr: `La forme est <b>alternativement grande et petite</b>. Dans la figure ${N}, elle était ${fr(value(N - 1))}, elle est donc maintenant <b>${fr(value(N))}</b>.`,
        },
      };
    }
    const up = variant === 'up';
    const value = i => (up ? i : 4 - i);
    return {
      key: 'size', cat: 'Grootte', changing, value, wrongs: cleanWrongs([value(N - 1), value(N - 2)], value(N)),
      text: {
        nl: `De vorm wordt telkens <b>een stukje ${up ? 'groter' : 'kleiner'}</b>, dus nu is ze <b>het ${up ? 'grootst' : 'kleinst'}</b>.`,
        fr: `La forme devient chaque fois <b>un peu plus ${up ? 'grande' : 'petite'}</b>, elle est donc maintenant <b>la plus ${up ? 'grande' : 'petite'}</b>.`,
      },
    };
  }

  const BUILDERS = {
    pos: buildPos, fill: buildFill, rot: buildRot, shape: buildShape, shade: buildShade,
    count: buildCount, lines: buildLines, size: buildSize,
  };

  // ---------- Vraag samenstellen ----------

  function elimination(rules, options, violations) {
    const eliminated = new Set();
    const steps = [];
    rules.forEach((_, ri) => {
      const hit = options.map((_, oi) => oi).filter(oi => !eliminated.has(oi) && violations[oi].includes(ri));
      hit.forEach(oi => eliminated.add(oi));
      if (hit.length) steps.push({ rule: ri, options: hit });
    });
    return steps;
  }

  function generate(level = 'medium') {
    const k = { easy: 2, medium: 3, hard: pick([3, 4]) }[level] || 3;
    const keys = pick(TEMPLATES.filter(t => t.length >= k));
    const changingKeys = new Set(shuffle(keys).slice(0, k));
    const built = keys.map(key => BUILDERS[key](changingKeys.has(key), level));
    const rules = [...built.filter(r => r.changing), ...built.filter(r => !r.changing)];

    const at = i => Object.fromEntries(rules.map(r => [r.key, r.value(i)]));
    const answer = at(N);
    const id = f => rules.map(r => String(f[r.key])).join('|');
    const seen = new Set([id(answer)]);
    const picked = [];
    const tryAdd = f => {
      if (picked.length < 3 && !seen.has(id(f))) { seen.add(id(f)); picked.push(f); }
    };
    const violate = (r, w) => ({ ...answer, [r.key]: w });

    const changing = rules.filter(r => r.changing);
    const constant = rules.filter(r => !r.changing);
    const maxWrongs = Math.max(...rules.map(r => r.wrongs.length));
    // Eerst één afleider per veranderende regel, soms een vaste eigenschap, dan aanvullen.
    for (const r of shuffle(changing)) tryAdd(violate(r, r.wrongs[0]));
    if (constant.length && coin()) { const r = pick(constant); tryAdd(violate(r, pick(r.wrongs))); }
    for (let p = 1; p < maxWrongs; p++) for (const r of shuffle(changing)) if (p < r.wrongs.length) tryAdd(violate(r, r.wrongs[p]));
    for (const r of shuffle(constant)) for (const w of r.wrongs) tryAdd(violate(r, w));
    for (const a of changing) for (const b of changing) {
      if (a !== b) tryAdd({ ...answer, [a.key]: a.wrongs[0], [b.key]: b.wrongs[0] });
    }

    const options = shuffle([answer, ...picked]);
    const violations = options.map(o => rules.map((r, ri) => (o[r.key] !== answer[r.key] ? ri : -1)).filter(ri => ri >= 0));

    return {
      kind: 'series',
      level,
      series: shown(at),
      answer,
      options,
      correct: options.indexOf(answer),
      rules: rules.map(({ key, cat, changing, text }) => ({ key, cat, changing, text })),
      violations,
      elimination: elimination(rules, options, violations),
    };
  }

  // ---------- Tekenen ----------

  function shapeSvg(shape, fill) {
    const a = `fill="${fill}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"`;
    switch (shape) {
      case 'cirkel': return `<circle cx="40" cy="40" r="13" ${a}/>`;
      case 'vierkant': return `<rect x="28" y="28" width="24" height="24" ${a}/>`;
      case 'driehoek': return `<path d="M40 26 L54 52 L26 52 Z" ${a}/>`;
      case 'ruit': return `<path d="M40 25 L55 40 L40 55 L25 40 Z" ${a}/>`;
      default: return '';
    }
  }

  let clipId = 0;

  function figSvg(f, size = 88) {
    let inner = '';
    const shapeTransform = `translate(40 40) scale(${'size' in f ? SIZES[f.size] * 1.35 : 1}) translate(-40 -40)`;
    if ('shape' in f) {
      inner += `<g transform="${shapeTransform}">${shapeSvg(f.shape, SHADE_FILL[f.shade || 'wit'])}</g>`;
    }
    if ('lines' in f) {
      const segs = LINE_SEGS.slice(0, f.lines);
      const line = (stroke, width) => segs.map(([x1, y1, x2, y2]) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`).join('');
      // Binnen een grijze of zwarte vorm krijgen lijnen een witte rand, anders vallen ze weg.
      if ('shape' in f && f.shade && f.shade !== 'wit' && segs.length) {
        const clip = `reeks-clip-${++clipId}`;
        inner += `<clipPath id="${clip}"><g transform="${shapeTransform}">${shapeSvg(f.shape, '#000')}</g></clipPath>` +
          `<g clip-path="url(#${clip})">${line('#fff', 6)}</g>`;
      }
      inner += line('currentColor', 2);
    }
    if ('rot' in f) {
      inner += `<g transform="rotate(${f.rot} 40 40)">
        <line x1="40" y1="53" x2="40" y2="27" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        <path d="M33 34 L40 26 L47 34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
    }
    if ('count' in f) {
      inner += (DOT_PATTERNS[f.count] || []).map(c =>
        `<rect x="${DOT_GRID[c % 3] - 3}" y="${DOT_GRID[Math.floor(c / 3)] - 3}" width="6" height="6" fill="currentColor"/>`).join('');
    }
    if ('pos' in f) {
      const [x, y] = POS_XY[f.pos];
      const filled = f.fill === undefined ? true : f.fill;
      inner += `<circle cx="${x}" cy="${y}" r="5.5" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.5"/>`;
    }
    return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig" aria-hidden="true">
      <rect x="4" y="4" width="72" height="72" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>${inner}</svg>`;
  }

  function unknownSvg(size = 88) {
    return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig unknown" aria-hidden="true">
      <rect x="4" y="4" width="72" height="72" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="40" y="52" text-anchor="middle" font-size="34" font-family="Georgia, serif" fill="currentColor">?</text></svg>`;
  }

  const api = { generate, figSvg, unknownSvg, elimination, CATEGORIES, N };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Puzzles = api;
})(this);
