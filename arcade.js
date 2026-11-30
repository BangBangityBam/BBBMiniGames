const tr = window.arcadeUi.translate;
const $ = (id) => document.getElementById(id),
  c = $('c'),
  ctx = c.getContext('2d'),
  names = ['Last Pixel Standing', 'Escape Your Shadow', 'Trust Your Eyes'],
  descriptions = [
    'Überlebe die verschwindende Arena und die Bots.',
    'Deine vergangenen Bewegungen verfolgen dich. Weiche Gefahren aus.',
    'Achte auf echte und falsche Gefahren und wechselnde Regeln.'
  ],
  variants = [
    ['Classic', 'Endless', 'Chaos', 'Hardcore', 'Teams'],
    ['Classic', 'Multiple Shadows', 'Laser Escape', 'Darkness', 'Chaos'],
    ['Classic', 'Reverse', 'Don’t Move', 'Keep Moving', 'Illusion', 'Chaos']
  ],
  difficulties = ['Easy', 'Normal', 'Hard', 'Extreme'];
let mode = 0,
  cfg,
  run,
  running = false,
  paused = false,
  frame = 0,
  last = 0,
  t = 0,
  p,
  bots,
  tiles,
  history,
  shadows,
  hazards,
  nextDrop,
  nextShadow,
  nextHazard,
  nextTrick,
  reverse,
  swap,
  noticeUntil,
  countdown,
  grid,
  acc = 0,
  audio,
  moving = false;
const rand = (n) => Math.random() * n,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const defaults = () => ({
  variant: 'Classic',
  difficulty: 'Normal',
  control: 'joy',
  size: 100,
  opacity: 70,
  side: 'left',
  sound: true,
  music: true,
  vibration: true,
  fps: '60',
  color: '#65f2d0',
  theme: '#34445b',
  shape: 'circle',
  face: 'smile',
  outline: true,
  pattern: 'grid',
  accent: '#7088a5',
  bots: 7,
  arena: 12,
  speed: 130,
  warning: true,
  delay: 10,
  shadowCount: 3,
  shadowColor: '#ed638c',
  obstacles: true,
  laser: true,
  zones: true,
  fake: true,
  reverse: true,
  swap: true,
  illusion: true,
  frequency: 'Mittel',
  reduced: false,
  custom: false,
  seen: false
});
const key = () => 'miniArcade47.' + mode;
// Saved settings, scores and backup format
const stateVersion = 2;
const maximumBackupSize = 4 * 1024 * 1024;
const stateKey = () => key() + '.state';
let stateWarning = '',
  storageWarning = '';
