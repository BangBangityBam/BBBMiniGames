(()=>{'use strict';

const teamColors=['#55e5e5','#f6c65b'];
const cellColors=['#34465c','#e6a23c','#101018'];
const boards=new WeakMap();

function result(s){
 if(s.type==='coop')return s.won?'Sieg':'Ende';
 if(s.winner===null)return 'Unentschieden';
 if(Number.isInteger(s.winnerTeam))return 'Team '+(s.winnerTeam+1)+' gewinnt';
 return 'Spieler '+(s.winner+1)+' gewinnt';
}

function summary(s){
 const phase=s.count>0?'Start: '+Math.ceil(s.count):s.ended?result(s):'Spiel läuft';
 let text='Last Pixel Standing | '+s.variant+' | '+(s.type==='coop'?'Leben: '+s.lives:'VERSUS')+' | '+phase;
 if(s.players.length>2&&Number.isInteger(s.viewer)){
  const own=s.players[s.viewer];
  text+=' | Du: '+(s.viewer+1);
  if(Number.isInteger(own?.team))text+=' · Team '+(own.team+1);
 }
 return text;
}

function update(node,attrs){
 for(const [key,value] of Object.entries(attrs)){
  const text=String(value);
  if(node.getAttribute(key)!==text)node.setAttribute(key,text);
 }
}

function element(tag,attrs,parent){
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 update(node,attrs);
 if(parent)parent.appendChild(node);
 return node;
}

function paintActor(actor,x,y){
 if(actor.x===x&&actor.y===y)return;
 actor.x=x;
 actor.y=y;
 actor.node.setAttribute('transform',`translate(${x} ${y})`);
}

function createGrid(root,size,count){
 const unit=360/size;
 const tile=unit-1;
 const paths=Array.from({length:count},(_,i)=>
  `M${i%size*unit} ${Math.floor(i/size)*unit}h${tile}v${tile}h${-tile}z`);
 const layers=cellColors.map(fill=>element('path',{fill},root));
 layers[0].setAttribute('d',paths.join(' '));
 return {paths,layers,states:[]};
}

function paintGrid(grid,cells){
 let dirty=false;
 for(let i=0;i<cells.length;i++){
  const state=cells[i].state;
  if(grid.states[i]===state)continue;
  grid.states[i]=state;
  dirty=true;
 }
 if(!dirty)return;
 const warning=[],holes=[];
 for(let i=0;i<grid.states.length;i++){
  if(grid.states[i]===1)warning.push(grid.paths[i]);
  if(grid.states[i]===2)holes.push(grid.paths[i]);
 }
 update(grid.layers[1],{d:warning.join(' ')});
 update(grid.layers[2],{d:holes.join(' ')});
}

function render(s,previous,online=false){
 if(!document.createElementNS)return null;
 let root=previous,board=boards.get(root);
 if(board?.frame)cancelAnimationFrame(board.frame);
 if(!board||board.size!==s.size||board.count!==s.cells.length){
  window.TrustView?.stopLocalMovement(previous);
  root=element('svg',{viewBox:'0 0 360 390',width:'100%',role:'img'});
  const grid=createGrid(root,s.size,s.cells.length);
  const actors=element('g',{},root);
  const caption=element('text',{x:180,y:380,'text-anchor':'middle',fill:'currentColor'},root);
  board={size:s.size,count:s.cells.length,grid,actors,caption,actorNodes:new Map()};
  boards.set(root,board);
 }
 const label=summary(s);
 if(root.getAttribute('aria-label')!==label)root.setAttribute('aria-label',label);
 paintGrid(board.grid,s.cells);
 const {actors,caption:captionNode}=board;
 const expanded=s.players.length>2;
 const movement=window.TrustView;
 const active=online&&!s.waitingForPlayers&&!s.ended&&s.count===0;
 const localViewer=active&&movement&&s.players[s.viewer]?.alive&&s.pull?.target!==s.viewer
  &&Number.isFinite(s.speed)&&s.speed>0?s.viewer:null;
 const ability=s.abilities[s.viewer];
 // Jump and Swap change the authoritative position independently of held input.
 const relocation=ability?.skill==='jump'||ability?.skill==='swapEnemy'?ability.readyAt:0;
 if(localViewer===null||board.relocation!==relocation)movement?.stopLocalMovement(root);
 board.relocation=relocation;

 const now=performance.now();
 const previousSnapshot=board.snapshot;
 const gap=previousSnapshot?now-board.receivedAt:0;
 const duration=active&&gap>0&&gap<=320?Math.min(160,gap):0;
 const previousActors=board.positions;
 const positions=new Map(), animated=[];
 const previousNodes=board.actorNodes, actorNodes=new Map(), layers=[];
 board.snapshot=active?s:null;
 board.receivedAt=now;
 board.positions=positions;
 board.actorNodes=actorNodes;
 board.frame=0;
 function actorNode(key,tag,attrs,parent=actors){
  const node=previousNodes.get(key)??element(tag,{});
  update(node,attrs);
  actorNodes.set(key,node);
  if(parent===actors)layers.push(node);
  else if(node.parentNode!==parent)parent.appendChild(node);
  return node;
 }
 function place(key,node,position,continuous){
  const previous=previousActors?.get(key);
  const prior=continuous&&duration>0?previous:null;
  const actor={node,x:previous?.x,y:previous?.y,
   fromX:prior?.x??position.x,fromY:prior?.y??position.y,toX:position.x,toY:position.y};
  paintActor(actor,actor.fromX,actor.fromY);
  positions.set(key,actor);
  if(actor.fromX!==actor.toX||actor.fromY!==actor.toY)animated.push(actor);
 }

 for(const [i,a] of s.abilities.entries()){
  if(a.zone&&a.zone.until>s.clock)actorNode('zone'+i,'circle',{cx:a.zone.x,cy:a.zone.y,r:a.zone.radius,fill:'#4ade8055',stroke:'#4ade80'});
 }
 // Bots have no stable IDs in snapshots. Reset after a removal or a swap.
 const sameBots=previousSnapshot?.bots.length===s.bots.length&&!s.abilities.some((ability,i)=>
  ability.skill==='swapEnemy'&&ability.readyAt!==previousSnapshot.abilities[i]?.readyAt);
 for(const [i,b] of s.bots.entries()){
  const key='bot'+i;
  const node=actorNode(key,'circle',{cx:0,cy:0,r:6,fill:teamColors[b.team]??(b.ally?'#86efac':'#ef4444')});
  place(key,node,b,sameBots);
 }
 function drawPlayer(i){
  const p=s.players[i];
  if(!p.alive)return;
  const local=i===s.viewer;
  const own=expanded&&local;
  const fill=expanded?(teamColors[p.team]??(own?'#55e5e5':'#e2e8f0')):teamColors[i];
  const stroke=own||p.protectedUntil>s.clock?'white':'black';
  const key='player'+i;
  const group=local?actors:actorNode(key,'g',{});
  const marker=actorNode('marker'+i,'circle',{r:expanded?10:8,fill,stroke,'stroke-width':own?3:2},group);
  const label=expanded?actorNode('number'+i,'text',{fill:'#101018','text-anchor':'middle','font-size':10,'font-weight':700},group):null;
  if(label&&label.textContent!==String(i+1))label.textContent=String(i+1);
  if(i===localViewer){
   movement.trackLocalPlayer(root,marker,p,label,s.speed);
  }else if(local){
   update(marker,{cx:p.x,cy:p.y});
   if(label)update(label,{x:p.x,y:p.y+3.5});
  }else{
   update(marker,{cx:0,cy:0});
   if(label)update(label,{x:0,y:3.5});
   const ability=s.abilities[i];
   const relocated=(ability?.skill==='jump'||ability?.skill==='swapEnemy')
    &&ability.readyAt!==previousSnapshot?.abilities[i]?.readyAt;
   const continuous=p.protectedUntil===previousSnapshot?.players[i]?.protectedUntil&&!relocated;
   place(key,group,p,continuous);
  }
 }
 for(const [i] of s.players.entries())if(!expanded||i!==s.viewer)drawPlayer(i);
 if(expanded&&s.players[s.viewer])drawPlayer(s.viewer);
 for(const [key,node] of previousNodes)if(!actorNodes.has(key))node.remove();
 let next=actors.firstElementChild;
 for(const node of layers){
  if(node===next)next=next.nextElementSibling;
  else actors.insertBefore(node,next);
 }
 const caption=expanded
  ? [s.type==='coop'?'Leben: '+s.lives:'VERSUS',s.count>0?'Start: '+Math.ceil(s.count):s.ended?result(s):'',Number.isInteger(s.viewer)?'Du: '+(s.viewer+1):''].filter(Boolean).join(' · ')
  : label;
 const fontSize=expanded?'13':'10';
 if(captionNode.getAttribute('font-size')!==fontSize)captionNode.setAttribute('font-size',fontSize);
 if(captionNode.textContent!==caption)captionNode.textContent=caption;
 if(animated.length){
  function animate(time){
   board.frame=0;
   if(!root.isConnected)return;
   const mix=Math.max(0,Math.min(1,(time-now)/duration));
   for(const a of animated)paintActor(a,a.fromX+(a.toX-a.fromX)*mix,a.fromY+(a.toY-a.fromY)*mix);
   if(mix<1)board.frame=requestAnimationFrame(animate);
  }
  board.frame=requestAnimationFrame(animate);
 }
 return root;
}

window.ArenaView={render,summary};
})();
