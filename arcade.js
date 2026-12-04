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
  useSharedAvatar: true,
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
const soloSkills = [['safeZone', 'swapEnemy', 'jump'], ['freeze', 'erase', 'reverse', 'reveal'], ['focus']];
const skillNames = {safeZone:'Safe Zone', swapEnemy:'Swap', jump:'Jump', freeze:'Shadow Freeze', erase:'Shadow Erase', reverse:'Shadow Reverse', reveal:'Reveal', focus:'Focus', confusion:'Confusion'};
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
    (r.legacy === undefined || r.legacy === true) &&
    (r.skill === undefined || soloSkills[id]?.includes(r.skill))
  );
}
function normalizeRecords(values, id) {
  return values
    .filter((r) => validRecord(r, id))
    .map(({ time, win, variant, difficulty, custom, legacy, skill }) =>
      legacy
        ? { time, win, variant, difficulty, custom, legacy: true }
        : { time, win, variant, difficulty, custom, ...(skill ? { skill } : {}) }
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
  return [...records(), ...storedSoloResults(), ...(sessionRecords.get(mode) || [])];
}
function save() {
  const results = [...records(), ...(sessionRecords.get(mode) || [])];
  if (!stateWarning && commitState(cfg, results)) {
    sessionRecords.delete(mode);
    sessionSettings.delete(mode);
  } else sessionSettings.set(mode, { ...cfg });
  announceStorage();
}
function store(record) {
  if (!stateWarning) {
    try {
      localStorage.setItem(stateKey() + '.result.' + resultID(), sealResult(record));
      return;
    } catch {
      storageWarning = 'Änderungen dieser Sitzung konnten bisher nicht gespeichert werden.';
    }
  }
  sessionRecords.set(mode, [...(sessionRecords.get(mode) || []), record]);
  sessionSettings.set(mode, { ...cfg });
  announceStorage();
}
function sealResult(entry) {
  const data = JSON.stringify(entry);
  return JSON.stringify({ data, check: checksum(data) });
}
function unsealResult(raw) {
  const envelope = JSON.parse(raw);
  if (typeof envelope?.data !== 'string' || checksum(envelope.data) !== envelope.check)
    throw Error('Invalid result checksum');
  return JSON.parse(envelope.data);
}
function resultID() {
  return globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
}
function soloResultKeys(id = mode) {
  const prefix = 'miniArcade47.' + id + '.state.result.';
  return Object.keys(localStorage).filter(name => name.startsWith(prefix));
}
function storedSoloResults() {
  try {
    return soloResultKeys().flatMap(name => {
      try {
        const entry = unsealResult(localStorage.getItem(name));
        return validRecord(entry, mode) ? [entry] : [];
      } catch { return []; }
    });
  } catch { return []; }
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
        records: normalizeRecords(envelope.records, id).map(({ skill, ...r }) => ({ ...r, legacy: true }))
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
    const entries = new Map(soloResultKeys(id).map(name => [name, null]));
    entries.set(stateKey(), JSON.stringify(sealState(id, data.cfg, data.records)));
    const restore = () => replaceStorageEntries(entries);
    const saved = navigator.locks ? await navigator.locks.request('miniArcade.restore', restore) : restore();
    if (mode !== id) return;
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
// Portable backup of all arcade games, including multiplayer records and suspended rounds.
const arcadeBackupKey = name => /^(?:miniArcade(?:47\.|\.)|pixelRush(?:$|Run22$|TrainingRound$|LocalRound\.|\.))/.test(name);
const sessionRoundKey = name => /^(miniArcade47\.[0-2]\.round|pixelRushTrainingRound|pixelRushLocalRound\.(coop|versus))$/.test(name);
function replaceStorageEntries(entries) {
  window.arcadeUi.restoreEntries(entries, before => {
    downloadData(backupEnvelope(before), 'mini-arcade-recovery.json');
  });
  return true;
}
function backupEnvelope(entries) {
  const payload = JSON.stringify([...entries].filter(([, value]) => value !== null));
  return { format: 'mini-arcade-complete', version: 2, payload, checksum: checksum(payload) };
}
function collectBackup() {
  const entries = new Map(Object.keys(localStorage).filter(arcadeBackupKey).sort()
    .map(name => [name, localStorage.getItem(name)]));
  for (const name of Object.keys(sessionStorage).filter(sessionRoundKey)) {
    if (!entries.has(name)) entries.set(name, sessionStorage.getItem(name));
  }
  return entries;
}
function exportArcadeBackup() {
  try { downloadData(backupEnvelope(collectBackup()), 'mini-arcade-complete.json'); }
  catch { alert(tr('Sicherung konnte nicht exportiert werden.')); }
}
function validateBackupEntry(name, value) {
  let match;
  if (name === 'miniArcade.language' && !/^(?:[0-9]|1[0-4])$/.test(value))
    throw Error('Invalid language');
  if (name.startsWith('pixelRush.matchResult.')) {
    const result = decodePixelSeal(JSON.parse(value));
    if (!['coop','versus'].includes(result?.type) || !finite(result.elapsed) ||
        !pair(result.scores, score => Number.isSafeInteger(score) && score >= 0) ||
        !Number.isInteger(result.mode) || result.mode < 0 || result.mode > 4 ||
        !/^(normal|rotation|reverse|time30|time60|time120)(-skills-(none|shield|freeze)-(none|shield|freeze))?$/.test(result.kind))
      throw Error('Invalid Pixel Rush result');
  }
  if ((match = /^miniArcade47\.([0-2])\.state$/.exec(name))) {
    readState(JSON.parse(value), +match[1]);
  } else if ((match = /^miniArcade47\.([0-2])\.state\.result\./.exec(name))) {
    if (!validRecord(unsealResult(value), +match[1])) throw Error('Invalid result');
  } else if ((match = /^miniArcade47\.([0-2])\.round$/.exec(name))) {
    const envelope = JSON.parse(value);
    if (checksum(envelope.data) !== envelope.check ||
        !validSoloRound(JSON.parse(envelope.data), +match[1])) throw Error('Invalid round');
  } else if ((match = /^miniArcade\.sharedCoop\.v1\.([01])$/.exec(name))) {
    const round = JSON.parse(value);
    if (round !== null && !validSharedRound(round, +match[1])) throw Error('Invalid co-op');
  } else if (name === 'miniArcade.sharedCoop.v1') {
    const list = JSON.parse(value, (_, v) => v === '__infinity__' ? Number.MAX_SAFE_INTEGER : v);
    if (!matchList(list, pair => Array.isArray(pair) && pair.length === 2 &&
        [0,1].includes(pair[0]) && validSharedRound(pair[1], pair[0]), 2)) throw Error('Invalid co-op');
  } else if (name === trustSaveKey(true) || name === trustSaveKey(false)) {
    if (!validTrustRound(JSON.parse(value), name === trustSaveKey(true))) throw Error('Invalid Trust round');
  } else if (name.startsWith('miniArcade.matchResult.')) {
    if (!validMatchResult(unsealResult(value))) throw Error('Invalid multiplayer result');
  } else if (name === 'pixelRush') {
    const cfg = JSON.parse(value);
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) throw Error('Invalid Pixel Rush data');
    if (cfg.guard36) {
      const progress = decodePixelSeal(cfg.guard36);
      if (!Array.isArray(progress.best) || ![4,5].includes(progress.best.length) ||
          !progress.best.every(n => Number.isSafeInteger(n) && n >= 0)) throw Error('Invalid progress');
    }
  } else if (/^pixelRush(?:Run22|TrainingRound|LocalRound\.(coop|versus))$/.test(name)) {
    const encoded = JSON.parse(value);
    const round = encoded?.v === 36 ? decodePixelSeal(encoded) : encoded;
    if (!round || !Number.isInteger(round.mode) || round.mode < 0 || round.mode > 4 ||
        (name.includes('LocalRound') ? !pair(round.boards, board => Array.isArray(board.rows)) :
         !Array.isArray(round.rows) || !finite(round.runSeconds))) throw Error('Invalid Pixel Rush round');
  } else if (/^miniArcade\.avatar\.[01]$/.test(name)) {
    if (!/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(value)) throw Error('Invalid avatar');
  } else if (name === 'miniArcade.avatar.1.selection') {
    const choice = JSON.parse(value);
    if (!['solid','custom','preset'].includes(choice?.type) ||
        !Number.isInteger(choice.index) || !/^#[a-f0-9]{6}$/i.test(choice.color)) throw Error('Invalid selection');
  }
}
function decodePixelSeal(seal) {
  if (seal.v !== 36 || typeof seal.p !== 'string') throw Error('Invalid seal');
  const raw = new TextDecoder('utf-8', { fatal: true }).decode(
    Uint8Array.from(atob(seal.p), ch => ch.charCodeAt(0) ^ 93)
  );
  if (checksum(raw) !== seal.c) throw Error('Invalid checksum');
  return JSON.parse(raw);
}
async function importArcadeBackup(file) {
  if (!file) return;
  try {
    if (file.size > 32000000) throw Error('Size');
    const data = JSON.parse(await file.text());
    if (data.format !== 'mini-arcade-complete' || ![1, 2].includes(data.version) ||
        typeof data.payload !== 'string' || checksum(data.payload) !== data.checksum) throw Error('Integrity');
    const entries = JSON.parse(data.payload);
    if (!Array.isArray(entries) || entries.length > 20000 || !entries.every(entry =>
      Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string' &&
      arcadeBackupKey(entry[0]) && typeof entry[1] === 'string') ||
      new Set(entries.map(entry => entry[0])).size !== entries.length) throw Error('Invalid backup');
    for (const [name, value] of entries) validateBackupEntry(name, value);
    if (!confirm(tr('Gesamtsicherung wiederherstellen?'))) return;
    const restore = () => {
      const before = collectBackup();
      downloadData(backupEnvelope(before), 'mini-arcade-before-restore.json');
      const updates = new Map();
      for (const name of before.keys()) {
        if (data.version === 2 || !sessionRoundKey(name)) updates.set(name, null);
      }
      for (const [key, value] of entries) updates.set(key, value);
      replaceStorageEntries(updates);
      if (data.version === 2) {
        for (const name of Object.keys(sessionStorage).filter(sessionRoundKey)) sessionStorage.removeItem(name);
      }
    };
    if (navigator.locks) await navigator.locks.request('miniArcade.restore', restore);
    else restore();
    location.reload();
  } catch { alert(tr('Sicherung konnte nicht importiert werden.')); }
}
function backupControls(a) {
  button(a, 'Gesamtsicherung exportieren', exportArcadeBackup);
  const completeLabel = document.createElement('label');
  completeLabel.textContent = tr('Gesamtsicherung importieren');
  const completeFile = document.createElement('input');
  completeFile.type = 'file'; completeFile.accept = '.json,application/json';
  completeFile.onchange = () => { const selected = completeFile.files[0]; completeFile.value = ''; importArcadeBackup(selected); };
  completeLabel.append(completeFile); a.append(completeLabel);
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
let lastRoundCheckpoint = 0;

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
    localStorage.setItem(key() + '.round', JSON.stringify({ data, check: checksum(data) }));
    sessionStorage.removeItem(key() + '.round');
  } catch { warnCheckpoint(); }
}

function readSuspendedRound() {
  if (suspendedRounds.has(mode)) return suspendedRounds.get(mode);
  try {
    const { data, check } = JSON.parse(localStorage.getItem(key() + '.round') ?? sessionStorage.getItem(key() + '.round'));
    if (typeof data !== 'string' || data.length > maximumBackupSize || checksum(data) !== check)
      return null;
    const round = JSON.parse(data);
    if (!validSoloRound(round, mode)) throw Error('Invalid solo round');
    suspendedRounds.set(mode, round);
    return round;
  } catch {
    if (rawRoundExists()) warnCheckpoint();
    return null;
  }
}
function rawRoundExists() {
  try { return localStorage.getItem(key() + '.round') !== null || sessionStorage.getItem(key() + '.round') !== null; }
  catch { return false; }
}
function validSoloRound(round, id) {
  return validRules(round?.run, id) && validClock(round.t) && onBoard(round.p) &&
    [8, 12, 16].includes(round.grid) && finite(round.countdown, 0, 3) && finite(round.acc, -1e-8, .25) &&
    matchList(round.tiles, tile => tile && [0,1,2].includes(tile.state) && validClock(tile.until), 256) &&
    round.tiles.length === round.grid ** 2 &&
    matchList(round.bots, bot => onBoard(bot) && Number.isFinite(bot.dir), 30) &&
    validTrail(round.history) && matchList(round.shadows, validShadow, 10) &&
    matchList(round.hazards, validHazard, 1000) &&
    [round.nextDrop, round.nextShadow, round.nextHazard, round.nextTrick, round.noticeUntil].every(validClock) &&
    (!round.run.skillState || (soloSkills[id].includes(round.run.skillState.skill) && validClock(round.run.skillState.readyAt)));
}

function clearSuspendedRound() {
  suspendedRounds.delete(mode);
  try {
    localStorage.removeItem(key() + '.round');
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
  $('skillPlay').hidden = !soloSkills[mode].length;
  updateSkillButton();
  if (which === 'sub') {
    $('continueRound').hidden = !readSuspendedRound();
    updatePlayLabel();
  }
  $('panel').hidden = which !== 'panel';
  c.hidden = which !== 'play';
  $('actions').hidden = which !== 'play';
  $('soloControls').hidden = which !== 'play';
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
    .querySelector('#menuCards button[data-mode="' + m + '"]')
    .querySelector('svg').outerHTML;
  $('desc').textContent = tr(descriptions[m]);
  $('score').textContent = '';
  $('control').value = cfg.control;
  apply();
  screen('sub');
  $('gameName').focus({ preventScroll: true });
}
document
  .querySelectorAll('#menuCards button[data-mode]')
  .forEach((card) => {
    card.onclick = (event) => {
      window.arcadeUi.ignoreRepeatedOpeningClick($('game'), event);
      select(+card.dataset.mode);
    };
  });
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
    window.scrollTo(0, 0);
    document.querySelector('#menuCards button[data-mode="' + mode + '"]')?.focus({ preventScroll: true });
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
  updateControlButton();
}
$('modes').onclick = () => {
  let a = panel('Spielmodi');
  field(a, 'Modus', 'variant', variants[mode]);
  field(a, 'Schwierigkeit', 'difficulty', difficulties);
  field(a, 'Custom Mode', 'custom', check);
  button(a, 'Spielen', start);
};
function settingsGroup(panel, title, expanded = false) {
  const group = document.createElement('details');
  group.className = 'settings-group';
  group.open = expanded;
  const heading = document.createElement('summary');
  heading.textContent = tr(title);
  const content = document.createElement('div');
  content.className = 'settings-group-content';
  group.append(heading, content);
  panel.append(group);
  return content;
}

$('settings').onclick = () => {
  const a = panel('Einstellungen');
  const controls = settingsGroup(a, 'Touch-Steuerung', true);
  const audio = settingsGroup(a, 'Ton und Vibration');
  const appearance = settingsGroup(a, 'Darstellung');
  const rules = settingsGroup(a, 'Spielregeln');
  const data = settingsGroup(a, 'Daten und Sicherungen');
  field(controls, 'Steuerung (joy = Joystick, pad = Pfeile)', 'control', ['joy', 'pad']);
  field(controls, 'Grösse', 'size', range(60, 140, 5));
  field(controls, 'Sichtbarkeit', 'opacity', range(20, 100, 5));
  field(controls, 'Position', 'side', ['left', 'right']);
  for (let [l, k] of [
    ['Sound', 'sound'],
    ['Musik', 'music'],
    ['Vibration', 'vibration']
  ])
    field(audio, l, k, check);
  field(appearance, 'FPS', 'fps', ['30', '60', '90', '120', 'max']);
  button(appearance, 'Charaktereditor', () => {
    if (paused) suspendRound();
    location.href = './characters.html';
  });
  button(appearance, 'Theme-Editor', () => editor(true));
  field(appearance, 'Zentraler Charakter', 'useSharedAvatar', check);
  button(appearance, 'Lokale Spielfigur', () => editor(false));
  if (mode === 0) {
    field(rules, 'Bots', 'bots', range(1, 15), true);
    field(rules, 'Arena', 'arena', ['8', '12', '16'], true);
    field(rules, 'Tempo', 'speed', range(80, 200, 10), true);
    field(rules, 'Vorwarnung', 'warning', check, true);
  }
  if (mode === 1) {
    field(rules, 'Schattenverzögerung', 'delay', range(2, 10), true);
    field(rules, 'Schattenanzahl', 'shadowCount', range(1, 5), true);
    field(appearance, 'Schattenfarbe', 'shadowColor', color);
    for (let [l, k] of [
      ['Hindernisse', 'obstacles'],
      ['Laser', 'laser'],
      ['Gefahrenzonen', 'zones']
    ])
      field(rules, l, k, check, true);
  }
  if (mode === 2) {
    for (let [l, k] of [
      ['Falsche Hindernisse', 'fake'],
      ['Umkehr', 'reverse'],
      ['Farbwechsel', 'swap'],
      ['Täuschungen', 'illusion']
    ])
      field(rules, l, k, check, true);
    field(rules, 'Häufigkeit', 'frequency', ['Niedrig', 'Mittel', 'Hoch'], true);
    field(appearance, 'Reduzierte Effekte', 'reduced', check);
  }
  button(appearance, 'Vollbild', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      alert(tr('Dieser Browser erlaubt hier keinen Vollbildmodus.'));
    }
  });
  backupControls(data);
  button(data, 'Standard wiederherstellen', () => {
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
  const category = document.createElement('select');
  category.setAttribute('aria-label', tr('Spielmodus'));
  for (const [value, label] of [['solo','Einzelspieler'],['coop','CO-OP'], ...(mode === 2 ? [['versus','Versus']] : [])]) {
    const option = document.createElement('option'); option.value = value; option.textContent = tr(label); category.append(option);
  }
  a.append(category);
  const filter = document.createElement('select');
  filter.setAttribute('aria-label', tr('Skill'));
  for (const skill of ['', ...soloSkills[mode]]) {
    const option = document.createElement('option');
    option.value = skill; option.textContent = tr(skill ? skillNames[skill] : 'Classic'); filter.append(option);
  }
  a.append(filter);
  const results = document.createElement('div'); a.append(results);
  function renderRanks() {
  results.replaceChildren();
  filter.hidden = category.value !== 'solo';
  if (category.value !== 'solo') {
    const add = text => { const p = document.createElement('p'); p.textContent = text; results.append(p); };
    add(tr(cfg.variant) + ' · ' + tr(cfg.difficulty));
    const local = matchResults(mode, category.value).filter(record =>
      record.variant === cfg.variant && record.difficulty === cfg.difficulty &&
      record.custom === cfg.custom && record.rules === rulesSignature(rulesFor(cfg)));
    const groups = new Map();
    for (const record of local) {
      const group = record.skills.join('/');
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(record);
    }
    for (const [group, records] of groups) {
      let summary = group.split('/').map(skill => tr(skillNames[skill])).join(' / ');
      summary += ' · ' + tr('Spiele') + ': ' + records.length;
      summary += ' · ' + tr('Rekord') + ': ' + Math.max(...records.map(r => r.score)).toFixed(1);
      if (category.value === 'versus') {
        summary += ' · ' + ['p1','p2','draw'].map((outcome, i) =>
          (i < 2 ? 'P' + (i + 1) : tr('Unentschieden')) + ': ' + records.filter(r => r.outcome === outcome).length
        ).join(' · ');
      }
      add(summary);
    }
    let foundLegacy = false;
    try {
      if (category.value === 'coop') {
        const old = localStorage.getItem(`miniArcade.coop.skills.${mode}.${cfg.difficulty}.${cfg.variant}`);
        if (old !== null && finite(Number(old))) {
          add(tr('Frühere Ergebnisse') + ' · ' + tr('Rekord') + ': ' + Number(old).toFixed(1));
          foundLegacy = true;
        }
      } else {
        const old = legacyTrustResult(`miniArcade.trustVersus.skills.${cfg.difficulty}.${cfg.variant}`);
        if (Object.keys(old).length) {
          add(tr('Frühere Ergebnisse') + ' · P1: ' + (old.wins?.[0] || 0) + ' · P2: ' + (old.wins?.[1] || 0)
            + ' · ' + tr('Unentschieden') + ': ' + (old.draws || 0) + ' · ' + tr('Rekord') + ': ' + (old.best || 0));
          foundLegacy = true;
        }
      }
    } catch {}
    if (!foundLegacy && !local.length) add(tr('Noch keine Rekorde'));
    return;
  }
  let r = allRecords()
    .filter(
      (r) =>
        !r.legacy && (r.skill || '') === filter.value &&
        r.variant === cfg.variant &&
        r.difficulty === cfg.difficulty &&
        r.custom === cfg.custom
    )
    .sort((a, b) => b.time - a.time)
    .slice(0, 10);
  let q = document.createElement('p');
  q.textContent =
    tr(cfg.variant) + ' · ' + tr(cfg.difficulty) + (cfg.custom ? ' · ' + tr('Custom') : '');
  results.append(q);
  if (!r.length) {
    const empty = document.createElement('p');
    empty.textContent = tr('Noch keine Rekorde');
    results.append(empty);
  }
  r.forEach((r, i) => {
    let q = document.createElement('p');
    q.textContent = i + 1 + '. ' + r.time.toFixed(1) + ' s' + (r.win ? ' · ' + tr('Sieg') : '');
    results.append(q);
  });
  }
  category.onchange = filter.onchange = renderRanks; renderRanks();
};
$('stats').onclick = () => {
  let a = panel('Statistiken'),
    r = allRecords();
  for (const type of ['coop', ...(mode === 2 ? ['versus'] : [])]) {
    const rounds = matchResults(mode, type);
    const summary = document.createElement('p');
    summary.textContent = (type === 'coop' ? 'CO-OP' : 'Versus') + ' · ' + tr('Spiele') + ': ' +
      rounds.length + ' · ' + tr('Spielzeit') + ': ' + Math.round(rounds.reduce((sum, round) => sum + round.time, 0)) + ' s';
    if (type === 'versus') {
      summary.textContent += ' · P1: ' + rounds.filter(round => round.outcome === 'p1').length +
        ' · P2: ' + rounds.filter(round => round.outcome === 'p2').length + ' · ' + tr('Unentschieden') + ': ' +
        rounds.filter(round => round.outcome === 'draw').length;
    } else summary.textContent += ' · ' + tr('Siege') + ': ' + rounds.filter(round => round.outcome === 'win').length;
    a.append(summary);
  }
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
function chooseSkillRound() {
  const a = panel('Skill-Modus');
  for (const skill of soloSkills[mode]) {
    if (skill === 'swapEnemy' && cfg.variant === 'Endless') continue;
    const choice = button(a, skillNames[skill], () => start(skill));
    window.arcadeUi.skillChoice(choice, skill);
  }
  button(a, 'Spielmenü', () => screen('sub'));
}
function useSoloSkill() {
  if (!running || countdown > 0 || !run?.skillState) return;
  const state = run.skillState;
  if (mode === 0) activateArenaSkill(state, p, bots, t, direction(), grid);
  else if (mode === 1) activateShadowSkill(state.skill, 1, t, shadows, state);
  else if (mode === 2) activateFocus(state, hazards, t);
  updateSkillButton();
}
const updateSkillControl = window.arcadeUi.updateSkillControl;

function playerSkillSelect(menu, player, skills) {
  const label = document.createElement('label');
  label.textContent = `P${player + 1} · ${tr('Skill')} `;
  const select = document.createElement('select');
  select.id = 'match-skill-' + player;
  for (const skill of skills) select.add(new Option(tr(skillNames[skill]), skill));
  label.append(select);
  menu.append(label);
  window.arcadeUi.describeSkillSelect(select);
  return select;
}

function explainFixedSkill(menu, id) {
  const description = document.createElement('div');
  window.arcadeUi.skillChoice(description, id);
  menu.append(description);
}

function updateSkillButton() {
  const b = $('soloSkill');
  const state = run?.skillState;
  b.hidden = $('game').dataset.screen !== 'play' || !state;
  if (b.hidden) return;
  const remaining = Math.max(0, (state.readyAt ?? 0) - t);
  const unavailable = (state.skill === 'focus' && !hazards?.some(hazard => hazard.born <= t)) ||
    (state.skill === 'swapEnemy' && !bots?.some(bot => !bot.ally)) ||
    (mode === 1 && state.skill !== 'reveal' && !shadows?.length);
  const used = state.used || (state.skill === 'erase' && state.readyAt > 0);

  updateSkillControl(b, state.skill, {
    remaining, used, disabled: Boolean(!running || countdown > 0 || used || remaining > 0 || unavailable)
  });
}
$('soloSkill').onclick = useSoloSkill;
$('skillPlay').onclick = chooseSkillRound;
function rulesSignature(rules) {
  if (!rules.custom) return '';
  return JSON.stringify(['bots','arena','speed','warning','delay','shadowCount','obstacles','laser',
    'zones','fake','reverse','swap','illusion','frequency'].map(key => rules[key]));
}

function rulesFor(settings) {
  const ready = { ...settings, factor: difficultyFactors[difficulties.indexOf(settings.difficulty)] || 1 };
  if (!ready.custom) {
    const standard = defaults();
    for (const key of ['bots', 'arena', 'speed', 'warning', 'delay', 'shadowCount',
      'obstacles', 'laser', 'zones', 'fake', 'reverse', 'swap', 'illusion', 'frequency']) {
      ready[key] = standard[key];
    }
  }
  return ready;
}

function start(skill = null, replacePaused = false) {
  if (!running && !paused && !replacePaused && (readSuspendedRound() || rawRoundExists())) {
    window.arcadeUi.confirmRoundReplacement(() => start(skill, true));
    return;
  }
  clearSuspendedRound();
  stop();
  run = rulesFor(cfg);
  if (soloSkills[mode].includes(skill)) run.skillState = { skill, readyAt: 0 };
  if (run.sound) beep();
  scoreText = '';
  $('score').textContent = '';
  t = 0;
  countdown = 3;
  lastRoundCheckpoint = 0;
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
  suspendRound();
}
function openRound() {
  background = document.createElement('canvas');
  background.width = background.height = 360;
  backdrop(background.getContext('2d'), run, 360, 360);
  $('score').textContent = scoreText = '';
  updateControlButton();
  paused = true;
  screen('play');
  $('resume').click();
  paint();
}
$('continueRound').onclick = () => {
  const round = readSuspendedRound();
  if (!round) return;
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
  lastRoundCheckpoint = t;
  openRound();
  suspendRound();
};
function end(msg, win = false) {
  const previous = allRecords().reduce(
    (best, r) =>
      !r.legacy && r.skill === run.skillState?.skill &&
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
    custom: run.custom,
    ...(run.skillState ? { skill: run.skillState.skill } : {})
  };
  if (validRecord(result, mode)) store(result);
  clearSuspendedRound();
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
  button(a, 'Erneut spielen', () => start(run.skillState?.skill));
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
  updateSkillButton();
  button($('actions'), 'Einstellungen', () => $('settings').click()).id = 'pauseSettings';
  suspendRound();
};
$('resume').onclick = () => {
  if (!paused) return;
  paused = false;
  running = true;
  last = paintAt = performance.now();
  sync();
  $('resume').hidden = true;
  $('pause').hidden = false;
  updateSkillButton();
  $('pauseSettings')?.remove();
  frame = requestAnimationFrame(loop);
};
$('again').onclick = () => {
  if (confirmRoundAction('Aktuelle Runde beenden und neu starten?')) start(run.skillState?.skill);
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
    'useSharedAvatar',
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
function updateControlButton() {
  const button = $('control');
  $('soloControls').dataset.side = (running || paused ? run?.side : cfg?.side) || 'left';
  const pad = (run && (running || paused) ? run.control : cfg?.control) === 'pad';
  button.value = pad ? 'pad' : 'joy';
  button.setAttribute('aria-pressed', String(pad));
  button.textContent = tr('Touch-Steuerung') + ' · ' + tr(pad ? 'Pfeiltasten' : 'Joystick');
}
$('control').onclick = () => {
  if (!running && !paused) return;
  cfg.control = run.control === 'pad' ? 'joy' : 'pad';
  run.control = cfg.control;
  updateControlButton();
  sync();
  save();
};
addEventListener('keydown', (e) => {
  if (running && e.code === 'KeyE' && !e.repeat && !['SELECT', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) { useSoloSkill(); }
  let k = keymap[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (running && k && !['SELECT', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
    e.preventDefault();
    held.set(e.code || e.key, k);
  }
});
addEventListener('keyup', (e) => held.delete(e.code || e.key));
function suspendGame() {
  if (running) $('pause').click();
  else {
    reset();
    if (paused) suspendRound();
  }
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
const sharedAvatarCache = new Map();
let sharedAvatarSources = [];
function refreshSharedAvatars() {
  try {
    const first = localStorage.getItem('miniArcade.avatar.0');
    const next = [first, localStorage.getItem('miniArcade.avatar.1') || first];
    next.forEach((src, i) => { if (src !== sharedAvatarSources[i]) sharedAvatarCache.delete(i); });
    sharedAvatarSources = next;
    const fallback = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="white"/></svg>');
    next.forEach((src, i) => { const img = $('menuAvatar' + i); if (img) img.src = src || fallback; });
  } catch {}
}
refreshSharedAvatars();
window.addEventListener('storage', e => { if (!e.key || e.key.startsWith('miniArcade.avatar.')) refreshSharedAvatars(); });
window.addEventListener('pageshow', refreshSharedAvatars);
window.addEventListener('focus', refreshSharedAvatars);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshSharedAvatars(); });
function character(g, x, y, cfg, r = 7, playerIndex = 0, useAvatar = true) {
  let avatar = sharedAvatarCache.get(playerIndex);
  if (!avatar) {
    avatar = new Image(); sharedAvatarCache.set(playerIndex, avatar);
    const src = sharedAvatarSources[playerIndex];
    if (src) avatar.src = src;
  }
  if (useAvatar && cfg.useSharedAvatar !== false && avatar.complete && avatar.naturalWidth) {
    const scale = 2*r/Math.max(avatar.naturalWidth,avatar.naturalHeight);
    const w=avatar.naturalWidth*scale,h=avatar.naturalHeight*scale;
    g.save();g.imageSmoothingEnabled=false;g.drawImage(avatar,x-w/2,y-h/2,w,h);g.restore();return;
  }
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
    character(g, 120, 60, cfg, 30, 0, theme);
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
// Arena skills operate in logical board coordinates, independent of display size.
function activateArenaSkill(state, player, opponents, now, heading, size) {
  if (now < (state.readyAt ?? 0)) return false;
  if (state.skill === 'safeZone') {
    state.zone = { x: player.x, y: player.y, radius: 360 / size, until: now + 2 };
    state.readyAt = now + 25;
  } else if (state.skill === 'swapEnemy') {
    const enemies = opponents.filter(bot => !bot.ally);
    if (!enemies.length) return false;
    const enemy = enemies[Math.floor(Math.random() * enemies.length)];
    [player.x, enemy.x] = [enemy.x, player.x];
    [player.y, enemy.y] = [enemy.y, player.y];
    state.readyAt = now + 15;
  } else if (state.skill === 'jump') {
    const length = Math.hypot(...heading);
    if (!length) return false;
    const distance = 720 / size;
    player.x = Math.max(7, Math.min(353, player.x + heading[0] / length * distance));
    player.y = Math.max(7, Math.min(353, player.y + heading[1] / length * distance));
    state.readyAt = now + 8;
  } else return false;
  return true;
}
// Shared pull state is serializable and uses simulation seconds.
function beginTeamPull(team, actor, now, cooldown) {
  if (team.pull || ![0, 1].includes(actor) || now < (team.readyAt[actor] || 0)) return false;
  team.pull = { actor, target: 1 - actor, until: now + 0.35 };
  team.readyAt[actor] = now + cooldown;
  return true;
}
function advanceTeamPull(team, players, now, dt) {
  const pull = team.pull;
  if (!pull) return false;
  const actor = players[pull.actor], target = players[pull.target];
  const remaining = Math.max(dt, pull.until - now + dt);
  const fraction = Math.min(1, dt / remaining);
  target.x += (actor.x - target.x) * fraction;
  target.y += (actor.y - target.y) * fraction;
  if (now >= pull.until) { target.x = actor.x; target.y = actor.y; team.pull = null; }
  return true;
}
function teamPullProtected(team, index) {
  return team.pull?.target === index;
}
// Shared local team state. All timers are simulation seconds and survive pause/continue.
function createLocalTeam(skills, difficulty) {
  return {
    players: [ {x: 145, y: 180}, {x: 215, y: 180} ],
    lives: 3, scores: [0, 0], invulnerableUntil: [0, 0],
    readyAt: [0, 0], pull: null,
    pullCooldown: difficulty <= 0 ? 3 : difficulty === 1 ? 4 : 5,
    skills: skills.map(skill => ({skill, readyAt: 0})),
    trails: [[], []], nextShadows: [0, 0]
  };
}
function teamScore(team) {
  return team.scores.reduce((sum, score) => sum + score, 0);
}
function teamLoseLife(team, index, now, respawn) {
  if (team.lives <= 0 || now < team.invulnerableUntil[index] || teamPullProtected(team, index)) return false;
  team.lives--;
  if (team.lives > 0) {
    Object.assign(team.players[index], respawn);
    team.invulnerableUntil[index] = now + 2;
  }
  return true;
}
function updateTeamShadows(team, collection, now, delay, cap) {
  for (let i = 0; i < 2; i++) {
    if (!team.nextShadows[i]) team.nextShadows[i] = now + delay;
    const result = recordShadowPath(team.players[i], i + 1, team.trails[i], team.nextShadows[i], now, delay, cap, collection);
    team.trails[i] = result.trail;
    team.nextShadows[i] = result.next;
  }
  for (const shadow of collection) advanceShadow(shadow, now, delay);
  return team.players.map((player, i) => collection.some(shadow => shadowHitsPlayer(shadow, player, i + 1, now)));
}
// Competitive Trust skill: separate boards, harmless decoys, viewer-specific appearance.
function activateConfusion(state, actor, target, now, boards, factor = 1, random = Math.random) {
  if (state.skill !== 'confusion' || now < (state.readyAt ?? 0) || actor === target || !boards[target]) return false;
  for (let i = 0; i < 3; i++) {
    boards[target].push({kind: 'moving', horizontal: random() < 0.5,
      lane: 24 + random() * 312, side: random() < 0.5, fake: true,
      confusionOwner: actor, born: now + i * 0.2, speed: 100 * factor});
  }
  state.readyAt = now + 20;
  return true;
}
function hazardLooksFake(hazard, viewer) {
  return hazard.fake && (hazard.confusionOwner === undefined || hazard.confusionOwner === viewer);
}
function activateFocus(state, collection, now) {
  if (state.skill !== 'focus' || state.used || !collection.some(hazard => hazard.born <= now)) return false;
  for (let i = collection.length - 1; i >= 0; i--) {
    if (collection[i].born <= now) collection.splice(i, 1);
  }
  state.used = true;
  return true;
}
function activateTeamSkill(team, index, mode, now, opponents, heading, size, collection) {
  if (team.lives <= 0 || teamPullProtected(team, index)) return false;
  const state = team.skills[index];
  if (!state) return false;
  if (mode === 0) return activateArenaSkill(state, team.players[index], opponents, now, heading, size);
  if (mode === 1) return activateShadowSkill(state.skill, index + 1, now, collection, state);
  return false;
}
function arenaProtected(player, state, now) {
  const zone = state?.zone;
  return !!zone && now < zone.until && Math.hypot(player.x - zone.x, player.y - zone.y) <= zone.radius;
}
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
  if (tile(p).state === 2 && !arenaProtected(p, run.skillState, t)) end('Ausgeschieden');
  else if (run.variant !== 'Endless' && !bots.some((bot) => !bot.ally)) end('Gewonnen', true);
}
// Legacy single-player shadows have no owner field and belong to P1.
function shadowHitsPlayer(shadow, player, playerId, now) {
  return (shadow.owner ?? 1) === playerId &&
    now - shadow.start > 0.7 && dist(player, shadow.path[shadow.index]) < 14;
}
// Each player records a separate path and has an independent shadow cap.
function recordShadowPath(player, owner, trail, next, now, delay, cap, collection) {
  trail.push({ x: player.x, y: player.y, t: now });
  if (now < next) return { trail, next };
  collection.push({ owner, start: now, path: trail, index: 0 });
  while (collection.filter(shadow => (shadow.owner ?? 1) === owner).length > cap) {
    collection.splice(collection.findIndex(shadow => (shadow.owner ?? 1) === owner), 1);
  }
  return { trail: [], next: now + delay };
}
// Skill state uses simulation time, so pausing never consumes cooldowns.
const shadowSkillRules = Object.freeze({ freeze: 20, erase: Infinity, reverse: 35, reveal: 10 });
function activateShadowSkill(skill, owner, now, collection, state) {
  if (!Object.hasOwn(shadowSkillRules, skill) || state.skill !== skill || now < (state.readyAt ?? 0)) return false;
  const own = collection.filter(shadow => (shadow.owner ?? 1) === owner);
  if (skill !== 'reveal' && !own.length) return false;
  if (skill === 'erase') {
    const removed = new Set(own.slice(0, 5));
    for (let i = collection.length - 1; i >= 0; i--) if (removed.has(collection[i])) collection.splice(i, 1);
  } else if (skill === 'reveal') {
    state.revealUntil = now + 2;
  } else {
    for (const shadow of own) {
      shadow.lastPlaybackAt = now;
      shadow.effect = skill;
      shadow.effectUntil = now + 2;
    }
  }
  state.readyAt = skill === 'erase' ? Number.MAX_SAFE_INTEGER : now + shadowSkillRules[skill];
  return true;
}
function advanceShadow(shadow, now, delay) {
  // Preserve the original playback for shadows without skill effects.
  let elapsed = (now - shadow.start) % delay;
  if (shadow.effect || shadow.playback !== undefined) {
    const previous = shadow.lastPlaybackAt ?? now;
    const dt = Math.max(0, now - previous);
    const active = Math.max(0, Math.min(dt, (shadow.effectUntil ?? previous) - previous));
    const normal = dt - active;
    const direction = shadow.effect === 'freeze' ? 0 : shadow.effect === 'reverse' ? -1 : 1;
    shadow.playback = ((shadow.playback ?? ((previous - shadow.start) % delay)) + normal + active * direction + delay * 2) % delay;
    shadow.lastPlaybackAt = now;
    elapsed = shadow.playback;
    if (now >= shadow.effectUntil) delete shadow.effect;
  }
  const base = shadow.path[0].t;
  if (shadow.path[shadow.index].t - base > elapsed) shadow.index = 0;
  while (shadow.index + 1 < shadow.path.length &&
    shadow.path[shadow.index + 1].t - base <= elapsed) shadow.index++;
}
function updateShadows() {
  const cap = run.custom ? run.shadowCount : run.variant === 'Multiple Shadows' ? 5 :
    run.variant === 'Classic' ? 1 : run.shadowCount;
  const recorded = recordShadowPath(p, 1, history, nextShadow, t, run.delay, cap, shadows);
  history = recorded.trail;
  nextShadow = recorded.next;
  for (const shadow of shadows) {
    advanceShadow(shadow, t, run.delay);
    if (shadowHitsPlayer(shadow, p, 1, t)) {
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
  updateSkillButton();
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
    const zone = run.skillState?.zone;
    if (zone && t < zone.until) {
      ctx.save(); ctx.fillStyle = '#50e6b344'; ctx.strokeStyle = '#50e6b3';
      ctx.beginPath(); ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    for (const bot of bots) dot(bot, bot.ally ? '#55aaff' : '#ef7790');
    label += ' · ' + tr('Gegner') + ': ' + bots.filter((bot) => !bot.ally).length;
  } else {
    paintHazards();
    if (mode === 1) {
      for (const shadow of shadows) {
        const point = shadow.path[shadow.index];
        dot(point, run.shadowColor);
        if (run.skillState?.revealUntil > t && (shadow.owner ?? 1) === 1) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(point.x, point.y, 10, 0, Math.PI * 2); ctx.stroke();
        }
      }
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
  if (t - lastRoundCheckpoint >= 5) {
    lastRoundCheckpoint = t;
    suspendRound();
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
    if (h.born > t) continue;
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
function paintHazards(collection = hazards, viewer = 0) {
  for (const h of collection) {
    if (h.born > t) continue;
    const looksFake = hazardLooksFake(h, viewer);
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = mode === 2 && swap ? '#65baff' : '#ff6978';
    ctx.globalAlpha = h.active ? 1 : 0.45;
    if (looksFake || !h.active) ctx.setLineDash([6, 5]);
    if (h.kind === 'moving') {
      if (mode === 2 && run.illusion && !run.reduced && h.active) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = swap ? '#ff6978' : '#65baff';
      }
      ctx.beginPath();
      ctx.arc(h.drawX, h.drawY, 13, 0, Math.PI * 2);
      if (looksFake || !h.active) ctx.stroke();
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
const releaseVersion = '2.3.76';
const currentWorker = './sw.js?v=' + releaseVersion;
const updateButton = $('arcadeUpdate');
const menuOptions = $('menuOptions');
const updateStatus = $('updateStatus');
const storageStatus = $('storageStatus');
$('arcadeVersion').textContent = 'v' + releaseVersion;
const compareVersion = (a, b) => {
  const x = a.split('.').map(Number),
    y = b.split('.').map(Number);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};
function showMenuStatus(status, message) {
  status.dataset.message = message;
  status.textContent = tr(message);
}

function showUpdateStatus(message) {
  showMenuStatus(updateStatus, message);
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
  !$('menu').hidden && !document.hidden && !document.querySelector('dialog[open]:not(#menuOptions)');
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
  showUpdateStatus('Suche nach Updates …');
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
      showUpdateStatus('Mini Arcade ist aktuell.');
      return;
    }
    if (!onArcadeMenu()) {
      showUpdateStatus('');
      return;
    }
    if (!confirm(tr('Mini Arcade {version} installieren?').replace('{version}', version))) {
      rememberCheck(day);
      showUpdateStatus('Update abgebrochen.');
      return;
    }
    installing = true;
    showUpdateStatus('Update wird installiert …');
    await activateRelease(version);
    rememberCheck(day);
    location.reload();
  } catch {
    const message = 'Update fehlgeschlagen. Die aktuelle Version bleibt verfügbar.';
    showUpdateStatus(message);
    if (installing && !menuOptions.open) showMenuStatus($('arcadeNotice'), message);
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
    showMenuStatus(
      storageStatus,
      granted
        ? 'Der Browser schützt den Offline-Speicher vor automatischer Bereinigung.'
        : 'Der Browser hat den dauerhaften Speicher nicht freigegeben. Du kannst Spielstände als JSON sichern.'
    );
  } catch {
    showMenuStatus(storageStatus, 'Dieser Browser bietet hier keinen dauerhaften Offline-Speicher an.');
  }
};
initialWorker().catch(() =>
  showMenuStatus($('arcadeNotice'), 'Offline-Speicherung konnte nicht eingerichtet werden.')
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
    menuOptionsTitle: 'Einstellungen',
    menuCharacterLabel: 'Charaktere'
  };
  for (const [id, label] of Object.entries(labels)) $(id).textContent = tr(label);
  $('menuGear').setAttribute('aria-label', tr('Einstellungen'));
  $('arcadeAppearance').textContent = $('appearanceTitle').textContent = window.arcadeAppearance.title();
  $('appearanceClose').setAttribute('aria-label', tr('Zurück'));
  $('menuOptionsClose').setAttribute('aria-label', tr('Schliessen'));
  for (const status of [updateStatus, storageStatus, $('arcadeNotice')]) {
    if (status.dataset.message) status.textContent = tr(status.dataset.message);
  }
  updatePlayLabel();
  $('skillPlay').textContent = tr('Skill-Modus');
  updateControlButton();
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
function updatePlayLabel() {
  $('play').textContent = '▶ ' + tr($('continueRound').hidden ? 'Spielen' : 'Neue Runde');
}
$('menuGear').onclick = () => {
  if (menuOptions.open) return;
  menuOptions.showModal();
  $('menuGear').setAttribute('aria-expanded', 'true');
};
menuOptions.addEventListener('close', () => {
  $('menuGear').setAttribute('aria-expanded', 'false');
});
$('arcadeAppearance').onclick = (event) => {
  const dialog = $('appearanceOptions');
  if (dialog.open) return;
  $('appearanceControls').replaceChildren(...window.arcadeAppearance.controls());
  dialog.showModal();
  window.arcadeUi.ignoreRepeatedOpeningClick(dialog, event);
};
$('arcadeLanguage').onclick = (event) => window.arcadeUi.chooseLanguage(false, event);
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

// Local Trust versus: independent simulation boards, shared clock, viewer-specific decoys.
const finite = (value, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isFinite(value) && value >= min && value <= max;
const onBoard = (player) =>
  finite(player?.x, 7, 353) && finite(player?.y, 7, 353);
const matchList = (value, test, limit) =>
  Array.isArray(value) && value.length <= limit && value.every(test);
const pair = (value, test) => Array.isArray(value) && value.length === 2 && value.every(test);
const validClock = (value) => finite(value);
const validRules = (value, id) => value && variants[id].includes(value.variant) && difficulties.includes(value.difficulty);
const validHazard = (hazard) => hazard && ['moving', 'laser', 'zone', 'rule'].includes(hazard.kind)
  && validClock(hazard.born) && finite(hazard.lane, 0, 360);
const validTrail = (trail) => matchList(trail, point => onBoard(point) && validClock(point.t), 15000);
const validShadow = (shadow) => shadow && [1, 2].includes(shadow.owner ?? 1)
  && validClock(shadow.start) && validTrail(shadow.path)
  && Number.isInteger(shadow.index) && shadow.index >= 0 && shadow.index < shadow.path.length;

function hasCheckpoint(name) {
  try {
    const raw = localStorage.getItem(name);
    return raw !== null && raw !== 'null';
  } catch { return false; }
}
function checkedCheckpoint(name, validate, parse = JSON.parse) {
  const raw = localStorage.getItem(name);
  if (raw === null) return null;
  const value = parse(raw);
  if (!validate(value)) throw Error('Invalid checkpoint');
  return value;
}
function warnCheckpoint() {
  storageWarning = 'Spielstand konnte nicht geprüft oder gespeichert werden.';
  announceStorage();
}
function reportCheckpointError() {
  if (!cfg) return;
  warnCheckpoint();
}
function makeLocalClock(step, render) {
  let frameId = 0, last = 0, remainder = 0;
  function play() {
    if (frameId) return;
    last = 0;
    frameId = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    last = 0;
  }
  function tick(now) {
    frameId = 0;
    if (last) remainder += Math.min(.05, Math.max(0, (now - last) / 1000));
    last = now;
    while (remainder >= simulationStep) {
      remainder -= simulationStep;
      if (!step(simulationStep)) {
        render();
        last = 0;
        return;
      }
    }
    render();
    frameId = requestAnimationFrame(tick);
  }
  return { play, stop };
}
function appendLocalControls(cell, settings, keys, directions, active, actions) {
  const shell = document.createElement('div');
  shell.className = 'match-input';
  cell.append(shell);
  const pad = document.createElement('div');
  const pressed = [];
  pad.className = 'match-pad';
  const stick = document.createElement('button');
  stick.type = 'button';
  stick.className = 'match-stick';
  stick.textContent = tr('Joystick');
  stick.style.setProperty('--match-control-size', settings.size / 100);
  for (const [symbol, index, label] of [['', -1], ['▲', 2, 'Nach oben'], ['', -1],
      ['←', 0, 'Nach links'], ['▼', 3, 'Nach unten'], ['→', 1, 'Nach rechts']]) {
    if (index < 0) {
      pad.append(document.createElement('span'));
      continue;
    }
    const control = button(pad, symbol, () => {});
    control.setAttribute('aria-label', tr(label));
    const pointers = new Set();
    pressed.push([control, pointers]);
    control.onpointerdown = (e) => {
      if (!active() || e.button !== 0) return;
      e.preventDefault();
      control.setPointerCapture(e.pointerId);
      pointers.add(e.pointerId);
      keys.add('t' + index);
    };
    control.onpointerup = control.onpointercancel = control.onlostpointercapture = (e) => {
      pointers.delete(e.pointerId);
      if (!pointers.size) keys.delete('t' + index);
    };
  }
  let pointer = null, origin;
  stick.onpointerdown = (e) => {
    if (!active() || pointer !== null || e.button !== 0) return;
    e.preventDefault();
    pointer = e.pointerId;
    origin = [e.clientX, e.clientY];
    stick.setPointerCapture(pointer);
  };
  stick.onpointermove = (e) => {
    if (e.pointerId !== pointer || !active()) return;
    const x = e.clientX - origin[0], y = e.clientY - origin[1];
    const length = Math.hypot(x, y);
    directions[0] = length > 7 ? x / length : 0;
    directions[1] = length > 7 ? y / length : 0;
  };
  function release(e) {
    if (e.pointerId !== pointer) return;
    pointer = null;
    directions.fill(0);
  }
  stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = release;
  function resetControl() {
    if (pointer !== null && stick.hasPointerCapture(pointer)) stick.releasePointerCapture(pointer);
    pointer = null;
    keys.clear();
    directions.fill(0);
    for (const [control, pointers] of pressed) {
      for (const id of pointers) if (control.hasPointerCapture(id)) control.releasePointerCapture(id);
      pointers.clear();
    }
  }
  function toggle(usePad) {
    resetControl();
    pad.hidden = !usePad;
    stick.hidden = usePad;
    switcher.textContent = tr('Touch-Steuerung') + ' · ' + tr(usePad ? 'Pfeiltasten' : 'Joystick');
    switcher.setAttribute('aria-pressed', String(usePad));
  }
  const switcher = button(shell, 'Touch-Steuerung', () => toggle(pad.hidden));
  const row = document.createElement('div');
  row.className = 'match-control-row';
  row.append(stick, pad, actions);
  shell.append(row);
  pad.style.opacity = stick.style.opacity = settings.opacity / 100;
  pad.style.setProperty('--match-control-size', settings.size / 100);
  toggle(settings.control === 'pad');
  return resetControl;
}

function matchSkillActions() {
  const actions = document.createElement('div');
  actions.className = 'match-skill-actions';
  return actions;
}

function appendMatchFooter(root) {
  const footer = document.createElement('div');
  footer.className = 'match-footer';
  root.append(footer);
  return footer;
}

function localDirection(keys, stick) {
  const has = k => keys.has('k' + k) || keys.has('t' + k);
  return keys.size ? [+has(1) - +has(0), +has(3) - +has(2)] : stick;
}
const matchResultPrefix = 'miniArcade.matchResult.';
function validMatchResult(result) {
  return result && [0,1,2].includes(result.id) && ['coop','versus'].includes(result.type)
    && validRules(result, result.id) && validClock(result.time) && validClock(result.score)
    && pair(result.skills, skill => [...soloSkills[result.id], 'confusion'].includes(skill))
    && ['p1','p2','draw','win','loss','complete'].includes(result.outcome);
}
function writeMatchResult(result) {
  if (!validMatchResult(result)) return;
  try { localStorage.setItem(matchResultPrefix + resultID(), sealResult(result)); }
  catch { warnCheckpoint(); }
}
function matchResults(id, type) {
  try {
    return Object.keys(localStorage).filter(name => name.startsWith(matchResultPrefix)).flatMap(name => {
      try {
        const result = unsealResult(localStorage.getItem(name));
        return validMatchResult(result) && result.id === id && (!type || result.type === type) ? [result] : [];
      } catch { return []; }
    });
  } catch { return []; }
}
function legacyTrustResult(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
}

function makeMatchBackdrop(settings) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 360;
  backdrop(canvas.getContext('2d'), settings, 360, 360);
  return canvas;
}

const trustVersusEntry = document.createElement('button');
trustVersusEntry.textContent = 'Versus · ' + tr('Skill-Modus');
$('skillPlay').after(trustVersusEntry);
const trustCoopEntry = document.createElement('button');
trustCoopEntry.textContent = 'CO-OP · ' + tr('Skill-Modus');
trustVersusEntry.after(trustCoopEntry);
trustCoopEntry.hidden = true;
const trustEntryObserver = new MutationObserver(() => { trustCoopEntry.hidden = trustVersusEntry.hidden = mode !== 2 || $('sub').hidden; });
trustEntryObserver.observe($('sub'), {attributes:true, attributeFilter:['hidden']});
trustVersusEntry.hidden = true;
trustVersusEntry.onclick = () => {
  const menu = panel('Trust Your Eyes · Versus');
  const selections = [0, 1].map(i => playerSkillSelect(menu, i, ['focus', 'confusion']));
  const record = document.createElement('p');
  const matches = matchResults(2, 'versus').filter(result =>
    result.difficulty === cfg.difficulty && result.variant === cfg.variant);
  const legacy = legacyTrustResult('miniArcade.trustVersus.skills.' + cfg.difficulty + '.' + cfg.variant);
  if (matches.length || Object.keys(legacy).length) {
    const p1 = matches.filter(match => match.outcome === 'p1').length + (Number(legacy.wins?.[0]) || 0);
    const p2 = matches.filter(match => match.outcome === 'p2').length + (Number(legacy.wins?.[1]) || 0);
    const best = matches.reduce((score, match) => Math.max(score, match.score), Number(legacy.best) || 0);
    record.textContent = 'P1: ' + p1 + ' · P2: ' + p2 + ' · ' + tr('Rekord') + ': ' + best.toFixed(1) + ' s';
    menu.append(record);
  }
  const saved = loadTrustRound(false);
  if (saved) button(menu, 'Fortsetzen', () => startTrustVersus(saved.skills, false, saved));
  button(menu, saved ? 'Neue Runde' : 'Spielen', () => startTrustVersus(selections.map(s=>s.value)));
};
const pendingTrustRounds = new Map();
const trustSaveKey = coop => coop ? 'miniArcade.trustCoop.v1' : 'miniArcade.trustVersus.round';
function validTrustRound(r, coop) {
  return r && validRules(r.config, 2) && validClock(r.clock)
    && pair(r.skills, skill => (coop ? ['focus'] : ['focus', 'confusion']).includes(skill))
    && pair(r.players, player => onBoard(player) && validClock(player.readyAt)
      && validClock(player.next) && validClock(player.nextTrick) && validClock(player.invulnerableUntil)
      && typeof player.alive === 'boolean' && r.skills.includes(player.skill))
    && pair(r.boards, board => matchList(board, validHazard, 1000))
    && pair(r.scores, validClock) && Number.isInteger(r.lives) && r.lives >= 1 && r.lives <= 3;
}
function loadTrustRound(coop) {
  if (pendingTrustRounds.has(coop)) return pendingTrustRounds.get(coop);
  try { return checkedCheckpoint(trustSaveKey(coop), r => validTrustRound(r, coop)); }
  catch { reportCheckpointError(); return null; }
}
trustCoopEntry.onclick = () => {
  const menu = panel('Trust Your Eyes · CO-OP');
  explainFixedSkill(menu, 'focus');
  const saved = loadTrustRound(true);
  if (saved) button(menu, 'Fortsetzen', () => startTrustVersus(saved.skills, true, saved));
  button(menu, saved ? 'Neue Runde' : 'Spielen', () => startTrustVersus(['focus', 'focus'], true));
};
function startTrustVersus(skills, coop = false, saved = null, replacePaused = false) {
  if (!saved && !replacePaused && (pendingTrustRounds.get(coop) || hasCheckpoint(trustSaveKey(coop)))) {
    window.arcadeUi.confirmRoundReplacement(() => startTrustVersus(skills, coop, saved, true));
    return;
  }
  const rules = rulesFor(saved ? normalizeConfig(saved.config, 2) : cfg);
  const backdropImage = makeMatchBackdrop(rules);
  const host = panel('Trust Your Eyes · ' + (coop ? 'CO-OP' : 'Versus'));
  let lives = saved?.lives ?? 3;
  const scores = saved?.scores ?? [0,0];
  const root = document.createElement('div');
  root.className = 'live-match trust-match';
  host.append(root);
  const status = document.createElement('p');
  status.className = 'match-status';
  root.append(status);
  const layout = document.createElement('div'); layout.className = 'match-columns'; root.append(layout);
  const factor = rules.factor;
  const players = skills.map((skill,i)=>({x:180,y:180,skill,readyAt:0,next:1,nextTrick:8/factor,reverse:false,swap:false,alive:true,invulnerableUntil:0,...saved?.players?.[i],keys:new Set()}));
  let recorded = false;
  function recordMatch() {
    if (recorded) return; recorded = true;
    writeMatchResult({
      id: 2, type: coop ? 'coop' : 'versus', difficulty: rules.difficulty, variant: rules.variant,
      custom: rules.custom, rules: rulesSignature(rules), skills, time: clock,
      score: coop ? scores[0] + scores[1] : clock,
      outcome: coop ? 'loss' : players.every(p => !p.alive) ? 'draw' : players[0].alive ? 'p1' : 'p2'
    });
  }
  const boards = saved?.boards ?? [[], []], sticks = [[0, 0], [0, 0]];
  let clock = saved?.clock ?? 0, countdown = 3, paused = false, finished = false, lastSaved = clock;
  const active = () => !paused && !finished && countdown <= 0;
  function resetLocalInputs() {
    players.forEach(p => p.keys.clear());
    sticks.forEach(stick => stick.fill(0));
  }
  const keySets = [['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
  function use(i) { if (!active() || !players[i].alive) return; const p=players[i]; if(p.skill==='focus') activateFocus(p,boards[i],clock); else activateConfusion(p,i,1-i,clock,boards,factor); }
  const views=players.map((p,i)=>{
    const cell = document.createElement('div');
    cell.className = 'trust-player';
    layout.append(cell);
    const title = document.createElement('div');
    title.textContent = `P${i+1}`;
    title.className = 'match-player';
    cell.append(title);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 360;
    canvas.className = 'match-field';
    cell.append(canvas);
    const actions = matchSkillActions();
    const skillButton = button(actions, skillNames[p.skill], () => use(i));
    const resetControl = appendLocalControls(cell, rules, p.keys, sticks[i], active, actions);
    const intel = document.createElement('canvas');
    intel.width = intel.height = 360;
    intel.style.cssText = 'display:block;width:100%;height:auto;max-height:22dvh;object-fit:contain';
    const intelBox = document.createElement('div');
    intelBox.className = 'match-intel';
    intelBox.hidden = coop || p.skill !== 'confusion';
    const intelLabel = document.createElement('div');
    intelLabel.textContent = `${tr('Attrappe')} → P${2-i}`;
    intel.setAttribute('aria-label', intelLabel.textContent);
    intelBox.append(intelLabel, intel);
    cell.append(intelBox);
    return {g:canvas.getContext('2d'),skillButton,intel: intel.getContext('2d'), resetControl};
  });
  const timer = makeLocalClock((dt) => {
    if (!root.isConnected || host.hidden || $('game').hidden) { checkpoint(); cleanup(); return false; }
    if (paused || finished) return false;
    if (countdown > 0) countdown = Math.max(0, countdown - dt);
    else step(dt);
    if (clock - lastSaved >= 5) checkpoint();
    return !finished;
  }, () => { if (root.isConnected && !host.hidden) render(); });
  function setPaused(value) {
    if (finished) return;
    paused = value;
    resetLocalInputs();
    views.forEach(view => view.resetControl());
    pauseButton.textContent = tr(paused ? 'Fortsetzen' : 'Pause');
    if (paused) {
      timer.stop();
      checkpoint();
      render();
    } else timer.play();
  }
  const footer = appendMatchFooter(root);
  const pauseButton = button(footer, 'Pause', () => setPaused(!paused));
  function checkpoint() {
    lastSaved = clock;
    const key = trustSaveKey(coop);
    const value = finished ? null : {
      skills, lives, scores, players: players.map(({keys, ...player}) => player),
      boards, clock, config: rules
    };
    try {
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
      pendingTrustRounds.delete(coop);
    } catch {
      pendingTrustRounds.set(coop, value);
      warnCheckpoint();
    }
  }
  function leave() {
    const wasPaused = paused;
    setPaused(true);
    if (!finished && !confirm(tr('Runde pausieren und zum Spielmenü zurückkehren?'))) {
      if (!wasPaused && !document.hidden) setPaused(false);
      return;
    }
    checkpoint();
    cleanup();
    screen('sub');
  }
  const previousBack = $('back').onclick;
  $('back').onclick = leave;
  button(footer, 'Spielmenü', leave);
  function key(e, down) {
    if (!root.isConnected || host.hidden || ['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)) return;
    for (let i = 0; i < 2; i++) {
      const index = keySets[i].indexOf(e.code);
      if (index < 0) continue;
      e.preventDefault();
      if (down && active()) players[i].keys.add('k' + index);
      else players[i].keys.delete('k' + index);
    }
    if (down && !e.repeat) {
      if (e.code === 'KeyE') use(0);
      if (e.code === 'ShiftRight') use(1);
    }
  }
  const kd = e => key(e, true), ku = e => key(e, false), blur = () => setPaused(true);
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  addEventListener('blur', blur);
  const onHide = () => { if (document.hidden) blur(); };
  document.addEventListener('visibilitychange', onHide);
  addEventListener('pagehide', checkpoint);
  function cleanup() {
    timer.stop();
    removeEventListener('keydown', kd);
    removeEventListener('keyup', ku);
    removeEventListener('blur', blur);
    document.removeEventListener('visibilitychange', onHide);
    removeEventListener('pagehide', checkpoint);
    if ($('back').onclick === leave) $('back').onclick = previousBack;
  }
  function step(dt){
    clock+=dt;
    players.forEach((p,i)=>{
      const [x, y] = localDirection(p.keys, sticks[i]);
      const oldX=p.x,oldY=p.y,sign=p.reverse?-1:1;
      move(p,sign*x,sign*y,dt,rules.speed);
      const moved=p.x!==oldX||p.y!==oldY;
      if(clock>=p.nextTrick){
        if(rules.reverse&&(rules.custom||['Reverse','Chaos'].includes(rules.variant)))p.reverse=!p.reverse;
        if(rules.swap&&(rules.custom||['Illusion','Chaos'].includes(rules.variant)))p.swap=!p.swap;
        p.nextTrick=clock+8/factor;
      }
      if(clock>=p.next){
        const horizontal=Math.random()<.5,side=Math.random()<.5;
        const rule=['Don’t Move','Keep Moving','Chaos'].includes(rules.variant)&&!boards[i].some(h=>h.kind==='rule')&&Math.random()<.5;
        boards[i].push({kind:rule?'rule':'moving',horizontal,lane:Math.max(24,Math.min(336,(horizontal?p.y:p.x)+(Math.random()-.5)*90)),side,still:rules.variant==='Don’t Move'||(rules.variant==='Chaos'&&side),fake:!rule&&rules.fake&&Math.random()<.35,born:clock,speed:100*factor});
        p.next=clock+Math.max(.7,2.8/factor-clock*.02)*({Niedrig:1.4,Mittel:1,Hoch:.7}[rules.frequency]||1);
      }
      for(const h of boards[i]){
        if(h.born>clock)continue;
        const age=clock-h.born,elapsed=Math.max(0,age-.85);h.active=age>.85;
        if(h.kind==='rule'){
          if(clock>=p.invulnerableUntil&&h.active&&moved===h.still)p.alive=false;
          h.done=elapsed>.4;continue;
        }
        const pos=h.active?(h.side?380-elapsed*h.speed:-20+elapsed*h.speed):(h.side?345:15);
        h.drawX=h.horizontal?pos:h.lane;h.drawY=h.horizontal?h.lane:pos;h.done=elapsed*h.speed>400;
        if(clock>=p.invulnerableUntil&&h.active&&!h.fake&&Math.hypot(p.x-h.drawX,p.y-h.drawY)<20)p.alive=false;
      }
      boards[i]=boards[i].filter(h=>!h.done);
    });
    if(coop){
      players.forEach((p,i)=>{scores[i]+=dt;if(!p.alive&&lives>0){lives--;if(lives>0){p.x=180;p.y=180;p.alive=true;p.invulnerableUntil=clock+2;p.keys.clear();}}});
      if(lives===0){finished=true;recordMatch();checkpoint();}
    } else if(players.some(p=>!p.alive)){finished=true;recordMatch();checkpoint();}
  }
  function render(){
    status.textContent=coop ? (finished?tr('Game Over')+' · ':paused?tr('Pause')+' · ':countdown>0?Math.ceil(countdown)+' · ':'')+'♥ '+lives+' · '+tr('Punkte')+' '+Math.floor(scores[0]+scores[1]) : finished?(players.every(p=>!p.alive)?tr('Unentschieden'):tr('{player} gewinnt').replace('{player}', players[0].alive ? 'P1' : 'P2')):paused?tr('Pause'):countdown>0?String(Math.ceil(countdown)):clock.toFixed(1)+' s';
    views.forEach(({g,skillButton,intel},i)=>{g.drawImage(backdropImage, 0, 0);for(const h of boards[i]){if(h.born>clock || (h.kind === 'moving' && (!Number.isFinite(h.drawX) || !Number.isFinite(h.drawY))))continue;g.save();g.strokeStyle=g.fillStyle=players[i].swap?'#65baff':'#ff6978';g.globalAlpha=h.active?1:.45;if (rules.illusion && !rules.reduced && h.active) { g.shadowBlur = 8; g.shadowColor = players[i].swap ? '#ff6978' : '#65baff'; } if(h.kind==='rule'){g.fillStyle='white';g.font='bold 18px system-ui';g.textAlign='center';g.fillText(tr(h.still?'STOPP!':'BEWEGEN!'),180,40);g.restore();continue;}const fake=hazardLooksFake(h,i);g.beginPath();g.arc(h.drawX,h.drawY,13,0,Math.PI*2);if(fake||!h.active){g.setLineDash([6,5]);g.stroke();}else g.fill();g.restore();}g.save();if(coop&&clock<players[i].invulnerableUntil)g.globalAlpha=.5;character(g,players[i].x,players[i].y,rules,7,i);g.restore();g.fillStyle='white';g.font='12px system-ui';g.fillText(`P${i+1}`,players[i].x+9,players[i].y-9);if(!coop && players[i].skill==='confusion'){
      intel.drawImage(backdropImage, 0, 0);
      for(const h of boards[1-i]){
        if(h.confusionOwner!==i||!hazardLooksFake(h,i)||h.born>clock||!Number.isFinite(h.drawX)||!Number.isFinite(h.drawY))continue;
        intel.save();intel.strokeStyle=intel.fillStyle='#65baff';intel.lineWidth=3;intel.setLineDash([4,3]);intel.beginPath();intel.arc(h.drawX,h.drawY,13,0,Math.PI*2);intel.stroke();intel.font='bold 18px system-ui';intel.textAlign='center';intel.fillText(tr('Attrappe'),Math.max(28,Math.min(332,h.drawX)),Math.max(20,h.drawY-16));intel.restore();
      }
    }
    const p = players[i], remaining = Math.max(0, p.readyAt - clock);
    updateSkillControl(skillButton, p.skill, {
      remaining, used: p.used,
      disabled: Boolean(!active() || !p.alive || p.used || remaining > 0 ||
        (p.skill === 'focus' && !boards[i].some(h => h.born <= clock)))
    });
    });
  }
  checkpoint();
  render();
  timer.play();
}

// Local shared-board co-op: independent inputs, shared lives and simulation clock.
const sharedCoopEntry = document.createElement('button');
sharedCoopEntry.textContent = 'CO-OP · ' + tr('Skill-Modus');
$('skillPlay').after(sharedCoopEntry);
function syncSharedCoopEntry(){sharedCoopEntry.hidden = ![0,1].includes(mode) || $('sub').hidden;}
new MutationObserver(syncSharedCoopEntry).observe($('sub'),{attributes:true,attributeFilter:['hidden']});
syncSharedCoopEntry();
window.addEventListener('arcadelanguagechange', () => {
  trustVersusEntry.textContent = 'Versus · ' + tr('Skill-Modus');
  trustCoopEntry.textContent = sharedCoopEntry.textContent = 'CO-OP · ' + tr('Skill-Modus');
});
sharedCoopEntry.onclick = () => {
  const gameMode=mode, menu=panel(gameMode===0?'Last Pixel Standing · CO-OP':'Escape Your Shadow · CO-OP');
  const saved = sharedCoopRound(gameMode);
  if(saved) button(menu,'Fortsetzen',()=>startSharedCoop(gameMode,saved.skills,saved));
  const skills = gameMode === 0
    ? ['safeZone', 'jump', ...(cfg.variant === 'Endless' ? [] : ['swapEnemy'])]
    : soloSkills[gameMode];
  const choices = [0, 1].map(i => playerSkillSelect(menu, i, skills));
  if (gameMode === 0) explainFixedSkill(menu, 'pull');
  button(menu, saved ? 'Neue Runde' : 'Spielen', () => startSharedCoop(gameMode, choices.map(s => s.value)));
};
const sharedCoopStorage = 'miniArcade.sharedCoop.v1';
const sharedCoopRounds = new Map();
function validSharedRound(round, id) {
  const team = round?.team;
  const size = round?.size ?? 12;
  const allowedSkills = soloSkills[id];
  const life = v => Number.isInteger(v) && v > 0 && v <= 3;
  return validRules(round?.config, id) && [8, 12, 16].includes(size)
    && validClock(round.clock) && validClock(round.nextDrop)
    && pair(round.skills, skill => allowedSkills.includes(skill))
    && team && life(team.lives) && pair(team.players, onBoard) && pair(team.scores, validClock)
    && pair(team.skills, state => state && allowedSkills.includes(state.skill) && validClock(state.readyAt))
    && pair(team.invulnerableUntil, validClock) && pair(team.readyAt, validClock)
    && pair(team.trails, validTrail) && pair(team.nextShadows, validClock)
    && (!team.pull || ([0, 1].includes(team.pull.actor) && team.pull.target === 1 - team.pull.actor
      && validClock(team.pull.until)))
    && matchList(round.shadows, validShadow, 10)
    && matchList(round.cells, cell => cell && [0, 1, 2].includes(cell.state) && validClock(cell.until), 256)
    && round.cells.length === size * size
    && (round.hazards === undefined || matchList(round.hazards, validHazard, 1000))
    && (round.arenaBots === undefined || matchList(round.arenaBots, bot => onBoard(bot) && Number.isFinite(bot.dir), 30));
}
const legacySharedRounds = new Map();
try {
  for (const [id, round] of JSON.parse(localStorage.getItem(sharedCoopStorage) || '[]', (_, value) => value === '__infinity__' ? Number.MAX_SAFE_INTEGER : value)) {
    if ([0, 1].includes(id) && validSharedRound(round, id)) legacySharedRounds.set(id, round);
  }
} catch {}
function sharedCoopRound(id) {
  try {
    const raw = localStorage.getItem(sharedCoopStorage + '.' + id);
    if (raw === 'null') return null;
    if (raw !== null) {
      const round = JSON.parse(raw);
      if (validSharedRound(round, id)) return round;
      throw Error('Invalid checkpoint');
    }
  } catch { reportCheckpointError(); }
  return sharedCoopRounds.get(id) ?? legacySharedRounds.get(id);
}

function startSharedCoop(gameMode, skills, saved = null, replacePaused = false) {
  if (!saved && !replacePaused && (sharedCoopRound(gameMode) || hasCheckpoint(sharedCoopStorage + '.' + gameMode))) {
    window.arcadeUi.confirmRoundReplacement(() => startSharedCoop(gameMode, skills, saved, true));
    return;
  }
  const rules = rulesFor(saved ? normalizeConfig(saved.config, gameMode) : cfg);
  const backdropImage = makeMatchBackdrop(rules);
  const host=panel(gameMode===0?'Last Pixel Standing · CO-OP':'Escape Your Shadow · CO-OP');
  const root = document.createElement('div');
  root.className = 'live-match shared-match';
  host.append(root);
  const status = document.createElement('p');
  status.className = 'match-status';
  root.append(status);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 360;
  canvas.className = 'match-field';
  root.append(canvas);
  const g=canvas.getContext('2d'), difficulty=difficulties.indexOf(rules.difficulty), factor=rules.factor;
  const team=saved?.team??createLocalTeam(skills,difficulty), shadows=saved?.shadows??[], cells=saved?.cells??[];
  const size = saved ? (saved.size ?? 12) : rules.arena, unit = 360 / size;
  if(!saved) for(let i=0;i<size*size;i++)cells.push({state:0,until:0});
  const variant=rules.variant, hazards=saved?.hazards??[];
  const darkness = document.createElement('canvas');
  darkness.width = darkness.height = 360;
  let nextHazard=saved?.nextHazard??2;
  const arenaBots = saved?.arenaBots ?? (gameMode===0 && variant!=='Endless' ? Array.from({length:Math.max(1,Math.min(30,rules.bots))},(_,i)=>({x:35+(i%5)*70,y:i%2?35:325,dir:rand(6.28),turn:0,ally:variant==='Teams'&&i%3===0})) : []);
  let won=false;
  const at=p=>cells[Math.floor(p.y/unit)*size+Math.floor(p.x/unit)];
  const keys=[new Set(),new Set()], heading=saved?.heading??[[0,-1],[0,-1]], codes=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
  let clock=saved?.clock??0,countdown=3,paused=false,finished=false,nextDrop=saved?.nextDrop??1;
  let lastSaved = clock;
  const sticks = [[0, 0], [0, 0]];
  const delay = rules.delay, cap = variant === 'Multiple Shadows' ? 5 : rules.shadowCount;
  const controls = document.createElement('div');
  controls.className = 'match-columns';
  root.append(controls);
  const active=()=>!paused&&!finished&&countdown<=0;
  function use(i){if(active())activateTeamSkill(team,i,gameMode,clock,arenaBots,heading[i],size,shadows);}
  function pull(i){if(active()&&gameMode===0)beginTeamPull(team,i,clock,team.pullCooldown);}
  const buttons = team.players.map((player, i) => {
    const cell = document.createElement('div');
    cell.style.minWidth = '0';
    controls.append(cell);
    const label = document.createElement('div');
    label.textContent = 'P' + (i + 1);
    label.className = 'match-player';
    cell.append(label);
    const actions = matchSkillActions();
    const skill = button(actions, skillNames[skills[i]], () => use(i));
    const pb = gameMode === 0 ? button(actions, 'Pull', () => pull(i)) : null;
    const resetControl = appendLocalControls(cell, rules, keys[i], sticks[i], active, actions);
    return { skill, pb, resetControl };
  });
  const timer = makeLocalClock((dt) => {
    if (!root.isConnected || host.hidden || $('game').hidden) { checkpoint(); cleanup(); return false; }
    if (paused || finished) return false;
    if (countdown > 0) countdown = Math.max(0, countdown - dt);
    else step(dt);
    if (clock - lastSaved >= 5) checkpoint();
    return !finished;
  }, () => { if (root.isConnected && !host.hidden) render(); });
  function setPaused(value) {
    if (finished) return;
    paused = value;
    keys.forEach(key => key.clear());
    sticks.forEach(stick => stick.fill(0));
    buttons.forEach(controls => controls.resetControl());
    pause.textContent = tr(paused ? 'Fortsetzen' : 'Pause');
    if (paused) {
      timer.stop();
      checkpoint();
      render();
    } else timer.play();
  }
  const footer = appendMatchFooter(root);
  const pause = button(footer, 'Pause', () => setPaused(!paused));
  function checkpoint() {
    lastSaved = clock;
    const value = finished ? null : {
      skills, team, shadows, cells, size, clock, nextDrop, hazards, nextHazard, arenaBots,
      heading, config: rules
    };
    if (value) sharedCoopRounds.set(gameMode, value);
    else {
      sharedCoopRounds.delete(gameMode);
      legacySharedRounds.delete(gameMode);
    }
    try { localStorage.setItem(sharedCoopStorage + '.' + gameMode, JSON.stringify(value)); }
    catch { warnCheckpoint(); }
  }
  function leave() {
    const wasPaused = paused;
    setPaused(true);
    if (!finished && !confirm(tr('Runde pausieren und zum Spielmenü zurückkehren?'))) {
      if (!wasPaused && !document.hidden) setPaused(false);
      return;
    }
    checkpoint();
    cleanup();
    screen('sub');
  }
  const previousBack = $('back').onclick;
  $('back').onclick = leave;
  button(footer, 'Spielmenü', leave);
  function key(e, down) {
    if (!root.isConnected || host.hidden || ['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)) return;
    for (let i = 0; i < 2; i++) {
      const index = codes[i].indexOf(e.code);
      if (index < 0) continue;
      e.preventDefault();
      if (down && active()) keys[i].add('k' + index);
      else keys[i].delete('k' + index);
    }
    if (!down || e.repeat) return;
    if (e.code === 'KeyE') use(0);
    if (e.code === 'ShiftRight') use(1);
    if (active() && gameMode === 0 && (e.code === 'KeyQ' || e.code === 'Enter')) {
      e.preventDefault();
      pull(e.code === 'KeyQ' ? 0 : 1);
    }
  }
  const kd = e => key(e, true), ku = e => key(e, false), blur = () => setPaused(true);
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  addEventListener('blur', blur);
  const onHide = () => { if (document.hidden) blur(); };
  addEventListener('pagehide', checkpoint);
  document.addEventListener('visibilitychange', onHide);
  function cleanup() {
    removeEventListener('pagehide', checkpoint);
    document.removeEventListener('visibilitychange', onHide);
    timer.stop();
    removeEventListener('keydown', kd);
    removeEventListener('keyup', ku);
    removeEventListener('blur', blur);
    if ($('back').onclick === leave) $('back').onclick = previousBack;
  }
  function respawn(i){if(gameMode===0){const safe=cells.map((c,j)=>({c,j})).filter(v=>v.c.state===0);if(safe.length){const j=safe[Math.floor(Math.random()*safe.length)].j;return{x:(j%size+.5)*unit,y:(Math.floor(j/size)+.5)*unit};}}return{x:i?215:145,y:180};}
  function step(dt){clock+=dt;team.players.forEach((p,i)=>{if(teamPullProtected(team,i))return;const [x,y]=localDirection(keys[i],sticks[i]);if(x||y)heading[i]=[x,y];move(p,x,y,dt,rules.speed);});const protectedIndex=team.pull?.target;advanceTeamPull(team,team.players,clock,dt);
    let hits;if(gameMode===0){if(clock>=nextDrop){const safe=cells.filter(c=>c.state===0);if(!safe.length){if(variant==='Endless')cells.forEach(c=>c.state=0);}else{
      const density = variant === 'Chaos' ? .035 : variant === 'Hardcore' ? .028 : .014;
      const count = Math.max(variant === 'Chaos' || variant === 'Hardcore' ? 2 : 1, Math.round(size * size * density));
      for(let n=0;n<count&&safe.length;n++){const c=safe.splice(Math.floor(Math.random()*safe.length),1)[0];c.state=rules.warning?1:2;c.until=clock+1.2/factor;}}nextDrop=clock+Math.max(.3,1.2/factor-clock/120);}cells.forEach(c=>{if(c.state===1&&clock>=c.until)c.state=2;});for(const bot of arenaBots){
      if(clock>=bot.turn||at(bot).state!==0){const safe=evasiveAngles.filter(a=>at({x:Math.max(7,Math.min(353,bot.x+Math.cos(a)*22)),y:Math.max(7,Math.min(353,bot.y+Math.sin(a)*22))}).state===0);bot.dir=safe.length&&rand(1)<Math.min(.95,.65*factor)?safe[Math.floor(rand(safe.length))]:rand(6.28);bot.turn=clock+.25+rand(.65);}
      move(bot,Math.cos(bot.dir),Math.sin(bot.dir),dt,85*factor);
    }
    for(let j=arenaBots.length-1;j>=0;j--)if(at(arenaBots[j]).state===2)arenaBots.splice(j,1);
    hits=team.players.map(p=>at(p).state===2&&!team.skills.some(s=>arenaProtected(p,s,clock)));}else {
      hits=updateTeamShadows(team,shadows,clock,delay,cap);
      const kinds = rules.custom ? [
        ...(rules.laser ? ['laser'] : []), ...(rules.obstacles ? ['moving'] : []),
        ...(rules.zones ? ['zone'] : [])
      ] : variant === 'Laser Escape' ? ['laser'] : variant === 'Chaos' ? ['laser','moving','zone'] : [];
      if(kinds.length&&clock>=nextHazard){const p=team.players[Math.floor(Math.random()*2)],horizontal=Math.random()<.5;hazards.push({kind:kinds[Math.floor(Math.random()*kinds.length)],horizontal,lane:horizontal?p.y:p.x,x:p.x,y:p.y,side:Math.random()<.5,born:clock});nextHazard=clock+Math.max(.7,2.8/factor-clock*.02);}
      for(let j=hazards.length-1;j>=0;j--){const h=hazards[j],age=clock-h.born,e=Math.max(0,age-.85);h.active=age>.85;const pos=h.active?(h.side?380-e*100*factor:-20+e*100*factor):(h.side?345:15);h.drawX=h.horizontal?pos:h.lane;h.drawY=h.horizontal?h.lane:pos;
        if(h.active)team.players.forEach((p,i)=>{hits[i]=hits[i]||(h.kind==='laser'?Math.abs((h.horizontal?p.y:p.x)-h.lane)<17:h.kind==='zone'?Math.hypot(p.x-h.x,p.y-h.y)<49:Math.hypot(p.x-h.drawX,p.y-h.drawY)<20);});
        if(e>(h.kind==='laser'?.55:h.kind==='zone'?.8:4/factor))hazards.splice(j,1);
      }
    }
    hits.forEach((hit,i)=>{if(hit&&i!==protectedIndex)teamLoseLife(team,i,clock,respawn(i));});team.scores=team.scores.map(s=>s+dt);won=gameMode===0&&variant!=='Endless'&&team.lives>0&&!arenaBots.some(b=>!b.ally);if(team.lives<=0||won){finished=true;checkpoint();writeMatchResult({id:gameMode,type:'coop',variant,difficulty:rules.difficulty,custom:rules.custom,rules:rulesSignature(rules),skills,time:clock,score:teamScore(team),outcome:won?'win':'loss'});}}
  function render(){status.textContent=`${finished?(won?tr('Gewonnen'):tr('Game Over')):paused?tr('Pause'):countdown>0?Math.ceil(countdown):''} · ♥ ${team.lives} · ${Math.floor(teamScore(team))}`;g.drawImage(backdropImage,0,0);if(gameMode===0){cells.forEach((c,i)=>{if(c.state){g.fillStyle=c.state===1?'#e5a63a':'#b52b45';g.fillRect(i%size*unit,Math.floor(i/size)*unit,unit-1,unit-1);}});arenaBots.forEach(b=>{g.fillStyle=b.ally?'#65baff':'#ff6978';g.beginPath();g.arc(b.x,b.y,7,0,Math.PI*2);g.fill();});team.skills.forEach(s=>{if(s.zone&&clock<s.zone.until){g.fillStyle='#53ff9960';g.beginPath();g.arc(s.zone.x,s.zone.y,s.zone.radius,0,Math.PI*2);g.fill();}});}else shadows.forEach(s=>{const p=s.path[s.index];if(!p)return;g.fillStyle=rules.shadowColor;g.beginPath();g.arc(p.x,p.y,7,0,Math.PI*2);g.fill();if(clock<(team.skills[s.owner-1]?.revealUntil||0)){g.fillStyle='white';g.font='10px system-ui';g.fillText(`P${s.owner}`,p.x+8,p.y-8);}});if(gameMode===1){for(const h of hazards){g.save();g.fillStyle=g.strokeStyle='#ff6978';g.globalAlpha=h.active?1:.45;if(!h.active)g.setLineDash([6,5]);if(h.kind==='laser'){const r=h.horizontal?[0,h.lane-10,360,20]:[h.lane-10,0,20,360];if(h.active)g.fillRect(...r);else g.strokeRect(...r);}else{g.beginPath();g.arc(h.kind==='zone'?h.x:h.drawX,h.kind==='zone'?h.y:h.drawY,h.kind==='zone'?42:13,0,Math.PI*2);if(h.active)g.fill();else g.stroke();}g.restore();}if(variant==='Darkness'){const mask = darkness.getContext('2d');
      mask.globalCompositeOperation = 'source-over';
      mask.fillStyle = '#10131c';
      mask.fillRect(0, 0, 360, 360);
      mask.globalCompositeOperation = 'destination-out';
      for (const player of team.players) {
        mask.beginPath();
        mask.arc(player.x, player.y, 95, 0, 2 * Math.PI);
        mask.fill();
      }
      g.drawImage(darkness, 0, 0);}}team.players.forEach((p,i)=>{g.save();if(clock<team.invulnerableUntil[i])g.globalAlpha=.55;character(g,p.x,p.y,rules,7,i);g.restore();g.fillStyle='white';g.font='bold 12px system-ui';g.fillText(`P${i+1}`,p.x+9,p.y-9);const s=team.skills[i],remaining=Math.max(0,s.readyAt-clock),used=s.skill==='erase'&&remaining>1e6;updateSkillControl(buttons[i].skill, s.skill, {
      remaining, used,
      disabled: !active() || remaining > 0 || teamPullProtected(team,i) ||
        (s.skill === 'swapEnemy' && !arenaBots.some(bot => !bot.ally)) ||
        (gameMode === 1 && s.skill !== 'reveal' && !shadows.some(shadow => shadow.owner === i + 1))
    });
    if (buttons[i].pb) {
      const remaining = Math.max(0, team.readyAt[i] - clock);
      updateSkillControl(buttons[i].pb, 'pull', { remaining, disabled: !active() || !!team.pull || remaining > 0 });
    }
    });}
  checkpoint();
  render();
  timer.play();
}