const sessionSettings = new Map();
const sessionRecords = new Map();
function checksum(text) {
  let a = 2166136261,
    b = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 2246822519);
    b ^= b >>> 13;
  }
  return (a >>> 0).toString(16) + ':' + (b >>> 0).toString(16);
}
function normalizeConfig(input, id = mode) {
  const result = defaults();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const name of Object.keys(result)) {
    if (typeof result[name] === 'boolean' && typeof input[name] === 'boolean')
      result[name] = input[name];
  }
  const options = {
    variant: variants[id],
    difficulty: difficulties,
    control: ['joy', 'pad'],
    side: ['left', 'right'],
    fps: ['30', '60', '90', '120', 'max'],
    shape: ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon'],
    face: ['none', 'smile', 'grin', 'eyes'],
    pattern: ['plain', 'grid', 'dots', 'diagonal'],
    frequency: ['Niedrig', 'Mittel', 'Hoch']
  };
  for (const [name, values] of Object.entries(options))
    if (values.includes(input[name])) result[name] = input[name];
  for (const [name, min, max] of [
    ['size', 60, 140],
    ['opacity', 20, 100],
    ['bots', 1, 15],
    ['speed', 80, 200],
    ['delay', 2, 10],
    ['shadowCount', 1, 5]
  ]) {
    if (Number.isFinite(input[name]))
      result[name] = Math.round(Math.max(min, Math.min(max, input[name])));
  }
  if ([8, 12, 16].includes(+input.arena)) result.arena = +input.arena;
  for (const name of ['color', 'theme', 'shadowColor', 'accent']) {
    if (typeof input[name] === 'string' && /^#[0-9a-f]{6}$/i.test(input[name]))
      result[name] = input[name];
  }
  return result;
}
function validRecord(r, id) {
  return (
    r &&
    Number.isFinite(r.time) &&
    r.time >= 0 &&
    r.time <= 86400 &&
    variants[id].includes(r.variant) &&
    difficulties.includes(r.difficulty) &&
    typeof r.win === 'boolean' &&
    typeof r.custom === 'boolean' &&
    (r.legacy === undefined || r.legacy === true)
  );
}
function normalizeRecords(values, id) {
  return values
    .filter((r) => validRecord(r, id))
    .map(({ time, win, variant, difficulty, custom, legacy }) =>
      legacy
        ? { time, win, variant, difficulty, custom, legacy: true }
        : { time, win, variant, difficulty, custom }
    );
}
function sealState(id, settings, results) {
  const payload = JSON.stringify({ mode: id, cfg: settings, records: results });
  return { format: 'mini-arcade', version: stateVersion, payload, checksum: checksum(payload) };
}
function readState(envelope, id) {
  if (
    !envelope ||
    envelope.format !== 'mini-arcade' ||
    envelope.version !== stateVersion ||
    typeof envelope.payload !== 'string' ||
    checksum(envelope.payload) !== envelope.checksum
  )
    throw Error('Integrity');
  const data = JSON.parse(envelope.payload);
  if (
    data.mode !== id ||
    !data.cfg ||
    typeof data.cfg !== 'object' ||
    Array.isArray(data.cfg) ||
    !Array.isArray(data.records) ||
    !data.records.every((r) => validRecord(r, id))
  )
    throw Error('Invalid backup');
  return { cfg: normalizeConfig(data.cfg, id), records: normalizeRecords(data.records, id) };
}
function announceStorage() {
  const label = $('dataStatus');
  label.textContent = tr(stateWarning || storageWarning);
  label.hidden = !label.textContent;
}
function load() {
  stateWarning = storageWarning = '';
  const pending = sessionSettings.get(mode);
  let current;
  try {
    current = localStorage.getItem(stateKey());
  } catch {
    storageWarning = 'Browserspeicher ist nicht verfügbar. Daten bleiben nur in dieser Sitzung.';
    return pending ?? defaults();
  }
  if (current !== null) {
    try {
      const saved = readState(JSON.parse(current), mode).cfg;
      if (pending)
        storageWarning = 'Änderungen dieser Sitzung konnten bisher nicht gespeichert werden.';
      return pending ?? saved;
    } catch {
      stateWarning =
        'Gespeicherte Daten sind beschädigt oder verändert. Das Original bleibt erhalten.';
      return pending ?? defaults();
    }
  }
  let settings = defaults(),
    legacyRecords = [];
  try {
    const legacy = localStorage.getItem(key());
    const rawRecords = localStorage.getItem(key() + '.records');
    const previousControl = localStorage.getItem('miniArcade.control.' + mode);
    const legacySettings = JSON.parse(legacy ?? '{}');
    if (!legacySettings || typeof legacySettings !== 'object' || Array.isArray(legacySettings))
      throw Error('Invalid settings');
    settings = normalizeConfig({ control: previousControl, ...legacySettings });
    if (rawRecords !== null) {
      const list = JSON.parse(rawRecords);
      if (!Array.isArray(list) || !list.every((r) => validRecord(r, mode)))
        throw Error('Invalid records');
      legacyRecords = normalizeRecords(list, mode);
    }
    if (legacy !== null || rawRecords !== null || previousControl !== null) {
      const results = sessionRecords.get(mode) ?? legacyRecords;
      if (!commitState(pending ?? settings, results)) sessionRecords.set(mode, results);
      else {
        sessionRecords.delete(mode);
        sessionSettings.delete(mode);
      }
    }
  } catch {
    stateWarning =
      'Ältere Speicherdaten konnten nicht vollständig gelesen werden. Das Original bleibt erhalten.';
  }
  return pending ?? settings;
}
function commitState(settings, results) {
  try {
    localStorage.setItem(stateKey(), JSON.stringify(sealState(mode, settings, results)));
    storageWarning = '';
    return true;
  } catch {
    storageWarning =
      'Speichern fehlgeschlagen. Prüfe den freien Browserspeicher oder exportiere die Daten.';
    return false;
  }
}
function records() {
  try {
    const current = localStorage.getItem(stateKey());
    if (current !== null) {
      try {
        return readState(JSON.parse(current), mode).records;
      } catch {
        stateWarning =
          'Gespeicherte Daten sind beschädigt oder verändert. Das Original bleibt erhalten.';
        announceStorage();
      }
    }
  } catch {}
  return [];
}
function allRecords() {
  return [...records(), ...(sessionRecords.get(mode) || [])];
}
function save() {
  const results = allRecords();
  if (!stateWarning && commitState(cfg, results)) {
    sessionRecords.delete(mode);
    sessionSettings.delete(mode);
  } else sessionSettings.set(mode, { ...cfg });
  announceStorage();
}
function store(record) {
  const results = allRecords();
  if (!stateWarning && commitState(cfg, [...results, record])) {
    sessionRecords.delete(mode);
    sessionSettings.delete(mode);
  } else {
    sessionRecords.set(mode, [...(sessionRecords.get(mode) || []), record]);
    sessionSettings.set(mode, { ...cfg });
  }
  announceStorage();
}
function downloadData(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function importData(file) {
  if (!file) return;
  const id = mode;
  try {
    if (file.size > maximumBackupSize) throw Error('Size');
    const envelope = JSON.parse(await file.text());
    if (id !== mode || $('panel').hidden) return;
    let data;
    const legacy = envelope.version === undefined;
    if (legacy) {
      if (
        envelope.mode !== id ||
        !envelope.cfg ||
        typeof envelope.cfg !== 'object' ||
        Array.isArray(envelope.cfg) ||
        !Array.isArray(envelope.records) ||
        !envelope.records.every((r) => validRecord(r, id))
      )
        throw Error('Invalid backup');
      data = {
        cfg: normalizeConfig(envelope.cfg, id),
        records: normalizeRecords(envelope.records, id).map((r) => ({ ...r, legacy: true }))
      };
      if (
        !confirm(
          tr(
            'Diese ältere Sicherung hat keine Prüfsumme. Ihre Ergebnisse erscheinen nur in den Statistiken. Importieren?'
          )
        )
      )
        return;
    } else {
      data = readState(envelope, id);
      if (!confirm(tr('Einstellungen und Ergebnisse dieses Spiels durch die Sicherung ersetzen?')))
        return;
    }
    const saved = commitState(data.cfg, data.records);
    if (saved) {
      cfg = data.cfg;
      stateWarning = '';
      sessionRecords.delete(mode);
      sessionSettings.delete(mode);
      apply();
      $('settings').click();
    }
    announceStorage();
  } catch (error) {
    if (id === mode)
      alert(
        tr(
          error.message === 'Size'
            ? 'Die JSON-Sicherung ist grösser als 4 MB.'
            : 'Ungültige oder veränderte JSON-Sicherung. Prüfe, ob sie zu diesem Spiel gehört.'
        )
      );
  }
}
function backupControls(a) {
  button(a, 'JSON-Sicherung exportieren', () =>
    downloadData(sealState(mode, cfg, allRecords()), 'mini-arcade-' + mode + '.json')
  );
  if (stateWarning)
    button(a, 'Originaldaten exportieren', () => {
      try {
        const raw = [stateKey(), key(), key() + '.records'].map((name) => [
          name,
          localStorage.getItem(name)
        ]);
        downloadData({ mode, raw }, 'mini-arcade-original-' + mode + '.json');
      } catch {
        announceStorage();
      }
    });
  const label = document.createElement('label'),
    file = document.createElement('input');
  label.textContent = tr('Sicherung importieren (.json, bis 4 MB)');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.onchange = () => {
    const selected = file.files[0];
    file.value = '';
    importData(selected);
  };
  label.append(file);
  a.append(label);
}

// Navigation and round controls
const suspendedRounds = new Map();

function suspendRound() {
  const round = {
    run,
    t,
    p,
    bots,
    tiles,
    history,
    shadows,
    hazards,
    nextDrop,
    nextShadow,
    nextHazard,
    nextTrick,
    reverse,
    swap,
    noticeUntil,
    countdown,
    grid,
    acc,
    moving
  };
  suspendedRounds.set(mode, round);
  try {
    const data = JSON.stringify(round);
    sessionStorage.setItem(key() + '.round', JSON.stringify({ data, check: checksum(data) }));
  } catch {}
}

function readSuspendedRound() {
  if (suspendedRounds.has(mode)) return suspendedRounds.get(mode);
  try {
    const { data, check } = JSON.parse(sessionStorage.getItem(key() + '.round'));
    if (typeof data !== 'string' || data.length > maximumBackupSize || checksum(data) !== check)
      return null;
    const round = JSON.parse(data);
    if (
      !variants[mode].includes(round.run?.variant) ||
      !difficulties.includes(round.run.difficulty) ||
      !Number.isFinite(round.t) || round.t < 0 ||
      !Number.isFinite(round.p?.x) ||
      !Number.isFinite(round.p?.y) ||
      !Number.isInteger(round.grid) ||
      round.grid < 1 || round.grid > 20 ||
      round.tiles?.length !== round.grid * round.grid ||
      !['bots', 'tiles', 'history', 'shadows', 'hazards'].every((name) => Array.isArray(round[name]))
    )
      return null;
    suspendedRounds.set(mode, round);
    return round;
  } catch {
    return null;
  }
}

function clearSuspendedRound() {
  suspendedRounds.delete(mode);
  try {
    sessionStorage.removeItem(key() + '.round');
  } catch {}
}

function stop() {
  stopMenuMusic();
  $('pauseSettings')?.remove();
  running = false;
  paused = false;
  cancelAnimationFrame(frame);
  background = null;
  history = shadows = hazards = [];
  sync();
}
function backLabel(which) {
  if (which === 'sub') return '← Mini Arcade';
  return '← ' + tr(paused && which === 'panel' ? 'Zur pausierten Runde' : 'Spielmenü');
}
function screen(which) {
  $('game').dataset.screen = which;
  document.body.classList.toggle('arcade-playing', which === 'play');
  window.scrollTo(0, 0);
  $('back').textContent = backLabel(which);
  $('sub').hidden = which !== 'sub';
  if (which === 'sub') $('continueRound').hidden = !readSuspendedRound();
  $('panel').hidden = which !== 'panel';
  c.hidden = which !== 'play';
  $('actions').hidden = which !== 'play';
  $('controlSetting').hidden = which !== 'play';
  sync();
  syncMenuMusic();
}
function select(m) {
  stop();
  mode = m;
  cfg = load();
  announceStorage();
  $('game').dataset.game = String(m);
  $('tagline').textContent = tr(
    [
      'Überlebe als Letzter.',
      'Deine Vergangenheit verfolgt dich.',
      'Nicht alles ist so, wie es aussieht.'
    ][m]
  );
  $('menu').hidden = true;
  $('game').hidden = false;
  $('title').textContent = names[m];
  $('gameName').textContent = names[m];
  $('gameIcon').innerHTML = document
    .querySelector('[data-mode="' + m + '"]')
    .querySelector('svg').outerHTML;
  $('desc').textContent = tr(descriptions[m]);
  $('score').textContent = '';
  $('control').value = cfg.control;
  apply();
  screen('sub');
}
document
  .querySelectorAll('[data-mode]')
  .forEach((b) => (b.onclick = () => select(+b.dataset.mode)));
$('back').onclick = () => {
  if (paused && $('game').dataset.screen === 'panel') {
    returnToPausedRound();
    return;
  }
  if (!$('sub').hidden) {
    stop();
    $('game').hidden = true;
    $('menu').hidden = false;
    $('title').textContent = 'Mini Arcade';
    scheduleDailyCheck();
  } else {
    if (!confirmRoundAction('Runde pausieren und zum Spielmenü zurückkehren?')) return;
    if (paused) suspendRound();
    stop();
    screen('sub');
    $('score').textContent = '';
  }
};
function panel(title) {
  screen('panel');
  let a = $('panel');
  a.replaceChildren();
  let h = document.createElement('h2');
  h.textContent = tr(title);
  a.append(h);
  return a;
}
function button(a, label, fn) {
  let b = document.createElement('button');
  b.textContent = tr(label);
  b.onclick = fn;
  a.append(b);
  return b;
}
function field(a, label, k, options, custom = false) {
  let l = document.createElement('label');
  l.textContent = tr(label);
  let e = document.createElement(Array.isArray(options) ? 'select' : 'input');
  if (Array.isArray(options)) {
    for (let v of options) {
      let o = document.createElement('option');
      o.value = v;
      o.textContent = tr(v);
      e.append(o);
    }
    e.value = cfg[k];
  } else {
    Object.assign(e, options);
    if (e.type === 'checkbox') e.checked = cfg[k];
    else e.value = cfg[k];
  }
  e.onchange = () => {
    cfg[k] =
      e.type === 'checkbox'
        ? e.checked
        : e.type === 'range' || e.type === 'number' || k === 'arena'
          ? +e.value
          : e.value;
    if (custom) cfg.custom = true;
    save();
    apply();
  };
  l.append(e);
  a.append(l);
}
const check = { type: 'checkbox' },
  color = { type: 'color' },
  range = (min, max, step = 1) => ({ type: 'range', min, max, step });
function apply() {
  $('control').value = cfg.control;
  document.documentElement.style.setProperty('--key', (60 * cfg.size) / 100 + 'px');
  document.documentElement.style.setProperty('--base', (76 * cfg.size) / 100 + 'px');
  document.documentElement.style.setProperty('--knob', (34 * cfg.size) / 100 + 'px');
  document.documentElement.style.setProperty('--opacity', cfg.opacity / 100);
  $('joy').style.marginLeft = cfg.side === 'right' ? 'auto' : '0';
  $('joy').style.width = '75%';
  $('pad').style.justifyContent = cfg.side === 'right' ? 'end' : 'start';
}
$('modes').onclick = () => {
  let a = panel('Spielmodi');
  field(a, 'Modus', 'variant', variants[mode]);
  field(a, 'Schwierigkeit', 'difficulty', difficulties);
  field(a, 'Custom Mode', 'custom', check);
  button(a, 'Spielen', start);
};
$('settings').onclick = () => {
  let a = panel('Einstellungen');
  field(a, 'Steuerung (joy = Joystick, pad = Pfeile)', 'control', ['joy', 'pad']);
  field(a, 'Grösse', 'size', range(60, 140, 5));
  field(a, 'Sichtbarkeit', 'opacity', range(20, 100, 5));
  field(a, 'Position', 'side', ['left', 'right']);
  for (let [l, k] of [
    ['Sound', 'sound'],
    ['Musik', 'music'],
    ['Vibration', 'vibration']
  ])
    field(a, l, k, check);
  field(a, 'FPS', 'fps', ['30', '60', '90', '120', 'max']);
  button(a, 'Charaktereditor', () => editor(false));
  button(a, 'Theme-Editor', () => editor(true));
  if (mode === 0) {
    field(a, 'Bots', 'bots', range(1, 15), true);
    field(a, 'Arena', 'arena', ['8', '12', '16'], true);
    field(a, 'Tempo', 'speed', range(80, 200, 10), true);
    field(a, 'Vorwarnung', 'warning', check, true);
  }
  if (mode === 1) {
    field(a, 'Schattenverzögerung', 'delay', range(2, 10), true);
    field(a, 'Schattenanzahl', 'shadowCount', range(1, 5), true);
    field(a, 'Schattenfarbe', 'shadowColor', color);
    for (let [l, k] of [
      ['Hindernisse', 'obstacles'],
      ['Laser', 'laser'],
      ['Gefahrenzonen', 'zones']
    ])
      field(a, l, k, check, true);
  }
  if (mode === 2) {
    for (let [l, k] of [
      ['Falsche Hindernisse', 'fake'],
      ['Umkehr', 'reverse'],
      ['Farbwechsel', 'swap'],
      ['Täuschungen', 'illusion']
    ])
      field(a, l, k, check, true);
    field(a, 'Häufigkeit', 'frequency', ['Niedrig', 'Mittel', 'Hoch'], true);
    field(a, 'Reduzierte Effekte', 'reduced', check);
  }
  button(a, 'Vollbild', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      alert(tr('Dieser Browser erlaubt hier keinen Vollbildmodus.'));
    }
  });
  backupControls(a);
  button(a, 'Standard wiederherstellen', () => {
    cfg = defaults();
    save();
    apply();
    $('settings').click();
  });
};
const modeHelp = [
  {
    'Classic': 'Überlebe alle gegnerischen Bots. Orange Felder verschwinden nach der Warnung.',
    'Endless': 'Keine Bots: Bleibe möglichst lange auf den verbleibenden Feldern.',
    'Chaos': 'Mehrere zufällige Felder verschwinden gleichzeitig.',
    'Hardcore': 'Mehr Felder verschwinden pro Runde; plane deinen Fluchtweg früh.',
    'Teams': 'Blaue Bots sind Verbündete. Überlebe, bis alle Gegner ausgeschieden sind.'
  },
  {
    'Classic':
      'Ein Schatten wiederholt deine aufgezeichnete Route. Vermeide auch angekündigte Gefahren.',
    'Multiple Shadows': 'Bis zu fünf Schatten wiederholen frühere Bewegungen.',
    'Laser Escape': 'Weiche angekündigten horizontalen und vertikalen Lasern aus.',
    'Darkness': 'Nur die Umgebung deiner Figur bleibt gut sichtbar.',
    'Chaos': 'Achte gleichzeitig auf Schatten und unterschiedliche Gefahren.'
  },
  {
    'Classic': 'Weiche echten beweglichen Hindernissen aus.',
    'Reverse': 'Die Bewegungsrichtung wechselt zeitweise ins Gegenteil.',
    'Don’t Move': 'Bei STOPP! muss deine Figur während der aktiven Gefahrenphase stillstehen.',
    'Keep Moving':
      'Bei BEWEGEN! muss sich deine Figur während der aktiven Gefahrenphase bewegen. Gegen den Spielfeldrand zu drücken zählt als Stillstand.',
    'Illusion': 'Gefahren können ihre Farbe wechseln. Verlasse dich nicht allein auf Farben.',
    'Chaos': 'Beachte wechselnde Steuerung, Farben und Bewegungsregeln.'
  }
];
$('help').onclick = () => {
  let a = panel('Spielanleitung');
  let q = document.createElement('p');
  q.textContent = tr(descriptions[mode]);
  a.append(q);
  for (let [name, info] of Object.entries(modeHelp[mode])) {
    let h = document.createElement('h3');
    h.textContent = tr(name);
    let p = document.createElement('p');
    p.textContent = tr(info);
    a.append(h, p);
  }
  let controls = document.createElement('p');
  controls.textContent = tr(
    'Steuerung: WASD, Pfeiltasten oder die gewählte Touch-Steuerung. Bei Trust Your Eyes sind gestrichelte bewegliche Hindernisse während der aktiven Phase ungefährlich; auch echte Gefahren werden zunächst gestrichelt angekündigt.'
  );
  a.append(controls);
  button(a, 'Spielen', start);
};
$('play').onclick = () => {
  if (!cfg.seen) {
    cfg.seen = true;
    save();
    $('help').click();
  } else start();
};
$('ranks').onclick = () => {
  let a = panel('Bestenliste');
  let r = allRecords()
    .filter(
      (r) =>
        !r.legacy &&
        r.variant === cfg.variant &&
        r.difficulty === cfg.difficulty &&
        r.custom === cfg.custom
    )
    .sort((a, b) => b.time - a.time)
    .slice(0, 10);
  let q = document.createElement('p');
  q.textContent =
    tr(cfg.variant) + ' · ' + tr(cfg.difficulty) + (cfg.custom ? ' · ' + tr('Custom') : '');
  a.append(q);
  if (!r.length) {
    const empty = document.createElement('p');
    empty.textContent = tr('Noch keine Rekorde');
    a.append(empty);
  }
  r.forEach((r, i) => {
    let q = document.createElement('p');
    q.textContent = i + 1 + '. ' + r.time.toFixed(1) + ' s' + (r.win ? ' · ' + tr('Sieg') : '');
    a.append(q);
  });
};
$('stats').onclick = () => {
  let a = panel('Statistiken'),
    r = allRecords();
  a.append(
    document.createTextNode(
      tr('Spiele') +
        ': ' +
        r.length +
        ' · ' +
        tr('Siege') +
        ': ' +
        r.filter((x) => x.win).length +
        ' · ' +
        tr('Niederlagen') +
        ': ' +
        r.filter((x) => !x.win).length +
        ' · ' +
        tr('Spielzeit') +
        ': ' +
        Math.round(r.reduce((s, x) => s + x.time, 0)) +
        ' s · ' +
        tr('Rekord') +
        ': ' +
        r.reduce((max, x) => Math.max(max, x.time), 0).toFixed(1) +
        ' s' +
        (r.some((x) => x.legacy) ? ' · ' + tr('Enthält ältere, ungeprüfte Importe.') : '')
    )
  );
};
// Game-menu soundtracks and sound effects
const menuBeats = [0.28, 0.32, 0.25];
const menuMelodies = [
  [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 81, 79, 76, 74],
  [69, 72, 76, 72, 67, 71, 74, 71, 65, 69, 72, 76, 67, 71, 74, 76],
  [72, 75, 79, 82, 70, 74, 77, 81, 68, 72, 75, 79, 70, 74, 77, 74]
];
const menuBass = [
  [48, 50, 48, 55],
  [45, 43, 41, 43],
  [48, 46, 44, 46]
];
const menuNotes = new Set();
let menuMusicTimer = null,
  menuHasFocus = true;
