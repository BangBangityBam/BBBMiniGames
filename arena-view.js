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

function element(tag,attrs,parent,label){
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
 if(parent)parent.appendChild(node);
 if(label)node.textContent=label;
 return node;
}

function render(s,previous,allowLocalMovement=false){
 if(!document.createElementNS)return null;
 let root=previous,board=boards.get(root);
 if(!board||board.size!==s.size||board.cells.length!==s.cells.length){
  window.TrustView?.stopLocalMovement(previous);
  root=element('svg',{viewBox:'0 0 360 390',width:'100%',role:'img'});
  const unit=360/s.size;
  const cells=s.cells.map((_,i)=>element('rect',{
   x:i%s.size*unit,y:Math.floor(i/s.size)*unit,width:unit-1,height:unit-1
  },root));
  const actors=element('g',{},root);
  const caption=element('text',{x:180,y:380,'text-anchor':'middle',fill:'currentColor'},root);
  board={size:s.size,cells,states:[],actors,caption};
  boards.set(root,board);
 }
 const label=summary(s);
 if(root.getAttribute('aria-label')!==label)root.setAttribute('aria-label',label);
 for(const [i,{state}] of s.cells.entries()){
  if(board.states[i]===state)continue;
  board.cells[i].setAttribute('fill',String(cellColors[state]));
  board.states[i]=state;
 }
 const {actors,caption:captionNode}=board;
 const expanded=s.players.length>2;
 const movement=window.TrustView;
 const localViewer=allowLocalMovement&&movement&&s.players[s.viewer]?.alive&&s.pull?.target!==s.viewer
  &&Number.isFinite(s.speed)&&s.speed>0?s.viewer:null;
 const ability=s.abilities[s.viewer];
 // Jump and Swap change the authoritative position independently of held input.
 const relocation=ability?.skill==='jump'||ability?.skill==='swapEnemy'?ability.readyAt:0;
 if(localViewer===null||board.relocation!==relocation)movement?.stopLocalMovement(root);
 board.relocation=relocation;
 actors.replaceChildren();
 for(const a of s.abilities){
  if(a.zone&&a.zone.until>s.clock)element('circle',{cx:a.zone.x,cy:a.zone.y,r:a.zone.radius,fill:'#4ade8055',stroke:'#4ade80'},actors);
 }
 for(const b of s.bots){
  element('circle',{cx:b.x,cy:b.y,r:6,fill:teamColors[b.team]??(b.ally?'#86efac':'#ef4444')},actors);
 }
 function drawPlayer(i){
  const p=s.players[i];
  if(!p.alive)return;
  const own=expanded&&i===s.viewer;
  const fill=expanded?(teamColors[p.team]??(own?'#55e5e5':'#e2e8f0')):teamColors[i];
  const stroke=own||p.protectedUntil>s.clock?'white':'black';
  const markerStyle={r:expanded?10:8,fill,stroke,'stroke-width':own?3:2};
  const labelStyle={fill:'#101018','text-anchor':'middle','font-size':10,'font-weight':700};
  if(i===localViewer){
   const marker=board.localMarker??=element('circle',{});
   for(const [key,value] of Object.entries(markerStyle)){
    if(marker.getAttribute(key)!==String(value))marker.setAttribute(key,value);
   }
   actors.appendChild(marker);
   const label=expanded?(board.localLabel??=element('text',labelStyle)):null;
   if(label){
    label.textContent=String(i+1);
    actors.appendChild(label);
   }
   movement.trackLocalPlayer(root,marker,p,label,s.speed);
  }else{
   element('circle',{cx:p.x,cy:p.y,...markerStyle},actors);
   if(expanded)element('text',{x:p.x,y:p.y+3.5,...labelStyle},actors,String(i+1));
  }
 }
 for(const [i] of s.players.entries())if(!expanded||i!==s.viewer)drawPlayer(i);
 if(expanded&&s.players[s.viewer])drawPlayer(s.viewer);
 const caption=expanded
  ? [s.type==='coop'?'Leben: '+s.lives:'VERSUS',s.count>0?'Start: '+Math.ceil(s.count):s.ended?result(s):'',Number.isInteger(s.viewer)?'Du: '+(s.viewer+1):''].filter(Boolean).join(' · ')
  : label;
 const fontSize=expanded?'13':'10';
 if(captionNode.getAttribute('font-size')!==fontSize)captionNode.setAttribute('font-size',fontSize);
 if(captionNode.textContent!==caption)captionNode.textContent=caption;
 return root;
}

window.ArenaView={render,summary};
})();
