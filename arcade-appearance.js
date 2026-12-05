(() => {
  const appearanceLabels = [
    'Appearance & design|Appearance|Light|Dark|Device',
    '外观与设计|外观|浅色|深色|跟随系统',
    'Aspecto y diseño|Apariencia|Claro|Oscuro|Sistema',
    'रूप और डिज़ाइन|रूप|हल्का|गहरा|डिवाइस',
    'Aparência e design|Aparência|Claro|Escuro|Sistema',
    '外観とデザイン|外観|ライト|ダーク|端末設定',
    'Darstellung & Design|Erscheinungsbild|Hell|Dunkel|Gerät',
    'Apparence et design|Apparence|Clair|Sombre|Appareil',
    '외관 및 디자인|테마|밝게|어둡게|기기 설정',
    'Внешний вид и дизайн|Оформление|Светлое|Тёмное|Системное',
    'Izgled i dizajn|Izgled|Svijetlo|Tamno|Uređaj',
    'Izgled i dizajn|Izgled|Svetlo|Tamno|Uređaj',
    'Izgled i dizajn|Izgled|Svijetlo|Tamno|Uređaj',
    'Изглед и дизајн|Изглед|Светло|Темно|Уред',
  ].map((row) => row.split('|'));

  const designs = ['neon', 'retro', 'minimal', 'cyber', 'clean', 'gaming'];
  const designNames = [
    'Neon Arcade',
    'Retro Pixel',
    'Minimal Premium',
    'Cyberpunk',
    'Clean & Colorful',
    'Dark Gaming'
  ];
  const localizedDesignNames = {
    '1': ['霓虹街机', '复古像素', '极简高级', '赛博朋克', '清新多彩', '暗色游戏'],
    '2': [
      'Neón arcade',
      'Píxel retro',
      'Minimalista prémium',
      'Ciberpunk',
      'Claro y colorido',
      'Gaming oscuro'
    ],
    '3': ['नियॉन आर्केड', 'रेट्रो पिक्सेल', 'प्रीमियम मिनिमल', 'साइबरपंक', 'सरल और रंगीन', 'डार्क गेमिंग'],
    '4': [
      'Arcade néon',
      'Pixel retro',
      'Minimal premium',
      'Cyberpunk',
      'Claro e colorido',
      'Gaming escuro'
    ],
    '5': [
      'ネオンアーケード',
      'レトロピクセル',
      'プレミアムミニマル',
      'サイバーパンク',
      'シンプル＆カラフル',
      'ダークゲーミング'
    ],
    '6': ['Neon-Arcade', 'Retro-Pixel', 'Minimal Premium', 'Cyberpunk', 'Klar & bunt', 'Dark Gaming'],
    '7': [
      'Arcade néon',
      'Pixel rétro',
      'Minimaliste premium',
      'Cyberpunk',
      'Clair et coloré',
      'Gaming sombre'
    ],
    '8': [
      '네온 아케이드',
      '레트로 픽셀',
      '프리미엄 미니멀',
      '사이버펑크',
      '깔끔하고 다채로운',
      '다크 게이밍'
    ],
    '9': [
      'Неоновая аркада',
      'Ретро-пиксель',
      'Премиум-минимализм',
      'Киберпанк',
      'Яркий и простой',
      'Тёмный игровой'
    ],
    '10': [
      'Neonska arkada',
      'Retro piksel',
      'Premium minimalizam',
      'Cyberpunk',
      'Čisto i šareno',
      'Tamni gaming'
    ],
    '11': [
      'Neonska arkada',
      'Retro piksel',
      'Premium minimalizam',
      'Sajberpank',
      'Čisto i šareno',
      'Tamni gejming'
    ],
    '12': [
      'Neonska arkada',
      'Retro piksel',
      'Premium minimalizam',
      'Cyberpunk',
      'Čisto i šareno',
      'Tamni gaming'
    ],
    '13': [
      'Неонска аркада',
      'Ретро пиксел',
      'Премиум минимализам',
      'Сајберпанк',
      'Чисто и шарено',
      'Темно гејминг'
    ]
  };
  const designLabels = [
    'App design',
    '应用设计',
    'Diseño de la app',
    'ऐप डिज़ाइन',
    'Design do app',
    'アプリデザイン',
    'App-Design',
    'Design de l’application',
    '앱 디자인',
    'Дизайн приложения',
    'Dizajn aplikacije',
    'Dizajn aplikacije',
    'Dizajn aplikacije',
    'Дизајн на апликацијата',
    'App design'
  ];
  const editorTranslations = {
    'Custom themes': [
      '自定义主题',
      'Temas personalizados',
      'कस्टम थीम',
      'Temas personalizados',
      'カスタムテーマ',
      'Thèmes personnalisés',
      '사용자 지정 테마',
      'Свои темы',
      'Vlastite teme',
      'Sopstvene teme',
      'Vlastite teme',
      'Сопствени теми'
    ],
    'New theme': [
      '新主题',
      'Nuevo tema',
      'नई थीम',
      'Novo tema',
      '新しいテーマ',
      'Nouveau thème',
      '새 테마',
      'Новая тема',
      'Nova tema',
      'Nova tema',
      'Nova tema',
      'Нова тема'
    ],
    'Theme name': [
      '主题名称',
      'Nombre del tema',
      'थीम का नाम',
      'Nome do tema',
      'テーマ名',
      'Nom du thème',
      '테마 이름',
      'Название темы',
      'Naziv teme',
      'Naziv teme',
      'Naziv teme',
      'Име на тема'
    ],
    'Save': [
      '保存',
      'Guardar',
      'सहेजें',
      'Salvar',
      '保存',
      'Enregistrer',
      '저장',
      'Сохранить',
      'Spremi',
      'Sačuvaj',
      'Sačuvaj',
      'Зачувај'
    ],
    'Check name or limit': [
      '检查名称或数量上限',
      'Comprueba el nombre o el límite',
      'नाम या सीमा जाँचें',
      'Verifique o nome ou limite',
      '名前または上限を確認',
      'Vérifiez le nom ou la limite',
      '이름 또는 한도를 확인하세요',
      'Проверьте имя или лимит',
      'Provjeri naziv ili ograničenje',
      'Proveri naziv ili ograničenje',
      'Provjeri naziv ili ograničenje',
      'Провери име или ограничување'
    ],
    'Activate': [
      '启用',
      'Activar',
      'सक्रिय करें',
      'Ativar',
      '有効化',
      'Activer',
      '활성화',
      'Активировать',
      'Aktiviraj',
      'Aktiviraj',
      'Aktiviraj',
      'Активирај'
    ],
    'Use built-in': [
      '使用内置主题',
      'Usar tema integrado',
      'अंतर्निहित थीम उपयोग करें',
      'Usar tema integrado',
      '内蔵テーマを使用',
      'Utiliser un thème intégré',
      '기본 테마 사용',
      'Использовать встроенную тему',
      'Koristi ugrađenu temu',
      'Koristi ugrađenu temu',
      'Koristi ugrađenu temu',
      'Користи вградена тема'
    ],
    'Delete': [
      '删除',
      'Eliminar',
      'हटाएँ',
      'Excluir',
      '削除',
      'Supprimer',
      '삭제',
      'Удалить',
      'Izbriši',
      'Obriši',
      'Obriši',
      'Избриши'
    ],
    'Delete theme?': [
      '删除主题？',
      '¿Eliminar tema?',
      'थीम हटाएँ?',
      'Excluir tema?',
      'テーマを削除しますか？',
      'Supprimer le thème ?',
      '테마를 삭제할까요?',
      'Удалить тему?',
      'Izbrisati temu?',
      'Obrisati temu?',
      'Obrisati temu?',
      'Да се избрише темата?'
    ],
    'Export': [
      '导出',
      'Exportar',
      'निर्यात करें',
      'Exportar',
      'エクスポート',
      'Exporter',
      '내보내기',
      'Экспорт',
      'Izvezi',
      'Izvezi',
      'Izvezi',
      'Извези'
    ],
    'Import theme: ': [
      '导入主题：',
      'Importar tema: ',
      'थीम आयात करें: ',
      'Importar tema: ',
      'テーマをインポート：',
      'Importer le thème : ',
      '테마 가져오기: ',
      'Импорт темы: ',
      'Uvezi temu: ',
      'Uvezi temu: ',
      'Uvezi temu: ',
      'Увези тема: '
    ],
    'Invalid theme': [
      '无效主题',
      'Tema no válido',
      'अमान्य थीम',
      'Tema inválido',
      '無効なテーマ',
      'Thème invalide',
      '잘못된 테마',
      'Недопустимая тема',
      'Neispravna tema',
      'Neispravna tema',
      'Neispravna tema',
      'Неважечка тема'
    ],
    'Close': [
      '关闭',
      'Cerrar',
      'बंद करें',
      'Fechar',
      '閉じる',
      'Fermer',
      '닫기',
      'Закрыть',
      'Zatvori',
      'Zatvori',
      'Zatvori',
      'Затвори'
    ],
    'Custom themes / color preview': [
      '自定义主题 / 颜色预览',
      'Temas personalizados / vista previa',
      'कस्टम थीम / रंग पूर्वावलोकन',
      'Temas personalizados / prévia de cores',
      'カスタムテーマ / 色のプレビュー',
      'Thèmes personnalisés / aperçu des couleurs',
      '사용자 지정 테마 / 색상 미리보기',
      'Свои темы / предпросмотр цветов',
      'Vlastite teme / pregled boja',
      'Sopstvene teme / pregled boja',
      'Vlastite teme / pregled boja',
      'Сопствени теми / преглед на бои'
    ],
  };
  const fileFormats = [
        'File format',
        '文件格式',
        'Formato de archivo',
        'फ़ाइल फ़ॉर्मेट',
        'Formato de ficheiro',
        'ファイル形式',
        'Dateiformat',
        'Format de fichier',
        '파일 형식',
        'Формат файла',
        'Format datoteke',
        'Format datoteke',
        'Format datoteke',
        'Формат на датотека',
        'File format'
      ];
  const colorKeys = ['bg', 'panel', 'fg', 'accent', 'edge', 'shadow'];
  function validateTheme(t) {
    if (
      !t ||
      typeof t !== 'object' ||
      typeof t.name !== 'string' ||
      !t.name.trim() ||
      t.name.length > 40 ||
      !t.colors
    )
      return null;
    const colors = {};
    for (const k of colorKeys) {
      if (typeof t.colors[k] !== 'string' || !/^#[0-9a-f]{6}$/i.test(t.colors[k])) return null;
      colors[k] = t.colors[k];
    }
    return { name: t.name.trim(), colors };
  }
  function parseTheme(raw) {
    if (typeof raw !== 'string' || raw.length > 8192) return null;
    try {
      const d = JSON.parse(raw);
      return d.format === 'pixelrushtheme' && d.version === 1 ? validateTheme(d.theme) : null;
    } catch {
      return null;
    }
  }

  const storageKey = 'pixelRush';
  const schemes = ['light', 'dark', 'device'];
  const deviceScheme = matchMedia('(prefers-color-scheme: dark)');
  const language = () => window.arcadeUi.language() % appearanceLabels.length;
  const translate = (de, en) => {
    const index = language();
    if (index === 6) return de;
    const localized = editorTranslations[en]?.[[1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13].indexOf(index)];
    const common = window.arcadeUi.translate(de);
    return localized || (common !== de ? common : en);
  };

  function readSaved() {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved))
      throw Error('Invalid Pixel Rush save');
    return saved;
  }

  function normalize(saved) {
    const themes = Array.isArray(saved.customThemes26) ? saved.customThemes26.slice(0, 20) : [];
    const validated = themes.map(validateTheme);
    const active = saved.activeTheme26;
    return {
      theme: schemes.includes(saved.theme) ? saved.theme : 'device',
      appDesign: designs.includes(saved.appDesign) ? saved.appDesign : 'retro',
      customThemes26: validated.filter(Boolean),
      activeTheme26: validated[active] && Number.isInteger(active)
        ? validated.slice(0, active).filter(Boolean).length
        : -1
    };
  }

  function read() {
    try {
      return normalize(readSaved());
    } catch {
      return normalize({});
    }
  }

  function apply(preferences = read()) {
    const root = document.documentElement;
    root.dataset.design = preferences.appDesign;
    root.dataset.theme = preferences.theme === 'device'
      ? (deviceScheme.matches ? 'dark' : 'light')
      : preferences.theme;
    const colors = preferences.customThemes26[preferences.activeTheme26]?.colors;
    for (const key of colorKeys) {
      if (colors) root.style.setProperty('--' + key, colors[key]);
      else root.style.removeProperty('--' + key);
    }
    for (const select of document.querySelectorAll('select[data-appearance]'))
      select.value = preferences[select.dataset.appearance];
  }

  function refresh(event) {
    if (event?.type === 'storage' && event.key !== null && event.key !== storageKey) return;
    apply();
    window.dispatchEvent(new Event('arcadeappearancechange'));
  }

  function update(changes, expected) {
    try {
      const saved = readSaved();
      const current = normalize(saved);
      if (expected && (
        JSON.stringify(current.customThemes26) !== JSON.stringify(expected.list) ||
        current.activeTheme26 !== expected.active
      )) {
        alert(translate('Das Theme wurde in einem anderen Tab geändert. Öffne den Editor erneut.', 'The theme changed in another tab. Reopen the editor.'));
        return false;
      }
      const next = { ...current, ...changes };
      if (Object.hasOwn(changes, 'appDesign')) next.activeTheme26 = -1;
      // Update only appearance fields. Keep the score seal, characters and recovery data intact.
      localStorage.setItem(storageKey, JSON.stringify({ ...saved, ...next }));
      refresh();
      return true;
    } catch {
      alert(window.arcadeUi.translate('Speichern fehlgeschlagen. Prüfe den freien Browserspeicher oder exportiere die Daten.'));
      return false;
    }
  }

  function controls() {
    const index = language();
    const [, schemeLabel, ...schemeNames] = appearanceLabels[index];
    const preferences = read();
    const select = (key, title, values, names) => {
      const label = document.createElement('label');
      label.dataset.appearance = key;
      label.textContent = title;
      const field = document.createElement('select');
      field.dataset.appearance = key;
      values.forEach((value, i) => field.add(new Option(names[i], value)));
      field.value = preferences[key];
      field.onchange = () => {
        if (!update({ [key]: field.value })) field.value = read()[key];
      };
      label.append(field);
      return label;
    };
    const editor = document.createElement('button');
    editor.type = 'button';
    editor.dataset.appearance = 'editor';
    editor.textContent = translate('Eigene Themes / Farbvorschau', 'Custom themes / color preview');
    editor.onclick = openThemeEditor;
    return [
      select('theme', schemeLabel, schemes, schemeNames),
      select('appDesign', designLabels[index], designs, localizedDesignNames[index] || designNames),
      editor
    ];
  }
  // One app-wide appearance dialog, shared by the arcade and Pixel Rush.
  function openSettings(openingEvent) {
    if (document.getElementById('appearanceOptions')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'appearanceOptions';
    dialog.className = 'arcade-theme-editor arcade-app-appearance';
    dialog.setAttribute('aria-labelledby', 'appearanceTitle');
    const title = document.createElement('h2');
    title.id = 'appearanceTitle';
    title.textContent = appearanceLabels[language()][0];
    dialog.append(title);
    const defaults = { theme: 'device', appDesign: 'retro' };
    for (const control of controls()) {
      const key = control.dataset.appearance;
      if (!Object.hasOwn(defaults, key)) {
        dialog.append(control);
        continue;
      }
      const row = document.createElement('div');
      row.className = 'arcade-appearance-row';
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.textContent = '↻';
      reset.title = translate('Einstellung zurücksetzen', 'Reset setting');
      reset.setAttribute('aria-label', reset.title + ': ' + control.textContent);
      reset.onclick = () => update({ [key]: defaults[key] });
      row.append(control, reset);
      dialog.append(row);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = translate('Schliessen', 'Close');
    close.onclick = () => dialog.close();
    close.autofocus = true;
    dialog.append(close);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
    window.arcadeUi.ignoreRepeatedOpeningClick(dialog, openingEvent);
  }

  function settingsButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.appearance = 'settings';
    button.textContent = appearanceLabels[language()][0];
    button.setAttribute('aria-haspopup', 'dialog');
    button.onclick = openSettings;
    return button;
  }

  function openThemeEditor(openingEvent) {
    const { customThemes26: list, activeTheme26: active } = read();
    const dialog = document.createElement('dialog');
    dialog.className = 'arcade-theme-editor';
    dialog.setAttribute('aria-labelledby', 'arcadeThemeEditorTitle');
    const close = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove());
    const el = (tag, text, parent = dialog) => {
      const e = document.createElement(tag);
      if (text) e.textContent = text;
      parent.append(e);
      return e;
    };
    const button = (text, fn, parent = dialog) => {
      const b = el('button', text, parent);
      b.type = 'button';
      b.onclick = fn;
      return b;
    };
    el('h2', translate('Eigene Themes', 'Custom themes')).id = 'arcadeThemeEditorTitle';
    const select = el('select');
    select.setAttribute('aria-label', translate('Eigene Themes', 'Custom themes'));
    const option = (name, value) => {
      const o = el('option', name, select);
      o.value = value;
    };
    option(translate('Neues Theme', 'New theme'), -1);
    list.forEach((t, i) => option(t.name, i));
    const name = el('input');
    name.maxLength = 40;
    name.placeholder = translate('Theme-Name', 'Theme name');
    name.setAttribute('aria-label', name.placeholder);
    const preview = el('div');
    preview.style.cssText = 'padding:12px;border:2px solid;border-radius:6px';
    const title = el('h2', 'Mini Arcade', preview);
    const sample = el('div', window.arcadeUi.translate('Spielen'), preview);
    sample.style.cssText = 'padding:8px;border:1px solid';
    const inputs = {};
    for (const k of colorKeys) {
      const label = el('label', k);
      const input = el('input', '', label);
      input.type = 'color';
      inputs[k] = input;
      input.oninput = render;
    }
    function render() {
      preview.style.background = inputs.bg.value;
      preview.style.color = inputs.fg.value;
      preview.style.borderColor = inputs.edge.value;
      title.style.color = inputs.accent.value;
      sample.style.background = inputs.panel.value;
      sample.style.borderColor = inputs.edge.value;
      sample.style.boxShadow = '0 3px ' + inputs.shadow.value;
    }
    function load() {
      const t = list[+select.value];
      name.value = t?.name || '';
      const css = getComputedStyle(document.documentElement);
      for (const k of colorKeys) {
        const v = (t?.colors[k] || css.getPropertyValue('--' + k).trim())
          .replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3');
        inputs[k].value = /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000';
      }
      render();
    }
    select.onchange = load;
    function commitTheme(next, selected) {
      return update({ customThemes26: next, activeTheme26: selected }, { list, active });
    }
    function draft() {
      return validateTheme({
        name: name.value,
        colors: Object.fromEntries(colorKeys.map((k) => [k, inputs[k].value]))
      });
    }
    button(translate('Speichern', 'Save'), () => {
      const t = draft(),
        i = +select.value;
      if (!t || (i < 0 && list.length >= 20)) {
        alert(translate('Name oder Limit prüfen', 'Check name or limit'));
        return;
      }
      const next = list.slice();
      if (i < 0) next.push(t);
      else next[i] = t;
      if (commitTheme(next, active)) {
        close();
      }
    });
    button(translate('Aktivieren', 'Activate'), () => {
      if (+select.value >= 0 && commitTheme(list, +select.value)) {
        close();
      }
    });
    button(translate('Standard verwenden', 'Use built-in'), () => {
      if (commitTheme(list, -1)) {
        close();
      }
    });
    button(translate('Löschen', 'Delete'), () => {
      const i = +select.value;
      if (i < 0 || !confirm(translate('Theme löschen?', 'Delete theme?'))) return;
      if (
        commitTheme(
          list.filter((_, j) => j !== i),
          active === i ? -1 : active > i ? active - 1 : active
        )
      ) {
        close();
      }
    });
    button(translate('Exportieren', 'Export'), () => {
      const t = draft();
      if (!t) return;
      const url = URL.createObjectURL(
        new Blob([JSON.stringify({ format: 'pixelrushtheme', version: 1, theme: t })], {
          type: 'application/json'
        })
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = 'theme.pixelrushtheme';
      dialog.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    const file = el('input', '', el('label', fileFormats[language()] + ' · .pixelrushtheme'));
    file.type = 'file';
    file.accept = '.pixelrushtheme';
    file.onchange = async () => {
      const f = file.files[0];
      if (!f || f.size > 8192 || list.length >= 20) return;
      try {
        const t = parseTheme(await f.text());
        if (!t) throw Error();
        if (!dialog.open || !confirm(translate('Theme importieren: ', 'Import theme: ') + t.name)) return;
        if (commitTheme([...list, t], active)) {
          close();
        }
      } catch {
        alert(translate('Ungültiges Theme', 'Invalid theme') + '\n' + fileFormats[language()] + ' · .pixelrushtheme');
      }
    };
    button(translate('Schliessen', 'Close'), close);
    document.body.append(dialog);
    select.value = active;
    load();
    dialog.showModal();
    window.arcadeUi.ignoreRepeatedOpeningClick(dialog, openingEvent);
  }

  deviceScheme.addEventListener?.('change', () => apply());
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  window.arcadeAppearance = Object.freeze({
    apply,
    controls,
    openSettings,
    settingsButton,
    read,
    update,
    title: () => appearanceLabels[language()][0],
    validateTheme
  });
  apply();
})();