function menuMusicAllowed() {
  return (
    cfg?.music &&
    menuHasFocus &&
    !document.hidden &&
    !$('game').hidden &&
    $('game').dataset.screen === 'sub'
  );
}
function stopMenuMusic() {
  clearInterval(menuMusicTimer);
  menuMusicTimer = null;
  for (const oscillator of menuNotes) oscillator.stop();
  menuNotes.clear();
}
function musicNote(step) {
  const beat = menuBeats[mode],
    i = step % 16,
    now = audio.currentTime;
  function voice(note, type, volume, length) {
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    menuNotes.add(oscillator);
    oscillator.onended = () => {
      menuNotes.delete(oscillator);
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(now);
    oscillator.stop(now + length + 0.01);
  }
  voice(menuMelodies[mode][i], 'triangle', 0.035, beat * 0.8);
  if (i % 2 === 0) voice(menuBass[mode][Math.floor(i / 4)], 'sine', 0.045, beat * 1.6);
}
function syncMenuMusic() {
  if (!menuMusicAllowed()) {
    stopMenuMusic();
    return;
  }
  if (menuMusicTimer !== null) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const play = () => {
      if (!menuMusicAllowed() || audio.state !== 'running' || menuMusicTimer !== null) return;
      let step = 0;
      const tick = () => {
        if (menuMusicAllowed() && audio.state === 'running') musicNote(step++);
        else if (!menuMusicAllowed()) stopMenuMusic();
      };
      menuMusicTimer = setInterval(tick, menuBeats[mode] * 1000);
      tick();
    };
    if (audio.state === 'running') play();
    else
      audio
        .resume()
        .then(play)
        .catch(() => {});
  } catch {}
}
window.addEventListener('blur', () => {
  menuHasFocus = false;
  stopMenuMusic();
});
window.addEventListener('focus', () => {
  menuHasFocus = true;
  syncMenuMusic();
});
window.addEventListener('pagehide', () => {
  menuHasFocus = false;
  stopMenuMusic();
});
window.addEventListener('pageshow', () => {
  menuHasFocus = true;
  syncMenuMusic();
});
document.addEventListener('visibilitychange', syncMenuMusic);
document.addEventListener('pointerdown', syncMenuMusic, { capture: true });
function beep(freq = 440) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume().catch(() => {});
    let o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = freq;
    g.gain.value = 0.025;
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
    o.stop(audio.currentTime + 0.15);
  } catch {}
}
function start() {
  if (readSuspendedRound() && !confirm(tr('Pausierte Runde ersetzen?'))) return;
  clearSuspendedRound();
  stop();
  run = { ...cfg, factor: difficultyFactors[difficulties.indexOf(cfg.difficulty)] };
  if (!run.custom) {
    let d = defaults();
    for (let k of [
      'bots',
      'arena',
      'speed',
      'warning',
      'delay',
      'shadowCount',
      'obstacles',
      'laser',
      'zones',
      'fake',
      'reverse',
      'swap',
      'illusion',
      'frequency'
    ])
      run[k] = d[k];
  }
  if (run.sound) beep();
  scoreText = '';
  $('score').textContent = '';
  t = 0;
  countdown = 3;
  acc = 0;
  p = { x: 180, y: 180 };
  grid = +run.arena;
  tiles = Array.from({ length: grid * grid }, () => ({ state: 0, until: 0 }));
  bots = Array.from({ length: run.variant === 'Endless' ? 0 : run.bots }, (_, i) => ({
    x: 35 + (i % 5) * 70,
    y: i % 2 ? 35 : 325,
    dir: rand(6.28),
    turn: 0,
    ally: run.variant === 'Teams' && i % 3 === 0
  }));
  history = [];
  shadows = [];
  hazards = [];
  nextDrop = 1;
  nextShadow = run.delay;
  nextHazard = 1;
  nextTrick = 8;
  reverse = swap = false;
  noticeUntil = 0;
  openRound();
}
function openRound() {
  background = document.createElement('canvas');
  background.width = background.height = 360;
  backdrop(background.getContext('2d'), run, 360, 360);
  $('score').textContent = scoreText = '';
  paused = true;
  screen('play');
  $('resume').click();
  paint();
}
$('continueRound').onclick = () => {
  const round = readSuspendedRound();
  if (!round) return;
  clearSuspendedRound();
  ({
    run,
    t,
    p,
    bots,
    tiles,
    history,
    shadows,
    hazards,
    nextDrop,
    nextShadow,
    nextHazard,
    nextTrick,
    reverse,
    swap,
    noticeUntil,
    countdown,
    grid,
    acc,
    moving
  } = round);
  updateRoundPresentation();
  openRound();
};
function end(msg, win = false) {
  const previous = allRecords().reduce(
    (best, r) =>
      !r.legacy &&
      r.variant === run.variant &&
      r.difficulty === run.difficulty &&
      r.custom === run.custom
        ? Math.max(best, r.time)
        : best,
    0
  );
  const result = {
    time: t,
    win,
    variant: run.variant,
    difficulty: run.difficulty,
    custom: run.custom
  };
  if (validRecord(result, mode)) store(result);
  stop();
  if (run.sound) beep(win ? 660 : 150);
  if (run.vibration) navigator.vibrate?.(100);
  let a = panel('Game Over');
  a.append(document.createTextNode(tr(msg) + ' · ' + t.toFixed(1) + ' s'));
  let best = document.createElement('p');
  best.textContent =
    (t > previous ? tr('Neuer persönlicher Rekord!') + ' ' : tr('Persönlicher Rekord') + ': ') +
    Math.max(t, previous).toFixed(1) +
    ' s';
  a.append(best);
  button(a, 'Erneut spielen', start);
  button(a, 'Spielmenü', () => screen('sub'));
}
$('pause').onclick = () => {
  if (!running) return;
  paused = true;
  running = false;
  cancelAnimationFrame(frame);
  sync();
  $('resume').hidden = false;
  $('pause').hidden = true;
  button($('actions'), 'Einstellungen', () => $('settings').click()).id = 'pauseSettings';
};
$('resume').onclick = () => {
  if (!paused) return;
  paused = false;
  running = true;
  last = paintAt = performance.now();
  sync();
  $('resume').hidden = true;
  $('pause').hidden = false;
  $('pauseSettings')?.remove();
  frame = requestAnimationFrame(loop);
};
$('again').onclick = () => {
  if (confirmRoundAction('Aktuelle Runde beenden und neu starten?')) start();
};
function confirmRoundAction(message) {
  if (!running && !paused) return true;
  const wasRunning = running;
  if (wasRunning) $('pause').click();
  if (confirm(tr(message))) return true;
  if (wasRunning && !document.hidden) $('resume').click();
  return false;
}
function returnToPausedRound() {
  updateRoundPresentation();
  backdrop(background.getContext('2d'), run, 360, 360);
  apply();
  screen('play');
  paint();
  $('resume').focus({ preventScroll: true });
}
function updateRoundPresentation() {
  // Presentation and effects can change immediately; game rules are set when a round starts.
  for (const key of [
    'control',
    'sound',
    'vibration',
    'fps',
    'color',
    'theme',
    'shape',
    'face',
    'outline',
    'pattern',
    'accent',
    'shadowColor',
    'reduced'
  ]) {
    run[key] = cfg[key];
  }
}

