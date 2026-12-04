(()=>{'use strict';

const pairColors=['#55e5e5','#f6c65b'];
const rosterColors=['#f6c65b','#a5b4fc','#86efac','#f9a8d4','#fdba74','#93c5fd','#e2e8f0'];

function phase(s){
 if(s.count>0)return 'Start: '+Math.ceil(s.count);
 if(!s.ended)return 'Spiel läuft';
 if(s.type==='coop')return 'Ende';
 return s.winner===null?'Unentschieden':'Spieler '+(s.winner+1)+' gewinnt';
}

function summary(s){
 const mode=s.type==='coop'?'Leben: '+s.lives:'VERSUS';
 const player=s.players.length>2&&Number.isInteger(s.viewer)?' | Du: '+(s.viewer+1):'';
 return 'Escape Your Shadow | '+s.variant+' | '+mode+' | '+Math.floor(s.score)+' | '+phase(s)+player;
}

const ns='http://www.w3.org/2000/svg';
const frames=new WeakMap();
let nextMaskId=0;

function update(node,attrs,label){
 for(const [key,value] of Object.entries(attrs)){
  const text=String(value);
  if(node.getAttribute(key)!==text)node.setAttribute(key,text);
 }
 if(label!==undefined&&node.textContent!==label)node.textContent=label;
}

function element(tag,attrs,parent){
 const node=document.createElementNS(ns,tag);
 update(node,attrs);
 if(parent)parent.appendChild(node);
 return node;
}

function draw(parent,index,tag,attrs,label){
 let node=parent.children[index];
 if(node?.localName!==tag){
  const replacement=document.createElementNS(ns,tag);
  if(node)node.replaceWith(replacement);
  else parent.appendChild(replacement);
  node=replacement;
 }
 update(node,attrs,label);
 return node;
}

function trim(parent,count){
 while(parent.childElementCount>count)parent.lastElementChild.remove();
}

function render(s,previous,allowLocalMovement=false){
 if(!document.createElementNS)return null;
 let root=previous,frame=frames.get(root);
 if(!frame){
  root=element('svg',{viewBox:'0 0 360 390',width:'100%',role:'img'});
  element('rect',{width:360,height:360,fill:'#243247'},root);
  const hazards=element('g',{},root);
  const shadows=element('g',{},root);
  const darkness=element('g',{},root);
  const players=element('g',{},root);
  const caption=element('text',{x:180,y:380,'text-anchor':'middle',fill:'currentColor'},root);
  frame={hazards,shadows,darkness,players,caption};
  frames.set(root,frame);
 }
 const {hazards,shadows,darkness,players,caption}=frame;
 const label=summary(s);
 update(root,{'aria-label':label});
 const expanded=s.players.length>2;
 const color=i=>expanded?(i===s.viewer?pairColors[0]:rosterColors[i%rosterColors.length]):pairColors[i];
 for(const [i,h] of s.hazards.entries()){
  const fill=h.active?'#ef4444':'#f6c65b';
  if(h.kind==='laser'){
   draw(hazards,i,'line',{x1:h.horizontal?0:h.lane,y1:h.horizontal?h.lane:0,x2:h.horizontal?360:h.lane,y2:h.horizontal?h.lane:360,stroke:fill,'stroke-width':h.active?34:2});
  }else{
   draw(hazards,i,'circle',{cx:h.kind==='zone'?h.x:h.drawX,cy:h.kind==='zone'?h.y:h.drawY,r:h.kind==='zone'?49:20,fill,opacity:h.active?.65:.3,stroke:fill});
  }
 }
 trim(hazards,s.hazards.length);
 function number(layer,index,p,i){
  return draw(layer,index,'text',{x:p.x,y:p.y+3.5,fill:'#101018','text-anchor':'middle','font-size':10,'font-weight':700},String(i+1));
 }
 let shadowIndex=0;
 for(const p of s.shadows){
  draw(shadows,shadowIndex++,'circle',{cx:p.x,cy:p.y,r:7,fill:color(p.owner),opacity:p.revealed?1:.45,stroke:p.revealed?'white':'none'});
  if(expanded&&p.revealed)number(shadows,shadowIndex++,p,p.owner);
 }
 trim(shadows,shadowIndex);
 update(darkness,{display:s.variant==='Darkness'?'inline':'none'});
 if(s.variant==='Darkness'){
  if(!frame.mask){
   const id='arcade-shadow-mask-'+(++nextMaskId);
   const defs=element('defs',{},darkness);
   const mask=element('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:360,height:360},defs);
   element('rect',{width:360,height:360,fill:'white'},mask);
   element('rect',{width:360,height:360,fill:'#10131c',mask:'url(#'+id+')'},darkness);
   frame.mask=mask;
  }
  let index=1;
  for(const p of s.players)if(p.alive)draw(frame.mask,index++,'circle',{cx:p.x,cy:p.y,r:95,fill:'black'});
  trim(frame.mask,index);
 }
 let playerIndex=0;
 const movement=window.TrustView;
 const localViewer=allowLocalMovement&&s.variant==='Classic'&&!s.custom&&s.players[s.viewer]?.alive
  ?s.viewer:null;
 if(localViewer===null)movement?.stopLocalMovement(root);
 function drawPlayer(i){
  const p=s.players[i];
  if(!p.alive)return;
  const own=expanded&&i===s.viewer;
  const local=i===localViewer&&movement;
  const position=local?{}:{cx:p.x,cy:p.y};
  const marker=draw(players,playerIndex++,'circle',{...position,r:expanded?10:7,fill:color(i),stroke:own||p.protectedUntil>s.clock?'white':'black','stroke-width':own?3:2});
  const label=expanded?number(players,playerIndex++,p,i):null;
  if(local)movement.trackLocalPlayer(root,marker,p,label);
 }
 for(const [i] of s.players.entries())if(!expanded||i!==s.viewer)drawPlayer(i);
 if(expanded&&s.players[s.viewer])drawPlayer(s.viewer);
 trim(players,playerIndex);
 const captionText=expanded
  ? [s.type==='coop'?'Leben: '+s.lives:'VERSUS',Math.floor(s.score),phase(s),Number.isInteger(s.viewer)?'Du: '+(s.viewer+1):''].filter(Boolean).join(' · ')
  : label;
 update(caption,{'font-size':expanded?13:10},captionText);
 return root;
}

window.ShadowView={render,summary};
})();
