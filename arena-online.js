(() => {
'use strict';
// Isolated host simulation of the offline shared CO-OP arena.
// Choose from the tiles visible now. An open hole beneath a bot still eliminates it.
function moveArenaBot(bot, cells, size, clock, dt, speed, random) {
 const unit = 360 / size;
 const column = Math.floor(bot.x / unit), row = Math.floor(bot.y / unit);
 if (cells[row * size + column].state === 2) return;
 const distance = dt * speed;
 const clamp = value => Math.max(7, Math.min(353, value));
 const circle = 2 * Math.PI;
 function step(angle) {
  const x = clamp(bot.x + Math.cos(angle) * distance);
  const y = clamp(bot.y + Math.sin(angle) * distance);
  const nextColumn = Math.floor(x / unit), nextRow = Math.floor(y / unit);
  let state = cells[nextRow * size + nextColumn].state;
  // Avoid cutting diagonally across the corner of an open hole.
  if (nextColumn !== column && nextRow !== row &&
      (cells[row * size + nextColumn].state === 2 || cells[nextRow * size + column].state === 2)) state = 2;
  return {x, y, angle, state};
 }
 if (clock >= bot.turn) {
  bot.dir = random() * circle;
  bot.turn = clock + .25 + random() * .65;
 }
 let choice = step(bot.dir);
 if (choice.state !== 0) {
  const spin = random() < .5 ? -1 : 1;
  for (const offset of [1, -1, 2, -2, 3, -3, 4]) {
   const candidate = step((bot.dir + offset * spin * Math.PI / 4 + circle) % circle);
   if (candidate.state < choice.state) choice = candidate;
   if (choice.state === 0) break;
  }
 }
 if (choice.state === 2) return;
 bot.x = choice.x;
 bot.y = choice.y;
 bot.dir = choice.angle;
}
function create({type='coop',variant='Classic',difficulty=1,size=12,bots=7,speed=130,warning=true,skills=['safeZone','jump']}={},random=Math.random,checkpoint=null){
 let rngState=typeof random==='number'&&Number.isInteger(random)&&random>=0&&random<=0xffffffff?random:null;
 if(rngState!==null)random=()=>((rngState=(Math.imul(rngState,1664525)+1013904223)>>>0)/4294967296);
 if(typeof random!=='function')throw Error('Invalid random source');
 if(!['coop','versus'].includes(type)||!Array.isArray(skills)||skills.length!==2||skills.some(s=>!['safeZone','swapEnemy','jump','none'].includes(s)||(variant==='Endless'&&s==='swapEnemy'))||!['Classic','Endless','Chaos','Hardcore','Teams'].includes(variant)||!Number.isInteger(difficulty)||difficulty<0||difficulty>3||!Number.isInteger(size)||size<6||size>24||!Number.isInteger(bots)||bots<1||bots>30||!Number.isFinite(speed)||speed<40||speed>300||typeof warning!=='boolean')throw Error('Invalid arena settings');
 const factor=[.75,1,1.25,1.55][difficulty],unit=360/size, cells=Array.from({length:size*size},()=>({state:0,until:0})),players=[{x:145,y:180},{x:215,y:180}].map(p=>({...p,alive:true,protectedUntil:0,dx:0,dy:0,inputUntil:0,heading:[0,-1]}));
 const abilities=skills.map(skill=>({skill,readyAt:0})),pullReady=[0,0];let pull=null;
 const opponents=variant==='Endless'?[]:Array.from({length:variant==='Teams'&&type==='versus'?Math.max(2,bots-bots%2):bots},(_,i)=>({x:variant==='Teams'&&type==='versus'?(i%2?360-(35+Math.floor(i/2)%5*70):35+Math.floor(i/2)%5*70):35+i%5*70,y:i%2?35:325,dir:random()*6.28,turn:0,ally:variant==='Teams'&&type==='coop'&&i%3===0,team:variant==='Teams'&&type==='versus'?i%2:null}));
 let count=3,clock=0,nextDrop=1,lives=3,ended=false,won=false,winner=null;
 const settings={type,variant,difficulty,size,bots,speed,warning,skills:[...skills]};
 if(checkpoint){
 const c=JSON.parse(JSON.stringify(checkpoint)),n=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(v)&&v>=min&&v<=max,i=(v,min,max)=>Number.isInteger(v)&&n(v,min,max),b=v=>typeof v==='boolean',arr=(v,len)=>Array.isArray(v)&&v.length===len,pos=p=>p&&n(p.x,7,353)&&n(p.y,7,353),time=v=>n(v),dir=v=>n(v,-1,1);
 if(c.version!==1||!i(c.rngState,0,0xffffffff)||!n(c.count,0,3)||!time(c.clock)||!time(c.nextDrop)||!i(c.lives,0,3)||!b(c.ended)||!b(c.won)||!(c.winner===null||i(c.winner,0,1))||!arr(c.players,2)||!c.players.every(p=>pos(p)&&b(p.alive)&&time(p.protectedUntil)&&dir(p.dx)&&dir(p.dy)&&time(p.inputUntil)&&arr(p.heading,2)&&p.heading.every(dir))||!arr(c.cells,size*size)||!c.cells.every(v=>v&&i(v.state,0,2)&&time(v.until))||!arr(c.abilities,2)||!c.abilities.every((a,j)=>a&&a.skill===skills[j]&&time(a.readyAt)&&(!a.zone||(a.skill==='safeZone'&&pos(a.zone)&&a.zone.radius===unit&&time(a.zone.until))))||!arr(c.pullReady,2)||!c.pullReady.every(time)||!(c.pull===null||(type==='coop'&&i(c.pull.actor,0,1)&&c.pull.target===1-c.pull.actor&&time(c.pull.until)))||!Array.isArray(c.opponents)||c.opponents.length>opponents.length||!c.opponents.every(o=>pos(o)&&n(o.dir,0,6.29)&&time(o.turn)&&b(o.ally)&&(o.team===null||i(o.team,0,1))))throw Error('Invalid arena checkpoint');
 rngState=c.rngState;({count,clock,nextDrop,lives,ended,won,winner,pull}=c);players.splice(0,2,...c.players);cells.splice(0,cells.length,...c.cells);abilities.splice(0,2,...c.abilities);pullReady.splice(0,2,...c.pullReady);opponents.splice(0,opponents.length,...c.opponents);
 }
 const clamp=x=>Math.max(7,Math.min(353,x)),at=p=>cells[Math.floor(p.y/unit)*size+Math.floor(p.x/unit)],pick=a=>a[Math.floor(random()*a.length)];
 function move(p,x,y,dt,s){const n=Math.hypot(x,y);if(n){p.x=clamp(p.x+x/n*dt*s);p.y=clamp(p.y+y/n*dt*s);}}
 return {checkpoint(){if(rngState===null)throw Error('Non-transferable random source');return JSON.parse(JSON.stringify({version:1,settings,rngState,count,clock,nextDrop,lives,ended,won,winner,pull,pullReady,players,cells,abilities,opponents}));},skill(i){const p=players[i],a=abilities[i];if(ended||count>0||!p||!p.alive||clock<a.readyAt||pull?.target===i)return false;
 if(a.skill==='safeZone'){a.zone={x:p.x,y:p.y,radius:unit,until:clock+2};a.readyAt=clock+25;}else if(a.skill==='swapEnemy'){const enemies=opponents.filter(b=>!b.ally&&b.team!==i);if(!enemies.length)return false;const b=pick(enemies);[p.x,b.x]=[b.x,p.x];[p.y,b.y]=[b.y,p.y];a.readyAt=clock+15;}else if(a.skill==='jump'){move(p,...p.heading,1,2*unit);a.readyAt=clock+8;}else return false;return true;},pull(i){if(type!=='coop'||ended||count>0||!players[i]||pull||clock<pullReady[i])return false;pull={actor:i,target:1-i,until:clock+.35};pullReady[i]=clock+[3,4,5,5][difficulty];return true;},direction(i,x,y){if(ended||count>0||!players[i]?.alive||pull?.target===i||!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>1||Math.abs(y)>1)return;Object.assign(players[i],{dx:x,dy:y,inputUntil:clock+.25});if(x||y)players[i].heading=[x,y];},tick(dt){if(ended||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.1,dt);if(count>0){count=Math.max(0,count-dt-1e-12);return;}clock+=dt;
 const protectedIndex=pull?.target;for(let i=0;i<2;i++){const p=players[i];if(p.alive&&i!==protectedIndex&&clock<=p.inputUntil)move(p,p.dx,p.dy,dt,speed);}
 if(pull){const a=players[pull.actor],b=players[pull.target],f=Math.min(1,dt/Math.max(dt,pull.until-clock+dt));b.x+=(a.x-b.x)*f;b.y+=(a.y-b.y)*f;if(clock>=pull.until){b.x=a.x;b.y=a.y;pull=null;}}
 if(clock>=nextDrop){const safe=cells.filter(c=>c.state===0);if(!safe.length&&variant==='Endless')cells.forEach(c=>c.state=0);else{const density=variant==='Chaos'?.035:variant==='Hardcore'?.028:.014;const n=Math.max(['Chaos','Hardcore'].includes(variant)?2:1,Math.round(size*size*density));for(let j=0;j<n&&safe.length;j++){const c=safe.splice(Math.floor(random()*safe.length),1)[0];c.state=warning?1:2;c.until=clock+1.2/factor;}}nextDrop=clock+Math.max(.3,1.2/factor-clock/120);}
 for(const c of cells)if(c.state===1&&clock>=c.until)c.state=2;
 for (const bot of opponents) moveArenaBot(bot, cells, size, clock, dt, 85 * factor, random);
 for(let j=opponents.length-1;j>=0;j--)if(at(opponents[j]).state===2)opponents.splice(j,1);
 for(let i=0;i<2;i++){const p=players[i];if(!p.alive||i===protectedIndex||at(p).state!==2||abilities.some((a,j)=>(type==='coop'||i===j)&&a.zone&&clock<a.zone.until&&Math.hypot(p.x-a.zone.x,p.y-a.zone.y)<=a.zone.radius))continue;if(type==='versus'){p.alive=false;continue;}const safe=cells.map((c,j)=>({c,j})).filter(v=>v.c.state===0);const j=safe.length?pick(safe).j:null;if(lives<=0||clock<p.protectedUntil||pull?.target===i)continue;if(--lives>0){Object.assign(p,{x:j===null?(i?215:145):(j%size+.5)*unit,y:j===null?180:(Math.floor(j/size)+.5)*unit,protectedUntil:clock+2});}}
 if(type==='versus'){const survivors=players.map((p,i)=>p.alive?i:null).filter(i=>i!==null);ended=survivors.length<2;if(ended)winner=survivors[0]??null;return;}
 won=lives>0&&variant!=='Endless'&&!opponents.some(b=>!b.ally);ended=lives===0||won;
 },snapshot(viewer){return {game:'arena',type,variant,difficulty,size,speed,warning,count,clock,lives:type==='coop'?lives:null,ended,won,winner,pull:pull?{...pull}:null,pullReady:[...pullReady],abilities:abilities.map(a=>({...a,zone:a.zone?{...a.zone}:null})),players:players.map(p=>viewer===undefined?({...p,heading:[...p.heading]}):({x:p.x,y:p.y,alive:p.alive,protectedUntil:p.protectedUntil})),cells:cells.map(c=>viewer===undefined?({...c}):({state:c.state})),bots:opponents.map(b=>viewer===undefined?({...b}):({x:b.x,y:b.y,ally:b.ally,team:b.team}))};}};
}
window.ArenaOnline={create,moveBot:moveArenaBot,restore(c){if(!c||!c.settings||typeof c.settings!=='object')throw Error('Invalid arena checkpoint');return create(c.settings,0,c);}};
})();