// Keyboard and pointer input
const keymap = {
  ArrowUp: 'up',
  w: 'up',
  ArrowDown: 'down',
  s: 'down',
  ArrowLeft: 'left',
  a: 'left',
  ArrowRight: 'right',
  d: 'right'
};
const held = new Map(),
  touch = new Map();
let jid = null,
  jx = 0,
  jy = 0,
  ox = 0,
  oy = 0;
const joy = $('joy');
function reset() {
  held.clear();
  for (const button of $('pad').querySelectorAll('[data-key]')) {
    for (const id of touch.keys())
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }
  touch.clear();
  if (jid !== null && joy.hasPointerCapture(jid)) joy.releasePointerCapture(jid);
  jid = null;
  jx = jy = 0;
  joy.classList.remove('active');
  $('base').hidden = $('knob').hidden = true;
}
function sync() {
  reset();
  $('pad').hidden = !running || $('control').value !== 'pad';
  joy.hidden = !running || $('control').value !== 'joy';
}
$('control').onchange = () => {
  try {
    cfg.control = $('control').value;
    if (run) run.control = cfg.control;
    save();
  } catch {}
  sync();
  $('control').blur();
};
addEventListener('keydown', (e) => {
  let k = keymap[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (running && k && !['SELECT', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
    e.preventDefault();
    held.set(e.code || e.key, k);
  }
});
addEventListener('keyup', (e) => held.delete(e.code || e.key));
function suspendGame() {
  if (running) $('pause').click();
  else reset();
}
addEventListener('blur', suspendGame);
addEventListener('pagehide', suspendGame);
addEventListener('resize', reset);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspendGame();
});
document.querySelectorAll('[data-key]').forEach((b) => {
  b.onpointerdown = (e) => {
    if (!running || e.button !== 0) return;
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    touch.set(e.pointerId, b.dataset.key);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = (e) => touch.delete(e.pointerId);
});
function pos(el, x, y) {
  el.style.left = x + 'px';
  el.style.top = y + 'px';
}
joy.onpointerdown = (e) => {
  if (!running || jid !== null || e.button !== 0) return;
  e.preventDefault();
  jid = e.pointerId;
  joy.setPointerCapture(jid);
  let r = joy.getBoundingClientRect();
  ox = e.clientX - r.left;
  oy = e.clientY - r.top;
  joy.classList.add('active');
  for (let id of ['base', 'knob']) {
    $(id).hidden = false;
    pos($(id), ox, oy);
  }
};
joy.onpointermove = (e) => {
  if (e.pointerId !== jid) return;
  let r = joy.getBoundingClientRect(),
    x = e.clientX - r.left - ox,
    y = e.clientY - r.top - oy,
    n = Math.hypot(x, y),
    rad = Math.max(24, Math.min(48, r.height * 0.32));
  jx = n > 7 ? x / n : 0;
  jy = n > 7 ? y / n : 0;
  pos($('knob'), ox + x * Math.min(1, rad / (n || 1)), oy + y * Math.min(1, rad / (n || 1)));
};
joy.onpointerup =
  joy.onpointercancel =
  joy.onlostpointercapture =
    (e) => {
      if (e.pointerId !== jid) return;
      jid = null;
      jx = jy = 0;
      joy.classList.remove('active');
      $('base').hidden = $('knob').hidden = true;
    };
const directionBits = { left: 1, right: 2, up: 4, down: 8 };
function direction() {
  let mask = 0;
  for (const key of held.values()) mask |= directionBits[key];
  for (const key of touch.values()) mask |= directionBits[key];
  return mask ? [+!!(mask & 2) - +!!(mask & 1), +!!(mask & 8) - +!!(mask & 4)] : [jx, jy];
}

function move(o, x, y, dt, s) {
  let n = Math.hypot(x, y);
  if (n) {
    o.x = Math.max(7, Math.min(353, o.x + (x / n) * dt * s));
    o.y = Math.max(7, Math.min(353, o.y + (y / n) * dt * s));
  }
}
function tile(o) {
  return tiles[Math.floor((o.y / 360) * grid) * grid + Math.floor((o.x / 360) * grid)];
}
function character(g, x, y, cfg, r = 7) {
  g.save();
  g.translate(x, y);
  g.fillStyle = cfg.color;
  g.strokeStyle = '#ffffff';
  g.lineWidth = Math.max(1, r / 7);
  g.beginPath();
  let sides = { triangle: 3, square: 4, diamond: 4, hexagon: 6, star: 10 }[cfg.shape];
  if (!sides) g.arc(0, 0, r, 0, Math.PI * 2);
  else {
    for (let i = 0; i < sides; i++) {
      let a = -Math.PI / 2 + (i * 2 * Math.PI) / sides + (cfg.shape === 'square' ? Math.PI / 4 : 0),
        rr = cfg.shape === 'star' && i % 2 ? r * 0.48 : r;
      let xx = Math.cos(a) * rr,
        yy = Math.sin(a) * rr;
      i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
    }
    g.closePath();
  }
  g.fill();
  if (cfg.outline) g.stroke();
  if (cfg.face !== 'none') {
    g.fillStyle = '#172030';
    for (let k of [-1, 1]) {
      g.beginPath();
      g.arc(k * r * 0.28, -r * 0.15, r * 0.1, 0, Math.PI * 2);
      g.fill();
    }
    if (cfg.face !== 'eyes') {
      g.strokeStyle = '#172030';
      g.beginPath();
      g.arc(0, r * 0.08, r * 0.29, 0, Math.PI);
      g.stroke();
      if (cfg.face === 'grin') {
        g.fillStyle = '#fff';
        g.fillRect(-r * 0.22, r * 0.1, r * 0.44, r * 0.13);
      }
    }
  }
  g.restore();
}
function backdrop(g, cfg, w, h) {
  g.fillStyle = cfg.theme;
  g.fillRect(0, 0, w, h);
  g.save();
  g.globalAlpha = 0.22;
  g.strokeStyle = g.fillStyle = cfg.accent;
  g.lineWidth = 1;
  if (cfg.pattern === 'grid') {
    for (let x = 0; x < w; x += 24) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y < h; y += 24) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  } else if (cfg.pattern === 'dots') {
    for (let x = 12; x < w; x += 24)
      for (let y = 12; y < h; y += 24) {
        g.beginPath();
        g.arc(x, y, 2, 0, Math.PI * 2);
        g.fill();
      }
  } else if (cfg.pattern === 'diagonal') {
    for (let x = -h; x < w; x += 24) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + h, h);
      g.stroke();
    }
  }
  g.restore();
}
function editor(theme) {
  let a = panel(theme ? 'Theme-Editor' : 'Charaktereditor'),
    preview = document.createElement('canvas');
  preview.width = 240;
  preview.height = 120;
  preview.style.cssText = 'width:100%;max-width:360px;height:auto;border-radius:12px';
  a.append(preview);
  let draw = () => {
    let g = preview.getContext('2d');
    backdrop(g, cfg, 240, 120);
    character(g, 120, 60, cfg, 30);
  };
  if (theme) {
    field(a, 'Hintergrund', 'theme', color);
    field(a, 'Akzentfarbe', 'accent', color);
    field(a, 'Muster', 'pattern', ['plain', 'grid', 'dots', 'diagonal']);
    for (let [name, bg, ac, pat] of [
      ['Neon', '#17203a', '#55eedd', 'grid'],
      ['Wald', '#16382b', '#91cf85', 'dots'],
      ['Weltraum', '#17152f', '#a78bfa', 'dots'],
      ['Retro', '#3a2735', '#ffbb77', 'diagonal']
    ])
      button(a, name, () => {
        Object.assign(cfg, { theme: bg, accent: ac, pattern: pat });
        save();
        editor(true);
      });
  } else {
    field(a, 'Farbe', 'color', color);
    field(a, 'Form', 'shape', ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon']);
    field(a, 'Gesicht', 'face', ['none', 'smile', 'grin', 'eyes']);
    field(a, 'Kontur', 'outline', check);
  }
  for (let e of a.querySelectorAll('input,select')) e.addEventListener('change', draw);
  draw();
  button(a, 'Zurück zu Einstellungen', () => $('settings').click());
}
function dot(o, color, player = false) {
  if (player) {
    character(ctx, o.x, o.y, run);
    return;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(o.x, o.y, 7, 0, Math.PI * 2);
  ctx.fill();
}
// Fixed-step simulation and rendering
const simulationStep = 1 / 60;
const difficultyFactors = [0.75, 1, 1.25, 1.55];
const tileColors = ['#ffffff12', '#ed9b43', '#10131c'];
const evasiveAngles = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
let paintAt = 0,
  background = null,
  scoreText = '';
function updateArena(dt) {
  if (t >= nextDrop) {
    const safe = tiles.filter((tile) => tile.state === 0);
    const n =
      run.variant === 'Chaos'
        ? Math.max(2, Math.round(grid * grid * 0.035))
        : run.variant === 'Hardcore'
          ? Math.max(2, Math.round(grid * grid * 0.028))
          : Math.max(1, Math.round(grid * grid * 0.014));
    for (let i = 0; i < n && safe.length; i++) {
      const square = safe.splice(Math.floor(rand(safe.length)), 1)[0];
      square.state = run.warning ? 1 : 2;
      square.until = t + 1.2 / run.factor;
    }
    nextDrop = t + Math.max(0.3, 1.2 / run.factor - t / 120);
  }
  for (const square of tiles) if (square.state === 1 && t >= square.until) square.state = 2;
  for (const bot of bots) {
    if (t > bot.turn || tile(bot).state !== 0) {
      const safe = evasiveAngles.filter(
        (angle) =>
          tile({
            x: Math.max(7, Math.min(353, bot.x + Math.cos(angle) * 22)),
            y: Math.max(7, Math.min(353, bot.y + Math.sin(angle) * 22))
          }).state === 0
      );
      bot.dir =
        safe.length && rand(1) < Math.min(0.95, 0.65 * run.factor)
          ? safe[Math.floor(rand(safe.length))]
          : rand(6.28);
      bot.turn = t + 0.25 + rand(0.65);
    }
    move(bot, Math.cos(bot.dir), Math.sin(bot.dir), dt, 85 * run.factor);
  }
  bots = bots.filter((bot) => tile(bot).state !== 2);
  if (tile(p).state === 2) end('Ausgeschieden');
  else if (run.variant !== 'Endless' && !bots.some((bot) => !bot.ally)) end('Gewonnen', true);
}
function updateShadows() {
  history.push({ x: p.x, y: p.y, t });
  if (t >= nextShadow) {
    shadows.push({ start: t, path: history, index: 0 });
    history = [];
    const cap = run.custom
      ? run.shadowCount
      : run.variant === 'Multiple Shadows'
        ? 5
        : run.variant === 'Classic'
          ? 1
          : run.shadowCount;
    while (shadows.length > cap) shadows.shift();
    nextShadow = t + run.delay;
  }
  for (const shadow of shadows) {
    const elapsed = (t - shadow.start) % run.delay,
      base = shadow.path[0].t;
    if (shadow.path[shadow.index].t - base > elapsed) shadow.index = 0;
    while (
      shadow.index + 1 < shadow.path.length &&
      shadow.path[shadow.index + 1].t - base <= elapsed
    )
      shadow.index++;
    if (t - shadow.start > 0.7 && dist(p, shadow.path[shadow.index]) < 14) {
      end('Schatten erwischt dich');
      return;
    }
  }
}
function updateTrust() {
  if (t < nextTrick) return;
  if (run.reverse && (run.variant === 'Reverse' || run.variant === 'Chaos' || run.custom))
    reverse = !reverse;
  if (run.swap && (run.variant === 'Illusion' || run.variant === 'Chaos' || run.custom))
    swap = !swap;
  nextTrick = t + 8 / run.factor;
  noticeUntil = t + 2;
}
function simulate(dt) {
  if (countdown > 0) {
    countdown = Math.max(0, countdown - dt);
    return;
  }
  t += dt;
  let [x, y] = direction();
  const oldX = p.x,
    oldY = p.y;
  if (reverse) {
    x = -x;
    y = -y;
  }
  move(p, x, y, dt, run.speed);
  moving = p.x !== oldX || p.y !== oldY;
  if (mode === 0) {
    updateArena(dt);
    return;
  }
  if (mode === 2) updateTrust();
  if (updateHazards()) {
    end(mode === 1 ? 'Hindernis getroffen' : 'Getroffen');
    return;
  }
  if (mode === 1) updateShadows();
}
function paint() {
  ctx.drawImage(background, 0, 0);
  if (countdown > 0) {
    ctx.fillStyle = 'white';
    ctx.font = 'bold 40px system-ui';
    ctx.fillText(Math.ceil(countdown), 160, 180);
    return;
  }
  let label = tr(run.variant) + ' · ' + t.toFixed(1) + ' s';
  if (mode === 0) {
    const size = 360 / grid;
    tiles.forEach((square, i) => {
      ctx.fillStyle = tileColors[square.state];
      ctx.fillRect((i % grid) * size + 1, Math.floor(i / grid) * size + 1, size - 2, size - 2);
    });
    for (const bot of bots) dot(bot, bot.ally ? '#55aaff' : '#ef7790');
    label += ' · ' + tr('Gegner') + ': ' + bots.filter((bot) => !bot.ally).length;
  } else {
    paintHazards();
    if (mode === 1) {
      for (const shadow of shadows) dot(shadow.path[shadow.index], run.shadowColor);
      if (run.variant === 'Darkness') {
        const gradient = ctx.createRadialGradient(p.x, p.y, 25, p.x, p.y, 105);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, '#10131c');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 360, 360);
      }
    } else {
      if (reverse) label += ' · ' + tr('Umgekehrt');
      if (run.variant === 'Don’t Move') label += ' · ' + tr('Bei Warnung stillstehen');
      if (run.variant === 'Keep Moving') label += ' · ' + tr('Bei Warnung bewegen');
      if (t < noticeUntil && !run.reduced) {
        ctx.fillStyle = 'white';
        ctx.font = '16px system-ui';
        ctx.fillText(tr('Regeln geändert'), 100, 20);
      }
    }
  }
  dot(p, run.color, true);
  if (label !== scoreText) {
    scoreText = label;
    $('score').textContent = label;
  }
}
function loop(now) {
  if (!running) return;
  const elapsed = Math.max(0, Math.min(0.2, (now - last) / 1000));
  last = now;
  acc += elapsed;
  while (acc + 1e-9 >= simulationStep) {
    acc -= simulationStep;
    simulate(simulationStep);
    if (!running) return;
  }
  if (run.fps === 'max' || now + 0.25 >= paintAt) {
    paint();
    const interval = 1000 / +run.fps;
    paintAt =
      run.fps === 'max'
        ? now
        : paintAt + (1 + Math.floor(Math.max(0, now - paintAt) / interval)) * interval;
  }
  frame = requestAnimationFrame(loop);
}
function spawnHazard() {
  const kinds =
    mode === 1
      ? [
          ...(run.obstacles ? ['moving'] : []),
          ...(run.laser ? ['laser'] : []),
          ...(run.zones ? ['zone'] : [])
        ]
      : ['moving'];
  if (mode === 1 && run.variant === 'Laser Escape' && !run.custom)
    kinds.splice(0, kinds.length, 'laser');
  if (
    mode === 2 &&
    ['Don’t Move', 'Keep Moving', 'Chaos'].includes(run.variant) &&
    !hazards.some((h) => h.kind === 'rule')
  )
    kinds.push('rule');
  if (kinds.length) {
    const kind = kinds[Math.floor(rand(kinds.length))],
      horizontal = rand(1) < 0.5;
    hazards.push({
      kind,
      horizontal,
      lane: Math.max(24, Math.min(336, (horizontal ? p.y : p.x) + (rand(1) - 0.5) * 90)),
      side: rand(1) < 0.5,
      fake: mode === 2 && run.fake && kind !== 'rule' && rand(1) < 0.35,
      born: t,
      x: p.x,
      y: p.y,
      speed: 100 * run.factor
    });
  }
  nextHazard =
    t +
    Math.max(0.7, 2.8 / run.factor - t * 0.02) *
      ({ Niedrig: 1.4, Mittel: 1, Hoch: 0.7 }[run.frequency] || 1);
}
function updateHazards() {
  if (t >= nextHazard) spawnHazard();
  let hit = false;
  for (const h of hazards) {
    const age = t - h.born,
      elapsed = Math.max(0, age - 0.85);
    h.active = age > 0.85;
    if (h.kind === 'moving') {
      const position = h.side ? 380 - elapsed * h.speed : -20 + elapsed * h.speed;
      h.drawX = h.horizontal ? (h.active ? position : h.side ? 345 : 15) : h.lane;
      h.drawY = h.horizontal ? h.lane : h.active ? position : h.side ? 345 : 15;
      if (h.active && !h.fake && Math.hypot(p.x - h.drawX, p.y - h.drawY) < 20) hit = true;
      h.done = elapsed * h.speed > 400;
    } else if (h.kind === 'laser') {
      if (h.active && Math.abs((h.horizontal ? p.y : p.x) - h.lane) < 17) hit = true;
      h.done = elapsed > 0.55;
    } else if (h.kind === 'zone') {
      if (h.active && dist(p, h) < 49) hit = true;
      h.done = elapsed > 0.8;
    } else {
      h.still = run.variant === 'Don’t Move' || (run.variant === 'Chaos' && h.side);
      if (h.active && moving === h.still) hit = true;
      h.done = elapsed > 0.4;
    }
  }
  hazards = hazards.filter((h) => !h.done);
  return hit;
}
function paintHazards() {
  for (const h of hazards) {
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = mode === 2 && swap ? '#65baff' : '#ff6978';
    ctx.globalAlpha = h.active ? 1 : 0.45;
    if (h.fake || !h.active) ctx.setLineDash([6, 5]);
    if (h.kind === 'moving') {
      if (mode === 2 && run.illusion && !run.reduced && h.active) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = swap ? '#ff6978' : '#65baff';
      }
      ctx.beginPath();
      ctx.arc(h.drawX, h.drawY, 13, 0, Math.PI * 2);
      if (h.fake || !h.active) ctx.stroke();
      else ctx.fill();
    } else if (h.kind === 'laser') {
      const rect = h.horizontal ? [0, h.lane - 10, 360, 20] : [h.lane - 10, 0, 20, 360];
      if (h.active) ctx.fillRect(...rect);
      else ctx.strokeRect(...rect);
    } else if (h.kind === 'zone') {
      ctx.beginPath();
      ctx.arc(h.x, h.y, 42, 0, Math.PI * 2);
      if (h.active) ctx.fill();
      else ctx.stroke();
    } else {
      ctx.fillStyle = 'white';
      ctx.font = 'bold 18px system-ui';
      ctx.fillText(tr(h.still ? 'STOPP!' : 'BEWEGEN!'), 110, 40);
    }
    ctx.restore();
  }
}

