(() => {
  'use strict';
  const panel = document.getElementById('onlineLobby');
  if (!panel) return;
  const create = panel.querySelector('[data-create]');
  const createFriend = panel.querySelector('[data-create-friend]');
  const resumeFriend = panel.querySelector('[data-resume-friend]');
  const searchPublic = panel.querySelector('[data-search-public]');
  const backPublic = panel.querySelector('[data-back-public]');
  const refreshPublic = panel.querySelector('[data-refresh-public]');
  const publicLobbies = panel.querySelector('[data-public-lobbies]');
  const lobbyTitle = panel.querySelector('#onlineLobbyTitle');
  const setupTitle = lobbyTitle.textContent;
  const peerTitle = 'Online-Direktverbindung';
  const lobbyBody = panel.querySelector('.lobby-body');
  const fillFriend = panel.querySelector('[data-fill-friend]');
  const fillStatus = panel.querySelector('[data-fill-status]');
  const createInvite = panel.querySelector('[data-create-invite]');
  const copyInvite = panel.querySelector('[data-copy-invite]');
  const inviteStatus = panel.querySelector('[data-invite-status]');
  const lobbyRules = panel.querySelector('[data-lobby-rules]');
  const lobbyGame = panel.querySelector('[data-lobby-game]');
  const lobbyMode = panel.querySelector('[data-lobby-mode]');
  const lobbyCustom = panel.querySelector('[data-lobby-custom]');
  const lobbyCustomList = panel.querySelector('[data-lobby-custom-list]');
  const lobbyHostOptions = panel.querySelector('[data-lobby-host-options]');
  const lobbySlots = panel.querySelector('[data-lobby-slots]');
  const readyToggle = panel.querySelector('[data-ready-toggle]');
  const readyStatus = panel.querySelector('[data-ready-status]');
  const startFriend = panel.querySelector('[data-start-friend]');
  const startStatus = panel.querySelector('[data-start-status]');
  const profiles = Object.fromEntries(['pixel', 'arena', 'shadow', 'trust'].map(game => {
    const prefix = game + '-profile';
    return [game, {
      section: field(prefix),
      form: field(prefix + '-form'),
      save: field(prefix + '-save'),
      feedback: field(prefix + '-status'),
      saved: null,
    }];
  }));
  const editRules = panel.querySelector('[data-edit-rules]');
  const saveRules = panel.querySelector('[data-save-rules]');
  const cancelRules = panel.querySelector('[data-cancel-rules]');
  const rulesStatus = panel.querySelector('[data-rules-status]');
  const link = panel.querySelector('[data-link]');
  const status = panel.querySelector('[data-status]');
  const launcher = document.getElementById('openOnlineLobby');
  const peerLauncher = document.getElementById('openPeerLobby');
  const join = panel.querySelector('[data-join]');
  const joinForm = join.querySelector('form');
  const inviteField = joinForm.querySelector('input');
  const peerSettings = panel.querySelector('[data-peer-settings]');
  const peerOptions = panel.querySelector('[data-peer-options]');
  const movement = panel.querySelector('[data-controls]');
  const gameSelect = panel.querySelector('[data-game]');
  const settings = panel.querySelectorAll('[data-settings]');

  function showSettings() {
    for (const group of settings) group.hidden = group.dataset.settings !== gameSelect.value;
  }
  gameSelect.addEventListener('change', showSettings);
  showSettings();
  function showLobby(network = 'server') {
    panel.dataset.network = network;
    lobbyTitle.textContent = network === 'peer' ? peerTitle : setupTitle;
    resumeFriend.hidden = network === 'peer' || !savedFriendLobby;
    if (!panel.open) panel.showModal();
    lobbyBody.scrollTop = 0;
  }
  launcher.addEventListener('click', () => showLobby('server'));
  peerLauncher.addEventListener('click', () => showLobby('peer'));
  let authorityStop, authorityClient, friendLobby, rtc, enrollment, resumeTransport, generation=0, match, frame;
  let lobbyState, rulesRevision = null, lobbyWritePending = false, lobbyWrite = 0;
  let publicSearchRequest = 0;
  const start=panel.querySelector('[data-start]'), mode=panel.querySelector('[data-mode]'), view=panel.querySelector('[data-view]');
  let pixelMovement;
  function drawMatchView(s) {
    const renderer = s.game === 'trust' ? window.TrustView : s.game === 'shadow' ? window.ShadowView : s.game === 'arena' ? window.ArenaView : window.PixelView;
    const svg = renderer === window.PixelView
      ? renderer?.render(s, view.firstElementChild, pixelMovement?.lane)
      : renderer?.render(s, view.firstElementChild, !!authorityClient && (renderer === window.ArenaView || playable));
    if (!svg || !view.ownerDocument) view.textContent = renderer?.summary(s) || '';
    else if (svg !== view.firstElementChild) view.replaceChildren(svg);
  }
  function stopMatch(){movement.hidden=true;controls(false);clearInterval(frame);frame=null;match?.dispose();match=null;if(start)start.disabled=true;if(view)view.textContent='';}
  function setupMatch(){if(match||!start||!window.ArcadeMatch)return;
    match=ArcadeMatch.create({host:role==='host',send:raw=>{if(channel)send({type:'match',raw});else rtc.send(raw);},onUnlock:()=>{if(guestPalette)guestPalette.disabled=false;if(guestSkill)guestSkill.disabled=false;if(guestShadow)guestShadow.disabled=false;if(guestTrust)guestTrust.disabled=false;},onStartTimeout:()=>{if(state==='paired'){start.disabled=false;status.textContent='Start fehlgeschlagen – erneut versuchen';}},onLock:()=>{if(guestPalette)guestPalette.disabled=true;if(guestSkill)guestSkill.disabled=true;if(guestShadow)guestShadow.disabled=true;if(guestTrust)guestTrust.disabled=true;},onStart:()=>{let last=performance.now();frame=setInterval(()=>{const now=performance.now();match?.tick((now-last)/1000);last=now;},50);},onSnapshot:s=>{
      movement.hidden=false;
      if(guestPalette)guestPalette.disabled=true;if(guestSkill)guestSkill.disabled=true;if(guestShadow)guestShadow.disabled=true;if(guestTrust)guestTrust.disabled=true;
      arena=s.game==="arena"||s.game==="shadow"||s.game==="trust";
      controls(!s.ended && !(s.count>0) && !(s.rotationLeft>0) && !!(arena?s.players:s.boards)?.[role==='host'?0:1]?.alive);
      const own=s.boards?.[role==='host'?0:1];if(skillButton){skillButton.hidden=!own?.skill||own.skill==='none';skillButton.disabled=!playable||!own||own.armed||own.cooldown>0;skillButton.textContent=(own?.skill==='shield'?'Shield':'Freeze')+(own?.armed?' ✓':own?.cooldown>0?' '+Math.ceil(own.cooldown)+' s':'');}
      if(s.game==="arena"){const i=role=== "host"?0:1,a=s.abilities[i],cd=Math.max(0,a.readyAt-s.clock);if(skillButton){skillButton.hidden=a.skill==="none";skillButton.disabled=!playable||cd>0;skillButton.textContent=a.skill+(cd?" "+Math.ceil(cd)+" s":"");}if(pullButton){pullButton.hidden=s.type!=="coop";pullButton.disabled=!playable||s.pullReady[i]>s.clock;}}
      if(s.game==="shadow"){const p=s.players[role=== "host"?0:1],cd=Math.max(0,p.readyAt-s.clock);if(skillButton){skillButton.hidden=p.skill==="none";skillButton.disabled=!playable||cd>0;skillButton.textContent=p.skill+(cd>1e6?" ✓":cd?" "+Math.ceil(cd)+" s":"");}if(pullButton)pullButton.hidden=true;}
      if(s.game==="trust"){const i=role==="host"?0:1,p=s.players[i],cd=Math.max(0,p.readyAt-s.clock);if(skillButton){skillButton.hidden=false;skillButton.disabled=!playable||p.used||cd>0||(p.skill==="focus"&&!s.boards[i].length);skillButton.textContent=p.skill+(p.used?" ✓":cd?" "+Math.ceil(cd)+" s":"");}if(pullButton)pullButton.hidden=true;}
      if(s.ended){clearInterval(frame);frame=null;if(state==='detached'){create.disabled=false;link.hidden=copyInvite.hidden=inviteStatus.hidden=true;join.hidden=false;status.textContent='Partie beendet – Mitspieler getrennt';}}
      drawMatchView(s);
    }});start.disabled=role!=='host';
  }
  const guestPalette=panel.querySelector("[data-guest-vision]");
  guestPalette?.addEventListener("change",()=>{if(role==='guest'&&state==='paired')match?.preference(guestPalette.value);});
  const guestTrust=panel.querySelector("[data-guest-trust-skill]");
  guestTrust?.addEventListener("change",()=>{if(role==="guest"&&state==="paired")match?.trustPreference(guestTrust.value);});
  const guestShadow=panel.querySelector('[data-guest-shadow-skill]');
  guestShadow?.addEventListener('change',()=>{if(role==='guest'&&state==='paired')match?.shadowPreference(guestShadow.value);});
  const guestSkill=panel.querySelector('[data-guest-arena-skill]');
  guestSkill?.addEventListener('change',()=>{if(role==='guest'&&state==='paired')match?.arenaPreference(guestSkill.value);});
  const skillButton=panel.querySelector('[data-skill]');
  let playable=false, arena=false, held=new Set(), movementTimer=null;
  const pullButton=panel.querySelector("[data-pull]");
  function input(kind,fields={}){if(authorityClient){authorityClient.input({kind,...fields}).catch(()=>controls(false));return;}if(kind==='direction')match?.direction(fields.x,fields.y);else if(kind==='move')match?.move(fields.direction);else if(kind==='skill')match?.skill();else if(kind==='pull')match?.pull();}
  function direction(){
    if(!arena||!playable)return;
    const x=Number(held.has('right'))-Number(held.has('left'));
    const y=Number(held.has('down'))-Number(held.has('up'));
    window.TrustView?.moveLocally(view.firstElementChild,x,y);
    input('direction',{x,y});
  }
  function hold(k,on){if(!arena||!playable)return;if(on)held.add(k);else held.delete(k);direction();if(held.size&&!movementTimer)movementTimer=setInterval(direction,80);if(!held.size){clearInterval(movementTimer);movementTimer=null;}}
  pullButton?.addEventListener("click",()=>{if(playable&&!pullButton.disabled)input("pull");});
  function controls(enabled){
    playable=enabled;
    if(!enabled){
      if(pixelMovement)window.PixelView?.showLocalLane(view.firstElementChild,pixelMovement.confirmed);
      pixelMovement=null;
      held.clear();
      clearInterval(movementTimer);
      movementTimer=null;
      window.TrustView?.stopLocalMovement(view.firstElementChild);
    }
    for(const k of ["up","down"]){const b=panel.querySelector(`[data-${k}]`);if(b){b.hidden=!arena;b.disabled=!enabled;}}
    if(pullButton&&!enabled)pullButton.disabled=true;
    if(skillButton&&!enabled)skillButton.disabled=true;
    for(const d of [-1,1]){const b=panel.querySelector(d===-1?'[data-left]':'[data-right]');if(b)b.disabled=!enabled;}
  }
  function move(d) {
    if (arena || !playable) return;
    const prediction = pixelMovement;
    if (!prediction) {
      if (authorityClient || state === 'paired' || state === 'detached') input('move', {direction:d});
      return;
    }
    prediction.lane = Math.max(0, Math.min(6, prediction.lane + (prediction.reverse ? -d : d)));
    window.PixelView?.showLocalLane(view.firstElementChild, prediction.lane);
    prediction.pending++;
    authorityClient.input({kind:'move', direction:d}).then(accepted => {
      if (!accepted && pixelMovement === prediction) {
        prediction.lane = prediction.confirmed;
        window.PixelView?.showLocalLane(view.firstElementChild, prediction.lane);
      }
    }).catch(() => {
      if (pixelMovement === prediction) controls(false);
    }).finally(() => {
      prediction.pending--;
      prediction.settledAt = performance.now();
    });
  }
  controls(false);
  skillButton?.addEventListener('click',()=>{if(playable&&!skillButton.disabled&&(authorityClient||state==='paired'||state==='detached'))input('skill');});
  function arenaNumber(key,min,max,fallback){const n=Number(panel.querySelector(`[data-arena-${key}]`)?.value);return Number.isInteger(n)&&n>=min&&n<=max?n:fallback;}
  if(start){start.addEventListener('click',()=>{if(!match||start.disabled||role!=='host'||state!=='paired')return;if(panel.querySelector("[data-game]")?.value==="trust"){const type=panel.querySelector("[data-trust-type]").value;start.disabled=true;match.requestStart({game:"trust",type,variant:panel.querySelector("[data-trust-variant]").value,difficulty:Number(panel.querySelector("[data-trust-difficulty]").value),custom:!!panel.querySelector("[data-trust-custom]")?.checked,speed:panel.querySelector("[data-trust-custom]")?.checked?Math.max(80,Math.min(200,Number(panel.querySelector("[data-trust-speed]")?.value)||130)):130,frequency:panel.querySelector("[data-trust-frequency]")?.value||"Mittel",fake:panel.querySelector("[data-trust-fake]")?.checked??true,reverse:panel.querySelector("[data-trust-reverse]")?.checked??true,swap:panel.querySelector("[data-trust-swap]")?.checked??true,illusion:panel.querySelector("[data-trust-illusion]")?.checked??true,skills:[0,1].map(i=>type==="coop"?"focus":panel.querySelector(`[data-trust-skill${i}]`).value)});return;}if(panel.querySelector("[data-game]")?.value==="shadow"){start.disabled=true;match.requestStart({game:"shadow",type:panel.querySelector("[data-shadow-type]").value,variant:panel.querySelector("[data-shadow-variant]").value,difficulty:Number(panel.querySelector("[data-shadow-difficulty]").value),custom:!!panel.querySelector("[data-shadow-custom]")?.checked,delay:panel.querySelector("[data-shadow-custom]")?.checked?Number(panel.querySelector("[data-shadow-delay]").value):10,shadowCount:panel.querySelector("[data-shadow-custom]")?.checked?Number(panel.querySelector("[data-shadow-count]").value):3,obstacles:!!panel.querySelector("[data-shadow-obstacles]")?.checked,laser:!!panel.querySelector("[data-shadow-laser]")?.checked,zones:!!panel.querySelector("[data-shadow-zones]")?.checked,skills:[0,1].map(i=>panel.querySelector(`[data-shadow-skill${i}]`).value)});return;}if(panel.querySelector("[data-game]")?.value==="arena"){const type=panel.querySelector("[data-arena-type]").value,variant=panel.querySelector("[data-arena-variant]").value;const skills=[0,1].map(i=>panel.querySelector(`[data-arena-skill${i}]`)?.value||["safeZone","jump"][i]);if(variant==="Endless"&&skills.includes("swapEnemy")){status.textContent="Swap ist in Endless nicht verfügbar";return;}start.disabled=true;match.requestStart({type,variant,difficulty:Number(panel.querySelector("[data-arena-difficulty]")?.value||0),...(panel.querySelector("[data-arena-custom]")?.checked?{size:arenaNumber("size",6,24,12),bots:arenaNumber("bots",1,30,7),speed:arenaNumber("speed",80,200,130),warning:panel.querySelector("[data-arena-warning]")?.checked??true}:{}),skills});return;}start.disabled=true;const difficulty=panel.querySelector("[data-difficulty]")?.value||"0";const skills=[0,1].map(i=>panel.querySelector(`[data-skill${i}]`)?.value||"none");match.requestStart((mode.value.includes(":")?mode.value+":"+difficulty:mode.value+":normal:"+difficulty)+":"+skills.join(":")+":"+[0,1].map(i=>panel.querySelector(`[data-vision${i}]`)?.value||"0").join(":"),"#55e5e5");});
  for (const d of [-1, 1]) {
    const button = panel.querySelector(d === -1 ? '[data-left]' : '[data-right]');
    button.addEventListener('touchstart', event => {
      if (!pixelMovement || !event.cancelable) return;
      event.preventDefault();
      if (event.touches.length === 1) move(d);
    }, {passive:false});
    button.addEventListener('click', () => move(d));
  }
    for(const k of ['left','right','up','down']){const b=panel.querySelector(`[data-${k}]`);if(!b?.setPointerCapture)continue;b.addEventListener('pointerdown',e=>{if(arena){e.preventDefault();b.setPointerCapture?.(e.pointerId);hold(k,true);}});for(const event of ['pointerup','pointercancel','lostpointercapture'])b?.addEventListener(event,()=>hold(k,false));}
    const keyDir=k=>({a:'left',d:'right',w:'up',s:'down',arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down'})[k.toLowerCase()];
    document.addEventListener?.('keyup',e=>{const k=keyDir(e.key);if(k)hold(k,false);});
    window.addEventListener('blur',()=>{held.clear();direction();clearInterval(movementTimer);movementTimer=null;});
    document.addEventListener?.('keydown',e=>{if(!playable||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.isContentEditable||['INPUT','TEXTAREA','SELECT','BUTTON'].includes(e.target?.tagName))return;if(arena){const k=keyDir(e.key);if(k){e.preventDefault();hold(k,true);}return;}const k=e.key.toLowerCase();const d=['arrowleft','a'].includes(k)?-1:['arrowright','d'].includes(k)?1:0;if(d){e.preventDefault();move(d);}});}

  let channel, token, role, guest, hostId, state, timer;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
  function render(value) {
    state = value;

    if(guestPalette&&(!match||value!=='paired'))guestPalette.disabled=role!=='guest'||value!=='paired';
    if(guestTrust&&(!match||value!=="paired"))guestTrust.disabled=role!=="guest"||value!=="paired";
    if(guestShadow&&(!match||value!=='paired'))guestShadow.disabled=role!=='guest'||value!=='paired';
    if(guestSkill&&(!match||value!=='paired'))guestSkill.disabled=role!=='guest'||value!=='paired';
    if(value==='paired')setupMatch();else stopMatch();
    status.textContent = value === 'paired' ? 'Lobby: 2/2 Spieler' : value === 'waiting' ? 'Lobby: 1/2 Spieler' : value === 'full' ? 'Lobby voll' : 'Verbinde …';
  }
  function detachHost(){if(role!=='host'||!match?.isActive())return false;match.disconnect();state='detached';status.textContent='Mitspieler getrennt – Partie läuft weiter';create.disabled=true;return true;}
  function send(message) { channel?.postMessage({...message, from:id}); }
  function hideProfiles() {
    for (const {section, feedback} of Object.values(profiles)) {
      section.hidden = feedback.hidden = true;
    }
  }

  function close() {
    authorityStop?.(); authorityStop=null; authorityClient?.disconnect().catch(()=>{}); authorityClient=null; stopMatch(); resumeTransport?.close(); resumeTransport=null; enrollment?.close(); enrollment=null; generation++; rtc?.close(); rtc=null;
    friendLobby = null;
    if (rulesRevision !== null && lobbyState) applyRulesToForm(lobbyState);
    lobbyState = null;
    lobbyWritePending = readyToggle.disabled = saveRules.disabled = cancelRules.disabled = false;
    finishRulesEdit();
    editRules.hidden = rulesStatus.hidden = fillFriend.hidden = fillStatus.hidden = true;
    createFriend.disabled = createInvite.disabled = false;
    resumeFriend.hidden = true;
    resetPublicSearch();
    lobbyRules.hidden = createInvite.hidden = copyInvite.hidden = inviteStatus.hidden = link.hidden = true;
    lobbySlots.hidden = readyToggle.hidden = readyStatus.hidden = startFriend.hidden = startStatus.hidden = true;
    startFriend.disabled = true;
    hideProfiles();
    for (const profile of Object.values(profiles)) {
      profile.section.open = profile.save.disabled = false;
      profile.saved = null;
    }
    lobbySlots.replaceChildren();
    lobbyCustom.open = lobbyHostOptions.open = false;
    lobbyHostOptions.hidden = true;
    link.value = '';
    clearInterval(timer); timer=null;
    if (channel) { send({type:'leave'}); channel.close(); channel = null; }
    guest = null; hostId = null;
  }
  async function beginResume(host){
    const current=generation;
    try{
      const transport=await ArcadeRTC.resumeSignal({host,key:enrollment.key,room:token,onAccepted:attempt=>{
        if(current!==generation)return;
        resumeTransport?.close();resumeTransport=null;
        let paired=false, attached=false;const incoming=[];
        ArcadeRTC.connect({token,host,attempt,onState:(value,error)=>{
          if(current!==generation)return;
          if(value==='paired'){paired=true;attach();}
          if(value==='closed'){generation++;rtc=null;match?.disconnect();state='detached';if(!host)controls(false);status.textContent='Verbindung getrennt';if(match?.isActive()&&enrollment?.key)beginResume(host);}
          if(value==='error')status.textContent=error||'Wiederverbindung fehlgeschlagen';
        },onMessage:raw=>{if(current===generation){if(attached)match?.receive(raw);else incoming.push(raw);}}}).then(c=>{if(current!==generation){c.close();return;}rtc=c;attach();}).catch(e=>{if(current===generation)status.textContent=String(e);});
        function attach(){if(attached||!paired||!rtc||current!==generation)return;attached=true;state='paired';status.textContent='Lobby: 2/2 Spieler';match?.reconnect();for(const raw of incoming.splice(0))match?.receive(raw);}
      },onError:e=>{if(current===generation)status.textContent=String(e);}});
      if(current!==generation)transport.close();else resumeTransport=transport;
    }catch(e){if(current===generation)status.textContent=String(e);}
  }
  function open(room, host) {
    showLobby('peer');
    close(); token = room; role = host ? 'host' : 'guest';
    join.hidden = true;
    peerSettings.hidden = false;
    create.disabled = false;
    peerOptions.open = true;
    if (!new URL(location.href).searchParams.has('localLobby')) {
      const current= generation;
      const enrollmentQueue=[];
      enrollment=ArcadeRTC.resumeEnrollment?.({host,room:token,send:raw=>{if(rtc)rtc.send(raw);else enrollmentQueue.push(raw);}});
      create.disabled=true; render(host?'waiting':'connecting');
      if(host){link.value=ArcadeOnline.invitation(location.href,token);link.hidden=copyInvite.hidden=false;}
      ArcadeRTC.connect({token,host,onState:(value,error)=>{if(current!==generation)return; if(value==='paired'){render('paired');if(rtc)enrollment?.start();} else {if(value==='closed'&&match?.isActive()&&enrollment?.key){if(host)detachHost();else{match.disconnect();controls(false);state='detached';status.textContent='Verbindung getrennt – Wiederverbindung …';}generation++;rtc=null;beginResume(host);return;}if(value==='closed'&&detachHost()){generation++;rtc=null;return;}if(value==='error'&&match?.isActive()){status.textContent=error||'Verbindungsfehler';return;}render('connecting');status.textContent=error||'Verbindung getrennt';if(value==='closed'){generation++;rtc=null;create.disabled=false;link.hidden=copyInvite.hidden=inviteStatus.hidden=true;join.hidden=false;}}},onMessage:raw=>{if(current!==generation)return;let m;try{m=JSON.parse(raw);}catch{}if(typeof m?.type==='string'&&m.type.startsWith('resume-enroll-')){enrollment?.receive(raw).catch(()=>{});return;}match?.receive(raw);}}).then(c=>{if(current===generation){rtc=c;for(const raw of enrollmentQueue.splice(0))rtc.send(raw);if(state==='paired')enrollment?.start();}else c.close();}).catch(e=>{if(current===generation)status.textContent=String(e);});
      return;
    }
    channel = new BroadcastChannel('mini-arcade-lobby-v1:' + token);
    create.disabled = true;
    render(host ? 'waiting' : 'connecting');
    if (host) { link.value = ArcadeOnline.invitation(location.href, token); link.hidden = copyInvite.hidden = false; }
    const current=generation;
    channel.onmessage = ({data:m}) => {
      if(current!==generation)return;
      if (!m || typeof m.from !== 'string' || m.from === id) return;
      if(m.type==='match'){if(state==='paired'&&(role==='guest'?m.from===hostId:m.from===guest))match?.receive(m.raw);return;}
      if (role === 'host') {
        if (m.type === 'join') {
          if(state==='detached'){send({type:'state',to:m.from,value:'full'});return;}
          if (!guest || guest === m.from) { guest = m.from; render('paired'); send({type:'state',to:guest,value:'paired'}); }
          else send({type:'state',to:m.from,value:'full'});
        } else if (m.type === 'leave' && m.from === guest) { guest = null; if(!detachHost())render('waiting'); }
      } else if (m.type === 'state' && m.to === id && ['paired','full'].includes(m.value)) {
        if(hostId && m.from!==hostId)return; hostId=m.from; render(m.value); clearInterval(timer); timer=null;
      } else if (m.type === 'leave' && m.from===hostId && state === 'paired') { render('connecting'); }
    };
    if (!host) { send({type:'join'}); timer = setInterval(() => send({type:'join'}), 500); }
  }
  create.addEventListener('click', () => open(ArcadeOnline.parse(ArcadeOnline.invitation(location.href)), true));
  window.addEventListener('pagehide', close);
  panel.addEventListener('close', () => {
    close();
    create.disabled = false;
    link.hidden = movement.hidden = true;
    link.value = inviteField.value = '';
    join.hidden = false;
    join.open = peerOptions.open = false;
    peerSettings.hidden = false;
    status.textContent = '';
  });

  const trustedOrigins = window.AuthorityConfig?.trustedOrigins || Object.freeze([]);
  const authority = window.AuthorityClient;
  let savedFriendLobby = authority?.restoreFriendLobby({trustedOrigins});
  const customRules = {
    arena: {
      size: {label: 'Arenagrösse'},
      bots: {label: 'Bots'},
      speed: {label: 'Tempo'},
      warning: {label: 'Vorwarnung'},
    },
    shadow: {
      delay: {label: 'Schattenverzögerung', unit: ' s'},
      shadowCount: {label: 'Schattenanzahl', input: 'count'},
      obstacles: {label: 'Hindernisse'},
      laser: {label: 'Laser'},
      zones: {label: 'Gefahrenzonen'},
    },
    trust: {
      speed: {label: 'Tempo'},
      frequency: {label: 'Häufigkeit', text: true},
      fake: {label: 'Täuschungen'},
      reverse: {label: 'Umkehr'},
      swap: {label: 'Farbwechsel'},
      illusion: {label: 'Täuschungseffekt'},
    },
  };
  function field(name) {
    return panel.querySelector(`[data-${name}]`);
  }

  function selectedRules() {
    const game = gameSelect.value;
    if (game === 'pixel') {
      const [mode, variant = 'normal'] = field('mode').value.split(':');
      return {mode, variant, difficulty: Number(field('difficulty').value), rules: null};
    }
    const mode = field(game + '-type').value;
    const variant = field(game + '-variant').value;
    const difficulty = Number(field(game + '-difficulty').value);
    const rules = field(game + '-custom').checked ? Object.fromEntries(
      Object.entries(customRules[game]).map(([key, {input = key, text}]) => {
        const control = field(game + '-' + input);
        if (control.type === 'checkbox') return [key, control.checked];
        return [key, text ? control.value : Number(control.value)];
      })
    ) : null;
    return {mode, variant, difficulty, rules};
  }

  function validRuleFields(game, rules) {
    return !rules || [...panel.querySelectorAll(`[data-settings="${game}"] input[type="number"]`)]
      .every(input => input.reportValidity());
  }

  function finishRulesEdit() {
    if (rulesRevision !== null) peerSettings.hidden = true;
    rulesRevision = null;
    peerSettings.removeAttribute('data-editing-rules');
    saveRules.hidden = cancelRules.hidden = true;
  }

  function showFriendLobby(lobby) {
    lobbyState = lobby;
    if (lobby.status !== 'waiting') finishRulesEdit();
    const labels = {normal: 'Classic', reverse: 'Umkehrmodus', time30: '30 s',
      time60: '60 s', time120: '120 s', rotation: 'Random Rotation'};
    const {variant, difficulty, rules} = lobby.settings;
    const gameName = [...gameSelect.options].find(option => option.value === lobby.game)?.textContent;
    const modeName = lobby.mode === 'coop' ? 'CO-OP' : 'VERSUS';
    if (lobbyGame.textContent !== gameName) lobbyGame.textContent = gameName;
    const summary = [modeName, labels[variant] ?? variant, `Schwierigkeit ${difficulty + 1}`].join(' · ');
    if (lobbyMode.textContent !== summary) lobbyMode.textContent = summary;
    lobbyCustom.hidden = !rules;
    const ruleEntries = Object.entries(rules ?? {}).flatMap(([key, value]) => {
      const {label = key, unit = ''} = customRules[lobby.game]?.[key] ?? {};
      return [label, typeof value === 'boolean' ? (value ? 'an' : 'aus') : value + unit];
    });
    const ruleNodes = [...lobbyCustomList.children];
    if (ruleNodes.length !== ruleEntries.length || ruleEntries.some((text, i) => text !== ruleNodes[i].textContent)) {
      lobbyCustomList.replaceChildren(...ruleEntries.map((text, index) => {
        const entry = document.createElement(index % 2 ? 'dd' : 'dt');
        entry.textContent = text;
        return entry;
      }));
    }
    lobbyRules.hidden = false;
    const title = lobby.visibility === 'public' ? 'Öffentliche Lobby' : 'Freundeslobby';
    const filling = lobby.filling && lobby.players.length < lobby.maxPlayers ? ' · Öffentliche Suche läuft' : '';
    const message = `${title} · ${lobby.players.length}/${lobby.maxPlayers} Spieler${filling}`;
    if (status.textContent !== message) status.textContent = message;
    const slots = [...lobby.players].sort((a, b) => a.slot - b.slot).map(player => {
      const role = player.id === lobby.hostId ? 'Host' : `Spieler ${player.slot + 1}`;
      return {
        name: role + (player.id === lobby.viewerId ? ' (du)' : ''),
        state: !player.connected ? 'Getrennt' : player.ready ? 'Bereit' : 'Nicht bereit',
        ready: player.connected && player.ready,
      };
    });
    const displayed = [...lobbySlots.children];
    if (slots.length !== displayed.length || slots.some(({name, state}, i) =>
      name !== displayed[i].firstElementChild.textContent || state !== displayed[i].lastElementChild.textContent
    )) {
      lobbySlots.replaceChildren(...slots.map(({name, state, ready}) => {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        const label = document.createElement('small');
        title.textContent = name;
        label.textContent = state;
        item.toggleAttribute('data-ready', ready);
        item.append(title, label);
        return item;
      }));
    }
    lobbySlots.hidden = slots.length === 0;
    const own = lobby.players.find(player => player.id === lobby.viewerId);
    const controlsHidden = !own || lobby.status !== 'waiting' || rulesRevision !== null;
    for (const [game, {section}] of Object.entries(profiles)) {
      section.hidden = controlsHidden || lobby.game !== game;
    }
    profiles.trust.section.hidden ||= lobby.mode !== 'versus';
    if (!profiles.pixel.section.hidden) {
      const {skill = 'none', vision = 0, color = own.slot ? '#f6c65b' : '#55e5e5'} = lobby.preferences;
      const profile = JSON.stringify([skill, vision, color]);
      if (profile !== profiles.pixel.saved) {
        field('pixel-profile-skill').value = skill;
        field('pixel-profile-vision').value = String(vision);
        profiles.pixel.saved = profile;
      }
    }
    if (!profiles.arena.section.hidden) {
      const select = field('arena-profile-skill');
      const endless = lobby.settings.variant === 'Endless';
      select.options.namedItem('arena-swap')?.toggleAttribute('disabled', endless);
      let skill = lobby.preferences.skill ?? (own.slot === 1 ? 'jump' : own.slot === 0 ? 'safeZone' : 'none');
      if (endless && skill === 'swapEnemy') skill = 'none';
      if (skill !== profiles.arena.saved || (endless && select.value === 'swapEnemy')) select.value = skill;
      profiles.arena.saved = skill;
    }
    if (!profiles.shadow.section.hidden) {
      const skill = lobby.preferences.skill ?? 'none';
      if (skill !== profiles.shadow.saved) field('shadow-profile-skill').value = skill;
      profiles.shadow.saved = skill;
    }
    if (!profiles.trust.section.hidden) {
      const skill = lobby.preferences.skill ?? 'focus';
      if (skill !== profiles.trust.saved) field('trust-profile-skill').value = skill;
      profiles.trust.saved = skill;
    }
    readyToggle.hidden = controlsHidden;
    const ready = String(!!own?.ready);
    if (readyToggle.getAttribute('aria-pressed') !== ready) readyToggle.setAttribute('aria-pressed', ready);
    const hostWaiting = lobby.viewerId === lobby.hostId && lobby.status === 'waiting';
    createInvite.hidden = !hostWaiting || lobby.visibility === 'public';
    editRules.hidden = createInvite.hidden || lobby.filling || rulesRevision !== null;
    fillFriend.hidden = !hostWaiting || lobby.visibility === 'public' || rulesRevision !== null
      || (!lobby.filling && lobby.players.length >= lobby.maxPlayers);
    lobbyHostOptions.hidden = editRules.hidden && fillFriend.hidden;
    const fillLabel = lobby.filling ? 'Öffentliche Suche abbrechen' : 'Freie Plätze öffentlich auffüllen';
    if (fillFriend.textContent !== fillLabel) fillFriend.textContent = fillLabel;
    const early = isEarlyStart(lobby);
    const startLabel = early ? `Start (${lobby.players.length})` : 'Starten';
    if (startFriend.textContent !== startLabel) {
      startFriend.textContent = startLabel;
      if (early) startFriend.setAttribute('aria-label', `Mit ${lobby.players.length} Spielern starten`);
      else startFriend.removeAttribute('aria-label');
    }
    fillFriend.disabled = lobbyWritePending;
    startFriend.hidden = !hostWaiting || rulesRevision !== null;
    startFriend.disabled = lobbyWritePending || !canStartFriend(lobby);
  }

  function isEarlyStart(lobby) {
    return lobby.filling && lobby.players.length < lobby.maxPlayers;
  }

  function canStartFriend(lobby) {
    return !!lobby && lobby.viewerId === lobby.hostId && lobby.status === 'waiting'
      && lobby.players.length >= lobby.minPlayers && lobby.players.length <= lobby.maxPlayers
      && lobby.players.every(player => player.connected && player.ready);
  }

  function showOrAttachFriendLobby(member, lobby, current) {
    if (lobby.status !== 'started' || !lobby.matchId) {
      showFriendLobby(lobby);
      return false;
    }
    const matchClient = member.match(lobby.matchId);
    authorityStop?.();
    finishRulesEdit();
    lobbyRules.hidden = lobbySlots.hidden = readyToggle.hidden = readyStatus.hidden = editRules.hidden = rulesStatus.hidden = true;
    lobbyHostOptions.hidden = true;
    createInvite.hidden = copyInvite.hidden = inviteStatus.hidden = link.hidden = startFriend.hidden = startStatus.hidden = fillFriend.hidden = fillStatus.hidden = true;
    hideProfiles();
    link.value = '';
    watchAuthorityMatch(matchClient, current);
    return true;
  }

  function endAuthoritySession(message) {
    if (friendLobby && friendLobby === savedFriendLobby) {
      friendLobby.forgetForResume();
      savedFriendLobby = null;
    }
    close();
    join.hidden = peerSettings.hidden = false;
    resumeFriend.hidden = !savedFriendLobby;
    status.textContent = message;
  }

  function watchFriendLobby(member, current, initial) {
    friendLobby = member;
    let timer;
    async function poll() {
      const request = lobbyWrite;
      try {
        const lobby = await member.snapshot();
        if (current !== generation) return;
        if (request === lobbyWrite && !lobbyWritePending) {
          readyToggle.disabled = false;
          if (showOrAttachFriendLobby(member, lobby, current)) return;
        }
      } catch (error) {
        if (current !== generation) return;
        if (request === lobbyWrite && !lobbyWritePending) {
          if (error.status === 401) {
            endAuthoritySession(lobbyState?.visibility === 'public' ? 'Öffentliche Lobby nicht mehr verfügbar' : 'Freundeslobby nicht mehr verfügbar');
            return;
          }
          startFriend.disabled = readyToggle.disabled = true;
          status.textContent = lobbyState?.visibility === 'public'
            ? 'Verbindung zur öffentlichen Lobby unterbrochen – Wiederverbindung …'
            : 'Verbindung zur Freundeslobby unterbrochen – Wiederverbindung …';
        }
      }
      if (current === generation) timer = setTimeout(poll, 1500);
    }
    authorityStop = () => clearTimeout(timer);
    if (initial) {
      if (!showOrAttachFriendLobby(member, initial, current)) timer = setTimeout(poll, 1500);
    } else poll();
  }

  readyToggle.addEventListener('click', async () => {
    if (!friendLobby || !lobbyState || lobbyWritePending || lobbyState.status !== 'waiting') return;
    const own = lobbyState.players.find(player => player.id === lobbyState.viewerId);
    if (!own) return;
    const current = generation;
    lobbyWrite++;
    lobbyWritePending = readyToggle.disabled = true;
    readyStatus.hidden = true;
    try {
      const lobby = await friendLobby.setReady(!own.ready, lobbyState.settingsRevision);
      if (current === generation) showFriendLobby(lobby);
    } catch (error) {
      if (current !== generation) return;
      readyStatus.textContent = error.status === 409
        ? 'Lobby-Stand geändert. Bitte erneut versuchen.'
        : 'Ready-Status konnte nicht bestätigt werden';
      readyStatus.hidden = false;
    } finally {
      if (current === generation) {
        lobbyWrite++;
        lobbyWritePending = readyToggle.disabled = false;
        startFriend.disabled = startFriend.hidden || !canStartFriend(lobbyState);
      }
    }
  });

  startFriend.addEventListener('click', async () => {
    if (!friendLobby || startFriend.disabled || lobbyWritePending || rulesRevision !== null || !canStartFriend(lobbyState)) return;
    const current = generation;
    const member = friendLobby;
    lobbyWrite++;
    lobbyWritePending = startFriend.disabled = true;
    startStatus.hidden = true;
    try {
      const expectedPlayers = isEarlyStart(lobbyState) ? lobbyState.players.length : undefined;
      const lobby = await member.start(lobbyState.settingsRevision, expectedPlayers);
      if (current === generation) showOrAttachFriendLobby(member, lobby, current);
    } catch (error) {
      if (current !== generation) return;
      startStatus.textContent = error.status === 422
        ? 'Die Spielsimulation unterstützt diese Spieleranzahl noch nicht.'
        : error.status === 409 ? 'Die Lobby ist noch nicht startbereit.' : 'Die Partie konnte nicht gestartet werden.';
      startStatus.hidden = false;
    } finally {
      if (current === generation) {
        lobbyWrite++;
        lobbyWritePending = false;
        startFriend.disabled = startFriend.hidden || !canStartFriend(lobbyState);
      }
    }
  });

  async function saveProfile(profile, save, feedback, preferences) {
    if (!friendLobby || profile.hidden || lobbyWritePending) return;
    const current = generation;
    lobbyWrite++;
    lobbyWritePending = save.disabled = readyToggle.disabled = startFriend.disabled = true;
    feedback.hidden = true;
    try {
      const lobby = await friendLobby.updatePreferences(preferences, lobbyState.settingsRevision);
      if (current !== generation) return;
      showFriendLobby(lobby);
      feedback.textContent = 'Auswahl gespeichert';
    } catch {
      if (current !== generation) return;
      feedback.textContent = 'Auswahl konnte nicht gespeichert werden';
    } finally {
      if (current === generation) {
        lobbyWrite++;
        lobbyWritePending = save.disabled = readyToggle.disabled = false;
        startFriend.disabled = startFriend.hidden || !canStartFriend(lobbyState);
        feedback.hidden = false;
      }
    }
  }

  for (const [game, {form, section, save, feedback}] of Object.entries(profiles)) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const preferences = { skill: field(game + '-profile-skill').value };
      if (game === 'pixel') {
        preferences.vision = Number(field('pixel-profile-vision').value);
        preferences.color = lobbyState.preferences.color ?? (lobbyState.players.find(player => player.id === lobbyState.viewerId)?.slot ? '#f6c65b' : '#55e5e5');
      }
      void saveProfile(section, save, feedback, preferences);
    });
  }

  function applyRulesToForm({game, mode, settings}) {
    gameSelect.value = game;
    showSettings();
    const {variant, difficulty, rules} = settings;
    if (game === 'pixel') {
      field('mode').value = variant === 'normal' ? mode : mode + ':' + variant;
      field('difficulty').value = String(difficulty);
    } else {
      field(game + '-type').value = mode;
      field(game + '-variant').value = variant;
      field(game + '-difficulty').value = String(difficulty);
      field(game + '-custom').checked = !!rules;
      if (rules) {
        for (const [key, {input = key}] of Object.entries(customRules[game])) {
          const control = field(game + '-' + input);
          if (control.type === 'checkbox') control.checked = rules[key];
          else control.value = String(rules[key]);
        }
      }
    }
  }

  editRules.addEventListener('click', () => {
    if (!lobbyState || lobbyWritePending || rulesRevision !== null) return;
    const {game, settingsRevision, viewerId, hostId, status: phase} = lobbyState;
    if (viewerId !== hostId || phase !== 'waiting' || lobbyState.visibility === 'public' || lobbyState.filling) return;
    applyRulesToForm(lobbyState);
    rulesRevision = settingsRevision;
    rulesStatus.hidden = true;
    peerSettings.setAttribute('data-editing-rules', '');
    peerSettings.hidden = saveRules.hidden = cancelRules.hidden = false;
    showFriendLobby(lobbyState);
    field(game === 'pixel' ? 'mode' : game + '-type').focus();
  });

  cancelRules.addEventListener('click', () => {
    if (rulesRevision === null || lobbyWritePending) return;
    applyRulesToForm(lobbyState);
    finishRulesEdit();
    rulesStatus.hidden = true;
    showFriendLobby(lobbyState);
    editRules.focus();
  });

  saveRules.addEventListener('click', async () => {
    if (!friendLobby || rulesRevision === null || lobbyWritePending) return;
    const rules = selectedRules();
    if (!validRuleFields(lobbyState.game, rules.rules)) return;
    const current = generation;
    const revision = rulesRevision;
    lobbyWrite++;
    lobbyWritePending = saveRules.disabled = cancelRules.disabled = true;
    rulesStatus.hidden = true;
    try {
      const lobby = await friendLobby.updateRules(rules, revision);
      if (current !== generation) return;
      finishRulesEdit();
      showFriendLobby(lobby);
      rulesStatus.textContent = lobby.settingsRevision === revision
        ? 'Regeln unverändert'
        : 'Regeln gespeichert. Alle müssen sich erneut bereit melden.';
      rulesStatus.hidden = false;
      editRules.focus();
    } catch (error) {
      if (current !== generation) return;
      rulesStatus.textContent = error.status === 409
        ? 'Die Lobby wurde geändert. Öffne die Regeln erneut.'
        : error.status === 400 ? 'Spielregeln ungültig' : 'Spielregeln konnten nicht gespeichert werden';
      rulesStatus.hidden = false;
    } finally {
      if (current === generation) {
        lobbyWrite++;
        lobbyWritePending = saveRules.disabled = cancelRules.disabled = false;
        startFriend.disabled = startFriend.hidden || !canStartFriend(lobbyState);
      }
    }
  });

  async function enterLobby() {
    const game = gameSelect.value;
    const rules = selectedRules();
    if (!validRuleFields(game, rules.rules)) return;
    const preferences = game === 'pixel'
      ? {skill: field('skill0').value, vision: Number(field('vision0').value), color: '#55e5e5'}
      : {skill: game === 'trust' && rules.mode === 'coop' ? 'focus' : field(game + '-skill0').value};
    const settings = {game, ...rules, preferences};
    close();
    join.hidden = peerSettings.hidden = true;
    status.textContent = 'Freundeslobby wird erstellt …';
    const current = generation;
    try {
      const {member, lobby} = await authority.createFriendLobby({base: trustedOrigins[0], settings}, {trustedOrigins});
      if (current !== generation) return;
      member.rememberForResume();
      savedFriendLobby = member;
      watchFriendLobby(member, current, lobby);
    } catch (error) {
      if (current !== generation) return;
      join.hidden = peerSettings.hidden = false;
      resumeFriend.hidden = !savedFriendLobby;
      status.textContent = error.status === 400 ? 'Spielregeln oder Fähigkeit sind ungültig' : 'Freundeslobby konnte nicht erstellt werden';
      createFriend.focus();
    }
  }
  createFriend.addEventListener('click', enterLobby);
  resumeFriend.addEventListener('click', async () => {
    const member = savedFriendLobby;
    if (!member) return;
    close();
    join.hidden = peerSettings.hidden = true;
    status.textContent = 'Freundeslobby wird wieder geöffnet …';
    const current = generation;
    try {
      const lobby = await member.snapshot();
      if (current === generation) watchFriendLobby(member, current, lobby);
    } catch (error) {
      if (current !== generation) return;
      if (error.status === 401) {
        member.forgetForResume();
        savedFriendLobby = null;
      }
      join.hidden = peerSettings.hidden = false;
      resumeFriend.hidden = !savedFriendLobby;
      status.textContent = error.status === 401 ? 'Freundeslobby nicht mehr verfügbar.' : 'Verbindung fehlgeschlagen. Bitte erneut versuchen.';
      (savedFriendLobby ? resumeFriend : createFriend).focus();
    }
  });

  let publicJoinKey, lastPublicLobby;
  try {
    publicJoinKey = sessionStorage.getItem('miniArcade.publicJoinKey') ?? undefined;
    if (publicJoinKey) lastPublicLobby = sessionStorage.getItem('miniArcade.lastPublicLobby') ?? undefined;
  } catch {}
  const gameNames = {pixel: 'Pixel Rush', arena: 'Arena', shadow: 'Shadow', trust: 'Trust'};
  function addPublicLobbyButton(label, id) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => joinListedLobby(id));
    item.append(button);
    publicLobbies.append(item);
  }
  function resetPublicSearch() {
    publicSearchRequest++;
    panel.removeAttribute('data-browsing-public');
    lobbyTitle.textContent = panel.dataset.network === 'peer' ? peerTitle : setupTitle;
    refreshPublic.removeAttribute('aria-disabled');
    publicLobbies.hidden = true;
    publicLobbies.replaceChildren();
  }
  async function loadPublicLobbies() {
    if (refreshPublic.hasAttribute('aria-disabled')) return;
    const request = ++publicSearchRequest;
    refreshPublic.setAttribute('aria-disabled', 'true');
    publicLobbies.replaceChildren();
    if (lastPublicLobby) addPublicLobbyButton('Zur letzten Lobby zurück', lastPublicLobby);
    publicLobbies.hidden = !lastPublicLobby;
    status.textContent = 'Öffentliche Lobbys werden geladen …';
    lobbyBody.scrollTop = 0;
    try {
      const lobbies = await authority.listPublicLobbies({base: trustedOrigins[0]}, {trustedOrigins});
      if (request !== publicSearchRequest) return;
      for (const lobby of lobbies) {
        if (lobby.id === lastPublicLobby) continue;
        const mode = lobby.mode === 'coop' ? 'Co-op' : 'Versus';
        addPublicLobbyButton(`${gameNames[lobby.game]} · ${mode} · ${lobby.variant} · Stufe ${lobby.difficulty + 1} · ${lobby.playerCount}/${lobby.maxPlayers}`, lobby.id);
      }
      publicLobbies.hidden = !publicLobbies.children.length;
      status.textContent = publicLobbies.hidden ? 'Zurzeit sind keine öffentlichen Lobbys offen.' : '';
    } catch {
      if (request === publicSearchRequest) status.textContent = 'Öffentliche Lobbys konnten nicht geladen werden.';
    } finally {
      if (request === publicSearchRequest) refreshPublic.removeAttribute('aria-disabled');
    }
  }
  async function joinListedLobby(id) {
    close();
    join.hidden = peerSettings.hidden = true;
    status.textContent = 'Trete der Lobby bei …';
    const current = generation;
    try {
      publicJoinKey ??= authority.redemptionKey();
      try {
        sessionStorage.setItem('miniArcade.publicJoinKey', publicJoinKey);
      } catch {}
      const {member, lobby} = await authority.joinPublicLobby(
        {base: trustedOrigins[0], lobbyId: id, retryKey: publicJoinKey}, {trustedOrigins});
      if (current !== generation) return;
      lastPublicLobby = id;
      try {
        sessionStorage.setItem('miniArcade.lastPublicLobby', id);
      } catch {}
      watchFriendLobby(member, current, lobby);
    } catch (error) {
      if (current !== generation) return;
      if (error.status === 409 && lastPublicLobby === id) {
        lastPublicLobby = undefined;
        try {
          sessionStorage.removeItem('miniArcade.lastPublicLobby');
        } catch {}
      }
      join.hidden = peerSettings.hidden = false;
      resumeFriend.hidden = !savedFriendLobby;
      status.textContent = error.status === 409 ? 'Diese Lobby ist nicht mehr verfügbar.' : 'Beitritt fehlgeschlagen.';
      searchPublic.focus();
    }
  }
  searchPublic.addEventListener('click', () => {
    panel.setAttribute('data-browsing-public', '');
    lobbyTitle.textContent = searchPublic.textContent;
    backPublic.focus();
    loadPublicLobbies();
  });
  backPublic.addEventListener('click', () => {
    resetPublicSearch();
    status.textContent = '';
    searchPublic.focus();
  });
  refreshPublic.addEventListener('click', loadPublicLobbies);

  fillFriend.addEventListener('click', async () => {
    if (!friendLobby || fillFriend.hidden || lobbyWritePending) return;
    const member = friendLobby, current = generation;
    const open = !lobbyState.filling;
    lobbyWrite++;
    lobbyWritePending = fillFriend.disabled = startFriend.disabled = true;
    fillStatus.hidden = true;
    try {
      const lobby = await member.setSeatSearch(lobbyState.settingsRevision, open);
      if (current === generation) showFriendLobby(lobby);
    } catch (error) {
      if (current !== generation) return;
      fillStatus.textContent = error.status === 409
        ? 'Lobby-Stand geändert. Bitte erneut versuchen.'
        : open ? 'Öffentliche Suche konnte nicht gestartet werden.' : 'Öffentliche Suche konnte nicht abgebrochen werden.';
      fillStatus.hidden = false;
    } finally {
      if (current === generation) {
        lobbyWrite++;
        lobbyWritePending = fillFriend.disabled = false;
        startFriend.disabled = startFriend.hidden || !canStartFriend(lobbyState);
      }
    }
  });

  createInvite.addEventListener('click', async () => {
    if (!friendLobby) return;
    const current = generation;
    createInvite.disabled = true;
    inviteStatus.hidden = true;
    try {
      const url = await friendLobby.invite(location.href);
      if (current !== generation) return;
      link.value = url;
      link.hidden = copyInvite.hidden = false;
    } catch {
      if (current !== generation) return;
      inviteStatus.textContent = 'Einladungslink konnte nicht erstellt werden';
      inviteStatus.hidden = false;
    } finally {
      if (current === generation) createInvite.disabled = false;
    }
  });

  copyInvite.addEventListener('click', async () => {
    const current = generation;
    try {
      await navigator.clipboard.writeText(link.value);
      if (current !== generation) return;
      inviteStatus.textContent = 'Einladungslink kopiert';
    } catch {
      if (current !== generation) return;
      link.select();
      inviteStatus.textContent = 'Einladungslink zum Kopieren ausgewählt';
    }
    inviteStatus.hidden = false;
  });

  function watchAuthorityMatch(client, current) {
    authorityClient = client;
    status.textContent = 'Server-Verbindung wird aufgebaut …';
    authorityStop = client.watch({
      activeInterval: 160,
      onSnapshot(s, started) {
        if (current !== generation) return;
        movement.hidden = false;
        status.textContent = s.ended ? 'Server-Partie beendet'
          : s.waitingForPlayers ? 'Warte auf die Verbindung der Mitspieler …' : 'Server-Partie verbunden';
        arena = ['arena', 'shadow', 'trust'].includes(s.game);
        const i = s.viewer, own = s.board ?? (arena ? s.players?.[i] : s.boards?.[i]);
        controls(Number.isInteger(i) && !!own?.alive && !s.waitingForPlayers && !s.ended && !(s.count > 0) && !(s.rotationLeft > 0));
        if (playable && s.game === 'pixel' && Number.isInteger(s.board?.player)) {
          const confirmed = s.board.player;
          pixelMovement ??= {lane:confirmed, reverse:s.variant === 'reverse', pending:0, settledAt:-Infinity};
          pixelMovement.confirmed = confirmed;
          // An earlier request may have read the server before the last move arrived.
          if (!pixelMovement.pending && started >= pixelMovement.settledAt) pixelMovement.lane = confirmed;
        }
        if (skillButton) {
          const a = s.game === 'arena' ? s.abilities?.[i] : own;
          skillButton.hidden = !a?.skill || a.skill === 'none';
          const focusNeedsHazards = s.game === 'trust' && a?.skill === 'focus' && s.board?.hazards?.length === 0;
          skillButton.disabled = !playable || focusNeedsHazards || !!a?.armed || !!a?.used || (a?.cooldown || 0) > 0 || (a?.readyAt || 0) > (s.clock || 0);
          skillButton.textContent = a?.skill || '';
        }
        if (pullButton) {
          pullButton.hidden = s.game !== 'arena' || s.type !== 'coop';
          pullButton.disabled = !playable || pullButton.hidden || !!s.pull || s.pullReady?.[i] > s.clock;
        }
        drawMatchView(s);
      },
      onError() {
        if (current !== generation) return;
        controls(false);
        status.textContent = 'Server-Verbindung unterbrochen – Wiederverbindung …';
      },
      onUnavailable() {
        if (current === generation) endAuthoritySession('Server-Partie nicht mehr verfügbar');
      }
    });
  }

  function connectAuthority(invite) {
    showLobby('server');
    close();
    join.hidden = true;
    peerSettings.hidden = true;
    status.textContent = 'Einladung wird geprüft …';
    const current = generation;
    authority.redeemWithRetry(invite, {trustedOrigins}).then(client => {
      if (current !== generation) return;
      if (invite.lobbyId) {
        client.rememberForResume();
        savedFriendLobby = client;
        watchFriendLobby(client, current);
        return;
      }
      watchAuthorityMatch(client, current);
    }).catch(() => {
      if (current !== generation) return;
      join.hidden = false;
      peerSettings.hidden = false;
      resumeFriend.hidden = !savedFriendLobby;
      status.textContent = 'Einladung konnte nicht eingelöst werden';
      join.open = true;
      inviteField.focus();
    });
  }

  joinForm.addEventListener('submit', event => {
    event.preventDefault();
    const value = inviteField.value.trim();
    inviteField.value = '';
    if (panel.dataset.network === 'peer') {
      try {
        const url = new URL(value);
        if (url.username || url.password || url.origin !== location.origin ||
            ![new URL('./', location.href).pathname, new URL('./index.html', location.href).pathname].includes(url.pathname)) throw Error();
        const room = ArcadeOnline.parse(url.href);
        if (!room) throw Error();
        open(room, false);
      } catch {
        status.textContent = 'Ungültiger Peer-to-Peer-Einladungslink';
        inviteField.focus();
      }
      return;
    }
    try {
      const url = new URL(value);
      if (url.username || url.password || url.origin !== location.origin ||
          ![new URL('./', location.href).pathname, new URL('./index.html', location.href).pathname].includes(url.pathname)) throw Error();
      const invite = authority.consumeInvitation({location: url, history: {replaceState() {}}}, {trustedOrigins});
      if (!invite) throw Error();
      connectAuthority(invite);
    } catch {
      status.textContent = 'Server-Einladung ungültig oder nicht freigegeben';
      inviteField.focus();
    }
  });

  function openInvitation() {
    try {
      const invite = authority?.consumeInvitation({location, history: window.history}, {trustedOrigins});
      if (invite) {
        connectAuthority(invite);
        return;
      }
    } catch {
      showLobby();
      status.textContent = 'Server-Einladung ungültig oder nicht freigegeben';
      return;
    }
    const invited = ArcadeOnline.parse(location.href);
    if (invited) open(invited, false);
  }
  window.addEventListener('hashchange', openInvitation);
  openInvitation();
})();
