(async () => {
  const version = '2.3.73';
  const expectedHash = '8d67c6c953ca5859bc859b3cf0918509b86a854e1056d82077d6a94fe077de2a';
  const scriptURL = './game.js?v=' + version;
  if (window.arcadeUi?.selectedLanguage() === null) {
    location.replace('./index.html?language=1');
    return;
  }
  if (!document.body.classList.contains('character-page') &&
      new URLSearchParams(location.search).get('characters') === '1') {
    location.replace('./characters.html');
    return;
  }
  const keys = ['pixelRush', 'pixelRushRun22'];
  const last = 'pixelRush.lastValid37';
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const raw = Object.fromEntries(keys.map((key) => [key, read(key)]));
  const previous = read(last);
  const legacyAck = read('pixelRush.ack37');
  function checksum(s) {
    let a = 2166136261,
      b = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      a = Math.imul(a ^ s.charCodeAt(i), 16777619);
      b = Math.imul(b ^ s.charCodeAt(i), 2246822519);
      b ^= b >>> 13;
    }
    return (a >>> 0).toString(16) + ':' + (b >>> 0).toString(16);
  }
  function validSeal(v) {
    try {
      const t = new TextDecoder('utf-8', { fatal: true }).decode(
        Uint8Array.from(atob(v.p), (c) => c.charCodeAt(0) ^ 93)
      );
      JSON.parse(t);
      return v.v === 36 && checksum(t) === v.c;
    } catch {
      return false;
    }
  }

  // Read and verify Pixel Rush save data
  const progressKeys = [
    'best',
    'rounds',
    'ach',
    'stats',
    'extraBest',
    'modeUnlock22',
    'unlockReset22',
    'totalFinished',
    'totalObstacles',
    'extended28',
    'recordHistory28'
  ];
  let dataBad = false;
  let localeIndex;
  let language = navigator.language.slice(0, 2);
  try {
    if (raw.pixelRush !== null) {
      const data = JSON.parse(raw.pixelRush);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error();
      localeIndex = Number.isInteger(data.lang) ? data.lang : undefined;
      language =
        ['en', 'zh', 'es', 'hi', 'pt', 'ja', 'de', 'fr', 'ko', 'ru', 'hr', 'sr', 'bs', 'mk', 'en'][
          localeIndex
        ] || language;
      dataBad =
        'guard36' in data
          ? !validSeal(data.guard36) || progressKeys.some((key) => key in data)
          : !!legacyAck ||
            !!(previous && (JSON.parse(previous)?.raw || JSON.parse(previous)?.guard36));
    }
    if (raw.pixelRushRun22 !== null) {
      const run = JSON.parse(raw.pixelRushRun22);
      if (!run || typeof run !== 'object' || Array.isArray(run)) throw Error();
      const previousRun = previous ? JSON.parse(previous)?.raw?.pixelRushRun22 : null;
      dataBad ||= 'v' in run ? !validSeal(run) : !!previousRun;
    }
  } catch {
    dataBad = true;
  }

  if (window.arcadeUi) {
    localeIndex = window.arcadeUi.language();
    language = document.documentElement.lang.split('-')[0];
  }

  // Verify the game script before it can run
  let actualHash;
  try {
    const response = await fetch(scriptURL, { signal: AbortSignal.timeout(10000) });
    if (response.ok && crypto.subtle) {
      const bytes = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
      actualHash = Array.from(new Uint8Array(bytes), (byte) =>
        byte.toString(16).padStart(2, '0')
      ).join('');
    }
  } catch {}
  const codeBad = !!actualHash && actualHash !== expectedHash;
  const dataFingerprint = checksum(JSON.stringify(raw));
  const dataAcknowledged =
    read('pixelRush.ackData39') === dataFingerprint ||
    legacyAck === checksum(JSON.stringify(raw) + false);
  const keyForCode = 'pixelRush.ackCode39';
  const translations38 = {
    'en': [
      'Changes detected',
      'Unusual changes to the app or saved data were detected. Create a backup before continuing?',
      'Create backup',
      'Continue without backup',
      '😔 Pixel Rush is disappointed.',
      'An earned high score feels much better. Valid data will still be loaded.',
      'Continue'
    ],
    'de': [
      'Veränderungen erkannt',
      'Es wurden ungewöhnliche Veränderungen an der App oder deinen Spielständen erkannt. Möchtest du vor dem Fortfahren ein Backup erstellen?',
      'Backup erstellen',
      'Ohne Backup fortfahren',
      '😔 Pixel Rush ist enttäuscht.',
      'Ein selbst erspielter Highscore fühlt sich doch viel besser an. Gültige Daten werden trotzdem geladen.',
      'Weiterspielen'
    ],
    'zh': [
      '检测到更改',
      '检测到应用或存档存在异常更改。继续前要创建备份吗？',
      '创建备份',
      '不备份并继续',
      '😔 Pixel Rush 很失望。',
      '自己赢得的高分更有成就感。有效数据仍会加载。',
      '继续游戏'
    ],
    'es': [
      'Cambios detectados',
      'Se detectaron cambios inusuales en la aplicación o las partidas guardadas. ¿Crear una copia antes de continuar?',
      'Crear copia',
      'Continuar sin copia',
      '😔 Pixel Rush está decepcionado.',
      'Una puntuación conseguida por ti sabe mejor. Los datos válidos se cargarán igualmente.',
      'Seguir jugando'
    ],
    'hi': [
      'बदलाव पाए गए',
      'ऐप या सहेजे गए डेटा में असामान्य बदलाव मिले। आगे बढ़ने से पहले बैकअप बनाएं?',
      'बैकअप बनाएं',
      'बिना बैकअप जारी रखें',
      '😔 Pixel Rush निराश है।',
      'खुद हासिल किया गया उच्च स्कोर बेहतर लगता है। वैध डेटा फिर भी लोड होगा।',
      'खेल जारी रखें'
    ],
    'pt': [
      'Alterações detetadas',
      'Foram detetadas alterações invulgares na aplicação ou nos dados guardados. Criar uma cópia antes de continuar?',
      'Criar cópia de segurança',
      'Continuar sem cópia',
      '😔 Pixel Rush está desiludido.',
      'Um recorde conquistado por ti sabe melhor. Os dados válidos serão carregados.',
      'Continuar a jogar'
    ],
    'ja': [
      '変更を検出しました',
      'アプリまたはセーブデータに異常な変更が見つかりました。続行前にバックアップしますか？',
      'バックアップを作成',
      'バックアップせず続行',
      '😔 Pixel Rush はがっかりしています。',
      '自力で獲得したハイスコアの方が気持ちいいものです。有効なデータは読み込まれます。',
      'ゲームを続ける'
    ],
    'fr': [
      'Modifications détectées',
      'Des modifications inhabituelles de l’application ou des sauvegardes ont été détectées. Créer une sauvegarde avant de continuer ?',
      'Créer une sauvegarde',
      'Continuer sans sauvegarde',
      '😔 Pixel Rush est déçu.',
      'Un record obtenu par soi-même est plus gratifiant. Les données valides seront chargées.',
      'Continuer à jouer'
    ],
    'ko': [
      '변경 사항 감지',
      '앱 또는 저장 데이터에서 비정상적인 변경이 감지되었습니다. 계속하기 전에 백업할까요?',
      '백업 만들기',
      '백업 없이 계속',
      '😔 Pixel Rush는 실망했어요.',
      '직접 달성한 최고 점수가 더 기분 좋습니다. 유효한 데이터는 계속 불러옵니다.',
      '계속 플레이'
    ],
    'ru': [
      'Обнаружены изменения',
      'Обнаружены необычные изменения приложения или сохранений. Создать резервную копию перед продолжением?',
      'Создать копию',
      'Продолжить без копии',
      '😔 Pixel Rush разочарован.',
      'Честно заработанный рекорд радует больше. Допустимые данные всё равно будут загружены.',
      'Продолжить игру'
    ],
    'hr': [
      'Otkrivene promjene',
      'Otkrivene su neobične promjene aplikacije ili spremljenih podataka. Izraditi sigurnosnu kopiju prije nastavka?',
      'Izradi sigurnosnu kopiju',
      'Nastavi bez kopije',
      '😔 Pixel Rush je razočaran.',
      'Samostalno ostvaren rekord pruža veće zadovoljstvo. Valjani podaci ipak će se učitati.',
      'Nastavi igrati'
    ],
    'sr': [
      'Otkrivene promene',
      'Otkrivene su neobične promene aplikacije ili sačuvanih podataka. Napraviti rezervnu kopiju pre nastavka?',
      'Napravi rezervnu kopiju',
      'Nastavi bez kopije',
      '😔 Pixel Rush je razočaran.',
      'Samostalno ostvaren rekord pruža veće zadovoljstvo. Ispravni podaci će ipak biti učitani.',
      'Nastavi igru'
    ],
    'bs': [
      'Otkrivene promjene',
      'Otkrivene su neobične promjene aplikacije ili sačuvanih podataka. Napraviti sigurnosnu kopiju prije nastavka?',
      'Napravi sigurnosnu kopiju',
      'Nastavi bez kopije',
      '😔 Pixel Rush je razočaran.',
      'Samostalno ostvaren rekord pruža veće zadovoljstvo. Ispravni podaci će ipak biti učitani.',
      'Nastavi igrati'
    ],
    'mk': [
      'Откриени промени',
      'Откриени се необични промени во апликацијата или зачуваните податоци. Да се направи резервна копија пред да продолжиш?',
      'Направи резервна копија',
      'Продолжи без копија',
      '😔 Pixel Rush е разочаран.',
      'Самостојно постигнат рекорд носи поголемо задоволство. Валидните податоци сепак ќе се вчитаат.',
      'Продолжи со играње'
    ]
  };
  document.documentElement.lang =
    localeIndex === 14 ? 'en-US' : language === 'en' && localeIndex === 0 ? 'en-GB' : language;
  const t = translations38[language] || translations38.en;
  function dialog(title, body, buttons) {
    return new Promise((resolve) => {
      const d = document.createElement('dialog');
      d.className = 'legalNotice32';
      const h = document.createElement('h2');
      h.textContent = title;
      const p = document.createElement('p');
      p.textContent = body;
      d.append(h, p);
      for (const [label, value] of buttons) {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => {
          d.close();
          d.remove();
          resolve(value);
        };
        d.append(b);
      }
      d.addEventListener('cancel', (e) => e.preventDefault());
      document.body.append(d);
      d.showModal();
    });
  }

  if ((dataBad && !dataAcknowledged) || (codeBad && read(keyForCode) !== actualHash)) {
    const shouldBackUp = await dialog(t[0], t[1], [
      [t[2], true],
      [t[3], false]
    ]);
    if (shouldBackUp) {
      const data = { format: 'pixelrush-recovery', version: 1, raw, lastKnownValid: previous };
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: 'application/json' })
      );
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'pixelrush-recovery.json';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    await dialog(t[4], t[5], [[t[6], true]]);
    try {
      if (dataBad) localStorage.setItem('pixelRush.ackData39', dataFingerprint);
      if (codeBad) localStorage.setItem(keyForCode, actualHash);
    } catch {}
  }

  window.pr37Accepted = dataBad;
  window.pr39Quarantined = dataBad || !!legacyAck || !!read('pixelRush.ackData39');

  // Keep the integrity check on both attempts. The service worker repairs
  // only this game's cached script when it receives the second URL.
  const integrity =
    'sha256-' +
    btoa(String.fromCharCode(...expectedHash.match(/../g).map((hex) => parseInt(hex, 16))));
  function loadGame(repair = false) {
    const script = document.createElement('script');
    script.src = scriptURL + (repair ? '&repair=1' : '');
    script.integrity = integrity;
    script.onerror = () => {
      script.remove();
      if (!repair) {
        loadGame(true);
        return;
      }
      const message = document.createElement('p');
      message.setAttribute('role', 'alert');
      message.textContent = language === 'de'
        ? 'Pixel Rush konnte nicht geladen werden. Verbinde dich mit dem Internet und versuche es erneut.'
        : 'Pixel Rush could not load. Connect to the internet and try again.';
      const retry = document.createElement('button');
      retry.textContent = language === 'de' ? 'Erneut versuchen' : 'Try again';
      retry.onclick = () => location.reload();
      document.querySelector('#screen').replaceChildren(message, retry);
      const home = document.querySelector('#arcadeReturn42');
      if (home) home.style.display = 'block';
    };
    document.body.append(script);
  }
  loadGame();
})();
