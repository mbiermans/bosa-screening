(function () {
  'use strict';

  const { Puzzles, Knoppen, Domino } = window;
  const { figSvg, unknownSvg } = Puzzles;
  // Categorieën worden met hun Nederlandse naam bewaard in de geschiedenis; CAT_FR vertaalt ze.
  const CATEGORIES = [...Puzzles.CATEGORIES, ...Knoppen.CATEGORIES, ...Domino.CATEGORIES];
  const CAT_FR = {
    'Positie': 'Position', 'Vol / leeg': 'Plein / vide', 'Rotatie': 'Rotation', 'Volgorde van vormen': 'Ordre des formes',
    'Kleur': 'Couleur', 'Aantal': 'Nombre', 'Lijnen': 'Lignes', 'Grootte': 'Taille',
    'Knoppen met figuren': 'Boutons avec figures', 'Knoppen met letters': 'Boutons avec lettres', 'Domino’s': 'Dominos', 'Dobbelstenen': 'Dés',
  };
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const TEXT = {
    nl: {
      locale: 'nl-BE',
      appTitle: 'Abstract redeneervermogen',
      appSub: 'Oefenen met uitleg',
      levels: { easy: 'Makkelijk', medium: 'Gemiddeld', hard: 'Moeilijk', mixed: 'Gemengd' },
      levelInfo: {
        easy: 'Reeksen met twee regels, knoppen die je los ziet werken.',
        medium: 'Reeksen met drie regels, knoppen die samen ingedrukt worden.',
        hard: 'Reeksen met drie tot vier regels, meer knoppen tegelijk.',
        mixed: 'Elke vraag een willekeurig niveau.',
      },
      kinds: { mixed: 'Alles door elkaar', series: 'Reeksen', buttons: 'Knoppen: figuren', letters: 'Knoppen: letters', dice: 'Dobbelstenen', dominoes: 'Domino’s' },
      kindInfo: {
        mixed: 'Reeksen en knoppenvragen door elkaar, zoals in de officiële demo.',
        series: 'Welke figuur komt op de plaats van het vraagteken?',
        buttons: 'Elke knop van de paddenstoel doet iets met de figuur. Leid af wat, en pas het toe.',
        letters: 'Elke knop doet iets met de letters. Leid af wat, en pas het toe.',
        dice: 'Variant met 1 tot 3 dobbelstenen (volgens kandidaten niveau B en C): elk aantal ogen is een vaste bewerking.',
        dominoes: 'Oudere variant (volgens kandidaten vooral niveau A): een domino werkt op een grote en een kleine figuur.',
      },
      titles: {
        series: 'Welke figuur past op de plaats van het vraagteken?',
        buttons: 'Welke figuur past op de plaats van het vraagteken?',
        letters: 'Welke lettercombinatie past op de plaats van het vraagteken?',
        dice: 'Welke figuur past op de plaats van het vraagteken?',
        dominoes: 'Welke figuur past op de plaats van het vraagteken?',
      },
      intro: 'Twee soorten vragen, naar het voorbeeld van de officiële demo op werkenvoor.be: <b>reeksen</b> (welke figuur volgt?) ' +
        'en <b>knoppen</b> (wat doet elke knop van de paddenstoel met een figuur of met letters?). ' +
        'Je kiest telkens uit vier antwoorden. Na elk antwoord krijg je de uitleg.',
      kindLabel: 'Soort vragen',
      countLabel: 'Aantal vragen',
      levelLabel: 'Niveau',
      limitLabel: 'Tijd per vraag',
      unlimited: 'Onbeperkt',
      limitInfo: 'Bij een tijdslimiet telt een vraag zonder antwoord als fout.',
      keysTip: 'Tip: <kbd>1</kbd>–<kbd>5</kbd> of <kbd>A</kbd>–<kbd>E</kbd> om te kiezen, <kbd>Enter</kbd> voor de volgende vraag.',
      start: 'Start oefening →',
      progress: 'Jouw voortgang',
      noProgress: 'Nog geen oefeningen gedaan. Je resultaten worden alleen in deze browser bewaard.',
      sessions: 'Oefeningen', solved: 'Vragen opgelost', correctPct: 'Juist', avgTime: 'Gem. tijd per vraag',
      perCat: 'Per type regel', lastSessions: 'Laatste oefeningen',
      colWhen: 'Wanneer', colLevel: 'Niveau', colScore: 'Score', colTime: 'Gem. tijd',
      clearHistory: 'Geschiedenis wissen',
      confirmClear: 'Alle resultaten wissen?',
      practiceTitle: 'Oefenen met uitleg',
      questionInfo: (n, count, score) => `Vraag ${n} van ${count} · ${score} juist`,
      reviewInfo: n => `Herbekijken · vraag ${n}`,
      stop: 'stoppen',
      timeLeft: t => `nog ${t}`,
      buttonsLead: 'Een zwarte knop is ingedrukt. Elke knop voert altijd dezelfde bewerking uit.',
      diceLead: 'Elke dobbelsteen staat voor een vaste bewerking, bepaald door het aantal ogen. Waar een dobbelsteen staat, maakt niet uit. Een bewerking geldt voor alle figuren.',
      dominoLead: 'De ene helft van de domino werkt op de grote figuur, de andere op de kleine. Elk aantal ogen staat voor een vaste bewerking; een lege helft doet niets. Tip: begin bij de kleine figuur.',
      screenTask: (t, n) => `basisscherm: vraag ${t} van ${n}`,
      sameScreen: 'Zelfde basisscherm als de vorige vraag: de sleutel is dezelfde.',
      base: 'basis', end: 'eind',
      right: l => `✓ Juist — antwoord ${l}`,
      timeUp: l => `⏱ De tijd is om — het juiste antwoord is ${l}`,
      wrong: l => `✗ Niet juist — het juiste antwoord is ${l}`,
      youChose: (l, pts) => ` Jij koos ${l}: dat klopt niet met punt ${pts.join(' en ')} hieronder.`,
      noAnswer: 'Je hebt niet op tijd geantwoord.',
      answeredIn: s => `Je antwoordde in ${s} seconden.`,
      and: 'en',
      point: (first, n, opts) => `${first ? 'Punt' : 'punt'} ${n} schrapt ${opts}`,
      strategy: '<b>Strategie:</b> volg één onderdeel tegelijk en schrap wat niet klopt.',
      next: 'Volgende vraag →', toResult: 'Bekijk resultaat →', backToResult: '← Terug naar resultaat',
      resultTitle: 'Resultaat',
      resultInfo: (level, n) => `${level} · ${n} vragen`,
      outOf: n => ` / ${n} juist`,
      avgLine: s => `Gemiddeld ${s} seconden per vraag.`,
      messages: [
        'Uitstekend! Probeer eens een moeilijker niveau of een tijdslimiet.',
        'Goed bezig. Bekijk de uitleg bij je fouten om ook die regels te leren herkennen.',
        'Op de goede weg. Volg in elke vraag één onderdeel tegelijk.',
        'Blijf oefenen. Lees de uitleg bij je fouten goed na: de regels komen telkens terug.',
      ],
      allQuestions: 'Alle vragen',
      questionN: n => `Vraag ${n}`,
      timeUpShort: 'tijd om',
      showExplanation: 'Bekijk uitleg',
      newSession: 'Nieuwe oefening',
      toHome: 'Naar start',
      disclaimer: 'Onofficiële oefensite, niet verbonden aan BOSA. De officiële demo vind je op <a href="https://www.werkenvoor.be/nl/solliciteren/selectietesten/testinhoud/test-abstract-redeneervermogen" target="_blank" rel="noopener">werkenvoor.be</a>.',
      cat: c => c,
    },
    fr: {
      locale: 'fr-BE',
      appTitle: 'Raisonnement abstrait',
      appSub: 'S’entraîner avec explications',
      levels: { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', mixed: 'Mélangé' },
      levelInfo: {
        easy: 'Séries avec deux règles, boutons que l’on voit agir séparément.',
        medium: 'Séries avec trois règles, boutons enfoncés ensemble.',
        hard: 'Séries avec trois à quatre règles, plus de boutons à la fois.',
        mixed: 'Chaque question a un niveau aléatoire.',
      },
      kinds: { mixed: 'Tout mélangé', series: 'Séries', buttons: 'Boutons : figures', letters: 'Boutons : lettres', dice: 'Dés', dominoes: 'Dominos' },
      kindInfo: {
        mixed: 'Séries et questions à boutons mélangées, comme dans la démo officielle.',
        series: 'Quelle figure vient à la place du point d’interrogation ?',
        buttons: 'Chaque bouton du champignon modifie la figure. Déduisez comment, puis appliquez-le.',
        letters: 'Chaque bouton modifie les lettres. Déduisez comment, puis appliquez-le.',
        dice: 'Variante avec 1 à 3 dés (niveaux B et C selon des candidats) : chaque nombre de points est une opération fixe.',
        dominoes: 'Variante plus ancienne (surtout niveau A selon des candidats) : un domino agit sur une grande et une petite figure.',
      },
      titles: {
        series: 'Quelle figure vient à la place du point d’interrogation ?',
        buttons: 'Quelle figure vient à la place du point d’interrogation ?',
        letters: 'Quelle combinaison de lettres vient à la place du point d’interrogation ?',
        dice: 'Quelle figure vient à la place du point d’interrogation ?',
        dominoes: 'Quelle figure vient à la place du point d’interrogation ?',
      },
      intro: 'Deux types de questions, sur le modèle de la démo officielle de travaillerpour.be : les <b>séries</b> (quelle figure suit ?) ' +
        'et les <b>boutons</b> (que fait chaque bouton du champignon avec une figure ou des lettres ?). ' +
        'Vous choisissez chaque fois parmi quatre réponses. Après chaque réponse, vous recevez l’explication.',
      kindLabel: 'Type de questions',
      countLabel: 'Nombre de questions',
      levelLabel: 'Niveau',
      limitLabel: 'Temps par question',
      unlimited: 'Illimité',
      limitInfo: 'Avec une limite de temps, une question sans réponse compte comme fausse.',
      keysTip: 'Astuce : <kbd>1</kbd>–<kbd>5</kbd> ou <kbd>A</kbd>–<kbd>E</kbd> pour choisir, <kbd>Entrée</kbd> pour la question suivante.',
      start: 'Commencer →',
      progress: 'Votre progression',
      noProgress: 'Aucun exercice pour l’instant. Vos résultats sont uniquement enregistrés dans ce navigateur.',
      sessions: 'Exercices', solved: 'Questions résolues', correctPct: 'Correct', avgTime: 'Temps moyen par question',
      perCat: 'Par type de règle', lastSessions: 'Derniers exercices',
      colWhen: 'Quand', colLevel: 'Niveau', colScore: 'Score', colTime: 'Temps moyen',
      clearHistory: 'Effacer l’historique',
      confirmClear: 'Effacer tous les résultats ?',
      practiceTitle: 'S’entraîner avec explications',
      questionInfo: (n, count, score) => `Question ${n} sur ${count} · ${score} correcte${score > 1 ? 's' : ''}`,
      reviewInfo: n => `Revoir · question ${n}`,
      stop: 'arrêter',
      timeLeft: t => `encore ${t}`,
      buttonsLead: 'Un bouton noir est enfoncé. Chaque bouton effectue toujours la même opération.',
      diceLead: 'Chaque dé correspond à une opération fixe, selon son nombre de points. La place du dé n’a pas d’importance. Une opération s’applique à toutes les figures.',
      dominoLead: 'Une moitié du domino agit sur la grande figure, l’autre sur la petite. Chaque nombre de points correspond à une opération fixe ; une moitié vide ne fait rien. Astuce : commencez par la petite figure.',
      screenTask: (t, n) => `écran de base : question ${t} sur ${n}`,
      sameScreen: 'Même écran de base que la question précédente : la clé est la même.',
      base: 'base', end: 'fin',
      right: l => `✓ Correct — réponse ${l}`,
      timeUp: l => `⏱ Le temps est écoulé — la bonne réponse est ${l}`,
      wrong: l => `✗ Incorrect — la bonne réponse est ${l}`,
      youChose: (l, pts) => ` Vous avez choisi ${l} : cela ne correspond pas au point ${pts.join(' et ')} ci-dessous.`,
      noAnswer: 'Vous n’avez pas répondu à temps.',
      answeredIn: s => `Vous avez répondu en ${s} secondes.`,
      and: 'et',
      point: (first, n, opts) => `${first ? 'Le point' : 'le point'} ${n} élimine ${opts}`,
      strategy: '<b>Stratégie :</b> suivez un élément à la fois et éliminez ce qui ne correspond pas.',
      next: 'Question suivante →', toResult: 'Voir le résultat →', backToResult: '← Retour au résultat',
      resultTitle: 'Résultat',
      resultInfo: (level, n) => `${level} · ${n} questions`,
      outOf: n => ` / ${n} bonnes réponses`,
      avgLine: s => `En moyenne ${s} secondes par question.`,
      messages: [
        'Excellent ! Essayez un niveau plus difficile ou une limite de temps.',
        'Bon travail. Relisez l’explication de vos erreurs pour apprendre à reconnaître ces règles aussi.',
        'Vous êtes sur la bonne voie. Suivez un élément à la fois dans chaque question.',
        'Continuez à vous entraîner. Lisez bien l’explication de vos erreurs : les règles reviennent toujours.',
      ],
      allQuestions: 'Toutes les questions',
      questionN: n => `Question ${n}`,
      timeUpShort: 'temps écoulé',
      showExplanation: 'Voir l’explication',
      newSession: 'Nouvel exercice',
      toHome: 'Accueil',
      disclaimer: 'Site d’entraînement non officiel, sans lien avec le SPF BOSA. La démo officielle se trouve sur <a href="https://www.travaillerpour.be/fr" target="_blank" rel="noopener">travaillerpour.be</a>.',
      cat: c => CAT_FR[c] || c,
    },
  };

  const HIST_KEY = 'abstract-redeneren:history';
  const SET_KEY = 'abstract-redeneren:settings';
  const app = document.getElementById('app');
  const langBar = document.getElementById('lang');
  const footer = document.getElementById('footer');

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* geen opslag beschikbaar */ }
    },
  };

  const settings = Object.assign({ count: 10, level: 'medium', limit: 0, kind: 'mixed', lang: 'nl' }, store.get(SET_KEY, {}));
  let session = null;
  let timer = null;
  let screen = 'home';

  const t = () => TEXT[settings.lang] || TEXT.nl;
  // In het Frans staat er een spatie vóór ? : ; en !. Die moet onbreekbaar zijn, anders belandt het teken alleen op een nieuwe regel.
  const render = html => { app.innerHTML = settings.lang === 'fr' ? html.replace(/ ([?:;!])/g, '\u202f$1') : html; };
  const ruleText = r => r.text[settings.lang] || r.text.nl;
  const fmtTime = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const pct = (c, tot) => (tot ? Math.round((100 * c) / tot) : 0);
  const answered = q => q.choice !== undefined;
  const isCorrect = q => q.choice === q.correct;
  const letterList = idx => idx.map(i => LETTERS[i]).join(idx.length === 2 ? ` ${t().and} ` : ', ');
  const changingCats = q => [...new Set(q.rules.filter(r => r.changing).map(r => r.cat))];
  const current = () => session.questions[session.view];
  const elapsed = q => (Date.now() - q.shownAt) / 1000;

  function makeQuestion(kind, level) {
    const r = Math.random();
    const k = kind === 'mixed'
      ? (r < 0.35 ? 'series' : r < 0.6 ? 'buttons' : r < 0.7 ? 'letters' : r < 0.85 ? 'dice' : 'dominoes')
      : kind;
    if (k === 'series') return Puzzles.generate(level);
    if (k === 'dominoes') return Domino.generate(level);
    return Knoppen.generate(k, level);
  }

  // ---------- Taal ----------

  function renderLangBar() {
    document.documentElement.lang = settings.lang;
    document.title = t().appTitle;
    if (footer) footer.innerHTML = t().disclaimer;
    langBar.innerHTML = ['nl', 'fr'].map(l =>
      `<button class="${settings.lang === l ? 'on' : ''}" data-lang="${l}" aria-pressed="${settings.lang === l}">${l.toUpperCase()}</button>`).join('');
  }

  function rerender() {
    renderLangBar();
    if (screen === 'home') home();
    else if (screen === 'summary') summary();
    else renderQuestion();
  }

  // ---------- Startscherm ----------

  function seg(key, label, options, hint = '') {
    return `<div class="setting">
      <span class="label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
      <div class="seg">${options.map(([v, name]) =>
        `<button class="${String(settings[key]) === String(v) ? 'on' : ''}" data-action="set" data-key="${key}" data-value="${v}">${name}</button>`).join('')}</div>
    </div>`;
  }

  function catBars(cats) {
    return CATEGORIES.filter(c => cats[c] && cats[c][1]).map(c => {
      const [ok, tot] = cats[c], p = pct(ok, tot);
      return `<div class="bar"><div class="t">${t().cat(c)} <em>${p}% · ${ok}/${tot}</em></div><div class="track"><i class="${p < 60 ? 'low' : ''}" style="width:${p}%"></i></div></div>`;
    }).join('');
  }

  function mergeCats(records) {
    const out = {};
    for (const r of records) for (const [c, [ok, tot]] of Object.entries(r.cats || {})) {
      out[c] = out[c] || [0, 0]; out[c][0] += ok; out[c][1] += tot;
    }
    return out;
  }

  function progressCard(hist) {
    const T = t();
    if (!hist.length) {
      return `<div class="paper"><h2>${T.progress}</h2><p class="muted">${T.noProgress}</p></div>`;
    }
    const total = hist.reduce((s, r) => s + r.total, 0);
    const correct = hist.reduce((s, r) => s + r.correct, 0);
    const avgTime = hist.reduce((s, r) => s + r.avgTime * r.total, 0) / total;
    const last = hist.slice(-8).reverse();
    const fmtDate = d => new Date(d).toLocaleString(T.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return `<div class="paper">
      <h2>${T.progress}</h2>
      <div class="stats">
        <div class="stat"><div class="k">${T.sessions}</div><div class="v">${hist.length}</div></div>
        <div class="stat"><div class="k">${T.solved}</div><div class="v">${total}</div></div>
        <div class="stat"><div class="k">${T.correctPct}</div><div class="v">${pct(correct, total)}%</div></div>
        <div class="stat"><div class="k">${T.avgTime}</div><div class="v">${Math.round(avgTime)} s</div></div>
      </div>
      <h3>${T.perCat}</h3>
      <div class="bars">${catBars(mergeCats(hist))}</div>
      <h3>${T.lastSessions}</h3>
      <table>
        <tr><th>${T.colWhen}</th><th>${T.colLevel}</th><th>${T.colScore}</th><th>${T.colTime}</th></tr>
        ${last.map(r => `<tr><td>${fmtDate(r.date)}</td><td>${T.levels[r.level] || r.level}</td><td>${r.correct}/${r.total}</td><td>${Math.round(r.avgTime)} s</td></tr>`).join('')}
      </table>
      <p style="margin:16px 0 0; font-size:13px"><button class="link" data-action="clear">${T.clearHistory}</button></p>
    </div>`;
  }

  function home() {
    stopTimer();
    screen = 'home';
    session = null;
    const T = t();
    const demo = Puzzles.generate('easy');
    render(`
      <div class="top"><h1>${T.appTitle}</h1><span class="info">${T.appSub}</span></div>
      <div class="paper">
        <p class="intro">${T.intro}</p>
        <div class="series" style="margin-bottom:26px">${demo.series.map((f, i) => `<div class="cell">${figSvg(f, 64)}${i + 1}</div>`).join('')}<div class="cell">${unknownSvg(64)}${demo.series.length + 1}</div></div>
        ${seg('kind', T.kindLabel, Object.entries(T.kinds), T.kindInfo[settings.kind])}
        ${seg('count', T.countLabel, [[5, '5'], [10, '10'], [20, '20']])}
        ${seg('level', T.levelLabel, Object.entries(T.levels), T.levelInfo[settings.level])}
        ${seg('limit', T.limitLabel, [[0, T.unlimited], [90, '90 s'], [60, '60 s'], [45, '45 s']], T.limitInfo)}
        <div class="bottom">
          <span class="keys">${T.keysTip}</span>
          <button class="primary" data-action="start">${T.start}</button>
        </div>
      </div>
      ${progressCard(store.get(HIST_KEY, []))}`);
  }

  // ---------- Vraag ----------

  function start() {
    session = { settings: { ...settings }, questions: [], view: -1, saved: false };
    next();
  }

  function next() {
    const s = session.settings;
    if (session.view + 1 >= s.count) { summary(); return; }
    const level = s.level === 'mixed' ? ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)] : s.level;
    const prev = session.questions[session.questions.length - 1];
    const q = prev && prev.kind === 'dominoes' && prev.task < prev.tasks
      ? Domino.nextTask(prev) // tweede vraag bij hetzelfde basisscherm
      : makeQuestion(s.kind || 'mixed', level);
    q.shownAt = Date.now();
    session.questions.push(q);
    session.view = session.questions.length - 1;
    screen = 'question';
    renderQuestion();
    startTimer();
    window.scrollTo({ top: 0 });
  }

  function choose(i) {
    const q = current();
    if (answered(q)) return;
    const limit = session.settings.limit;
    q.choice = i;
    q.time = limit ? Math.min(elapsed(q), limit) : elapsed(q);
    stopTimer();
    renderQuestion();
    const fb = app.querySelector('.feedback');
    if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function feedback(q) {
    const T = t();
    const right = LETTERS[q.correct];
    let verdict, sub = '';
    if (isCorrect(q)) {
      verdict = `<p class="verdict">${T.right(right)}</p>`;
    } else if (q.choice === null) {
      verdict = `<p class="verdict bad">${T.timeUp(right)}</p>`;
    } else {
      verdict = `<p class="verdict bad">${T.wrong(right)}</p>`;
      sub = T.youChose(LETTERS[q.choice], q.violations[q.choice].map(ri => ri + 1));
    }
    const time = q.choice === null ? T.noAnswer : T.answeredIn(Math.round(q.time));
    const steps = q.elimination.map((s, n) => T.point(n === 0, s.rule + 1, letterList(s.options))).join(', ');
    return `<div class="feedback">
      ${verdict}
      <p class="meta">${time}${sub}</p>
      <ul class="rules">${q.rules.map((r, i) => `<li class="${r.changing ? '' : 'const'}"><span class="num">${i + 1}</span><div>${ruleText(r)}</div></li>`).join('')}</ul>
      <p class="tip">${T.strategy} ${steps}.</p>
    </div>`;
  }

  const drawItem = (q, f, size) => {
    if (q.kind === 'series') return figSvg(f, size);
    if (q.kind === 'dominoes') return Domino.draw(f, size);
    return Knoppen.draw(q.kind, f, size);
  };
  // Het symbool tussen basis en eind: een paddenstoel met knoppen of een domino.
  const symbol = (q, row) => {
    if (q.kind === 'dominoes') return Domino.dominoSvg(row.domino);
    if (q.kind === 'dice') return Knoppen.diceSvg(row.dice);
    return Knoppen.mushroomSvg(row.buttons);
  };

  function stem(q, done) {
    if (q.kind === 'series') {
      const n = q.series.length + 1;
      const last = done ? `<div class="cell answer">${figSvg(q.answer)}${n}</div>` : `<div class="cell">${unknownSvg()}${n}</div>`;
      return `<div class="series">${q.series.map((f, i) => `<div class="cell">${figSvg(f)}${i + 1}</div>`).join('')}${last}</div>`;
    }
    const row = (num, r, end) =>
      `<span class="rownum">${num}</span><div>${drawItem(q, r.base, 64)}</div><div>${symbol(q, r)}</div><div>${end}</div>`;
    const ending = done ? `<div class="answer">${drawItem(q, q.answer, 64)}</div>` : '<span class="unknown-q">?</span>';
    return `<div class="analogy">
      <span></span><span class="head">${t().base}</span><span></span><span class="head">${t().end}</span>
      ${q.rows.map((r, i) => row(i + 1, r, drawItem(q, r.end, 64))).join('')}
      <div class="sep"></div>
      ${row('', q.question, ending)}
    </div>`;
  }

  function renderQuestion() {
    const T = t();
    const q = current();
    const s = session.settings;
    const done = answered(q);
    const review = screen === 'review';
    const n = session.view + 1;
    const score = session.questions.filter(x => answered(x) && isCorrect(x)).length;
    const info = review
      ? T.reviewInfo(n)
      : `${T.questionInfo(n, s.count, score)} · <span class="clock" id="clock"></span> · <button class="link" data-action="stop">${T.stop}</button>`;
    const screenNote = q.kind === 'dominoes'
      ? `<p class="lead"><b>${T.screenTask(q.task, q.tasks)}</b>${q.task > 1 ? ` · ${T.sameScreen}` : ''}</p>`
      : '';

    const optClass = i => {
      if (!done) return 'pickable';
      if (i === q.correct) return 'right';
      if (i === q.choice) return 'wrong';
      return 'dim';
    };
    const button = review
      ? `<button class="primary" data-action="back">${T.backToResult}</button>`
      : done
        ? `<button class="primary" data-action="next">${n >= s.count ? T.toResult : T.next}</button>`
        : '';

    render(`
      <div class="top"><h1>${T.practiceTitle}</h1><span class="info">${info}</span></div>
      <div class="paper">
        <p class="q">${T.titles[q.kind]}</p>
        ${q.kind === 'series' ? '' : `<p class="lead">${{ dominoes: T.dominoLead, dice: T.diceLead }[q.kind] || T.buttonsLead}</p>`}
        ${screenNote}
        ${stem(q, done)}
        <div class="options">${q.options.map((o, i) =>
          `<${done ? 'div' : 'button'} class="opt ${optClass(i)}" ${done ? '' : `data-action="choose" data-i="${i}"`}>${drawItem(q, o, 72)}${LETTERS[i]}</${done ? 'div' : 'button'}>`).join('')}</div>
        ${done ? feedback(q) : ''}
        <div class="bottom">
          <div class="chips">${done
            ? changingCats(q).map(c => `<span>${T.cat(c)}</span>`).join('')
            : `<span>${T.kinds[q.kind]}</span><span>${T.levels[q.level]}</span>`}</div>
          ${button}
        </div>
      </div>`);
    updateClock();
  }

  // ---------- Timer ----------

  function startTimer() {
    stopTimer();
    timer = setInterval(updateClock, 250);
  }

  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function updateClock() {
    const el = document.getElementById('clock');
    if (!el || !session) return;
    const q = current();
    if (answered(q)) { el.textContent = fmtTime(q.time); return; }
    const limit = session.settings.limit;
    if (!limit) { el.textContent = fmtTime(elapsed(q)); return; }
    const left = limit - elapsed(q);
    if (left <= 0) { choose(null); return; }
    el.textContent = t().timeLeft(fmtTime(Math.ceil(left)));
    el.classList.toggle('low', left <= 10);
  }

  // ---------- Resultaat ----------

  function stop() {
    stopTimer();
    const done = session.questions.filter(answered);
    if (!done.length) { home(); return; }
    session.questions = done;
    summary();
  }

  function summary() {
    stopTimer();
    screen = 'summary';
    const T = t();
    const qs = session.questions;
    const correct = qs.filter(isCorrect).length;
    const avgTime = qs.reduce((sum, q) => sum + q.time, 0) / qs.length;
    const cats = {};
    for (const q of qs) for (const c of changingCats(q)) {
      cats[c] = cats[c] || [0, 0];
      cats[c][1]++;
      if (isCorrect(q)) cats[c][0]++;
    }
    if (!session.saved) {
      const hist = store.get(HIST_KEY, []);
      hist.push({ date: new Date().toISOString(), level: session.settings.level, total: qs.length, correct, avgTime, cats });
      store.set(HIST_KEY, hist.slice(-200));
      session.saved = true;
    }
    const p = pct(correct, qs.length);
    const message = T.messages[p >= 90 ? 0 : p >= 70 ? 1 : p >= 50 ? 2 : 3];

    render(`
      <div class="top"><h1>${T.resultTitle}</h1><span class="info">${T.resultInfo(T.levels[session.settings.level], qs.length)}</span></div>
      <div class="paper">
        <p class="score">${correct}<small>${T.outOf(qs.length)}</small></p>
        <p class="meta" style="margin-top:10px">${T.avgLine(Math.round(avgTime))} ${message}</p>
        <h3 style="margin-top:22px">${T.perCat}</h3>
        <div class="bars">${catBars(cats)}</div>
        <h3>${T.allQuestions}</h3>
        <ul class="qlist">${qs.map((q, i) => `
          <li class="${isCorrect(q) ? 'ok' : 'ko'}">
            <span class="mark">${isCorrect(q) ? '✓' : '✗'}</span>
            <span>${T.questionN(i + 1)}</span>
            <span class="muted cats">${changingCats(q).map(T.cat).join(', ')}</span>
            <span class="muted secs">${q.choice === null ? T.timeUpShort : `${Math.round(q.time)} s`}</span>
            <button class="link" data-action="review" data-i="${i}">${T.showExplanation}</button>
          </li>`).join('')}</ul>
        <div class="actions">
          <button class="primary" data-action="start">${T.newSession}</button>
          <button class="secondary" data-action="home">${T.toHome}</button>
        </div>
      </div>`);
    window.scrollTo({ top: 0 });
  }

  function review(i) {
    screen = 'review';
    session.view = i;
    renderQuestion();
    window.scrollTo({ top: 0 });
  }

  // ---------- Invoer ----------

  langBar.addEventListener('click', e => {
    const el = e.target.closest('[data-lang]');
    if (!el || el.dataset.lang === settings.lang) return;
    settings.lang = el.dataset.lang;
    store.set(SET_KEY, settings);
    rerender();
  });

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const { action } = el.dataset;
    if (action === 'set') {
      const { key, value } = el.dataset;
      settings[key] = key === 'level' || key === 'kind' ? value : Number(value);
      store.set(SET_KEY, settings);
      home();
    } else if (action === 'start') start();
    else if (action === 'choose') choose(Number(el.dataset.i));
    else if (action === 'next') next();
    else if (action === 'stop') stop();
    else if (action === 'home') home();
    else if (action === 'review') review(Number(el.dataset.i));
    else if (action === 'back') summary();
    else if (action === 'clear') {
      if (confirm(t().confirmClear)) { store.set(HIST_KEY, []); home(); }
    }
  });

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (screen === 'review' && e.key === 'Escape') { summary(); return; }
    if (screen !== 'question') return;
    const q = current();
    if (!answered(q)) {
      const k = e.key.toLowerCase();
      const n = q.options.length;
      const i = k.length === 1 ? Math.max('12345'.slice(0, n).indexOf(k), 'abcde'.slice(0, n).indexOf(k)) : -1;
      if (i >= 0) { e.preventDefault(); choose(i); }
    } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
  });

  renderLangBar();
  home();
})();
