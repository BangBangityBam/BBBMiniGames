(() => {
  // Interface text keyed by German source labels
  const rows = [
    [
      'Steuerung (joy = Joystick, pad = Pfeile)',
      'Touch controls',
      '触控方式',
      'Controles táctiles',
      'स्पर्श नियंत्रण',
      'Controlos táteis',
      'タッチ操作',
      'Commandes tactiles',
      '터치 조작',
      'Сенсорное управление',
      'Kontrole na dodir',
      'Контроли на допир'
    ],
    [
      'Überlebe die verschwindende Arena und die Bots.',
      'Survive the crumbling arena and the bots.',
      '在崩塌的竞技场上击败机器人并存活。',
      'Sobrevive a la arena que se derrumba y a los bots.',
      'गायब होते मैदान और बॉट से बचें।',
      'Sobrevive à arena que desmorona e aos bots.',
      '崩れるアリーナとボットを生き延びよう。',
      'Survivez à l’arène qui s’effondre et aux bots.',
      '무너지는 경기장과 봇으로부터 살아남으세요.',
      'Выживите на разрушающейся арене среди ботов.',
      'Preživi arenu koja se ruši i botove.',
      'Преживеј ја арената што се руши и ботовите.'
    ],
    [
      'Deine vergangenen Bewegungen verfolgen dich. Weiche Gefahren aus.',
      'Your past movements chase you. Dodge the hazards.',
      '你过去的行动会追赶你。躲开危险。',
      'Tus movimientos pasados te persiguen. Esquiva los peligros.',
      'आपकी पिछली चालें आपका पीछा करती हैं। खतरों से बचें।',
      'Os teus movimentos passados perseguem-te. Esquiva-te dos perigos.',
      '過去の動きが追ってくる。危険をかわそう。',
      'Vos mouvements passés vous poursuivent. Évitez les dangers.',
      '과거의 움직임이 따라옵니다. 위험을 피하세요.',
      'Ваши прошлые движения преследуют вас. Избегайте опасностей.',
      'Prošli pokreti te progone. Izbjegavaj opasnosti.',
      'Минатите движења те прогонуваат. Избегнувај опасности.'
    ],
    [
      'Achte auf echte und falsche Gefahren und wechselnde Regeln.',
      'Watch for real and fake hazards and changing rules.',
      '留意真假危险和变化的规则。',
      'Atento a peligros reales y falsos y a las reglas cambiantes.',
      'असली और नकली खतरों व बदलते नियमों पर ध्यान दें।',
      'Atenção aos perigos reais e falsos e às regras que mudam.',
      '本物と偽物の危険、変わるルールに注意。',
      'Attention aux vrais et faux dangers et aux règles changeantes.',
      '진짜와 가짜 위험, 바뀌는 규칙에 주의하세요.',
      'Следите за настоящими и ложными опасностями и сменой правил.',
      'Pazi na prave i lažne opasnosti te promjene pravila.',
      'Внимавај на вистински и лажни опасности и промени на правилата.'
    ],
    [
      'Überlebe alle gegnerischen Bots. Orange Felder verschwinden nach der Warnung.',
      'Outlast the opposing bots. Orange tiles disappear after their warning.',
      '活得比所有对手更久。橙色格子预警后会消失。',
      'Sobrevive a todos los bots rivales. Las casillas naranjas desaparecen tras el aviso.',
      'सभी विरोधी बॉट से ज़्यादा देर जीवित रहें। नारंगी खाने चेतावनी के बाद गायब होते हैं।',
      'Sobrevive aos bots adversários. As casas laranja desaparecem após o aviso.',
      '敵ボットより長く生き残れ。オレンジの床は警告後に消える。',
      'Survivez aux bots adverses. Les cases orange disparaissent après l’alerte.',
      '상대 봇보다 오래 살아남으세요. 주황색 타일은 경고 후 사라집니다.',
      'Переживите вражеских ботов. Оранжевые клетки исчезают после предупреждения.',
      'Nadživi protivničke botove. Narančasta polja nestaju nakon upozorenja.',
      'Надживеј ги противничките ботови. Портокаловите полиња исчезнуваат по предупредувањето.'
    ],
    [
      'Keine Bots: Bleibe möglichst lange auf den verbleibenden Feldern.',
      'No bots. Stay on the remaining tiles as long as you can.',
      '没有机器人。尽量在剩余的格子上坚持。',
      'Sin bots. Permanece en las casillas restantes todo lo que puedas.',
      'बॉट नहीं हैं। बचे हुए खानों पर जितनी देर हो सके टिकें।',
      'Sem bots. Fica nas casas restantes o maior tempo possível.',
      'ボットなし。残った床でできるだけ長く生き残ろう。',
      'Sans bots. Restez sur les cases restantes le plus longtemps possible.',
      '봇이 없습니다. 남은 타일 위에서 최대한 오래 버티세요.',
      'Ботов нет. Оставайтесь на уцелевших клетках как можно дольше.',
      'Nema botova. Ostani što dulje na preostalim poljima.',
      'Нема ботови. Остани што подолго на преостанатите полиња.'
    ],
    [
      'Mehrere zufällige Felder verschwinden gleichzeitig.',
      'Several random tiles disappear at once.',
      '多个随机格子同时消失。',
      'Desaparecen varias casillas al azar a la vez.',
      'कई बेतरतीब खाने एक साथ गायब होते हैं।',
      'Várias casas aleatórias desaparecem ao mesmo tempo.',
      'ランダムな床が複数同時に消える。',
      'Plusieurs cases au hasard disparaissent à la fois.',
      '무작위 타일 여러 개가 동시에 사라집니다.',
      'Несколько случайных клеток исчезают одновременно.',
      'Više nasumičnih polja nestaje istodobno.',
      'Повеќе случајни полиња исчезнуваат одеднаш.'
    ],
    [
      'Mehr Felder verschwinden pro Runde; plane deinen Fluchtweg früh.',
      'More tiles disappear each round. Plan an escape route early.',
      '每轮消失的格子更多，提前规划逃生路线。',
      'Desaparecen más casillas en cada ronda. Planea la salida con tiempo.',
      'हर राउंड में ज़्यादा खाने गायब होते हैं। बचने का रास्ता पहले सोचें।',
      'Mais casas desaparecem a cada ronda. Planeia a fuga com antecedência.',
      '毎回より多くの床が消える。早めに逃げ道を考えよう。',
      'Davantage de cases disparaissent à chaque manche. Prévoyez une issue tôt.',
      '라운드마다 더 많은 타일이 사라집니다. 미리 탈출 경로를 정하세요.',
      'Каждый раунд исчезает больше клеток. Планируйте путь отхода заранее.',
      'U svakom krugu nestaje više polja. Unaprijed isplaniraj bijeg.',
      'Во секој круг исчезнуваат повеќе полиња. Испланирај пат за бегство.'
    ],
    [
      'Blaue Bots sind Verbündete. Überlebe, bis alle Gegner ausgeschieden sind.',
      'Blue bots are allies. Survive until all opponents are eliminated.',
      '蓝色机器人是队友。坚持到所有对手被淘汰。',
      'Los bots azules son aliados. Sobrevive hasta eliminar a todos los rivales.',
      'नीले बॉट साथी हैं। सभी विरोधियों के बाहर होने तक टिकें।',
      'Os bots azuis são aliados. Sobrevive até todos os adversários serem eliminados.',
      '青いボットは味方。敵が全員脱落するまで生き残ろう。',
      'Les bots bleus sont vos alliés. Survivez jusqu’à l’élimination de tous les adversaires.',
      '파란 봇은 아군입니다. 모든 상대가 탈락할 때까지 생존하세요.',
      'Синие боты — союзники. Выживите до выбывания всех соперников.',
      'Plavi botovi su saveznici. Preživi dok svi protivnici ne ispadnu.',
      'Сините ботови се сојузници. Преживеј додека не отпаднат сите противници.'
    ],
    [
      'Ein Schatten wiederholt deine aufgezeichnete Route. Vermeide auch angekündigte Gefahren.',
      'A shadow retraces your path. Evade telegraphed hazards as well.',
      '影子会沿着你的路线移动。也要躲避有预警的危险。',
      'Una sombra repite tu camino. Esquiva también los peligros anunciados.',
      'एक परछाई आपका रास्ता दोहराती है। पहले से बताए गए खतरों से भी बचें।',
      'Uma sombra repete o teu percurso. Evita também os perigos assinalados.',
      '影が自分の通った道をたどる。予告のある危険もかわそう。',
      'Une ombre reproduit votre trajet. Évitez aussi les dangers annoncés.',
      '그림자가 이동 경로를 따라옵니다. 경고가 뜨는 위험도 피하세요.',
      'Тень повторяет ваш путь. Избегайте и опасностей с предупреждением.',
      'Sjena ponavlja tvoj put. Izbjegavaj i najavljene opasnosti.',
      'Сенка го повторува твојот пат. Избегнувај ги и најавените опасности.'
    ],
    [
      'Bis zu fünf Schatten wiederholen frühere Bewegungen.',
      'Up to five shadows replay your earlier movements.',
      '最多五个影子重复你之前的动作。',
      'Hasta cinco sombras repiten tus movimientos anteriores.',
      'अधिकतम पाँच परछाइयाँ आपकी पिछली चालें दोहराती हैं।',
      'Até cinco sombras repetem os teus movimentos anteriores.',
      '最大5つの影が過去の動きを再現する。',
      'Jusqu’à cinq ombres rejouent vos mouvements passés.',
      '최대 다섯 그림자가 이전 움직임을 반복합니다.',
      'До пяти теней повторяют ваши предыдущие движения.',
      'Do pet sjena ponavlja tvoje ranije pokrete.',
      'До пет сенки ги повторуваат твоите претходни движења.'
    ],
    [
      'Weiche angekündigten horizontalen und vertikalen Lasern aus.',
      'Dodge horizontal and vertical lasers after their warning.',
      '躲避预警后的横向和竖向激光。',
      'Esquiva los láseres horizontales y verticales tras el aviso.',
      'चेतावनी के बाद क्षैतिज और लंबवत लेज़र से बचें।',
      'Esquiva-te aos lasers horizontais e verticais após o aviso.',
      '警告後に発射される水平・垂直レーザーをよけよう。',
      'Esquivez les lasers horizontaux et verticaux après l’alerte.',
      '경고 후 발사되는 가로·세로 레이저를 피하세요.',
      'После предупреждения уклоняйтесь от горизонтальных и вертикальных лазеров.',
      'Izbjegni vodoravne i okomite lasere nakon upozorenja.',
      'Избегни ги хоризонталните и вертикалните ласери по предупредувањето.'
    ],
    [
      'Nur die Umgebung deiner Figur bleibt gut sichtbar.',
      'Only the area around your character stays clearly visible.',
      '只有角色周围清晰可见。',
      'Solo se ve con claridad la zona alrededor del personaje.',
      'केवल पात्र के आसपास साफ़ दिखता है।',
      'Só a área em redor da personagem fica bem visível.',
      'キャラクターの周囲だけがはっきり見える。',
      'Seuls les environs de votre personnage restent bien visibles.',
      '캐릭터 주변만 선명하게 보입니다.',
      'Хорошо видна только область вокруг персонажа.',
      'Jasno se vidi samo prostor oko tvog lika.',
      'Јасно се гледа само просторот околу твојот лик.'
    ],
    [
      'Achte gleichzeitig auf Schatten und unterschiedliche Gefahren.',
      'Watch out for both shadows and several kinds of hazard.',
      '同时留意影子和各种危险。',
      'Vigila a la vez las sombras y los distintos peligros.',
      'परछाइयों और अलग-अलग खतरों पर साथ में ध्यान दें।',
      'Atenção às sombras e aos vários tipos de perigo.',
      '影とさまざまな危険に同時に注意。',
      'Surveillez à la fois les ombres et les différents dangers.',
      '그림자와 여러 종류의 위험을 동시에 조심하세요.',
      'Следите одновременно за тенями и разными опасностями.',
      'Pazi istodobno na sjene i različite opasnosti.',
      'Внимавај истовремено на сенките и различните опасности.'
    ],
    [
      'Weiche echten beweglichen Hindernissen aus.',
      'Dodge real moving obstacles.',
      '躲开真实的移动障碍物。',
      'Esquiva los obstáculos móviles reales.',
      'असली चलती बाधाओं से बचें।',
      'Esquiva-te a obstáculos móveis reais.',
      '本物の動く障害物をよけよう。',
      'Évitez les vrais obstacles mobiles.',
      '진짜 움직이는 장애물을 피하세요.',
      'Уклоняйтесь от настоящих движущихся препятствий.',
      'Izbjegavaj prave pokretne prepreke.',
      'Избегнувај вистински подвижни пречки.'
    ],
    [
      'Die Bewegungsrichtung wechselt zeitweise ins Gegenteil.',
      'The direction of movement is reversed for a while.',
      '移动方向会暂时反转。',
      'La dirección de movimiento se invierte temporalmente.',
      'कुछ समय के लिए चलने की दिशा उलट जाती है।',
      'A direção do movimento inverte-se temporariamente.',
      '一時的に移動方向が逆になる。',
      'Le sens du mouvement s’inverse temporairement.',
      '이동 방향이 잠시 반대로 바뀝니다.',
      'Направление движения временно меняется на противоположное.',
      'Smjer kretanja privremeno se obrće.',
      'Насоката на движење привремено се превртува.'
    ],
    [
      'Gefahren können ihre Farbe wechseln. Verlasse dich nicht allein auf Farben.',
      'Hazards can change colour. Do not rely on colour alone.',
      '危险可能变色。不要只靠颜色判断。',
      'Los peligros pueden cambiar de color. No te fíes solo del color.',
      'खतरों का रंग बदल सकता है। सिर्फ़ रंग पर भरोसा न करें।',
      'Os perigos podem mudar de cor. Não confies apenas nas cores.',
      '危険の色が変わることがある。色だけで判断しないように。',
      'Les dangers peuvent changer de couleur. Ne vous fiez pas qu’à la couleur.',
      '위험 요소의 색이 바뀔 수 있습니다. 색에만 의존하지 마세요.',
      'Цвет опасностей может меняться. Не полагайтесь только на цвет.',
      'Opasnosti mogu mijenjati boju. Ne oslanjaj se samo na boju.',
      'Опасностите можат да ја сменат бојата. Не потпирај се само на бојата.'
    ],
    [
      'Beachte wechselnde Steuerung, Farben und Bewegungsregeln.',
      'Watch for changes in controls, colours and movement rules.',
      '留意控制、颜色和移动规则的变化。',
      'Atento a cambios de controles, colores y reglas de movimiento.',
      'नियंत्रण, रंग और चलने के बदलते नियमों पर ध्यान दें।',
      'Atenção a mudanças nos controlos, cores e regras de movimento.',
      '操作、色、移動ルールの変化に注意。',
      'Attention aux changements de commandes, de couleurs et de règles de déplacement.',
      '조작, 색상, 이동 규칙이 바뀌는지 주의하세요.',
      'Следите за изменениями управления, цветов и правил движения.',
      'Pazi na promjene kontrola, boja i pravila kretanja.',
      'Внимавај на промени на контролите, боите и правилата за движење.'
    ],
    [
      'Steuerung: WASD, Pfeiltasten oder die gewählte Touch-Steuerung. Bei Trust Your Eyes sind gestrichelte bewegliche Hindernisse während der aktiven Phase ungefährlich; auch echte Gefahren werden zunächst gestrichelt angekündigt.',
      'Use WASD, arrow keys or the selected touch controls. In Trust Your Eyes, moving obstacles that stay dashed when active are harmless. Real hazards are dashed during warnings too.',
      '使用 WASD、方向键或所选触控方式。Trust Your Eyes 中，激活后仍为虚线的移动障碍无害；真实危险在预警时也是虚线。',
      'Usa WASD, flechas o los controles táctiles seleccionados. En Trust Your Eyes, los obstáculos móviles que siguen con línea discontinua al activarse son inofensivos. Los peligros reales también se anuncian con líneas discontinuas.',
      'WASD, तीर कुंजियाँ या चुने हुए स्पर्श नियंत्रण इस्तेमाल करें। Trust Your Eyes में सक्रिय होने पर भी टूटी रेखा वाले चलते अवरोध हानिरहित हैं। असली खतरे भी चेतावनी में टूटी रेखा में दिखते हैं।',
      'Usa WASD, as setas ou os controlos táteis escolhidos. Em Trust Your Eyes, obstáculos móveis que continuam tracejados quando ativos são inofensivos. Perigos reais também são tracejados no aviso.',
      'WASD、矢印キー、選んだタッチ操作で移動します。Trust Your Eyes では有効中も破線の動く障害物は無害です。本物でも警告中は破線です。',
      'Utilisez WASD, les flèches ou les commandes tactiles choisies. Dans Trust Your Eyes, les obstacles mobiles qui restent en pointillés en phase active sont inoffensifs. Les vrais dangers sont aussi en pointillés pendant l’alerte.',
      'WASD, 방향키 또는 선택한 터치 조작을 사용하세요. Trust Your Eyes에서는 활성화 후에도 점선인 움직이는 장애물은 안전합니다. 진짜 위험도 경고 중에는 점선입니다.',
      'Используйте WASD, стрелки или выбранное сенсорное управление. В Trust Your Eyes движущиеся препятствия, которые остаются пунктирными в активной фазе, безопасны. Настоящие опасности тоже показаны пунктиром во время предупреждения.',
      'Koristi WASD, strelice ili odabrane dodirne kontrole. U Trust Your Eyes pokretne prepreke koje ostanu isprekidane u aktivnoj fazi ne škode. Prave opasnosti također su isprekidane tijekom upozorenja.',
      'Користи WASD, стрелки или избрани контроли на допир. Во Trust Your Eyes подвижните пречки што остануваат испрекинати додека се активни се безопасни. И вистинските опасности се испрекинати додека се најавуваат.'
    ],
    [
      'Bots',
      'Bots',
      '机器人',
      'Bots',
      'बॉट',
      'Bots',
      'ボット',
      'Bots',
      '봇',
      'Боты',
      'Botovi',
      'Ботови'
    ],
    [
      'Arena',
      'Arena',
      '竞技场',
      'Arena',
      'मैदान',
      'Arena',
      'アリーナ',
      'Arène',
      '경기장',
      'Арена',
      'Arena',
      'Арена'
    ],
    [
      'Tempo',
      'Speed',
      '速度',
      'Velocidad',
      'गति',
      'Velocidade',
      '速度',
      'Vitesse',
      '속도',
      'Скорость',
      'Brzina',
      'Брзина'
    ],
    [
      'Vorwarnung',
      'Warning',
      '预警',
      'Aviso',
      'चेतावनी',
      'Aviso',
      '警告',
      'Alerte',
      '경고',
      'Предупреждение',
      'Upozorenje',
      'Предупредување'
    ],
    [
      'Schattenverzögerung',
      'Shadow delay',
      '影子延迟',
      'Retraso de las sombras',
      'परछाई की देरी',
      'Atraso das sombras',
      '影の遅延',
      'Délai des ombres',
      '그림자 지연',
      'Задержка тени',
      'Odgoda sjene',
      'Доцнење на сенката'
    ],
    [
      'Schattenanzahl',
      'Number of shadows',
      '影子数量',
      'Cantidad de sombras',
      'परछाइयों की संख्या',
      'Número de sombras',
      '影の数',
      'Nombre d’ombres',
      '그림자 수',
      'Число теней',
      'Broj sjena',
      'Број на сенки'
    ],
    [
      'Schattenfarbe',
      'Shadow colour',
      '影子颜色',
      'Color de las sombras',
      'परछाई का रंग',
      'Cor das sombras',
      '影の色',
      'Couleur des ombres',
      '그림자 색상',
      'Цвет тени',
      'Boja sjene',
      'Боја на сенката'
    ],
    [
      'Hindernisse',
      'Obstacles',
      '障碍物',
      'Obstáculos',
      'बाधाएँ',
      'Obstáculos',
      '障害物',
      'Obstacles',
      '장애물',
      'Препятствия',
      'Prepreke',
      'Пречки'
    ],
    [
      'Laser',
      'Lasers',
      '激光',
      'Láseres',
      'लेज़र',
      'Lasers',
      'レーザー',
      'Lasers',
      '레이저',
      'Лазеры',
      'Laseri',
      'Ласери'
    ],
    [
      'Gefahrenzonen',
      'Danger zones',
      '危险区',
      'Zonas de peligro',
      'खतरे के क्षेत्र',
      'Zonas de perigo',
      '危険地帯',
      'Zones dangereuses',
      '위험 구역',
      'Опасные зоны',
      'Opasne zone',
      'Опасни зони'
    ],
    [
      'Falsche Hindernisse',
      'Fake obstacles',
      '假障碍',
      'Obstáculos falsos',
      'नकली बाधाएँ',
      'Obstáculos falsos',
      '偽の障害物',
      'Faux obstacles',
      '가짜 장애물',
      'Ложные препятствия',
      'Lažne prepreke',
      'Лажни пречки'
    ],
    [
      'Umkehr',
      'Reverse controls',
      '反向控制',
      'Controles invertidos',
      'उलटा नियंत्रण',
      'Controlos invertidos',
      '逆操作',
      'Commandes inversées',
      '반전 조작',
      'Обратное управление',
      'Obrnute kontrole',
      'Обратни контроли'
    ],
    [
      'Farbwechsel',
      'Colour changes',
      '颜色变化',
      'Cambios de color',
      'रंग बदलना',
      'Mudanças de cor',
      '色の変化',
      'Changements de couleur',
      '색상 변경',
      'Смена цветов',
      'Promjena boje',
      'Промена на боја'
    ],
    [
      'Täuschungen',
      'Illusions',
      '幻象',
      'Ilusiones',
      'भ्रम',
      'Ilusões',
      '錯覚',
      'Illusions',
      '착시',
      'Иллюзии',
      'Iluzije',
      'Илузии'
    ],
    [
      'Häufigkeit',
      'Frequency',
      '频率',
      'Frecuencia',
      'आवृत्ति',
      'Frequência',
      '頻度',
      'Fréquence',
      '빈도',
      'Частота',
      'Učestalost',
      'Зачестеност'
    ],
    [
      'Reduzierte Effekte',
      'Reduced effects',
      '减少特效',
      'Efectos reducidos',
      'कम प्रभाव',
      'Efeitos reduzidos',
      'エフェクト軽減',
      'Effets réduits',
      '효과 줄이기',
      'Меньше эффектов',
      'Smanjeni efekti',
      'Намалени ефекти'
    ],
    [
      'circle',
      'Circle',
      '圆形',
      'Círculo',
      'गोला',
      'Círculo',
      '円',
      'Cercle',
      '원',
      'Круг',
      'Krug',
      'Круг'
    ],
    [
      'square',
      'Square',
      '方形',
      'Cuadrado',
      'वर्ग',
      'Quadrado',
      '四角',
      'Carré',
      '정사각형',
      'Квадрат',
      'Kvadrat',
      'Квадрат'
    ],
    [
      'triangle',
      'Triangle',
      '三角形',
      'Triángulo',
      'त्रिकोण',
      'Triângulo',
      '三角',
      'Triangle',
      '삼각형',
      'Треугольник',
      'Trokut',
      'Триаголник'
    ],
    [
      'diamond',
      'Diamond',
      '菱形',
      'Rombo',
      'हीरा',
      'Losango',
      'ひし形',
      'Losange',
      '마름모',
      'Ромб',
      'Romb',
      'Ромб'
    ],
    [
      'star',
      'Star',
      '星形',
      'Estrella',
      'तारा',
      'Estrela',
      '星',
      'Étoile',
      '별',
      'Звезда',
      'Zvijezda',
      'Ѕвезда'
    ],
    [
      'hexagon',
      'Hexagon',
      '六边形',
      'Hexágono',
      'षट्भुज',
      'Hexágono',
      '六角形',
      'Hexagone',
      '육각형',
      'Шестиугольник',
      'Šesterokut',
      'Шестоаголник'
    ],
    [
      'none',
      'None',
      '无',
      'Ninguno',
      'कोई नहीं',
      'Nenhum',
      'なし',
      'Aucun',
      '없음',
      'Нет',
      'Bez',
      'Нема'
    ],
    [
      'smile',
      'Smile',
      '微笑',
      'Sonrisa',
      'मुस्कान',
      'Sorriso',
      '笑顔',
      'Sourire',
      '미소',
      'Улыбка',
      'Osmijeh',
      'Насмевка'
    ],
    [
      'grin',
      'Grin',
      '咧嘴笑',
      'Sonrisa amplia',
      'चौड़ी मुस्कान',
      'Sorriso largo',
      'にっこり',
      'Grand sourire',
      '활짝 웃기',
      'Широкая улыбка',
      'Širok osmijeh',
      'Широка насмевка'
    ],
    ['eyes', 'Eyes', '眼睛', 'Ojos', 'आँखें', 'Olhos', '目', 'Yeux', '눈', 'Глаза', 'Oči', 'Очи'],
    [
      'plain',
      'Plain',
      '纯色',
      'Liso',
      'सादा',
      'Liso',
      '無地',
      'Uni',
      '단색',
      'Однотонный',
      'Jednobojno',
      'Еднобојно'
    ],
    [
      'grid',
      'Grid',
      '网格',
      'Cuadrícula',
      'जाली',
      'Grelha',
      'グリッド',
      'Grille',
      '격자',
      'Сетка',
      'Mreža',
      'Мрежа'
    ],
    [
      'dots',
      'Dots',
      '圆点',
      'Puntos',
      'बिंदु',
      'Pontos',
      'ドット',
      'Points',
      '점',
      'Точки',
      'Točkice',
      'Точки'
    ],
    [
      'diagonal',
      'Diagonal',
      '斜线',
      'Diagonal',
      'तिरछा',
      'Diagonal',
      '斜線',
      'Diagonale',
      '대각선',
      'Диагональ',
      'Dijagonalno',
      'Дијагонално'
    ],
    [
      'max',
      'Maximum',
      '最高',
      'Máximo',
      'अधिकतम',
      'Máximo',
      '最大',
      'Maximum',
      '최대',
      'Максимум',
      'Najviše',
      'Максимум'
    ],
    [
      'Neon',
      'Neon',
      '霓虹',
      'Neón',
      'नियॉन',
      'Néon',
      'ネオン',
      'Néon',
      '네온',
      'Неон',
      'Neon',
      'Неон'
    ],
    [
      'Wald',
      'Forest',
      '森林',
      'Bosque',
      'जंगल',
      'Floresta',
      '森',
      'Forêt',
      '숲',
      'Лес',
      'Šuma',
      'Шума'
    ],
    [
      'Weltraum',
      'Space',
      '太空',
      'Espacio',
      'अंतरिक्ष',
      'Espaço',
      '宇宙',
      'Espace',
      '우주',
      'Космос',
      'Svemir',
      'Вселена'
    ],
    [
      'Retro',
      'Retro',
      '复古',
      'Retro',
      'रेट्रो',
      'Retro',
      'レトロ',
      'Rétro',
      '레트로',
      'Ретро',
      'Retro',
      'Ретро'
    ],
    [
      'Originaldaten exportieren',
      'Export original data',
      '导出原始数据',
      'Exportar datos originales',
      'मूल डेटा निर्यात करें',
      'Exportar dados originais',
      '元のデータを出力',
      'Exporter les données d’origine',
      '원본 데이터 내보내기',
      'Экспорт исходных данных',
      'Izvezi izvorne podatke',
      'Извези изворни податоци'
    ],
    [
      'Sieg',
      'Win',
      '胜利',
      'Victoria',
      'जीत',
      'Vitória',
      '勝利',
      'Victoire',
      '승리',
      'Победа',
      'Pobjeda',
      'Победа'
    ],
    [
      'Custom',
      'Custom',
      '自定义',
      'Personalizado',
      'कस्टम',
      'Personalizado',
      'カスタム',
      'Personnalisé',
      '사용자 설정',
      'Свой режим',
      'Prilagođeno',
      'Прилагодено'
    ],
    [
      'Enthält ältere, ungeprüfte Importe.',
      'Includes older, unverified imports.',
      '包含未经验证的旧导入。',
      'Incluye importaciones antiguas sin verificar.',
      'इसमें पुराने, असत्यापित आयात शामिल हैं।',
      'Inclui importações antigas não verificadas.',
      '未検証の古いデータを含みます。',
      'Inclut des imports anciens non vérifiés.',
      '검증되지 않은 구버전 가져오기가 포함됩니다.',
      'Содержит старые непроверенные импорты.',
      'Sadrži starije neprovjerene uvoze.',
      'Содржи стари непроверени увози.'
    ],
    [
      'Hindernis getroffen',
      'Hit an obstacle',
      '撞到障碍物',
      'Chocaste con un obstáculo',
      'बाधा से टकराए',
      'Chocaste com um obstáculo',
      '障害物に衝突',
      'Obstacle percuté',
      '장애물에 부딪혔습니다',
      'Столкновение с препятствием',
      'Udario si u prepreku',
      'Удри во пречка'
    ],
    [
      'Schatten erwischt dich',
      'A shadow caught you',
      '被影子抓住了',
      'Te atrapó una sombra',
      'परछाई ने पकड़ लिया',
      'Uma sombra apanhou-te',
      '影に捕まった',
      'Une ombre vous a attrapé',
      '그림자에게 잡혔습니다',
      'Тень вас поймала',
      'Sjena te uhvatila',
      'Сенката те фати'
    ],
    [
      'Bei Warnung stillstehen',
      'Stand still when warned',
      '警告时保持静止',
      'Quédate quieto al ver el aviso',
      'चेतावनी पर स्थिर रहें',
      'Fica parado quando surgir o aviso',
      '警告が出たら止まる',
      'Restez immobile pendant l’alerte',
      '경고가 뜨면 멈추세요',
      'Не двигайтесь при предупреждении',
      'Miruj pri upozorenju',
      'Стој мирно при предупредување'
    ],
    [
      'Bei Warnung bewegen',
      'Keep moving when warned',
      '警告时继续移动',
      'Muévete al ver el aviso',
      'चेतावनी पर चलते रहें',
      'Move-te quando surgir o aviso',
      '警告が出たら動き続ける',
      'Bougez pendant l’alerte',
      '경고가 뜨면 계속 움직이세요',
      'Двигайтесь при предупреждении',
      'Kreći se pri upozorenju',
      'Движи се при предупредување'
    ],
    [
      'Neuer persönlicher Rekord!',
      'New personal best!',
      '新的个人纪录！',
      '¡Nuevo récord personal!',
      'नया व्यक्तिगत रिकॉर्ड!',
      'Novo recorde pessoal!',
      '自己ベスト更新！',
      'Nouveau record personnel !',
      '개인 최고 기록 갱신!',
      'Новый личный рекорд!',
      'Novi osobni rekord!',
      'Нов личен рекорд!'
    ],
    [
      'Persönlicher Rekord',
      'Personal best',
      '个人纪录',
      'Récord personal',
      'व्यक्तिगत रिकॉर्ड',
      'Recorde pessoal',
      '自己ベスト',
      'Record personnel',
      '개인 최고 기록',
      'Личный рекорд',
      'Osobni rekord',
      'Личен рекорд'
    ],
    ['Nach oben', 'Up', '上', 'Arriba', 'ऊपर', 'Cima', '上', 'Haut', '위', 'Вверх', 'Gore', 'Горе'],
    [
      'Nach unten',
      'Down',
      '下',
      'Abajo',
      'नीचे',
      'Baixo',
      '下',
      'Bas',
      '아래',
      'Вниз',
      'Dolje',
      'Долу'
    ],
    [
      'Nach links',
      'Left',
      '左',
      'Izquierda',
      'बाएँ',
      'Esquerda',
      '左',
      'Gauche',
      '왼쪽',
      'Влево',
      'Lijevo',
      'Лево'
    ],
    [
      'Nach rechts',
      'Right',
      '右',
      'Derecha',
      'दाएँ',
      'Direita',
      '右',
      'Droite',
      '오른쪽',
      'Вправо',
      'Desno',
      'Десно'
    ],
    [
      '4 Spiele',
      '4 games',
      '4 款游戏',
      '4 juegos',
      '4 खेल',
      '4 jogos',
      '4つのゲーム',
      '4 jeux',
      '게임 4개',
      '4 игры',
      '4 igre',
      '4 игри'
    ],
    [
      'Browserspeicher ist nicht verfügbar. Daten bleiben nur in dieser Sitzung.',
      'Browser storage is unavailable. Data will be kept for this session.',
      '浏览器存储不可用。数据仅保留在本次会话中。',
      'El almacenamiento no está disponible. Los datos se conservarán en esta sesión.',
      'ब्राउज़र संग्रह उपलब्ध नहीं है। डेटा इस सत्र में रहेगा।',
      'O armazenamento não está disponível. Os dados ficam nesta sessão.',
      'ブラウザーのストレージを利用できません。データはこのセッションだけ保持されます。',
      'Le stockage est indisponible. Les données sont conservées pour cette session.',
      '브라우저 저장소를 사용할 수 없습니다. 데이터는 이 세션에서만 유지됩니다.',
      'Хранилище браузера недоступно. Данные сохранятся только до конца сеанса.',
      'Pohrana preglednika nije dostupna. Podaci ostaju u ovoj sesiji.',
      'Складирањето не е достапно. Податоците се чуваат во оваа сесија.'
    ],
    [
      'Änderungen dieser Sitzung konnten bisher nicht gespeichert werden.',
      'Changes from this session could not be saved yet.',
      '本次会话的更改尚未保存。',
      'Aún no se han podido guardar los cambios de esta sesión.',
      'इस सत्र के बदलाव अभी सहेजे नहीं जा सके।',
      'Ainda não foi possível guardar as alterações desta sessão.',
      'このセッションの変更はまだ保存できていません。',
      'Les modifications de cette session restent à enregistrer.',
      '이 세션의 변경 사항을 아직 저장하지 못했습니다.',
      'Изменения текущего сеанса пока не удалось сохранить.',
      'Promjene u ovoj sesiji još nisu spremljene.',
      'Промените во оваа сесија сè уште не се зачувани.'
    ],
    [
      'Gespeicherte Daten sind beschädigt oder verändert. Das Original bleibt erhalten.',
      'Saved data is damaged or modified. The original is retained.',
      '存档已损坏或被修改。原始数据仍保留。',
      'Los datos guardados están dañados o modificados. Se conserva el original.',
      'सहेजा गया डेटा खराब या बदला हुआ है। मूल डेटा सुरक्षित है।',
      'Os dados guardados estão danificados ou alterados. O original foi preservado.',
      '保存データが破損または変更されています。元のデータは保持されています。',
      'Les données sont endommagées ou modifiées. L’original est conservé.',
      '저장 데이터가 손상되었거나 수정되었습니다. 원본은 보존됩니다.',
      'Данные повреждены или изменены. Исходные данные сохранены.',
      'Spremljeni podaci su oštećeni ili izmijenjeni. Izvornik je sačuvan.',
      'Зачуваните податоци се оштетени или изменети. Оригиналот е зачуван.'
    ],
    [
      'Ältere Speicherdaten konnten nicht vollständig gelesen werden. Das Original bleibt erhalten.',
      'The previous save could not be read completely. The original is retained.',
      '无法读取全部旧存档。原始数据仍保留。',
      'No se han podido leer todos los datos anteriores. Se conserva el original.',
      'पुराना सेव पूरा नहीं पढ़ा जा सका। मूल डेटा सुरक्षित है।',
      'Não foi possível ler todos os dados antigos. O original foi preservado.',
      '以前のデータをすべて読み込めませんでした。元のデータは保持されています。',
      'L’ancienne sauvegarde n’a pas pu être lue en entier. L’original est conservé.',
      '이전 저장 데이터를 전부 읽지 못했습니다. 원본은 보존됩니다.',
      'Не удалось полностью прочитать старое сохранение. Исходные данные сохранены.',
      'Stari podaci nisu u cijelosti pročitani. Izvornik je sačuvan.',
      'Старите податоци не се целосно прочитани. Оригиналот е зачуван.'
    ],
    [
      'Speichern fehlgeschlagen. Prüfe den freien Browserspeicher oder exportiere die Daten.',
      'Could not save. Check available browser storage or export your data.',
      '保存失败。检查浏览器可用空间或导出数据。',
      'No se pudo guardar. Comprueba el espacio del navegador o exporta los datos.',
      'सहेजना विफल रहा। ब्राउज़र में खाली जगह जाँचें या डेटा निर्यात करें।',
      'Não foi possível guardar. Verifica o espaço disponível ou exporta os dados.',
      '保存できません。ブラウザーの空き容量を確認するかデータを出力してください。',
      'Impossible d’enregistrer. Vérifiez l’espace disponible ou exportez les données.',
      '저장하지 못했습니다. 여유 공간을 확인하거나 데이터를 내보내세요.',
      'Не удалось сохранить. Проверьте свободное место или экспортируйте данные.',
      'Spremanje nije uspjelo. Provjeri slobodan prostor ili izvezi podatke.',
      'Зачувувањето не успеа. Провери го слободниот простор или извези ги податоците.'
    ],
    [
      'Diese ältere Sicherung hat keine Prüfsumme. Ihre Ergebnisse erscheinen nur in den Statistiken. Importieren?',
      'This older backup has no checksum. Its results will only appear in statistics. Import it?',
      '旧备份没有校验和。其记录只会显示在统计中。是否导入？',
      'La copia antigua no tiene suma de verificación. Sus resultados solo aparecerán en las estadísticas. ¿Importarla?',
      'इस पुराने बैकअप में चेकसम नहीं है। नतीजे सिर्फ़ आँकड़ों में दिखेंगे। आयात करें?',
      'Esta cópia antiga não tem soma de verificação. Os resultados aparecem apenas nas estatísticas. Importar?',
      '古いバックアップにチェックサムがありません。結果は統計にのみ表示されます。読み込みますか？',
      'Cette ancienne sauvegarde n’a pas de somme de contrôle. Ses résultats apparaîtront seulement dans les statistiques. L’importer ?',
      '이전 백업에 체크섬이 없습니다. 기록은 통계에만 표시됩니다. 가져올까요?',
      'В старой копии нет контрольной суммы. Результаты появятся только в статистике. Импортировать?',
      'Stara kopija nema kontrolni zbroj. Rezultati će biti samo u statistici. Uvesti?',
      'Старата копија нема контролен збир. Резултатите ќе се прикажат само во статистиката. Да се увезе?'
    ],
    [
      'Einstellungen und Ergebnisse dieses Spiels durch die Sicherung ersetzen?',
      'Replace settings and results for this game with the backup?',
      '用备份替换这款游戏的设置和成绩？',
      '¿Sustituir los ajustes y resultados de este juego por la copia?',
      'इस खेल के सेटिंग्स और नतीजे बैकअप से बदलें?',
      'Substituir as definições e os resultados deste jogo pela cópia?',
      'このゲームの設定と結果をバックアップで置き換えますか？',
      'Remplacer les paramètres et résultats de ce jeu par la sauvegarde ?',
      '이 게임의 설정과 기록을 백업으로 바꿀까요?',
      'Заменить настройки и результаты этой игры данными из копии?',
      'Zamijeniti postavke i rezultate ove igre sigurnosnom kopijom?',
      'Да се заменат поставките и резултатите на оваа игра со копијата?'
    ],
    [
      'Die JSON-Sicherung ist grösser als 4 MB.',
      'The JSON backup exceeds 4 MB.',
      'JSON 备份超过 4 MB。',
      'La copia JSON supera los 4 MB.',
      'JSON बैकअप 4 MB से बड़ा है।',
      'A cópia JSON excede 4 MB.',
      'JSON バックアップが 4 MB を超えています。',
      'La sauvegarde JSON dépasse 4 Mo.',
      'JSON 백업이 4 MB를 초과합니다.',
      'Размер копии JSON превышает 4 МБ.',
      'JSON kopija veća je od 4 MB.',
      'JSON копијата е поголема од 4 MB.'
    ],
    [
      'Ungültige oder veränderte JSON-Sicherung. Prüfe, ob sie zu diesem Spiel gehört.',
      'The JSON backup is invalid or modified. Check that it belongs to this game.',
      'JSON 备份无效或已修改。请确认它属于这款游戏。',
      'La copia JSON no es válida o se ha modificado. Comprueba que pertenece a este juego.',
      'JSON बैकअप अमान्य या बदला हुआ है। जाँचें कि यह इसी खेल का है।',
      'A cópia JSON é inválida ou foi alterada. Verifica se pertence a este jogo.',
      'JSON バックアップが無効か変更されています。このゲームのものか確認してください。',
      'La sauvegarde JSON est invalide ou modifiée. Vérifiez qu’elle correspond à ce jeu.',
      'JSON 백업이 잘못됐거나 수정되었습니다. 이 게임의 백업인지 확인하세요.',
      'Копия JSON недействительна или изменена. Проверьте, что она относится к этой игре.',
      'JSON kopija je neispravna ili izmijenjena. Provjeri pripada li ovoj igri.',
      'JSON копијата е неважечка или изменета. Провери дали е за оваа игра.'
    ],
    [
      'Dieser Browser erlaubt hier keinen Vollbildmodus.',
      'This browser does not allow full screen here.',
      '此浏览器在这里不允许全屏。',
      'El navegador no permite la pantalla completa aquí.',
      'यह ब्राउज़र यहाँ पूर्ण स्क्रीन की अनुमति नहीं देता।',
      'O navegador não permite ecrã inteiro aqui.',
      'このブラウザーではここで全画面にできません。',
      'Ce navigateur ne permet pas le plein écran ici.',
      '이 브라우저는 여기에서 전체 화면을 허용하지 않습니다.',
      'Браузер не разрешает здесь полноэкранный режим.',
      'Preglednik ovdje ne dopušta cijeli zaslon.',
      'Прелистувачот не дозволува цел екран овде.'
    ],
    [
      'Der Browser schützt den Offline-Speicher vor automatischer Bereinigung.',
      'The browser protects offline storage from automatic cleanup.',
      '浏览器已保护离线存储，防止自动清理。',
      'El navegador protege los datos sin conexión del borrado automático.',
      'ब्राउज़र ऑफ़लाइन डेटा को अपने आप हटने से बचाता है।',
      'O navegador protege os dados offline da limpeza automática.',
      'ブラウザーがオフラインデータの自動削除を防ぎます。',
      'Le navigateur protège les données hors ligne du nettoyage automatique.',
      '브라우저가 오프라인 저장소의 자동 삭제를 막습니다.',
      'Браузер защищает офлайн-данные от автоматической очистки.',
      'Preglednik štiti izvanmrežne podatke od automatskog brisanja.',
      'Прелистувачот ги штити офлајн податоците од автоматско бришење.'
    ],
    [
      'Der Browser hat den dauerhaften Speicher nicht freigegeben. Du kannst Spielstände als JSON sichern.',
      'The browser did not grant persistent storage. You can export a JSON backup.',
      '浏览器未授予持久存储。你可以导出 JSON 备份。',
      'El navegador no ha concedido almacenamiento persistente. Puedes exportar una copia JSON.',
      'ब्राउज़र ने स्थायी संग्रह की अनुमति नहीं दी। आप JSON बैकअप निर्यात कर सकते हैं।',
      'O navegador não concedeu armazenamento persistente. Podes exportar uma cópia JSON.',
      'ブラウザーは永続ストレージを許可しませんでした。JSON バックアップを出力できます。',
      'Le navigateur n’a pas accordé le stockage persistant. Vous pouvez exporter une sauvegarde JSON.',
      '브라우저가 영구 저장을 허용하지 않았습니다. JSON 백업을 내보낼 수 있습니다.',
      'Браузер не разрешил постоянное хранение. Можно экспортировать копию JSON.',
      'Preglednik nije odobrio trajnu pohranu. Možeš izvesti JSON kopiju.',
      'Прелистувачот не одобри трајно складирање. Можеш да извезеш JSON копија.'
    ],
    [
      'Dieser Browser bietet hier keinen dauerhaften Offline-Speicher an.',
      'This browser does not offer persistent offline storage here.',
      '此浏览器在这里不提供持久离线存储。',
      'Este navegador no ofrece almacenamiento persistente sin conexión aquí.',
      'यह ब्राउज़र यहाँ स्थायी ऑफ़लाइन संग्रह नहीं देता।',
      'Este navegador não oferece armazenamento offline persistente aqui.',
      'このブラウザーでは永続オフラインストレージを利用できません。',
      'Ce navigateur ne propose pas de stockage hors ligne persistant ici.',
      '이 브라우저는 여기에서 영구 오프라인 저장소를 제공하지 않습니다.',
      'Браузер не поддерживает здесь постоянное офлайн-хранилище.',
      'Preglednik ovdje ne nudi trajnu izvanmrežnu pohranu.',
      'Прелистувачот овде не нуди трајно офлајн складирање.'
    ],
    [
      'Offline-Speicherung konnte nicht eingerichtet werden.',
      'Could not set up offline storage.',
      '无法设置离线存储。',
      'No se pudo configurar el almacenamiento sin conexión.',
      'ऑफ़लाइन संग्रह सेट नहीं हो सका।',
      'Não foi possível configurar o armazenamento offline.',
      'オフラインストレージを設定できませんでした。',
      'Impossible de configurer le stockage hors ligne.',
      '오프라인 저장소를 설정하지 못했습니다.',
      'Не удалось настроить офлайн-хранилище.',
      'Izvanmrežna pohrana nije se mogla postaviti.',
      'Офлајн складирањето не можеше да се постави.'
    ],
    [
      'Der Programmcode konnte nicht geprüft oder geladen werden. Lade Mini Arcade erneut.',
      'The app code could not be verified or loaded. Reload Mini Arcade.',
      '无法验证或加载程序。请重新加载 Mini Arcade。',
      'No se pudo verificar o cargar el programa. Recarga Mini Arcade.',
      'ऐप को सत्यापित या लोड नहीं किया जा सका। Mini Arcade फिर लोड करें।',
      'Não foi possível verificar ou carregar o programa. Recarrega o Mini Arcade.',
      'アプリを検証または読み込めませんでした。Mini Arcade を再読み込みしてください。',
      'Le programme n’a pas pu être vérifié ou chargé. Rechargez Mini Arcade.',
      '앱 코드를 확인하거나 불러오지 못했습니다. Mini Arcade를 새로 고치세요.',
      'Не удалось проверить или загрузить код. Перезагрузите Mini Arcade.',
      'Program nije provjeren ili učitan. Ponovno učitaj Mini Arcade.',
      'Програмата не можеше да се провери или вчита. Вчитај ја Mini Arcade повторно.'
    ],
    [
      'Sprache',
      'Language',
      '语言',
      'Idioma',
      'भाषा',
      'Idioma',
      '言語',
      'Langue',
      '언어',
      'Язык',
      'Jezik',
      'Јазик'
    ],
    [
      'Sprache auswählen',
      'Choose your language',
      '选择语言',
      'Elige tu idioma',
      'अपनी भाषा चुनें',
      'Escolhe o teu idioma',
      '言語を選択',
      'Choisissez votre langue',
      '언어 선택',
      'Выберите язык',
      'Odaberi jezik',
      'Избери јазик'
    ],
    [
      'Später',
      'Later',
      '稍后',
      'Más tarde',
      'बाद में',
      'Mais tarde',
      '後で',
      'Plus tard',
      '나중에',
      'Позже',
      'Kasnije',
      'Подоцна'
    ],
    [
      'Weiter',
      'Continue',
      '继续',
      'Continuar',
      'जारी रखें',
      'Continuar',
      '続ける',
      'Continuer',
      '계속',
      'Продолжить',
      'Nastavi',
      'Продолжи'
    ],
    [
      'Schliessen',
      'Close',
      '关闭',
      'Cerrar',
      'बंद करें',
      'Fechar',
      '閉じる',
      'Fermer',
      '닫기',
      'Закрыть',
      'Zatvori',
      'Затвори'
    ],
    [
      'Eigene Inhalte',
      'Your content',
      '自定义内容',
      'Contenido propio',
      'आपकी सामग्री',
      'Conteúdo próprio',
      '自作コンテンツ',
      'Vos contenus',
      '내 콘텐츠',
      'Свой контент',
      'Vlastiti sadržaj',
      'Сопствена содржина'
    ],
    [
      'Nach Updates suchen',
      'Check for updates',
      '检查更新',
      'Buscar actualizaciones',
      'अपडेट जाँचें',
      'Procurar atualizações',
      '更新を確認',
      'Vérifier les mises à jour',
      '업데이트 확인',
      'Проверить обновления',
      'Provjeri ažuriranja',
      'Провери ажурирања'
    ],
    [
      'Offline-Speicher schützen',
      'Protect offline storage',
      '保护离线存储',
      'Proteger datos sin conexión',
      'ऑफ़लाइन डेटा सुरक्षित करें',
      'Proteger dados offline',
      'オフラインデータを保護',
      'Protéger les données hors ligne',
      '오프라인 데이터 보호',
      'Защитить офлайн-данные',
      'Zaštiti izvanmrežne podatke',
      'Заштити офлајн податоци'
    ],
    [
      'Spielen',
      'Play',
      '开始游戏',
      'Jugar',
      'खेलें',
      'Jogar',
      'プレイ',
      'Jouer',
      '플레이',
      'Играть',
      'Igraj',
      'Играј'
    ],
    [
      'Spielmodi',
      'Game modes',
      '游戏模式',
      'Modos de juego',
      'खेल मोड',
      'Modos de jogo',
      'ゲームモード',
      'Modes de jeu',
      '게임 모드',
      'Режимы игры',
      'Načini igre',
      'Режими на игра'
    ],
    [
      'Bestenliste',
      'High scores',
      '排行榜',
      'Clasificación',
      'सर्वश्रेष्ठ स्कोर',
      'Recordes',
      'ランキング',
      'Classement',
      '최고 기록',
      'Рекорды',
      'Ljestvica',
      'Рекорди'
    ],
    [
      'Statistiken',
      'Statistics',
      '统计',
      'Estadísticas',
      'आँकड़े',
      'Estatísticas',
      '統計',
      'Statistiques',
      '통계',
      'Статистика',
      'Statistika',
      'Статистика'
    ],
    [
      'Einstellungen',
      'Settings',
      '设置',
      'Ajustes',
      'सेटिंग्स',
      'Definições',
      '設定',
      'Paramètres',
      '설정',
      'Настройки',
      'Postavke',
      'Поставки'
    ],
    [
      'Spielanleitung',
      'How to play',
      '玩法',
      'Cómo jugar',
      'कैसे खेलें',
      'Como jogar',
      '遊び方',
      'Comment jouer',
      '게임 방법',
      'Как играть',
      'Kako igrati',
      'Како се игра'
    ],
    [
      'Pause',
      'Pause',
      '暂停',
      'Pausa',
      'रोकें',
      'Pausa',
      '一時停止',
      'Pause',
      '일시 정지',
      'Пауза',
      'Pauza',
      'Пауза'
    ],
    [
      'Neustart',
      'Restart',
      '重新开始',
      'Reiniciar',
      'फिर शुरू करें',
      'Reiniciar',
      '再スタート',
      'Recommencer',
      '다시 시작',
      'Начать заново',
      'Pokreni ponovo',
      'Почни одново'
    ],
    [
      'Fortsetzen',
      'Resume',
      '继续',
      'Reanudar',
      'फिर जारी रखें',
      'Retomar',
      '再開',
      'Reprendre',
      '계속하기',
      'Продолжить',
      'Nastavi',
      'Продолжи'
    ],
    [
      'Hauptmenü',
      'Main menu',
      '主菜单',
      'Menú principal',
      'मुख्य मेनू',
      'Menu principal',
      'メインメニュー',
      'Menu principal',
      '메인 메뉴',
      'Главное меню',
      'Glavni izbornik',
      'Главно мени'
    ],
    [
      'Spielmenü',
      'Game menu',
      '游戏菜单',
      'Menú del juego',
      'खेल मेनू',
      'Menu do jogo',
      'ゲームメニュー',
      'Menu du jeu',
      '게임 메뉴',
      'Меню игры',
      'Izbornik igre',
      'Мени на игра'
    ],
    [
      'Touch-Steuerung',
      'Touch controls',
      '触控方式',
      'Controles táctiles',
      'स्पर्श नियंत्रण',
      'Controlos táteis',
      'タッチ操作',
      'Commandes tactiles',
      '터치 조작',
      'Сенсорное управление',
      'Kontrole na dodir',
      'Контроли на допир'
    ],
    [
      'Berühren & ziehen',
      'Touch and pull',
      '触摸并拖动',
      'Toca y arrastra',
      'छुएँ और खींचें',
      'Toca e arrasta',
      'タッチしてドラッグ',
      'Touchez et faites glisser',
      '터치 후 드래그',
      'Коснитесь и потяните',
      'Dodirni i povuci',
      'Допри и повлечи'
    ],
    [
      'Pfeiltasten',
      'Arrow buttons',
      '方向键',
      'Flechas',
      'तीर बटन',
      'Setas',
      '方向ボタン',
      'Flèches',
      '방향 버튼',
      'Стрелки',
      'Strelice',
      'Стрелки'
    ],
    [
      'Modus',
      'Mode',
      '模式',
      'Modo',
      'मोड',
      'Modo',
      'モード',
      'Mode',
      '모드',
      'Режим',
      'Način',
      'Режим'
    ],
    [
      'Schwierigkeit',
      'Difficulty',
      '难度',
      'Dificultad',
      'कठिनाई',
      'Dificuldade',
      '難易度',
      'Difficulté',
      '난이도',
      'Сложность',
      'Težina',
      'Тежина'
    ],
    [
      'Custom Mode',
      'Custom mode',
      '自定义模式',
      'Modo personalizado',
      'कस्टम मोड',
      'Modo personalizado',
      'カスタムモード',
      'Mode personnalisé',
      '사용자 설정 모드',
      'Свой режим',
      'Prilagođeni način',
      'Прилагоден режим'
    ],
    [
      'Easy',
      'Easy',
      '简单',
      'Fácil',
      'आसान',
      'Fácil',
      'かんたん',
      'Facile',
      '쉬움',
      'Легко',
      'Lako',
      'Лесно'
    ],
    [
      'Normal',
      'Normal',
      '普通',
      'Normal',
      'सामान्य',
      'Normal',
      'ふつう',
      'Normal',
      '보통',
      'Обычно',
      'Normalno',
      'Нормално'
    ],
    [
      'Hard',
      'Hard',
      '困难',
      'Difícil',
      'कठिन',
      'Difícil',
      'むずかしい',
      'Difficile',
      '어려움',
      'Сложно',
      'Teško',
      'Тешко'
    ],
    [
      'Extreme',
      'Extreme',
      '极难',
      'Extremo',
      'अत्यंत कठिन',
      'Extremo',
      '最高難度',
      'Extrême',
      '극한',
      'Экстремально',
      'Ekstremno',
      'Екстремно'
    ],
    [
      'Classic',
      'Classic',
      '经典',
      'Clásico',
      'क्लासिक',
      'Clássico',
      'クラシック',
      'Classique',
      '클래식',
      'Классика',
      'Klasično',
      'Класично'
    ],
    [
      'Endless',
      'Endless',
      '无尽',
      'Sin fin',
      'अंतहीन',
      'Sem fim',
      'エンドレス',
      'Sans fin',
      '무한',
      'Бесконечный',
      'Beskonačno',
      'Бескрајно'
    ],
    [
      'Chaos',
      'Chaos',
      '混乱',
      'Caos',
      'अराजकता',
      'Caos',
      'カオス',
      'Chaos',
      '혼돈',
      'Хаос',
      'Kaos',
      'Хаос'
    ],
    [
      'Hardcore',
      'Hardcore',
      '硬核',
      'Extremo',
      'हार्डकोर',
      'Hardcore',
      'ハードコア',
      'Hardcore',
      '하드코어',
      'Хардкор',
      'Hardcore',
      'Хардкор'
    ],
    [
      'Teams',
      'Teams',
      '团队',
      'Equipos',
      'टीमें',
      'Equipas',
      'チーム',
      'Équipes',
      '팀',
      'Команды',
      'Timovi',
      'Тимови'
    ],
    [
      'Multiple Shadows',
      'Multiple shadows',
      '多个影子',
      'Varias sombras',
      'कई परछाइयाँ',
      'Várias sombras',
      '複数の影',
      'Ombres multiples',
      '여러 그림자',
      'Несколько теней',
      'Više sjena',
      'Повеќе сенки'
    ],
    [
      'Laser Escape',
      'Laser escape',
      '激光逃生',
      'Escapar del láser',
      'लेज़र से बचें',
      'Fuga ao laser',
      'レーザー回避',
      'Évasion laser',
      '레이저 피하기',
      'Побег от лазера',
      'Bijeg od lasera',
      'Бегство од ласер'
    ],
    [
      'Darkness',
      'Darkness',
      '黑暗',
      'Oscuridad',
      'अँधेरा',
      'Escuridão',
      '暗闇',
      'Obscurité',
      '어둠',
      'Темнота',
      'Tama',
      'Темнина'
    ],
    [
      'Reverse',
      'Reverse',
      '反向',
      'Inversión',
      'उलटी दिशा',
      'Inversão',
      '逆操作',
      'Inversion',
      '반전',
      'Инверсия',
      'Obrnuto',
      'Обратно'
    ],
    [
      'Don’t Move',
      'Don’t move',
      '不要动',
      'No te muevas',
      'हिलें नहीं',
      'Não te mexas',
      '動くな',
      'Ne bougez pas',
      '움직이지 마세요',
      'Не двигайтесь',
      'Ne miči se',
      'Не се движи'
    ],
    [
      'Keep Moving',
      'Keep moving',
      '保持移动',
      'Sigue moviéndote',
      'चलते रहें',
      'Continua a mexer-te',
      '動き続けろ',
      'Continuez à bouger',
      '계속 움직이세요',
      'Продолжайте двигаться',
      'Nastavi se kretati',
      'Продолжи да се движиш'
    ],
    [
      'Illusion',
      'Illusion',
      '幻象',
      'Ilusión',
      'भ्रम',
      'Ilusão',
      '錯覚',
      'Illusion',
      '착시',
      'Иллюзия',
      'Iluzija',
      'Илузија'
    ],
    [
      'Grösse',
      'Size',
      '大小',
      'Tamaño',
      'आकार',
      'Tamanho',
      'サイズ',
      'Taille',
      '크기',
      'Размер',
      'Veličina',
      'Големина'
    ],
    [
      'Sichtbarkeit',
      'Visibility',
      '可见度',
      'Visibilidad',
      'दृश्यता',
      'Visibilidade',
      '表示の濃さ',
      'Visibilité',
      '가시성',
      'Видимость',
      'Vidljivost',
      'Видливост'
    ],
    [
      'Position',
      'Position',
      '位置',
      'Posición',
      'स्थिति',
      'Posição',
      '位置',
      'Position',
      '위치',
      'Положение',
      'Položaj',
      'Положба'
    ],
    [
      'Sound',
      'Sound',
      '音效',
      'Sonido',
      'ध्वनि',
      'Som',
      '効果音',
      'Son',
      '효과음',
      'Звук',
      'Zvuk',
      'Звук'
    ],
    [
      'Musik',
      'Music',
      '音乐',
      'Música',
      'संगीत',
      'Música',
      '音楽',
      'Musique',
      '음악',
      'Музыка',
      'Glazba',
      'Музика'
    ],
    [
      'Vibration',
      'Vibration',
      '振动',
      'Vibración',
      'कंपन',
      'Vibração',
      '振動',
      'Vibration',
      '진동',
      'Вибрация',
      'Vibracija',
      'Вибрации'
    ],
    [
      'Charaktereditor',
      'Character editor',
      '角色编辑器',
      'Editor de personajes',
      'पात्र संपादक',
      'Editor de personagens',
      'キャラクター編集',
      'Éditeur de personnages',
      '캐릭터 편집기',
      'Редактор персонажа',
      'Uređivač likova',
      'Уредувач на ликови'
    ],
    [
      'Theme-Editor',
      'Theme editor',
      '主题编辑器',
      'Editor de temas',
      'थीम संपादक',
      'Editor de temas',
      'テーマ編集',
      'Éditeur de thèmes',
      '테마 편집기',
      'Редактор темы',
      'Uređivač tema',
      'Уредувач на теми'
    ],
    [
      'Vollbild',
      'Full screen',
      '全屏',
      'Pantalla completa',
      'पूर्ण स्क्रीन',
      'Ecrã inteiro',
      '全画面',
      'Plein écran',
      '전체 화면',
      'Полный экран',
      'Cijeli zaslon',
      'Цел екран'
    ],
    [
      'Farbe',
      'Colour',
      '颜色',
      'Color',
      'रंग',
      'Cor',
      '色',
      'Couleur',
      '색상',
      'Цвет',
      'Boja',
      'Боја'
    ],
    [
      'Form',
      'Shape',
      '形状',
      'Forma',
      'आकृति',
      'Forma',
      '形',
      'Forme',
      '모양',
      'Форма',
      'Oblik',
      'Форма'
    ],
    [
      'Gesicht',
      'Face',
      '表情',
      'Cara',
      'चेहरा',
      'Rosto',
      '表情',
      'Visage',
      '표정',
      'Лицо',
      'Lice',
      'Лице'
    ],
    [
      'Kontur',
      'Outline',
      '轮廓',
      'Contorno',
      'रूपरेखा',
      'Contorno',
      '輪郭',
      'Contour',
      '윤곽선',
      'Контур',
      'Obris',
      'Контура'
    ],
    [
      'Hintergrund',
      'Background',
      '背景',
      'Fondo',
      'पृष्ठभूमि',
      'Fundo',
      '背景',
      'Arrière-plan',
      '배경',
      'Фон',
      'Pozadina',
      'Позадина'
    ],
    [
      'Akzentfarbe',
      'Accent colour',
      '强调色',
      'Color de acento',
      'सहायक रंग',
      'Cor de realce',
      'アクセント色',
      'Couleur d’accent',
      '강조색',
      'Цвет акцента',
      'Naglasna boja',
      'Акцентна боја'
    ],
    [
      'Muster',
      'Pattern',
      '图案',
      'Patrón',
      'पैटर्न',
      'Padrão',
      '模様',
      'Motif',
      '패턴',
      'Узор',
      'Uzorak',
      'Шема'
    ],
    [
      'Zurück zu Einstellungen',
      'Back to settings',
      '返回设置',
      'Volver a ajustes',
      'सेटिंग्स पर लौटें',
      'Voltar às definições',
      '設定に戻る',
      'Retour aux paramètres',
      '설정으로 돌아가기',
      'Назад к настройкам',
      'Natrag na postavke',
      'Назад до поставките'
    ],
    [
      'Standard wiederherstellen',
      'Restore defaults',
      '恢复默认设置',
      'Restaurar valores de fábrica',
      'डिफ़ॉल्ट बहाल करें',
      'Repor predefinições',
      '初期設定に戻す',
      'Rétablir les valeurs par défaut',
      '기본값 복원',
      'Сбросить настройки',
      'Vrati zadane postavke',
      'Врати стандардни поставки'
    ],
    [
      'JSON-Sicherung exportieren',
      'Export JSON backup',
      '导出 JSON 备份',
      'Exportar copia JSON',
      'JSON बैकअप निर्यात करें',
      'Exportar cópia JSON',
      'JSON バックアップを出力',
      'Exporter la sauvegarde JSON',
      'JSON 백업 내보내기',
      'Экспорт копии JSON',
      'Izvezi JSON kopiju',
      'Извези JSON копија'
    ],
    [
      'Sicherung importieren (.json, bis 4 MB)',
      'Import backup (.json, up to 4 MB)',
      '导入备份（.json，最大 4 MB）',
      'Importar copia (.json, hasta 4 MB)',
      'बैकअप आयात करें (.json, 4 MB तक)',
      'Importar cópia (.json, até 4 MB)',
      'バックアップを読み込む（.json、最大 4 MB）',
      'Importer une sauvegarde (.json, 4 Mo max.)',
      '백업 가져오기 (.json, 최대 4 MB)',
      'Импорт копии (.json, до 4 МБ)',
      'Uvezi kopiju (.json, do 4 MB)',
      'Увези копија (.json, до 4 MB)'
    ],
    [
      'Game Over',
      'Game over',
      '游戏结束',
      'Fin de la partida',
      'खेल खत्म',
      'Fim do jogo',
      'ゲーム終了',
      'Partie terminée',
      '게임 종료',
      'Игра окончена',
      'Kraj igre',
      'Крај на играта'
    ],
    [
      'Erneut spielen',
      'Play again',
      '再玩一次',
      'Jugar de nuevo',
      'फिर खेलें',
      'Jogar novamente',
      'もう一度プレイ',
      'Rejouer',
      '다시 플레이',
      'Играть снова',
      'Igraj ponovo',
      'Играј повторно'
    ],
    [
      'Spiele',
      'Games',
      '局数',
      'Partidas',
      'खेल',
      'Partidas',
      'プレイ回数',
      'Parties',
      '게임 수',
      'Игры',
      'Igre',
      'Игри'
    ],
    [
      'Siege',
      'Wins',
      '获胜',
      'Victorias',
      'जीत',
      'Vitórias',
      '勝利',
      'Victoires',
      '승리',
      'Победы',
      'Pobjede',
      'Победи'
    ],
    [
      'Niederlagen',
      'Losses',
      '落败',
      'Derrotas',
      'हार',
      'Derrotas',
      '敗北',
      'Défaites',
      '패배',
      'Поражения',
      'Porazi',
      'Порази'
    ],
    [
      'Spielzeit',
      'Play time',
      '游戏时间',
      'Tiempo de juego',
      'खेलने का समय',
      'Tempo de jogo',
      'プレイ時間',
      'Temps de jeu',
      '플레이 시간',
      'Время игры',
      'Vrijeme igre',
      'Време на игра'
    ],
    [
      'Rekord',
      'Best',
      '纪录',
      'Récord',
      'रिकॉर्ड',
      'Recorde',
      '最高記録',
      'Record',
      '최고 기록',
      'Рекорд',
      'Rekord',
      'Рекорд'
    ],
    [
      'Gewonnen',
      'You won',
      '你赢了',
      'Has ganado',
      'आप जीत गए',
      'Ganhaste',
      '勝利',
      'Vous avez gagné',
      '승리했습니다',
      'Вы выиграли',
      'Pobijedio si',
      'Победи'
    ],
    [
      'Ausgeschieden',
      'Eliminated',
      '已淘汰',
      'Eliminado',
      'बाहर हो गए',
      'Eliminado',
      '脱落',
      'Éliminé',
      '탈락',
      'Выбыли',
      'Ispao si',
      'Елиминиран'
    ],
    [
      'Getroffen',
      'Hit',
      '被击中',
      'Impacto',
      'टकराव',
      'Atingido',
      'ヒット',
      'Touché',
      '충돌',
      'Попадание',
      'Pogođen',
      'Погоден'
    ],
    [
      'Regeln geändert',
      'Rules changed',
      '规则已变更',
      'Han cambiado las reglas',
      'नियम बदल गए',
      'As regras mudaram',
      'ルール変更',
      'Règles modifiées',
      '규칙 변경',
      'Правила изменились',
      'Pravila su promijenjena',
      'Правилата се сменија'
    ],
    [
      'STOPP!',
      'STOP!',
      '停下！',
      '¡ALTO!',
      'रुकें!',
      'PARA!',
      '止まれ！',
      'ARRÊTEZ !',
      '멈추세요!',
      'СТОП!',
      'STANI!',
      'СТОП!'
    ],
    [
      'BEWEGEN!',
      'MOVE!',
      '移动！',
      '¡MUÉVETE!',
      'चलें!',
      'MEXE-TE!',
      '動け！',
      'BOUGEZ !',
      '움직이세요!',
      'ДВИГАЙТЕСЬ!',
      'KREĆI SE!',
      'ДВИЖИ СЕ!'
    ],
    [
      'Gegner',
      'Opponents',
      '对手',
      'Rivales',
      'प्रतिद्वंद्वी',
      'Adversários',
      '相手',
      'Adversaires',
      '상대',
      'Соперники',
      'Protivnici',
      'Противници'
    ],
    [
      'Umgekehrt',
      'Reversed',
      '反向',
      'Invertido',
      'उलटी दिशा',
      'Invertido',
      '逆操作',
      'Inversé',
      '반전',
      'Инверсия',
      'Obrnuto',
      'Обратно'
    ],
    [
      'Überlebe als Letzter.',
      'Be the last to survive.',
      '成为最后的幸存者。',
      'Sé el último en sobrevivir.',
      'अंत तक जीवित रहें।',
      'Sê o último a sobreviver.',
      '最後まで生き残ろう。',
      'Soyez le dernier à survivre.',
      '마지막까지 살아남으세요.',
      'Останьтесь последним.',
      'Preživi do kraja.',
      'Преживеј до крај.'
    ],
    [
      'Deine Vergangenheit verfolgt dich.',
      'Your past is chasing you.',
      '你的过去在追赶你。',
      'Tu pasado te persigue.',
      'आपका अतीत आपका पीछा कर रहा है।',
      'O teu passado persegue-te.',
      '過去の自分が追ってくる。',
      'Votre passé vous poursuit.',
      '과거의 자신이 추격합니다.',
      'Ваше прошлое преследует вас.',
      'Prošlost te progoni.',
      'Минатото те прогонува.'
    ],
    [
      'Nicht alles ist so, wie es aussieht.',
      'Things aren’t always as they seem.',
      '眼见未必为实。',
      'No todo es lo que parece.',
      'सब कुछ वैसा नहीं है जैसा दिखता है।',
      'Nem tudo é o que parece.',
      '見た目どおりとは限らない。',
      'Les apparences sont trompeuses.',
      '보이는 것이 전부는 아닙니다.',
      'Не всё так, как кажется.',
      'Nije sve kako izgleda.',
      'Не е сè како што изгледа.'
    ],
    [
      'Mini Arcade ist aktuell.',
      'Mini Arcade is up to date.',
      'Mini Arcade 已是最新版。',
      'Mini Arcade está al día.',
      'Mini Arcade नवीनतम संस्करण पर है।',
      'O Mini Arcade está atualizado.',
      'Mini Arcade は最新版です。',
      'Mini Arcade est à jour.',
      'Mini Arcade는 최신 버전입니다.',
      'Установлена последняя версия Mini Arcade.',
      'Mini Arcade je ažuriran.',
      'Mini Arcade е ажуриран.'
    ],
    [
      'Mini Arcade {version} installieren?',
      'Install Mini Arcade {version}?',
      '安装 Mini Arcade {version}？',
      '¿Instalar Mini Arcade {version}?',
      'Mini Arcade {version} इंस्टॉल करें?',
      'Instalar o Mini Arcade {version}?',
      'Mini Arcade {version} をインストールしますか？',
      'Installer Mini Arcade {version} ?',
      'Mini Arcade {version}을 설치할까요?',
      'Установить Mini Arcade {version}?',
      'Instalirati Mini Arcade {version}?',
      'Да се инсталира Mini Arcade {version}?'
    ],
    [
      'Update fehlgeschlagen. Die aktuelle Version bleibt verfügbar.',
      'Update failed. The current version is still available.',
      '更新失败。仍可使用当前版本。',
      'Falló la actualización. La versión actual sigue disponible.',
      'अपडेट विफल रहा। वर्तमान संस्करण अब भी उपलब्ध है।',
      'A atualização falhou. A versão atual continua disponível.',
      '更新できませんでした。現在のバージョンは引き続き使えます。',
      'La mise à jour a échoué. La version actuelle reste disponible.',
      '업데이트에 실패했습니다. 현재 버전은 계속 사용할 수 있습니다.',
      'Не удалось обновить. Текущая версия остаётся доступной.',
      'Ažuriranje nije uspjelo. Trenutna verzija ostaje dostupna.',
      'Ажурирањето не успеа. Тековната верзија е достапна.'
    ],
    ['low', 'Low', '低', 'Baja', 'कम', 'Baixa', '低', 'Faible', '낮음', 'Низкая', 'Niska', 'Ниска'],
    [
      'Niedrig',
      'Low',
      '低',
      'Baja',
      'कम',
      'Baixa',
      '低',
      'Faible',
      '낮음',
      'Низкая',
      'Niska',
      'Ниска'
    ],
    [
      'Mittel',
      'Medium',
      '中',
      'Media',
      'मध्यम',
      'Média',
      '中',
      'Moyenne',
      '보통',
      'Средняя',
      'Srednja',
      'Средна'
    ],
    [
      'Hoch',
      'High',
      '高',
      'Alta',
      'ज़्यादा',
      'Alta',
      '高',
      'Élevée',
      '높음',
      'Высокая',
      'Visoka',
      'Висока'
    ],
    [
      'left',
      'Left',
      '左侧',
      'Izquierda',
      'बाएँ',
      'Esquerda',
      '左',
      'Gauche',
      '왼쪽',
      'Слева',
      'Lijevo',
      'Лево'
    ],
    [
      'right',
      'Right',
      '右侧',
      'Derecha',
      'दाएँ',
      'Direita',
      '右',
      'Droite',
      '오른쪽',
      'Справа',
      'Desno',
      'Десно'
    ],
    [
      'pad',
      'Arrows',
      '方向键',
      'Flechas',
      'तीर',
      'Setas',
      '方向ボタン',
      'Flèches',
      '방향 버튼',
      'Стрелки',
      'Strelice',
      'Стрелки'
    ],
    [
      'joy',
      'Joystick',
      '摇杆',
      'Joystick',
      'जॉयस्टिक',
      'Joystick',
      'ジョイスティック',
      'Joystick',
      '조이스틱',
      'Джойстик',
      'Joystick',
      'Џојстик'
    ],
    [
      'Bei STOPP! muss deine Figur während der aktiven Gefahrenphase stillstehen.',
      'When STOP! appears, your character must stay still while the hazard is active.',
      '出现“停下！”时，角色在危险激活期间必须保持静止。',
      'Con ¡ALTO!, tu personaje debe quedarse quieto mientras el peligro esté activo.',
      'रुकें! दिखने पर खतरा सक्रिय रहने तक आपका पात्र स्थिर रहना चाहिए।',
      'Quando aparecer PARA!, a personagem tem de ficar imóvel enquanto o perigo estiver ativo.',
      '「止まれ！」が出たら、危険が有効な間はキャラクターを止めよう。',
      'Quand ARRÊTEZ ! apparaît, votre personnage doit rester immobile tant que le danger est actif.',
      '멈추세요!가 뜨면 위험이 활성화된 동안 캐릭터가 움직이면 안 됩니다.',
      'При сигнале СТОП! персонаж должен стоять на месте, пока опасность активна.',
      'Kad se pojavi STANI!, lik mora mirovati dok je opasnost aktivna.',
      'Кога ќе се појави СТОП!, ликот мора да стои додека е активна опасноста.'
    ],
    [
      'Bei BEWEGEN! muss sich deine Figur während der aktiven Gefahrenphase bewegen. Gegen den Spielfeldrand zu drücken zählt als Stillstand.',
      'When MOVE! appears, your character must keep moving while the hazard is active. Pushing against the edge counts as standing still.',
      '出现“移动！”时，角色在危险激活期间必须持续移动。朝边界按住方向算作静止。',
      'Con ¡MUÉVETE!, tu personaje debe seguir moviéndose mientras el peligro esté activo. Empujar contra el borde cuenta como quedarse quieto.',
      'चलें! दिखने पर खतरा सक्रिय रहने तक आपका पात्र चलता रहे। किनारे की ओर दबाते रहना स्थिर रहना माना जाता है।',
      'Quando aparecer MEXE-TE!, a personagem tem de continuar a mover-se enquanto o perigo estiver ativo. Forçar contra a margem conta como ficar imóvel.',
      '「動け！」が出たら、危険が有効な間はキャラクターを動かし続けよう。端に向かって操作しても、進めなければ停止扱いになる。',
      'Quand BOUGEZ ! apparaît, votre personnage doit bouger tant que le danger est actif. Appuyer en direction du bord compte comme un arrêt.',
      '움직이세요!가 뜨면 위험이 활성화된 동안 캐릭터가 계속 움직여야 합니다. 경계 쪽으로 계속 밀면 정지로 간주됩니다.',
      'При сигнале ДВИГАЙТЕСЬ! персонаж должен двигаться, пока опасность активна. Движение в упор в край считается остановкой.',
      'Kad se pojavi KREĆI SE!, lik se mora kretati dok je opasnost aktivna. Guranje prema rubu računa se kao mirovanje.',
      'Кога ќе се појави ДВИЖИ СЕ!, ликот мора да се движи додека е активна опасноста. Притискање кон работ се смета за мирување.'
    ],
    [
      'Zur pausierten Runde',
      'Back to the paused round',
      '返回暂停的对局',
      'Volver a la partida pausada',
      'रुके हुए राउंड पर लौटें',
      'Voltar à ronda em pausa',
      '一時停止中のラウンドに戻る',
      'Retour à la partie en pause',
      '일시 정지한 라운드로 돌아가기',
      'Вернуться к приостановленному раунду',
      'Natrag na pauziranu rundu',
      'Назад на паузираната рунда'
    ],
    [
      'Noch keine Rekorde',
      'No records yet',
      '暂无纪录',
      'Aún no hay récords',
      'अभी कोई रिकॉर्ड नहीं',
      'Ainda não há recordes',
      '記録はまだありません',
      'Aucun record pour l’instant',
      '아직 기록이 없습니다',
      'Рекордов пока нет',
      'Još nema rekorda',
      'Сè уште нема рекорди'
    ],
    [
      'Runde pausieren und zum Spielmenü zurückkehren?',
      'Pause the round and go back to the game menu?',
      '暂停本局并返回游戏菜单？',
      '¿Pausar la partida y volver al menú del juego?',
      'राउंड रोककर खेल मेनू पर लौटें?',
      'Pausar a ronda e voltar ao menu do jogo?',
      'ラウンドを一時停止してゲームメニューに戻りますか？',
      'Mettre la partie en pause et revenir au menu du jeu ?',
      '라운드를 일시 중지하고 게임 메뉴로 돌아갈까요?',
      'Приостановить раунд и вернуться в меню игры?',
      'Pauzirati rundu i vratiti se u izbornik igre?',
      'Да се паузира рундата и да се вратиме во менито на играта?'
    ],
    [
      'Neue Runde',
      'New round',
      '新一局',
      'Nueva partida',
      'नया राउंड',
      'Nova ronda',
      '新しいラウンド',
      'Nouvelle partie',
      '새 라운드',
      'Новый раунд',
      'Nova runda',
      'Нова рунда'
    ],
    [
      'Pausierte Runde ersetzen?',
      'Replace the paused round?',
      '替换已暂停的对局？',
      '¿Reemplazar la partida pausada?',
      'रोकी गई राउंड बदलें?',
      'Substituir a ronda pausada?',
      '一時停止中のラウンドを置き換えますか？',
      'Remplacer la partie en pause ?',
      '일시 중지된 라운드를 바꿀까요?',
      'Заменить приостановленный раунд?',
      'Zamijeniti pauziranu rundu?',
      'Да се замени паузираната рунда?'
    ],
    [
      'Aktuelle Runde beenden und neu starten?',
      'End the current round and start over?',
      '结束当前对局并重新开始？',
      '¿Terminar la partida actual y volver a empezar?',
      'मौजूदा राउंड रोककर फिर से शुरू करें?',
      'Terminar a ronda atual e começar de novo?',
      '現在のラウンドを一時停止してやり直しますか？',
      'Terminer la partie en cours et recommencer ?',
      '현재 라운드를 일시 중지하고 다시 시작할까요?',
      'Завершить текущий раунд и начать заново?',
      'Završiti trenutačnu rundu i početi ispočetka?',
      'Да се заврши тековната рунда и да се почне одново?'
    ],
    [
      'Runde pausieren und zur Modusauswahl zurückkehren?',
      'Pause the round and return to mode selection?',
      '暂停本局并返回模式选择？',
      '¿Pausar la partida y volver a la selección de modo?',
      'राउंड रोककर मोड चयन पर लौटें?',
      'Pausar a ronda e voltar à seleção de modo?',
      'ラウンドを一時停止してモード選択に戻りますか？',
      'Mettre la partie en pause et revenir au choix du mode ?',
      '라운드를 일시 중지하고 모드 선택으로 돌아갈까요?',
      'Приостановить раунд и вернуться к выбору режима?',
      'Pauzirati rundu i vratiti se na odabir načina igre?',
      'Да се паузира рундата и да се вратиме на изборот на режим?'
    ]
  ];
  const notices = [
    [
      'Responsibility for your own content',
      'You are responsible for content you create, edit, import or share. Unlawful, discriminatory, extremist, pornographic or rights-infringing content is prohibited. Custom characters are stored locally and are not automatically published or reviewed by Mini Arcade. To the extent permitted by law, the developer is not liable for unlawful user content or its use or distribution.',
      'I have read and accept this notice.'
    ],
    [
      '自有内容责任',
      '您对自己创建、编辑、导入或分享的内容负责。禁止违法、歧视、极端主义、色情或侵权内容。自定义角色保存在本地，Mini Arcade 不会自动发布或审核。在法律允许的范围内，开发者不对违法用户内容及其使用或传播承担责任。',
      '我已阅读并接受此声明。'
    ],
    [
      'Responsabilidad por contenido propio',
      'Eres responsable del contenido que creas, editas, importas o compartes. Se prohíbe el contenido ilegal, discriminatorio, extremista, pornográfico o que infrinja derechos. Los personajes personalizados se guardan localmente y Mini Arcade no los publica ni revisa automáticamente. En la medida permitida por la ley, el desarrollador no responde por contenido ilegal de usuarios ni por su uso o difusión.',
      'He leído y acepto este aviso.'
    ],
    [
      'अपनी सामग्री की जिम्मेदारी',
      'आप अपनी बनाई, संपादित, आयातित या साझा की गई सामग्री के लिए जिम्मेदार हैं। गैरकानूनी, भेदभावपूर्ण, चरमपंथी, अश्लील या अधिकारों का उल्लंघन करने वाली सामग्री निषिद्ध है। कस्टम पात्र स्थानीय रूप से संग्रहीत होते हैं और Mini Arcade उन्हें स्वतः प्रकाशित या जाँच नहीं करता। कानून की अनुमति की सीमा तक डेवलपर गैरकानूनी उपयोगकर्ता सामग्री या उसके उपयोग या वितरण के लिए उत्तरदायी नहीं है।',
      'मैंने यह सूचना पढ़ी और स्वीकार की है।'
    ],
    [
      'Responsabilidade pelo próprio conteúdo',
      'Você é responsável pelo conteúdo que cria, edita, importa ou compartilha. Conteúdo ilegal, discriminatório, extremista, pornográfico ou que viole direitos é proibido. Personagens personalizados são armazenados localmente e não são publicados nem analisados automaticamente pelo Mini Arcade. Na medida permitida por lei, o desenvolvedor não responde por conteúdo ilegal de usuários nem por seu uso ou distribuição.',
      'Li e aceito este aviso.'
    ],
    [
      '自作コンテンツの責任',
      '作成、編集、インポート、共有するコンテンツは利用者自身の責任です。違法、差別的、過激主義的、ポルノ的、または権利を侵害する内容は禁止です。カスタムキャラクターは端末内に保存され、Mini Arcade が自動公開または審査することはありません。法律で許される範囲で、開発者は違法な利用者コンテンツやその使用・配布に責任を負いません。',
      'この注意事項を読み、同意します。'
    ],
    [
      'Verantwortung für eigene Inhalte',
      'Nutzer sind für die von ihnen selbst erstellten, bearbeiteten, importierten und weitergegebenen Inhalte eigenverantwortlich. Die Erstellung und Verbreitung rechtswidriger, diskriminierender, extremistischer, pornografischer oder urheberrechtsverletzender Inhalte ist untersagt. Selbst erstellte Charaktere werden lokal auf dem Gerät gespeichert und durch Mini Arcade nicht automatisch veröffentlicht oder inhaltlich geprüft. Der Entwickler übernimmt, soweit gesetzlich zulässig, keine Haftung für rechtswidrige Nutzerinhalte und deren Verwendung oder Weitergabe.',
      'Ich habe den Hinweis gelesen und akzeptiere ihn.'
    ],
    [
      'Responsabilité des contenus personnels',
      'Vous êtes responsable des contenus que vous créez, modifiez, importez ou partagez. Les contenus illégaux, discriminatoires, extrémistes, pornographiques ou portant atteinte aux droits sont interdits. Les personnages personnalisés sont stockés localement et ne sont ni publiés ni contrôlés automatiquement par Mini Arcade. Dans les limites légales, le développeur décline toute responsabilité pour les contenus illicites des utilisateurs et leur utilisation ou diffusion.',
      'J’ai lu et j’accepte cet avis.'
    ],
    [
      '자체 콘텐츠에 대한 책임',
      '직접 제작, 편집, 가져오기 또는 공유하는 콘텐츠에 대한 책임은 사용자에게 있습니다. 불법, 차별, 극단주의, 음란 또는 권리 침해 콘텐츠는 금지됩니다. 사용자 캐릭터는 기기에 저장되며 Mini Arcade에서 자동 공개하거나 검토하지 않습니다. 법률이 허용하는 범위에서 개발자는 불법 사용자 콘텐츠 및 그 사용이나 배포에 책임을 지지 않습니다.',
      '이 안내를 읽고 동의합니다.'
    ],
    [
      'Ответственность за собственный контент',
      'Вы несёте ответственность за создаваемый, редактируемый, импортируемый и распространяемый контент. Запрещён незаконный, дискриминационный, экстремистский, порнографический или нарушающий права контент. Персонажи хранятся локально и не публикуются и не проверяются автоматически Mini Arcade. В пределах закона разработчик не отвечает за незаконный пользовательский контент, его использование или распространение.',
      'Я прочитал(а) и принимаю это уведомление.'
    ],
    [
      'Odgovornost za vlastiti sadržaj',
      'Odgovorni ste za sadržaj koji stvarate, uređujete, uvozite ili dijelite. Zabranjen je nezakonit, diskriminirajući, ekstremistički, pornografski sadržaj ili sadržaj koji krši prava. Vlastiti likovi pohranjuju se lokalno; Mini Arcade ih ne objavljuje niti provjerava automatski. U zakonski dopuštenoj mjeri razvojni programer ne odgovara za nezakonit korisnički sadržaj ni njegovu uporabu ili distribuciju.',
      'Pročitao/la sam i prihvaćam ovu obavijest.'
    ],
    [
      'Odgovornost za sopstveni sadržaj',
      'Odgovorni ste za sadržaj koji stvarate, uređujete, uvozite ili delite. Zabranjen je nezakonit, diskriminatoran, ekstremistički, pornografski sadržaj ili sadržaj koji krši prava. Sopstveni likovi čuvaju se lokalno; Mini Arcade ih ne objavljuje niti proverava automatski. U zakonski dozvoljenoj meri programer ne odgovara za nezakonit korisnički sadržaj ni njegovu upotrebu ili distribuciju.',
      'Pročitao/la sam i prihvatam ovo obaveštenje.'
    ],
    [
      'Odgovornost za vlastiti sadržaj',
      'Odgovorni ste za sadržaj koji stvarate, uređujete, uvozite ili dijelite. Zabranjen je nezakonit, diskriminatoran, ekstremistički, pornografski sadržaj ili sadržaj koji krši prava. Vlastiti likovi čuvaju se lokalno; Mini Arcade ih ne objavljuje niti provjerava automatski. U zakonski dopuštenoj mjeri programer ne odgovara za nezakonit korisnički sadržaj ni njegovu upotrebu ili distribuciju.',
      'Pročitao/la sam i prihvatam ovu obavijest.'
    ],
    [
      'Одговорност за сопствена содржина',
      'Вие сте одговорни за содржината што ја создавате, уредувате, увезувате или споделувате. Забранета е незаконска, дискриминаторска, екстремистичка, порнографска содржина или содржина што повредува права. Сопствените ликови се чуваат локално; Mini Arcade не ги објавува ниту проверува автоматски. Во законски дозволената мера, развивачот не одговара за незаконска корисничка содржина или нејзина употреба или дистрибуција.',
      'Го прочитав и го прифаќам ова известување.'
    ],
    [
      'Responsibility for your own content',
      'You are responsible for content you create, edit, import or share. Unlawful, discriminatory, extremist, pornographic or rights-infringing content is prohibited. Custom characters are stored locally and are not automatically published or reviewed by Mini Arcade. To the extent permitted by law, the developer is not liable for unlawful user content or its use or distribution.',
      'I have read and accept this notice.'
    ]
  ];
  rows.push(
    ["Safe Zone", "Safe Zone", "安全区", "Zona segura", "सुरक्षित क्षेत्र", "Zona segura", "安全地帯", "Zone sûre", "안전 구역", "Безопасная зона", "Sigurna zona", "Безбедна зона"],
    ["Swap", "Swap", "换位", "Intercambio", "जगह बदलें", "Troca", "位置交換", "Échange", "자리 바꾸기", "Обмен местами", "Zamjena mjesta", "Замена на места"],
    ["Jump", "Jump", "跳跃", "Salto", "छलाँग", "Salto", "ジャンプ", "Saut", "점프", "Прыжок", "Skok", "Скок"],
    ["Shadow Freeze", "Shadow Freeze", "冻结影子", "Congelar sombras", "परछाइयाँ रोकें", "Congelar sombras", "影を停止", "Gel des ombres", "그림자 멈추기", "Заморозка теней", "Zamrzni sjene", "Замрзни ги сенките"],
    ["Shadow Erase", "Shadow Erase", "消除影子", "Borrar sombras", "परछाइयाँ मिटाएँ", "Apagar sombras", "影を消去", "Effacement des ombres", "그림자 지우기", "Стирание теней", "Obriši sjene", "Избриши ги сенките"],
    ["Shadow Reverse", "Shadow Reverse", "影子倒退", "Invertir sombras", "परछाइयाँ उलटें", "Inverter sombras", "影を逆再生", "Inversion des ombres", "그림자 역행", "Обратный ход теней", "Preokreni sjene", "Врати ги сенките наназад"],
    ["Reveal", "Reveal", "显现", "Revelar", "प्रकट करें", "Revelar", "可視化", "Révélation", "드러내기", "Обнаружение", "Otkrij", "Откриј"],
    ["Focus", "Focus", "专注", "Concentración", "एकाग्रता", "Foco", "集中", "Concentration", "집중", "Концентрация", "Fokus", "Фокус"],
    ["Confusion", "Confusion", "迷惑", "Confusión", "भ्रम", "Confusão", "混乱", "Confusion", "혼란", "Обман", "Zbunjenost", "Збунување"],
    ["Pull", "Pull", "拉拽", "Arrastre", "खींचें", "Puxar", "引き寄せ", "Attraction", "끌어당기기", "Притягивание", "Povuci", "Повлечи"],
    ["Schild", "Shield", "护盾", "Escudo", "ढाल", "Escudo", "シールド", "Bouclier", "보호막", "Щит", "Štit", "Штит"],
    ["Freeze", "Freeze", "冻结", "Congelación", "रोकें", "Congelar", "停止", "Gel", "정지", "Заморозка", "Zamrzni", "Замрзни"],
    ["Skill-Auswahl", "Skill selection", "技能选择", "Selección de habilidades", "कौशल चयन", "Seleção de habilidades", "スキル選択", "Sélection des compétences", "스킬 선택", "Выбор навыка", "Odabir vještine", "Избор на вештина"],
    ["Skill", "Skill", "技能", "Habilidad", "कौशल", "Habilidade", "スキル", "Compétence", "스킬", "Навык", "Vještina", "Вештина"],
    ["Einzelspieler", "Single player", "单人", "Un jugador", "एक खिलाड़ी", "Um jogador", "一人プレイ", "Solo", "싱글 플레이", "Один игрок", "Jedan igrač", "Еден играч"],
    ["Attrappe", "Decoy", "诱饵", "Señuelo", "छलावा", "Isca", "おとり", "Leurre", "미끼", "Приманка", "Mamac", "Мамка"],
    ["Lokale Spielfigur", "Local character", "本地角色", "Personaje local", "स्थानीय पात्र", "Personagem local", "ローカルキャラクター", "Personnage local", "로컬 캐릭터", "Локальный персонаж", "Lokalni lik", "Локален лик"],
    ["Zentraler Charakter", "Shared character", "共享角色", "Personaje compartido", "साझा पात्र", "Personagem partilhada", "共通キャラクター", "Personnage partagé", "공용 캐릭터", "Общий персонаж", "Zajednički lik", "Заеднички лик"],
    ["Hindernisabstand", "Obstacle spacing", "障碍物间距", "Distancia entre obstáculos", "बाधाओं के बीच दूरी", "Distância entre obstáculos", "障害物の間隔", "Espacement des obstacles", "장애물 간격", "Интервал между препятствиями", "Razmak prepreka", "Растојание меѓу пречките"],
    ["Tarnung", "Camouflage", "伪装", "Camuflaje", "छलावरण", "Camuflagem", "カモフラージュ", "Camouflage", "위장", "Маскировка", "Kamuflaža", "Камуфлажа"],
    ["Frühere Ergebnisse", "Previous results", "历史成绩", "Resultados anteriores", "पिछले परिणाम", "Resultados anteriores", "過去の結果", "Résultats précédents", "이전 결과", "Предыдущие результаты", "Prijašnji rezultati", "Претходни резултати"],
    ["Gesamtsicherung exportieren", "Export full backup", "导出完整备份", "Exportar copia completa", "पूरा बैकअप निर्यात करें", "Exportar cópia completa", "完全バックアップを出力", "Exporter la sauvegarde complète", "전체 백업 내보내기", "Экспорт полной резервной копии", "Izvezi potpunu sigurnosnu kopiju", "Извези целосна резервна копија"],
    ["Gesamtsicherung importieren", "Import full backup", "导入完整备份", "Importar copia completa", "पूरा बैकअप आयात करें", "Importar cópia completa", "完全バックアップを読み込む", "Importer la sauvegarde complète", "전체 백업 가져오기", "Импорт полной резервной копии", "Uvezi potpunu sigurnosnu kopiju", "Увези целосна резервна копија"],
    ["Gesamtsicherung wiederherstellen?", "Restore the full backup?", "恢复完整备份？", "¿Restaurar la copia completa?", "पूरा बैकअप बहाल करें?", "Restaurar a cópia completa?", "完全バックアップを復元しますか？", "Restaurer la sauvegarde complète ?", "전체 백업을 복원할까요?", "Восстановить полную резервную копию?", "Vratiti potpunu sigurnosnu kopiju?", "Да се обнови целосната резервна копија?"],
    ["Sicherung konnte nicht exportiert werden.", "Could not export the backup.", "无法导出备份。", "No se pudo exportar la copia.", "बैकअप निर्यात नहीं हो सका।", "Não foi possível exportar a cópia.", "バックアップを出力できませんでした。", "Impossible d’exporter la sauvegarde.", "백업을 내보낼 수 없습니다.", "Не удалось экспортировать резервную копию.", "Izvoz sigurnosne kopije nije uspio.", "Резервната копија не можеше да се извезе."],
    ["Sicherung konnte nicht importiert werden.", "Could not import the backup.", "无法导入备份。", "No se pudo importar la copia.", "बैकअप आयात नहीं हो सका।", "Não foi possível importar a cópia.", "バックアップを読み込めませんでした。", "Impossible d’importer la sauvegarde.", "백업을 가져올 수 없습니다.", "Не удалось импортировать резервную копию.", "Uvoz sigurnosne kopije nije uspio.", "Резервната копија не можеше да се увезе."],
    ["Spielstand konnte nicht geprüft oder gespeichert werden.", "Could not verify or save the game.", "无法验证或保存游戏进度。", "No se pudo verificar o guardar la partida.", "खेल की जाँच या सहेजना संभव नहीं हुआ।", "Não foi possível verificar ou guardar o jogo.", "セーブデータの確認または保存に失敗しました。", "Impossible de vérifier ou d’enregistrer la partie.", "게임을 확인하거나 저장할 수 없습니다.", "Не удалось проверить или сохранить игру.", "Nije bilo moguće provjeriti ili spremiti igru.", "Играта не можеше да се провери или зачува."],
    ["Für P2 auswählen", "Select for P2", "为玩家2选择", "Elegir para J2", "खिलाड़ी 2 के लिए चुनें", "Selecionar para J2", "P2 に選択", "Choisir pour J2", "P2용으로 선택", "Выбрать для P2", "Odaberi za P2", "Избери за P2"],
    ["Aktiver Charakter P2", "Active P2 character", "玩家2当前角色", "Personaje activo de J2", "खिलाड़ी 2 का सक्रिय पात्र", "Personagem ativa de J2", "P2 の使用キャラクター", "Personnage actif de J2", "P2 활성 캐릭터", "Активный персонаж P2", "Aktivni lik P2", "Активен лик на P2"],
    ["{player} gewinnt", "{player} wins", "{player} 获胜", "{player} gana", "{player} जीता", "{player} vence", "{player} の勝ち", "{player} gagne", "{player} 승리", "{player} побеждает", "{player} pobjeđuje", "{player} победува"]
  );
  rows.push(
    ["Vibration ausgeschaltet", "Vibration disabled", "振动已关闭", "Vibración desactivada", "कंपन बंद है", "Vibração desativada", "振動はオフです", "Vibration désactivée", "진동 꺼짐", "Вибрация выключена", "Vibracija je isključena", "Вибрацијата е исклучена"],
    ["Test angefordert – bitte prüfen, ob das Gerät vibriert.", "Test requested. Check whether the device vibrates.", "已请求测试。请检查设备是否振动。", "Prueba solicitada. Comprueba si vibra el dispositivo.", "परीक्षण शुरू हुआ। जाँचें कि उपकरण कंपन करता है।", "Teste pedido. Verifica se o dispositivo vibra.", "テストを開始しました。端末が振動するか確認してください。", "Test demandé. Vérifiez si l’appareil vibre.", "테스트를 요청했습니다. 기기가 진동하는지 확인하세요.", "Тест запущен. Проверьте, вибрирует ли устройство.", "Test je pokrenut. Provjeri vibrira li uređaj.", "Тестот е побаран. Провери дали уредот вибрира."],
    ["Browser hat Vibration nicht bestätigt.", "Browser did not confirm vibration.", "浏览器未确认振动。", "El navegador no confirmó la vibración.", "ब्राउज़र ने कंपन की पुष्टि नहीं की।", "O navegador não confirmou a vibração.", "ブラウザーは振動を確認しませんでした。", "Le navigateur n’a pas confirmé la vibration.", "브라우저가 진동을 확인하지 않았습니다.", "Браузер не подтвердил вибрацию.", "Preglednik nije potvrdio vibraciju.", "Прелистувачот не ја потврди вибрацијата."],
    ["P1 Siege", "P1 wins", "玩家1胜场", "Victorias de J1", "खिलाड़ी 1 की जीत", "Vitórias de J1", "P1 の勝利数", "Victoires de J1", "P1 승리 횟수", "Победы P1", "Pobjede P1", "Победи на P1"],
    ["P2 Siege", "P2 wins", "玩家2胜场", "Victorias de J2", "खिलाड़ी 2 की जीत", "Vitórias de J2", "P2 の勝利数", "Victoires de J2", "P2 승리 횟수", "Победы P2", "Pobjede P2", "Победи на P2"],
    ["Unentschieden", "Draw", "平局", "Empate", "बराबरी", "Empate", "引き分け", "Égalité", "무승부", "Ничья", "Neriješeno", "Нерешено"],
    ["Bestpunktzahl", "Best score", "最高分", "Mejor puntuación", "सर्वश्रेष्ठ स्कोर", "Melhor pontuação", "最高スコア", "Meilleur score", "최고 점수", "Лучший результат", "Najbolji rezultat", "Најдобар резултат"],
    ["Warnung: Zufällige Drehungen können Schwindel verursachen.", "Warning: random rotations may cause dizziness.", "警告：随机旋转可能引起头晕。", "Aviso: los giros aleatorios pueden causar mareo.", "चेतावनी: बेतरतीब घुमाव चक्कर पैदा कर सकते हैं।", "Aviso: rotações aleatórias podem causar tonturas.", "警告：ランダムな回転でめまいが起きる場合があります。", "Attention : les rotations aléatoires peuvent provoquer des vertiges.", "경고: 무작위 회전은 어지럼증을 유발할 수 있습니다.", "Предупреждение: случайные повороты могут вызвать головокружение.", "Upozorenje: nasumične rotacije mogu izazvati vrtoglavicu.", "Предупредување: случајните вртења може да предизвикаат вртоглавица."],
    ["Spiegeln beim Zeichnen", "Mirror drawing", "镜像绘制", "Dibujo simétrico", "प्रतिबिंबित चित्रण", "Desenho espelhado", "左右反転描画", "Dessin en miroir", "대칭으로 그리기", "Зеркальное рисование", "Zrcalno crtanje", "Цртање со огледало"],
    ["Farbe ersetzen", "Replace colour", "替换颜色", "Sustituir color", "रंग बदलें", "Substituir cor", "色を置換", "Remplacer la couleur", "색상 바꾸기", "Заменить цвет", "Zamijeni boju", "Замени боја"],
    ["Ersetzen", "Replace", "替换", "Sustituir", "बदलें", "Substituir", "置換", "Remplacer", "바꾸기", "Заменить", "Zamijeni", "Замени"],
    ["Vibration testen", "Test vibration", "测试振动", "Probar vibración", "कंपन जाँचें", "Testar vibração", "振動テスト", "Tester la vibration", "진동 테스트", "Проверить вибрацию", "Isprobaj vibraciju", "Провери вибрација"],
    ["Kreis", "Circle", "圆形", "Círculo", "वृत्त", "Círculo", "円", "Cercle", "원", "Круг", "Krug", "Круг"],
    ["Ellipse", "Ellipse", "椭圆", "Elipse", "दीर्घवृत्त", "Elipse", "楕円", "Ellipse", "타원", "Эллипс", "Elipsa", "Елипса"],
    ["Dreieck", "Triangle", "三角形", "Triángulo", "त्रिभुज", "Triângulo", "三角形", "Triangle", "삼각형", "Треугольник", "Trokut", "Триаголник"],
    ["Spielstand-Prüfung fehlgeschlagen. Einstellungen und eigene Designs bleiben erhalten; Fortschrittsdaten konnten nicht verifiziert werden. Ein gültiges Backup kann sie wiederherstellen.", "Save integrity check failed. Settings and custom designs are kept. A valid backup can restore unverified progress.", "存档校验失败。设置和自定义设计已保留。可用有效备份恢复未验证的进度。", "Error al verificar la partida. Se conservan los ajustes y diseños. Una copia válida puede recuperar el progreso.", "सेव की जाँच विफल रही। सेटिंग और अपने डिज़ाइन सुरक्षित हैं। सही बैकअप से प्रगति बहाल हो सकती है।", "Falhou a verificação. As definições e os designs mantêm-se. Uma cópia válida pode recuperar o progresso.", "セーブの検証に失敗しました。設定と自作デザインは保持されます。有効なバックアップから進行状況を復元できます。", "Vérification impossible. Les paramètres et créations sont conservés. Une sauvegarde valide peut restaurer la progression.", "저장 확인에 실패했습니다. 설정과 디자인은 유지됩니다. 올바른 백업으로 진행 상황을 복원할 수 있습니다.", "Проверка сохранения не удалась. Настройки и дизайны сохранены. Исправная копия может восстановить прогресс.", "Provjera nije uspjela. Postavke i dizajni su sačuvani. Valjana kopija može obnoviti napredak.", "Проверката не успеа. Поставките и дизајните се зачувани. Важечка копија може да го обнови напредокот."],
    ["Startgeschwindigkeit", "Starting speed", "初始速度", "Velocidad inicial", "शुरुआती गति", "Velocidade inicial", "初期速度", "Vitesse initiale", "시작 속도", "Начальная скорость", "Početna brzina", "Почетна брзина"],
    ["Geschwindigkeit ändern", "Change speed", "更改速度", "Cambiar velocidad", "गति बदलें", "Alterar velocidade", "速度を変更", "Modifier la vitesse", "속도 변경", "Изменить скорость", "Promijeni brzinu", "Промени брзина"],
    ["Die neue Geschwindigkeit beträgt ", "The new speed is ", "新速度为 ", "La nueva velocidad es ", "नई गति है ", "A nova velocidade é ", "新しい速度：", "La nouvelle vitesse est de ", "새 속도: ", "Новая скорость: ", "Nova brzina je ", "Новата брзина е "],
    ["Spielmodus", "Game mode", "游戏模式", "Modo de juego", "खेल मोड", "Modo de jogo", "ゲームモード", "Mode de jeu", "게임 모드", "Режим игры", "Način igre", "Режим на игра"],
    ["Spieler", "Player", "玩家", "Jugador", "खिलाड़ी", "Jogador", "プレイヤー", "Joueur", "플레이어", "Игрок", "Igrač", "Играч"],
    ["Hauptmenü-Charakter", "Main menu character", "主菜单角色", "Personaje del menú principal", "मुख्य मेनू का पात्र", "Personagem do menu principal", "メインメニューのキャラクター", "Personnage du menu principal", "메인 메뉴 캐릭터", "Персонаж главного меню", "Lik glavnog izbornika", "Лик од главното мени"],
    ["Bitte drehe dein Gerät ins Querformat.", "Please rotate your device to landscape.", "请将设备旋转为横屏。", "Gira el dispositivo en horizontal.", "उपकरण को आड़ा घुमाएँ।", "Roda o dispositivo na horizontal.", "端末を横向きにしてください。", "Tournez l’appareil en mode paysage.", "기기를 가로로 돌려 주세요.", "Поверните устройство горизонтально.", "Okreni uređaj vodoravno.", "Свртете го уредот хоризонтално."],
    ["Bestenliste: ", "Leaderboard: ", "排行榜：", "Clasificación: ", "लीडरबोर्ड: ", "Classificação: ", "ランキング：", "Classement : ", "순위표: ", "Таблица лидеров: ", "Ljestvica: ", "Ранг-листа: "],
    ["Alle", "All", "全部", "Todo", "सभी", "Todos", "すべて", "Tous", "모두", "Все", "Sve", "Сите"],
    ["Noch keine Rekorde.", "No records yet.", "暂无记录。", "Aún no hay récords.", "अभी कोई रिकॉर्ड नहीं है।", "Ainda não existem recordes.", "記録はまだありません。", "Aucun record pour l’instant.", "아직 기록이 없습니다.", "Рекордов пока нет.", "Još nema rekorda.", "Сè уште нема рекорди."],
    ["Punkte", "Score", "得分", "Puntuación", "स्कोर", "Pontuação", "スコア", "Score", "점수", "Очки", "Bodovi", "Поени"],
    ["Joystick", "Joystick", "摇杆", "Palanca virtual", "जॉयस्टिक", "Comando virtual", "ジョイスティック", "Joystick", "조이스틱", "Джойстик", "Upravljačka palica", "Џојстик"]
  );
  rows.push(
    [
      "Suche nach Updates …",
      "Checking for updates …",
      "正在检查更新…",
      "Buscando actualizaciones…",
      "अपडेट खोजे जा रहे हैं…",
      "A procurar atualizações…",
      "更新を確認中…",
      "Recherche de mises à jour…",
      "업데이트 확인 중…",
      "Проверка обновлений…",
      "Traženje ažuriranja…",
      "Се проверува за ажурирања…"
    ],
    [
      "Update wird installiert …",
      "Installing the update …",
      "正在安装更新…",
      "Instalando la actualización…",
      "अपडेट इंस्टॉल हो रहा है…",
      "A instalar a atualização…",
      "更新をインストール中…",
      "Installation de la mise à jour…",
      "업데이트 설치 중…",
      "Установка обновления…",
      "Instaliranje ažuriranja…",
      "Се инсталира ажурирањето…"
    ],
    [
      "Update abgebrochen.",
      "Update cancelled.",
      "已取消更新。",
      "Actualización cancelada.",
      "अपडेट रद्द कर दिया गया।",
      "Atualização cancelada.",
      "更新をキャンセルしました。",
      "Mise à jour annulée.",
      "업데이트가 취소되었습니다.",
      "Обновление отменено.",
      "Ažuriranje je otkazano.",
      "Ажурирањето е откажано."
    ],
    [
      "Ton und Vibration",
      "Sound and vibration",
      "声音和振动",
      "Sonido y vibración",
      "ध्वनि और कंपन",
      "Som e vibração",
      "音と振動",
      "Son et vibrations",
      "소리 및 진동",
      "Звук и вибрация",
      "Zvuk i vibracija",
      "Звук и вибрации"
    ],
    [
      "Darstellung",
      "Display",
      "显示",
      "Pantalla",
      "प्रदर्शन",
      "Ecrã",
      "表示",
      "Affichage",
      "화면",
      "Отображение",
      "Prikaz",
      "Приказ"
    ],
    [
      "Spielregeln",
      "Game rules",
      "游戏规则",
      "Reglas del juego",
      "खेल के नियम",
      "Regras do jogo",
      "ゲームルール",
      "Règles du jeu",
      "게임 규칙",
      "Правила игры",
      "Pravila igre",
      "Правила на играта"
    ],
    [
      "Daten und Sicherungen",
      "Data and backups",
      "数据和备份",
      "Datos y copias de seguridad",
      "डेटा और बैकअप",
      "Dados e cópias de segurança",
      "データとバックアップ",
      "Données et sauvegardes",
      "데이터 및 백업",
      "Данные и резервные копии",
      "Podaci i sigurnosne kopije",
      "Податоци и резервни копии"
    ]
  );
  rows.push([
    'Charaktere', 'Characters', '角色', 'Personajes', 'पात्र', 'Personagens',
    'キャラクター', 'Personnages', '캐릭터', 'Персонажи', 'Likovi', 'Ликови'
  ]);
  const catalog = Object.fromEntries(
    rows.map(([de, en, zh, es, hi, pt, ja, fr, ko, ru, southSlavic, mk]) => [
      de,
      [en, zh, es, hi, pt, ja, de, fr, ko, ru, southSlavic, southSlavic, southSlavic, mk, en]
    ])
  );
  const languages = [
    ['en-GB', '🇬🇧 English (UK)'],
    ['zh', '🇨🇳 简体中文'],
    ['es', '🇪🇸 Español'],
    ['hi', '🇮🇳 हिन्दी'],
    ['pt', '🇧🇷 Português'],
    ['ja', '🇯🇵 日本語'],
    ['de', '🇩🇪 Deutsch'],
    ['fr', '🇫🇷 Français'],
    ['ko', '🇰🇷 한국어'],
    ['ru', '🇷🇺 Русский'],
    ['hr', '🇭🇷 Hrvatski'],
    ['sr', '🇷🇸 Srpski'],
    ['bs', '🇧🇦 Bosanski'],
    ['mk', '🇲🇰 Македонски'],
    ['en-US', '🇺🇸 English (US)']
  ];
  const languageOrder = [0, 14, ...Array.from({ length: 13 }, (_, i) => i + 1)];

  // Shared preferences and migration from Pixel Rush
  const languageKey = 'miniArcade.language';
  const noticeKey = 'pixelRush.contentNotice.v1';
  const noticeSeenKey = 'miniArcade.contentNoticeSeen';
  const memory = new Map();

  function read(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      const value = localStorage.getItem(key);
      if (value !== null) return value;
    } catch {}
    try {
      return sessionStorage.getItem(key) ?? memory.get(key);
    } catch {
      return memory.get(key);
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, value);
      memory.delete(key);
      return;
    } catch {}
    memory.set(key, value);
    try {
      sessionStorage.setItem(key, value);
    } catch {}
  }
  function browserLanguage() {
    const code = navigator.language.toLowerCase();
    const exact = languages.findIndex(([lang]) => lang.toLowerCase() === code);
    if (exact !== -1) return exact;
    const prefix = code.split('-')[0];
    return Math.max(
      0,
      languages.findIndex(([lang]) => lang.split('-')[0] === prefix)
    );
  }
  function selectedLanguage() {
    const token = read(languageKey);
    if (typeof token === 'string' && /^(?:[0-9]|1[0-4])$/.test(token)) return Number(token);
    try {
      const legacy = JSON.parse(read('pixelRush') ?? 'null');
      if (legacy?.chosen === true && Number.isInteger(legacy.lang) && languages[legacy.lang]) {
        write(languageKey, String(legacy.lang));
        return legacy.lang;
      }
    } catch {}
    return null;
  }
  let activeLanguage = selectedLanguage() ?? browserLanguage();
  function updateLanguage() {
    activeLanguage = selectedLanguage() ?? browserLanguage();
    document.documentElement.lang = languages[activeLanguage][0];
  }
  const germanOptionNames = {
    circle: 'Kreis',
    square: 'Quadrat',
    triangle: 'Dreieck',
    diamond: 'Raute',
    star: 'Stern',
    hexagon: 'Sechseck',
    none: 'Keines',
    smile: 'Lächeln',
    grin: 'Grinsen',
    eyes: 'Augen',
    plain: 'Einfarbig',
    grid: 'Raster',
    dots: 'Punkte',
    diagonal: 'Diagonal',
    left: 'Links',
    right: 'Rechts',
    max: 'Maximum',
    joy: 'Joystick',
    pad: 'Pfeile'
  };
  function translate(key) {
    if (activeLanguage === 6 && Object.hasOwn(germanOptionNames, key))
      return germanOptionNames[key];
    const row = catalog[key];
    let value = row?.[activeLanguage] ?? row?.[0] ?? key;
    if (activeLanguage === 14) value = value.replace(/\b([Cc])olour(s?)\b/g, '$1olor$2');
    return value;
  }
  function setLanguage(index) {
    if (!Number.isInteger(index) || !languages[index]) return;
    write(languageKey, String(index));
    updateLanguage();
    window.dispatchEvent(new Event('arcadelanguagechange'));
  }
  function action(label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = translate(label);
    button.onclick = onClick;
    return button;
  }

  function ignoreRepeatedOpeningClick(container, openingClick) {
    if (!(openingClick?.detail > 0)) return;
    const { clientX, clientY, timeStamp } = openingClick;
    const repeatWindow = 500;
    // A repeated tap on the same spot can hit a control in the new view.
    function blockRepeat(event) {
      if (event.detail > 0 && event.timeStamp - timeStamp < repeatWindow &&
          Math.hypot(event.clientX - clientX, event.clientY - clientY) <= 24) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    container.addEventListener('click', blockRepeat, true);
    setTimeout(() => container.removeEventListener('click', blockRepeat, true), repeatWindow);
  }

  // Language and content dialogs
  function modal(id, title, canClose) {
    const dialog = document.createElement('dialog');
    dialog.id = id;
    dialog.className = 'arcadePreferenceDialog';
    const heading = document.createElement('h2');
    heading.id = id + 'Title';
    heading.textContent = title;
    dialog.setAttribute('aria-labelledby', heading.id);
    dialog.append(heading);
    if (!canClose) dialog.addEventListener('cancel', (event) => event.preventDefault());
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    return dialog;
  }
  function confirmRoundReplacement(startNewRound) {
    if (document.querySelector('#replaceRoundDialog')) return;
    const dialog = modal('replaceRoundDialog', translate('Pausierte Runde ersetzen?'), true);
    const actions = document.createElement('div');
    const back = action('Zurück', () => dialog.close());
    back.autofocus = true;
    actions.append(back, action('Neue Runde', () => dialog.close('replace')));
    dialog.append(actions);
    dialog.addEventListener('close', () => {
      if (dialog.returnValue === 'replace') startNewRound();
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  }
  function chooseLanguage(first = false, openingClick) {
    if (document.querySelector('#localeDialog')) return;
    const dialog = modal('localeDialog', translate('Sprache auswählen'), !first);
    ignoreRepeatedOpeningClick(dialog, openingClick);
    const choices = document.createElement('div');
    choices.className = 'arcadeLanguageChoices';
    for (const index of languageOrder) {
      const button = action(languages[index][1], () => {
        setLanguage(index);
        dialog.close();
        if (first && read(noticeSeenKey) !== 'yes' && !contentAccepted()) showContent();
      });
      button.lang = languages[index][0];
      button.dataset.language = index;
      choices.append(button);
    }
    dialog.append(choices);
    if (!first) dialog.append(action('Schliessen', () => dialog.close()));
    document.body.append(dialog);
    dialog.showModal();
  }
  function contentAccepted() {
    return read(noticeKey) === 'accepted';
  }
  function showContent() {
    if (document.querySelector('#contentNoticeDialog')) return Promise.resolve(false);
    return new Promise((resolve) => {
      write(noticeSeenKey, 'yes');
      const [title, body, acceptText] = notices[activeLanguage] ?? notices[0];
      const dialog = modal('contentNoticeDialog', title, true);
      const description = document.createElement('p');
      description.textContent = body;
      dialog.append(description);
      let accepted = contentAccepted();
      if (!accepted) {
        const label = document.createElement('label');
        const check = document.createElement('input');
        check.type = 'checkbox';
        label.append(check, document.createTextNode(acceptText));
        const accept = action('Weiter', () => {
          if (!check.checked) return;
          write(noticeKey, 'accepted');
          accepted = true;
          dialog.close();
        });
        accept.id = 'acceptContentNotice';
        accept.disabled = true;
        check.onchange = () => {
          accept.disabled = !check.checked;
        };
        dialog.append(label, accept);
      }
      const close = action(accepted ? 'Schliessen' : 'Später', () => dialog.close());
      close.id = 'closeContentNotice';
      dialog.append(close);
      dialog.addEventListener('close', () => resolve(accepted), { once: true });
      document.body.append(dialog);
      dialog.showModal();
    });
  }
  const restoreJournal = '_miniArcadeRestoreJournal';
  function putStored(key, value) {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }
  function restoreEntries(entries, onRollbackFailure) {
    if (localStorage.getItem(restoreJournal) !== null) throw Error('Restore recovery pending');
    const changed = [...entries].filter(([key, value]) => localStorage.getItem(key) !== value);
    if (!changed.length) return;
    const before = changed.map(([key]) => [key, localStorage.getItem(key)]);
    // If the original cannot be journaled within the storage budget, keep it intact.
    localStorage.setItem(restoreJournal, JSON.stringify(before));
    try {
      changed.sort((a, b) => Number(a[1] !== null) - Number(b[1] !== null));
      for (const [key, value] of changed) putStored(key, value);
      localStorage.removeItem(restoreJournal);
    } catch (error) {
      try {
        for (const [key] of before) localStorage.removeItem(key);
        for (const [key, value] of before) putStored(key, value);
        localStorage.removeItem(restoreJournal);
      } catch {
        onRollbackFailure?.(before);
      }
      throw error;
    }
  }
  // Shared portable backup primitives; each game retains its existing data format and validators.
  function backupChecksum(text) {
    let a = 2166136261, b = 0x9e3779b9;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      a = Math.imul(a ^ code, 16777619);
      b = Math.imul(b ^ code, 2246822519);
      b ^= b >>> 13;
    }
    return (a >>> 0).toString(16) + ':' + (b >>> 0).toString(16);
  }
  function downloadBackup(data, filename) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    let link;
    try {
      link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
    } finally {
      link?.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }
  async function readBackup(file, maxBytes, sizeError = 'Size') {
    if (!file || file.size > maxBytes) throw Error(sizeError);
    return JSON.parse(await file.text());
  }
  function collectBackupEntries(localKey, sessionKey = localKey, sortLocal = false) {
    const names = Object.keys(localStorage).filter(localKey);
    if (sortLocal) names.sort();
    const entries = new Map(names.map(key => [key, localStorage.getItem(key)]));
    for (const key of Object.keys(sessionStorage).filter(sessionKey)) {
      if (!entries.has(key)) entries.set(key, sessionStorage.getItem(key));
    }
    return entries;
  }
  function withRestoreLock(action) {
    return navigator.locks ? navigator.locks.request('miniArcade.restore', action) : action();
  }
  function clearSessionEntries(keys, predicate, ignoreErrors = false) {
    for (const key of keys) {
      if (!predicate(key)) continue;
      try { sessionStorage.removeItem(key); }
      catch (error) { if (!ignoreErrors) throw error; }
    }
  }
  window.arcadeBackup = Object.freeze({
    checksum: backupChecksum, download: downloadBackup, read: readBackup,
    collect: collectBackupEntries, withRestoreLock, clearSessionEntries, restoreEntries
  });

  function recoverRestore() {
    const raw = localStorage.getItem(restoreJournal);
    if (raw === null) return false;
    const before = JSON.parse(raw);
    if (!Array.isArray(before) || !before.every(entry => Array.isArray(entry) && entry.length === 2 &&
        typeof entry[0] === 'string' && entry[0] !== restoreJournal &&
        (typeof entry[1] === 'string' || entry[1] === null))) throw Error('Invalid restore journal');
    for (const [key] of before) localStorage.removeItem(key);
    for (const [key, value] of before) putStored(key, value);
    localStorage.removeItem(restoreJournal);
    return true;
  }
  try {
    if (localStorage.getItem(restoreJournal) !== null) {
      if (navigator.locks) navigator.locks.request('miniArcade.restore', () => {
        if (recoverRestore()) location.reload();
      }).catch(() => {});
      else recoverRestore();
    }
  } catch {}
  window.addEventListener('storage', (event) => {
    if (event.key === languageKey || event.key === null) {
      updateLanguage();
      window.dispatchEvent(new Event('arcadelanguagechange'));
    }
  });
  window.addEventListener('pageshow', () => {
    const previous = activeLanguage;
    updateLanguage();
    if (previous !== activeLanguage) window.dispatchEvent(new Event('arcadelanguagechange'));
  });
  updateLanguage();
  const skills = {
    safeZone: ['Safe Zone', 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0 M12 8v8m-4-4h8', 'Erzeugt kurz eine sichere Zone um dich.', 'Creates a brief safe zone around you.', '在你周围短暂创建安全区。', 'Crea una zona segura breve a tu alrededor.', 'अपने आसपास थोड़ी देर के लिए सुरक्षित क्षेत्र बनाएं।', 'Cria uma zona segura temporária à tua volta.', '自分の周囲に短時間の安全地帯を作る。', 'Crée brièvement une zone sûre autour de toi.', '주변에 잠시 안전 구역을 만듭니다.', 'Ненадолго создаёт вокруг тебя безопасную зону.', 'Nakratko stvara sigurnu zonu oko tebe.', 'Накратко создава безбедна зона околу тебе.'],
    swapEnemy: ['Swap', 'M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4', 'Tauscht deinen Platz mit einem zufälligen Gegner.', 'Swaps your position with a random opponent.', '与随机对手交换位置。', 'Intercambia tu posición con un rival al azar.', 'किसी यादृच्छिक विरोधी से अपनी जगह बदलें।', 'Troca a tua posição com um adversário aleatório.', 'ランダムな敵と位置を入れ替える。', 'Échange ta position avec un adversaire choisi au hasard.', '무작위 상대와 위치를 바꿉니다.', 'Меняет тебя местами со случайным соперником.', 'Zamijeni položaj s nasumičnim protivnikom.', 'Замени место со случаен противник.'],
    jump: ['Jump', 'M4 18c2-8 8-12 16-12m-5-2 5 2-2 5M4 21h7', 'Springt in deine Bewegungsrichtung.', 'Jumps in your direction of movement.', '沿移动方向跳跃。', 'Salta en tu dirección de movimiento.', 'अपनी गति की दिशा में छलांग लगाएं।', 'Salta na direção em que te moves.', '移動方向へジャンプする。', 'Saute dans la direction de ton déplacement.', '이동 방향으로 점프합니다.', 'Прыгает в направлении твоего движения.', 'Skoči u smjeru kretanja.', 'Скокни во насоката на движење.'],
    freeze: ['Shadow Freeze', 'M8 5v14m8-14v14M3 5h2m14 14h2', 'Hält deine eigenen Schatten kurz an.', 'Briefly stops your own shadows.', '短暂冻结你自己的影子。', 'Detiene brevemente tus propias sombras.', 'अपने सायों को थोड़ी देर रोकें।', 'Para brevemente as tuas próprias sombras.', '自分の影を短時間止める。', 'Arrête brièvement tes propres ombres.', '자신의 그림자를 잠시 멈춥니다.', 'Ненадолго останавливает твои тени.', 'Nakratko zaustavlja tvoje sjene.', 'Накратко ги запира твоите сенки.'],
    erase: ['Shadow Erase', 'm3 15 9-10a2 2 0 0 1 3 0l6 5-9 10H8zm5-5 7 7m-3 3h9', 'Entfernt einmal pro Runde bis zu fünf eigene Schatten.', 'Removes up to five of your shadows once per round.', '每局可移除最多五个自己的影子。', 'Elimina hasta cinco sombras propias una vez por ronda.', 'हर राउंड में एक बार अपने पाँच तक साये मिटाएं।', 'Remove até cinco sombras tuas uma vez por ronda.', 'ラウンドごとに一度、自分の影を最大5つ消す。', 'Efface jusqu’à cinq de tes ombres une fois par manche.', '라운드당 한 번 자신의 그림자를 최대 다섯 개 지웁니다.', 'Один раз за раунд удаляет до пяти твоих теней.', 'Jednom po rundi uklanja do pet tvojih sjena.', 'Еднаш во рунда отстранува до пет твои сенки.'],
    reverse: ['Shadow Reverse', 'M4 12a8 8 0 1 1 2 5m-2-5V6m0 6h6m2-4v4l3 2', 'Lässt deine eigenen Schatten kurz rückwärts laufen.', 'Briefly makes your own shadows move backwards.', '让你自己的影子短暂倒退。', 'Hace retroceder brevemente tus propias sombras.', 'अपने सायों को थोड़ी देर पीछे चलाएं।', 'Faz as tuas sombras recuarem por instantes.', '自分の影を短時間逆再生する。', 'Fait brièvement reculer tes propres ombres.', '자신의 그림자를 잠시 뒤로 움직입니다.', 'Ненадолго заставляет твои тени двигаться назад.', 'Tvoje sjene nakratko idu unatrag.', 'Твоите сенки накратко се движат наназад.'],
    reveal: ['Reveal', 'M2 12s3-5 10-5 10 5 10 5-3 5-10 5-10-5-10-5Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0', 'Erweitert kurz deinen Sichtbereich.', 'Briefly expands your field of view.', '短暂扩大你的视野。', 'Amplía brevemente tu campo de visión.', 'थोड़ी देर के लिए अपना दृश्य क्षेत्र बढ़ाएं।', 'Amplia brevemente o teu campo de visão.', '短時間だけ視界を広げる。', 'Élargit brièvement ton champ de vision.', '시야를 잠시 넓힙니다.', 'Ненадолго расширяет поле зрения.', 'Nakratko proširuje vidno polje.', 'Накратко го проширува видното поле.'],
    focus: ['Focus', 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4m-7-8 2 2 4-4', 'Entfernt einmal pro Runde die bereits erschienenen Hindernisse.', 'Clears obstacles already on the board once per round.', '每局可清除一次已出现的障碍。', 'Elimina los obstáculos que ya han aparecido una vez por ronda.', 'हर राउंड में एक बार दिख चुकी बाधाएं हटाएं।', 'Remove os obstáculos já presentes uma vez por ronda.', 'ラウンドごとに一度、すでに現れた障害物を消す。', 'Retire les obstacles déjà apparus une fois par manche.', '라운드당 한 번 이미 나타난 장애물을 없앱니다.', 'Один раз за раунд убирает уже появившиеся препятствия.', 'Jednom po rundi uklanja već postavljene prepreke.', 'Еднаш во рунда ги отстранува појавените пречки.'],
    confusion: ['Confusion', 'M4 18c6 0 5-12 13-12h3m-4-3 4 3-4 3M4 6c6 0 5 12 13 12h3m-4-3 4 3-4 3', 'Schickt harmlose Täuschungshindernisse zum Gegner.', 'Sends harmless decoys to your opponent.', '向对手发送无害的假障碍。', 'Envía señuelos inofensivos al rival.', 'विरोधी को हानिरहित नकली बाधाएं भेजें।', 'Envia obstáculos falsos inofensivos ao adversário.', '相手に無害な偽の障害物を送る。', 'Envoie des leurres inoffensifs à ton adversaire.', '상대에게 무해한 가짜 장애물을 보냅니다.', 'Отправляет сопернику безвредные ложные препятствия.', 'Šalje bezopasne lažne prepreke protivniku.', 'Испраќа безопасни лажни пречки до противникот.'],
    pull: ['Pull', 'm3 7 5 5-5 5m18-10-5 5 5 5m-11-5h4', 'Zieht deinen Mitspieler zu deiner Position.', 'Pulls your teammate to your position.', '把队友拉到你的位置。', 'Atrae a tu compañero hacia tu posición.', 'अपने साथी को अपनी जगह पर खींचें।', 'Puxa o teu colega para a tua posição.', '仲間を自分の位置に引き寄せる。', 'Tire ton coéquipier vers ta position.', '팀원을 자신의 위치로 끌어옵니다.', 'Притягивает напарника к тебе.', 'Privlači suigrača na tvoj položaj.', 'Го привлекува соиграчот кон твојата позиција.'],
    shield: ['Schild', 'M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6z', 'Blockiert die nächste Kollision.', 'Blocks the next collision.', '挡住下一次碰撞。', 'Bloquea la siguiente colisión.', 'अगली टक्कर रोकें।', 'Bloqueia a próxima colisão.', '次の衝突を防ぐ。', 'Bloque la prochaine collision.', '다음 충돌을 막습니다.', 'Блокирует следующее столкновение.', 'Blokira sljedeći sudar.', 'Го блокира следниот судир.'],
    pixelFreeze: ['Freeze', 'M12 2v20M3 7l18 10M3 17 21 7m-12-2 3 3 3-3m-6 14 3-3 3 3', 'Hält dein Spielfeld kurz an.', 'Briefly freezes your board.', '短暂冻结你的棋盘。', 'Congela brevemente tu tablero.', 'अपने खेल क्षेत्र को थोड़ी देर रोकें।', 'Congela brevemente o teu tabuleiro.', '自分の盤面を短時間止める。', 'Fige brièvement ton plateau.', '자신의 보드를 잠시 멈춥니다.', 'Ненадолго замораживает твоё поле.', 'Nakratko zaustavlja tvoje polje.', 'Накратко го замрзнува твоето поле.']
  };

  function skillIcon(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({
      viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true'
    })) svg.setAttribute(key, value);
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', skills[id][1]);
    svg.append(path);
    svg.classList.add('skill-icon');
    return svg;
  }

  function skillChoice(node, id, showName = true) {
    node.classList.add('skill-choice');
    node.replaceChildren();
    if (!skills[id]) {
      node.hidden = true;
      return;
    }
    node.hidden = false;
    const [name, , de, en, zh, es, hi, pt, ja, fr, ko, ru, southSlavic, mk] = skills[id];
    const description = [en, zh, es, hi, pt, ja, de, fr, ko, ru, southSlavic, southSlavic, southSlavic, mk, en][activeLanguage];
    const copy = document.createElement('span');
    if (showName) {
      const label = document.createElement('strong');
      label.textContent = translate(name);
      copy.append(label);
    }
    const detail = document.createElement('span');
    detail.textContent = description;
    copy.append(detail);
    node.append(skillIcon(id), copy);
  }

  function describeSkillSelect(select, aliases = {}) {
    const description = document.createElement('div');
    description.id = select.id + '-description';
    select.setAttribute('aria-describedby', description.id);
    select.closest('label').after(description);
    const refresh = () => skillChoice(description, aliases[select.value] ?? select.value, false);
    select.addEventListener('change', refresh);
    refresh();
  }

  function updateSkillControl(button, id, { disabled, remaining = 0, used = false, armed = false }) {
    if (button.dataset.skill !== id) {
      button.dataset.skill = id;
      button.classList.add('skill-action');
      button.replaceChildren(skillIcon(id));
    }
    if (button.disabled !== disabled) button.disabled = disabled;
    const state = armed ? 'armed' : used ? 'used' : remaining > 0 ? 'cooldown' : '';
    if (button.dataset.skillState !== state) button.dataset.skillState = state;
    const label = translate(skills[id][0]) + (armed ? ' · ✓' : used ? ' · —' : remaining > 0 ? ' · ' + Math.ceil(remaining) + ' s' : '');
    if (button.title !== label) {
      button.title = label;
      button.setAttribute('aria-label', label);
    }
  }

  // Shared numeric and input utilities. Keep the original coercion and bounds semantics.
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function finiteInRange(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
    return Number.isFinite(value) && value >= min && value <= max;
  }
  function integerInRange(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
    return Number.isSafeInteger(value) && value >= min && value <= max;
  }
  function isHexColor(value) {
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  }
  function gridPointer(event, canvas, size) {
    const r = canvas.getBoundingClientRect();
    return [
      clamp(Math.floor(((event.clientX - r.left) / r.width) * size), 0, size - 1),
      clamp(Math.floor(((event.clientY - r.top) / r.height) * size), 0, size - 1)
    ];
  }
  window.arcadeUtils = Object.freeze({ clamp, finiteInRange, integerInRange, isHexColor, gridPointer });

  // Shared platform primitives; game-specific audio envelopes and controls remain local.
  function createAudioContext() {
    return new (window.AudioContext || window.webkitAudioContext)();
  }
  function resumeAudio(context) {
    context.resume().catch(() => {});
  }
  function vibrate(duration, enabled = true, scale = 100) {
    if (!enabled || scale === 0) return false;
    try {
      return navigator.vibrate?.(Math.round(duration * scale / 100)) === true;
    } catch {
      return false;
    }
  }
  function isEditingKey(event) {
    return ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target?.tagName);
  }
  function normalizeKey(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }
  window.arcadePlatform = Object.freeze({
    createAudioContext, resumeAudio, vibrate, isEditingKey, normalizeKey
  });

  // Shared local leaderboard and statistics calculations. Storage remains game-specific.
  function sum(entries, value = x => x) {
    return entries.reduce((total, entry) => total + value(entry), 0);
  }
  function best(entries, value = x => x) {
    return entries.reduce((maximum, entry) => Math.max(maximum, value(entry)), 0);
  }
  function top(entries, value, limit = 10) {
    return entries.slice().sort((a, b) => value(b) - value(a)).slice(0, limit);
  }
  function count(entries, predicate) {
    return entries.reduce((total, entry) => total + (predicate(entry) ? 1 : 0), 0);
  }
  function average(total, rounds, fallback = '-') {
    return Number.isFinite(rounds) && rounds > 0 && Number.isFinite(total) && total >= 0
      ? Math.round(total / rounds) : fallback;
  }
  function duration(seconds) {
    return Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds) : 0;
  }
  window.arcadeStats = Object.freeze({ sum, best, top, count, average, duration });

  window.arcadeUi = Object.freeze({
    translate,
    skillChoice,
    describeSkillSelect,
    updateSkillControl,
    restoreEntries,
    selectedLanguage,
    ignoreRepeatedOpeningClick,
    confirmRoundReplacement,
    chooseLanguage,
    contentAccepted,
    showContent,
    language: () => activeLanguage,
    contentTitle: () => notices[activeLanguage][0]
  });
})();