// Shared offline updates and version display
const releaseVersion = '2.3.32';
const currentWorker = './sw.js?v=' + releaseVersion;
const updateButton = $('arcadeUpdate');
const updateStatus = $('updateStatus');
$('arcadeVersion').textContent = 'v' + releaseVersion;
const compareVersion = (a, b) => {
  const x = a.split('.').map(Number),
    y = b.split('.').map(Number);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};
function showUpdateStatus(text) {
  updateStatus.textContent = tr(text);
  updateStatus.hidden = !text;
}
async function initialWorker() {
  if (!navigator.serviceWorker) return;
  if (!(await navigator.serviceWorker.getRegistration())) {
    await navigator.serviceWorker.register(currentWorker, { updateViaCache: 'none' });
  }
}
async function activateRelease(version) {
  const service = navigator.serviceWorker;
  if (!service) throw Error('No service worker');
  const script = './sw.js?v=' + version;
  const target = new URL(script, location.href).href;
  const registration = await service.register(script, { updateViaCache: 'none' });
  const worker = [registration.installing, registration.waiting, registration.active].find(
    (item) => item?.scriptURL === target
  );
  if (!worker) throw Error('Release unavailable');
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => finish(false), 15000);
    let activationRequested = false;
    function finish(ok) {
      clearTimeout(timeout);
      worker.removeEventListener('statechange', check);
      service.removeEventListener('controllerchange', check);
      ok ? resolve() : reject(Error('Release unavailable'));
    }
    function check() {
      if (worker.state === 'redundant') finish(false);
      else if (service.controller?.scriptURL === target) finish(true);
      else if (worker.state === 'installed' && !activationRequested) {
        activationRequested = true;
        worker.postMessage('activate');
      }
    }
    worker.addEventListener('statechange', check);
    service.addEventListener('controllerchange', check);
    check();
  });
}
const updateDayKey = 'miniArcade.updateDay';
let lastCheckDay = null,
  dailyCheck = null;
