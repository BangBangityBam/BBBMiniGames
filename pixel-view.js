(() => {
'use strict';
const ns='http://www.w3.org/2000/svg';
function boards(s){
 return s.board?[[s.viewer,s.board]]:(s.boards??[]).map((board,slot)=>[slot,board]);
}
function result(s){
 if(!s.board)return 'Ende';
 if(s.type==='coop')return s.won?'Zeit geschafft':'Partie beendet';
 if(s.winners?.length===1)return s.winners[0]===s.viewer?'Du gewinnst':`Spieler ${s.winners[0]+1} gewinnt`;
 return s.winners?.includes(s.viewer)?'Du teilst den Sieg':'Gleichstand';
}
function summary(s){return boards(s).map(([i,b])=>`Spieler ${i+1} | ${b.score} Punkte${b.alive?'':' | Ausgeschieden'}${b.shield>0?' | Schutz':''}\n`+b.rows.slice(0,12).reverse().map((g,j)=>Array.from({length:7},(_,x)=>j===11&&x===b.player?'●':g>=0&&g!==x?'■':'·').join(' ')).join('\n')).join('\n\n')+(s.type==='coop'?'\nLeben: '+s.lives:'')+(s.teamScore===undefined?'':' | Team: '+s.teamScore)+(s.count>0?' | Start: '+Math.ceil(s.count):'')+(s.remaining!=null?' | Zeit: '+Math.ceil(s.remaining)+' s':'')+(s.ended?' | '+result(s):'');}
const layouts=new WeakMap();
let nextClip=0;
const snapshotTimeout=320;
const maxPrediction=3;
const tileRowCount=13+maxPrediction;

function update(node,attrs){
 for(const [key,value] of Object.entries(attrs)){
  const text=String(value);
  if(node.getAttribute(key)!==text)node.setAttribute(key,text);
 }
}

function element(tag,attrs,parent){
 const node=document.createElementNS(ns,tag);
 update(node,attrs);
 if(parent)parent.appendChild(node);
 return node;
}

function createBoard(root,column){
 const x=8+column*148;
 const score=element('text',{x,y:12,fill:'currentColor','font-size':10},root);
 const field=element('g',{},root);
 element('rect',{x,y:20,width:140,height:240,fill:'#101827',rx:3},field);
 const clipId='pixel-online-rows-'+(++nextClip);
 const clip=element('clipPath',{id:clipId},root);
 element('rect',{x,y:20,width:140,height:240},clip);
 const viewport=element('g',{'clip-path':`url(#${clipId})`},field);
 const rows=element('g',{},viewport);
 const tiles=Array.from({length:tileRowCount*7},(_,i)=>({
  node:element('rect',{x:x+i%7*20+1,y:241-Math.floor(i/7)*20,width:18,height:18,'stroke-width':.5,rx:2},rows),
 }));
 const decorations=element('g',{},rows);
 const player=element('circle',{cy:250,r:7,'stroke-width':2},field);
 const eliminated=element('text',{x:x+70,y:142,'text-anchor':'middle',fill:'white','font-size':12},root);
 eliminated.textContent='Ausgeschieden';
 return {x,score,field,rows,tiles,decorations,player,eliminated,appearance:[]};
}

function showLocalLane(root,lane){
 const board=layouts.get(root)?.columns[0];
 if(board)update(board.player,{cx:board.x+lane*20+10});
}

function showRowOffset(board,progress){
 update(board.rows,{transform:`translate(0 ${(progress-board.rowScore)*20})`});
}

function predictedProgress(motion,time){
 const elapsed=Math.max(0,Math.min(snapshotTimeout,time-motion.receivedAt));
 return Math.min(motion.limit,motion.start+elapsed*motion.rate);
}

function compositorMotion(board){
 const {rows,motion,rowScore}=board;
 if(!rows.animate)return false;
 const transform=progress=>`translateY(${(progress-rowScore)*20}px)`;
 if(board.animation){
  board.animation.cancel();
  board.animation=null;
 }
 if(!motion)return false;
 const end=predictedProgress(motion,motion.receivedAt+snapshotTimeout);
 const duration=(end-motion.start)/motion.rate;
 rows.style.transform=transform(end);
 if(duration<=0)return true;
 // Let the browser move the rows even when the main thread is briefly busy.
 board.animation=rows.animate([{transform:transform(motion.start)},{transform:transform(end)}],{duration,fill:'backwards'});
 board.animation.startTime=motion.receivedAt;
 return true;
}

function scheduleFall(root,layout){
 if(layout.frame||!layout.columns.some(board=>board.motion&&!board.animation))return;
 function fall(time){
  layout.frame=0;
  if(!root.isConnected)return;
  for(const board of layout.columns){
   if(!board.motion||board.animation)continue;
   showRowOffset(board,predictedProgress(board.motion,time));
   if(time-board.motion.receivedAt>=snapshotTimeout)board.motion=null;
  }
  if(layout.columns.some(board=>board.motion&&!board.animation))layout.frame=requestAnimationFrame(fall);
 }
 layout.frame=requestAnimationFrame(fall);
}

function render(s,previous,localLane){
 if(!document.createElementNS)return null;
 const visibleBoards=boards(s),width=s.board?156:304;
 let root=previous,layout=layouts.get(root);
 if(!layout||layout.width!==width||layout.columns.length!==visibleBoards.length){
  if(layout?.frame)cancelAnimationFrame(layout.frame);
  root=element('svg',{viewBox:`0 0 ${width} 310`,width:'100%',role:'img'});
  const columns=visibleBoards.map((_,index)=>createBoard(root,index));
  const footer=element('text',{x:width/2,y:278,'text-anchor':'middle',fill:'currentColor','font-size':12},root);
  const phase=element('text',{x:width/2,y:297,'text-anchor':'middle',fill:'currentColor','font-size':12},root);
  layout={width,columns,footer,phase};
  layouts.set(root,layout);
 }
 const now=performance.now();
 const active=!(s.count>0||s.ended||s.waitingForPlayers||s.rotationLeft>0);
 update(root,{'aria-label':summary(s)});
 for(const [column,[i,b]] of visibleBoards.entries()){
  const board=layout.columns[column];
  const {x,score,field,tiles,decorations,player,eliminated}=board;
  const scoreLabel=`Spieler ${i+1}: ${b.score}`;
  if(score.textContent!==scoreLabel)score.textContent=scoreLabel;
  if(s.variant==='rotation'){
   update(field,{transform:`translate(${x+70} 140) rotate(${s.angle||0}) scale(.48) translate(${-x-70} -140)`});
  }else field.removeAttribute('transform');
  const playerColor=/^#[0-9a-f]{6}$/i.test(b.playerColor||'')?b.playerColor:i?'#f6c65b':'#55e5e5';
  const offset=Number.isFinite(b.offset)?Math.max(0,Math.min(1,b.offset)):0;
  const progress=b.score+offset;
  const rate=Number.isInteger(s.difficulty)&&s.difficulty>=0
   ?window.PixelOnline?.fallingSpeed?.(s.difficulty,b.score)/1000:0;
  board.rowScore=b.score;
  if(active&&b.alive&&!(b.freeze>0)&&Number.isFinite(rate)&&rate>0){
   const previous=board.motion;
   const shown=previous&&now-previous.receivedAt<snapshotTimeout
    ? predictedProgress(previous,now):progress;
   const start=Math.abs(progress-shown)<1?shown:progress;
   // Keep the current position when packets arrive unevenly. Correct small
   // server differences through velocity, so a correction never stops the rows.
   const correction=Math.max(-rate*.35,Math.min(rate*.35,(progress-start)/180));
   board.motion={start,rate:rate+correction,receivedAt:now,limit:progress+maxPrediction};
   if(!compositorMotion(board))showRowOffset(board,start);
  }else{
   board.motion=null;
   compositorMotion(board);
   board.rows.style.removeProperty('transform');
   showRowOffset(board,progress);
  }
  for(let j=0;j<tileRowCount;j++){
   const gap=b.rows[j],visual=b.rowVisual?.[j];
   const hidden=!!visual?.hidden,fill=hidden?playerColor:visual?.color||'#202c40';
   const last=board.appearance[j];
   if(last&&last.gap===gap&&last.hidden===hidden&&last.fill===fill)continue;
   board.appearance[j]={gap,hidden,fill};
   for(let c=0;c<7;c++){
    const tile=tiles[j*7+c],obstacle=gap>=0&&gap!==c;
    update(tile.node,{
     fill:obstacle?'#080b10':fill,
     stroke:obstacle?'#cbd5e1':'#888'
    });
    if(hidden&&!obstacle){
     tile.sprite??=element('circle',{cx:x+c*20+10,cy:250-j*20,r:7},decorations);
     update(tile.sprite,{display:'inline',fill:playerColor});
    }else if(tile.sprite)update(tile.sprite,{display:'none'});
   }
  }
  update(player,{display:b.alive?'inline':'none',cx:x+(s.board?localLane??b.player:b.player)*20+10,fill:playerColor,
   stroke:b.shield>0||b.armed||b.protectedRow?'white':'none',
   opacity:b.shield>0&&Math.floor(b.shield*8)%2!==0?.25:1});
  update(eliminated,{display:b.alive?'none':'inline'});
 }
 const footer=s.type==='coop'?`Leben: ${s.lives}`+(s.teamScore===undefined?'':` · Team: ${s.teamScore}`):'VERSUS';
 const phase=s.ended?result(s):s.count>0?`Start: ${Math.ceil(s.count)}`:s.remaining!=null?`Zeit: ${Math.ceil(s.remaining)} s`:s.variant==='reverse'?'Umkehrmodus':s.variant==='rotation'?'Random Rotation':'';
 if(layout.footer.textContent!==footer)layout.footer.textContent=footer;
 if(layout.phase.textContent!==phase)layout.phase.textContent=phase;
 scheduleFall(root,layout);
 return root;
}
window.PixelView={render,summary,showLocalLane};
})();
