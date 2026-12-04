(() => {
'use strict';
// Host-authoritative Pixel Rush simulation.
const palettes=[["#18334a","#4a233e","#234a35","#493b20","#35274e"],["#123b56","#59431b","#26445b","#50451d"],["#123b56","#59431b","#26445b","#50451d"],["#48303c","#19494b","#593a35"],["#242424","#424242","#606060"]];
const validColor=value=>typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value);
const validSkill=value=>["none","shield","freeze"].includes(value);
const validVision=value=>Number.isInteger(value)&&value>=0&&value<=4;
const defaultColor=slot=>slot?"#f6c65b":"#55e5e5";
function matchSettings(mode,playerColors){
 if(typeof mode==="string"){
  const [type,variant="normal",difficultyText="0",skill0="none",skill1="none",vision0="0",vision1="0",extra]=mode.split(":");
  if(![vision0,vision1,difficultyText].every(value=>/^[0-4]$/.test(value))||extra!==undefined)throw Error("Unsupported variant");
  const players=[skill0,skill1].map((skill,slot)=>({
   skill,vision:Number([vision0,vision1][slot]),color:validColor(playerColors[slot])?playerColors[slot]:defaultColor(slot),
  }));
  return {type,variant,difficulty:Number(difficultyText),players};
 }
 if(!mode||!Array.isArray(mode.players)||mode.players.length<2||mode.players.length>16)throw Error("Unsupported player count");
 return {...mode,players:Array.from(mode.players,(player,slot)=>{
  if(!player||(player.color!==undefined&&!validColor(player.color)))throw Error("Invalid player color");
  return {skill:player.skill,vision:player.vision,color:player.color??defaultColor(slot)};
 })};
}
function fallingSpeed(difficulty,n){const m=Math.min(difficulty,3);let v=[1.5,2.625,3.75,6.5][m];for(const [interval,max,factor] of [[[10,5,1.025],[25,5,1.04],[50,5,1.06]],[[25,5,1.055],[50,6,1.09]],[[50,7,1.13]],[]][m]){const k=Math.min(max,Math.floor(n/interval));v*=factor**k;n-=k*interval;if(k<max)return v;}return v*[1.08,1.16,1.24,1.28][m]**Math.floor(n/100);}
function create(mode, random=Math.random, playerColors=[], checkpoint=null) {
 // Transferable PRNG is opt-in; existing injected random functions retain their semantics.
 let rngState=null;
 if(typeof random==="number"){rngState=random>>>0;random=()=>{rngState=(Math.imul(rngState,1664525)+1013904223)>>>0;return rngState/4294967296;};}
 const legacy=typeof mode==="string";
 const {type,variant,difficulty,players}=matchSettings(mode,playerColors);
 if(!validVision(difficulty)||!players.every(p=>validSkill(p.skill)&&validVision(p.vision))||!["normal","rotation","reverse","time30","time60","time120"].includes(variant))throw Error("Unsupported variant");
 let remaining=variant.startsWith("time")?Number(variant.slice(4)):null;
 if (!['coop','versus'].includes(type)) throw Error('Unsupported match');
 const savedMode=legacy?mode:{type,variant,difficulty,players};
 const boards=players.map(({color,vision,skill})=>({playerColor:color.toLowerCase(),vision,skill,cooldown:0,armed:false,freeze:0,protectedRow:false,player:3,gap:3,repeat:0,generated:0,nextColor:8,nextCam:15+Math.floor(random()*20),cam:0,bg:"#18334a",rowVisual:Array.from({length:6},()=>({color:"#18334a",hidden:false})),rows:Array(6).fill(-1),score:0,offset:0,shield:0,alive:true}));
 for(const b of boards)while(b.rows.length<13)b.rows.push(row(b));
 let lives=3, ended=false, count=1;
 let angle=0, from=0, target=0, rotationLeft=0;
 function interval(){const r=random(),a=r<.1?[6,7]:r<.85?[8,15]:r<.95?[16,20]:[21,25];return 5*(a[0]+Math.floor(random()*(a[1]-a[0]+1)));}
 let nextRotation=variant==="rotation"?interval():Infinity;
 if(checkpoint){
  const c=JSON.parse(JSON.stringify(checkpoint));
  const num=(v,min,max)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
  const int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
  const bool=v=>typeof v==="boolean";
  const validBoard=(b,i)=>b&&validColor(b.playerColor)&&b.vision===players[i].vision&&b.skill===players[i].skill&&
   (legacy||b.playerColor===players[i].color.toLowerCase())&&
   num(b.cooldown,0,25)&&bool(b.armed)&&num(b.freeze,0,1)&&bool(b.protectedRow)&&int(b.player,0,6)&&int(b.gap,0,6)&&
   [b.repeat,b.generated,b.nextColor,b.nextCam,b.cam,b.score].every(v=>int(v,0,Number.MAX_SAFE_INTEGER))&&validColor(b.bg)&&
   Array.isArray(b.rows)&&b.rows.length===13&&b.rows.every(v=>int(v,-1,6))&&Array.isArray(b.rowVisual)&&b.rowVisual.length===13&&
   b.rowVisual.every(v=>v&&validColor(v.color)&&bool(v.hidden))&&num(b.offset,0,Number.MAX_SAFE_INTEGER)&&num(b.shield,0,2)&&bool(b.alive);
  const matchingMode=legacy?c.mode===mode:JSON.stringify(c.mode)===JSON.stringify(savedMode);
  if(c.version!==(legacy?1:2)||!matchingMode||rngState===null||!int(c.rngState,0,4294967295)||!Array.isArray(c.boards)||c.boards.length!==players.length||!c.boards.every(validBoard)||
   !(variant.startsWith("time")?num(c.remaining,0,Number(variant.slice(4))):c.remaining===null)||!int(c.lives,0,3)||!bool(c.ended)||!num(c.count,0,1)||
   ![c.angle,c.from,c.target].every(v=>num(v,-720,720))||!num(c.rotationLeft,0,1.5)||!(variant==="rotation"?int(c.nextRotation,0,Number.MAX_SAFE_INTEGER):c.nextRotation===null))throw Error("Invalid checkpoint");
  boards.splice(0,boards.length,...c.boards);rngState=c.rngState;
  ({remaining,lives,ended,count,angle,from,target,rotationLeft}=c);nextRotation=c.nextRotation===null?Infinity:c.nextRotation;
 }
 function visual(b,n){if(difficulty>0&&n>=b.nextColor){const colors=palettes[b.vision].filter(c=>c!==b.bg&&c!==b.playerColor);b.bg=colors[Math.floor(random()*colors.length)]||"#111111";b.nextColor=n+8+Math.floor(random()*25);}if(difficulty>=2&&n>=b.nextCam&&!b.cam){const w=difficulty===2?[3,6,10,16,25,16,11,7,4,2]:[2,3,4,5,22,5,4,3,2,2,3,4,12,13,16];let r=random()*w.reduce((a,c)=>a+c,0);let k=0;while(k<w.length-1&&(r-=w[k])>=0)k++;b.cam=k+2;b.nextCam=n+b.cam+1+Math.floor(random()*46);}const hidden=b.cam>0;if(hidden)b.cam--;return {color:b.bg,hidden};}
 function row(b){const n=b.generated++;b.rowVisual.push(visual(b,n));if(n%5!==0)return -1;const choices=[0,1,2,3,4,5,6].filter(i=>difficulty>=3?i!==b.gap&&i!==b.player:b.repeat<2||i!==b.gap);const g=choices[Math.floor(random()*choices.length)];b.repeat=g===b.gap?b.repeat+1:1;b.gap=g;return g;}
 function hit(b){const g=b.rows[0];if(ended||!b.alive||b.shield>0||g<0||g===b.player)return;if(b.protectedRow)return;if(b.armed){b.armed=false;b.protectedRow=true;return;}if(type==='coop'){if(--lives===0){ended=true;return;}b.player=g;b.shield=2;}else{b.alive=false;if(boards.every(x=>!x.alive))ended=true;}}
 return {checkpoint(){if(rngState===null)throw Error("Non-transferable random source");return JSON.parse(JSON.stringify({version:legacy?1:2,mode:savedMode,rngState,boards,remaining,lives,ended,count,angle,from,target,rotationLeft,nextRotation:Number.isFinite(nextRotation)?nextRotation:null}));},skill(i){const b=boards[i];if(ended||count>0||rotationLeft>0||!b?.alive||b.cooldown>0||b.armed)return;if(b.skill==="shield"){b.armed=true;b.cooldown=25;}if(b.skill==="freeze"){b.freeze=1;b.cooldown=20;}},move(i,d){if(ended||count>0||rotationLeft>0||!Number.isInteger(i)||!boards[i]?.alive||![-1,1].includes(d))return;const b=boards[i];b.player=Math.max(0,Math.min(6,b.player+(variant==="reverse"?-d:d)));hit(b);},tick(dt){if(ended||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);if(count>0){count=Math.max(0,count-dt);return;}if(rotationLeft>0){rotationLeft=Math.max(0,rotationLeft-dt-1e-12);const t=Math.min(1,(1.5-rotationLeft));angle=from+(target-from)*t*t*(3-2*t);if(!rotationLeft)angle=((angle%360)+360)%360;return;}if(remaining!==null){remaining=Math.max(0,remaining-dt);if(remaining<1e-8)remaining=0;}for(const b of boards){if(ended||!b.alive)continue;b.shield=Math.max(0,b.shield-dt);b.cooldown=Math.max(0,b.cooldown-dt);b.freeze=Math.max(0,b.freeze-dt);if(b.freeze<1e-12)b.freeze=0;b.offset+=(b.freeze>0?0:dt)*fallingSpeed(difficulty,b.score);while(b.offset>=1&&!ended&&b.alive){b.offset--;b.rows.shift();b.rowVisual.shift();b.protectedRow=false;b.rows.push(row(b));b.score++;hit(b);}}if(!ended&&Math.max(...boards.map(b=>b.score))>=nextRotation){from=angle;target=angle+(random()<.5?-1:1)*(20+320*random());rotationLeft=1.5;nextRotation+=interval();}if(remaining===0)ended=true;},snapshot(viewer){
  const state={type,variant,difficulty,angle,rotationLeft,remaining,lives,ended,count};
  const visible=b=>{
   const {gap,repeat,generated,nextColor,nextCam,cam,bg,...fields}=b;
   const n=Math.min(1,b.offset)*20>1?13:12;
   return {...fields,rows:b.rows.slice(0,n),rowVisual:b.rowVisual.slice(0,n).map(v=>({...v}))};
  };
  if(viewer===undefined)state.boards=boards.map(b=>({...b,rows:[...b.rows],rowVisual:b.rowVisual.map(v=>({...v}))}));
  else if(legacy)state.boards=boards.map(visible);
  else state.board=boards[viewer]?visible(boards[viewer]):null;
  if(!legacy){
   if(type==="coop"){
    state.teamScore=boards.reduce((sum,board)=>sum+board.score,0);
    state.won=ended&&remaining===0&&lives>0;
   }else{
    const best=ended?Math.max(...boards.map(board=>board.score)):Infinity;
    state.winners=boards.flatMap((board,i)=>board.score===best?[i]:[]);
   }
  }
  return state;
 }};
}
window.PixelOnline={create,fallingSpeed,restore(c){if(!c||(c.version===1?(typeof c.mode!=="string"||c.mode.length>100):c.version!==2||!c.mode||typeof c.mode!=="object"))throw Error("Invalid checkpoint");return create(c.mode,0,[],c);}};
})();