const onArcadeMenu = () =>
  !$('menu').hidden && !document.hidden && !document.querySelector('dialog[open]');
function updateDay(now = new Date()) {
  const day = new Date(now);
  if (day.getHours() < 12) day.setDate(day.getDate() - 1);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].join('-');
}
function checkedToday(day) {
  if (lastCheckDay === day) return true;
  try {
    const savedDay =
      localStorage.getItem(updateDayKey) ?? localStorage.getItem('pixelRush.updateDay38');
    return savedDay === day;
  } catch {
    return false;
  }
}
function rememberCheck(day) {
  lastCheckDay = day;
  try {
    localStorage.setItem(updateDayKey, day);
  } catch {}
}
async function checkRelease(automatic = false) {
  const day = updateDay();
  if (updateButton.disabled || !onArcadeMenu() || (automatic && checkedToday(day))) return;
  updateButton.disabled = true;
  if (!automatic) showUpdateStatus('');
  let installing = false;
  try {
    const response = await fetch('./version.json', {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw Error('Version unavailable');
    const { version } = await response.json();
    if (typeof version !== 'string' || !/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version))
      throw Error('Version invalid');
    if (compareVersion(version, releaseVersion) <= 0) {
      rememberCheck(day);
      if (!automatic) showUpdateStatus('Mini Arcade ist aktuell.');
      return;
    }
    if (!onArcadeMenu()) return;
    rememberCheck(day);
    if (!confirm(tr('Mini Arcade {version} installieren?').replace('{version}', version))) return;
    installing = true;
    await activateRelease(version);
    location.reload();
  } catch {
    if (installing || !automatic)
      showUpdateStatus('Update fehlgeschlagen. Die aktuelle Version bleibt verfügbar.');
  } finally {
    updateButton.disabled = false;
  }
}
function scheduleDailyCheck() {
  if (dailyCheck || !onArcadeMenu() || checkedToday(updateDay())) return;
  const check = () => checkRelease(true);
  dailyCheck = (navigator.locks ? navigator.locks.request('miniArcade.update', check) : check())
    .catch(() => {})
    .finally(() => {
      dailyCheck = null;
    });
}
updateButton.onclick = () => checkRelease();
window.addEventListener('pageshow', scheduleDailyCheck);
window.addEventListener('online', scheduleDailyCheck);
document.addEventListener('visibilitychange', scheduleDailyCheck);
$('arcadePersist').onclick = async () => {
  try {
    if (!navigator.storage?.persist) throw Error('Unavailable');
    const granted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
    showUpdateStatus(
      granted
        ? 'Der Browser schützt den Offline-Speicher vor automatischer Bereinigung.'
        : 'Der Browser hat den dauerhaften Speicher nicht freigegeben. Du kannst Spielstände als JSON sichern.'
    );
  } catch {
    showUpdateStatus('Dieser Browser bietet hier keinen dauerhaften Offline-Speicher an.');
  }
};
initialWorker().catch(() =>
  showUpdateStatus('Offline-Speicherung konnte nicht eingerichtet werden.')
);

// Shared language settings and onboarding
function applyArcadeLanguage() {
  const labels = {
    arcadeLanguage: 'Sprache',
    arcadeContentNotice: 'Eigene Inhalte',
    arcadeUpdate: 'Nach Updates suchen',
    arcadePersist: 'Offline-Speicher schützen',
    modes: 'Spielmodi',
    ranks: 'Bestenliste',
    stats: 'Statistiken',
    settings: 'Einstellungen',
    help: 'Spielanleitung',
    pause: 'Pause',
    again: 'Neustart',
    resume: 'Fortsetzen',
    continueRound: 'Fortsetzen',
    arcadeGameCount: '4 Spiele'
  };
  for (const [id, label] of Object.entries(labels)) $(id).textContent = tr(label);
  $('play').textContent = '▶ ' + tr('Spielen');
  $('controlSetting').firstChild.nodeValue = tr('Touch-Steuerung') + ': ';
  $('control').options[0].textContent = tr('Berühren & ziehen');
  $('control').options[1].textContent = tr('Pfeiltasten');
  $('joy').querySelector('span').textContent = tr('Berühren & ziehen');
  const directions = {
    up: 'Nach oben',
    down: 'Nach unten',
    left: 'Nach links',
    right: 'Nach rechts'
  };
  for (const button of $('pad').querySelectorAll('[data-key]')) {
    button.setAttribute('aria-label', tr(directions[button.dataset.key]));
  }
  if (!$('game').hidden) $('back').textContent = backLabel($('game').dataset.screen);
  announceStorage();
}
$('arcadeLanguage').onclick = () => window.arcadeUi.chooseLanguage();
$('arcadeContentNotice').onclick = () => window.arcadeUi.showContent();
window.addEventListener('arcadelanguagechange', applyArcadeLanguage);
document.addEventListener('close', scheduleDailyCheck, true);
applyArcadeLanguage();
const languageRequested = new URLSearchParams(location.search).has('language');
if (languageRequested) {
  const url = new URL(location.href);
  url.searchParams.delete('language');
  window.history.replaceState(null, '', url);
}
if (window.arcadeUi.selectedLanguage() === null) window.arcadeUi.chooseLanguage(true);
else if (languageRequested) window.arcadeUi.chooseLanguage();
