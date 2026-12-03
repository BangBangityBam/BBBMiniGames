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

function render(s){
 if(!document.createElementNS)return null;
 const el=(tag,attrs,parent,label)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
  if(parent)parent.appendChild(node);
  if(label)node.textContent=label;
  return node;
 };
 const root=el('svg',{viewBox:'0 0 360 390',width:'100%',role:'img','aria-label':summary(s)});
 const expanded=s.players.length>2;
 const color=i=>expanded?(i===s.viewer?pairColors[0]:rosterColors[i%rosterColors.length]):pairColors[i];
 el('rect',{width:360,height:360,fill:'#243247'},root);
 for(const h of s.hazards){
  const fill=h.active?'#ef4444':'#f6c65b';
  if(h.kind==='laser'){
   el('line',{x1:h.horizontal?0:h.lane,y1:h.horizontal?h.lane:0,x2:h.horizontal?360:h.lane,y2:h.horizontal?h.lane:360,stroke:fill,'stroke-width':h.active?34:2},root);
  }else{
   el('circle',{cx:h.kind==='zone'?h.x:h.drawX,cy:h.kind==='zone'?h.y:h.drawY,r:h.kind==='zone'?49:20,fill,opacity:h.active?.65:.3,stroke:fill},root);
  }
 }
 function number(p,i,fill){
  el('text',{x:p.x,y:p.y+3.5,fill,'text-anchor':'middle','font-size':10,'font-weight':700},root,String(i+1));
 }
 for(const p of s.shadows){
  el('circle',{cx:p.x,cy:p.y,r:7,fill:color(p.owner),opacity:p.revealed?1:.45,stroke:p.revealed?'white':'none'},root);
  if(expanded&&p.revealed)number(p,p.owner,'#101018');
 }
 if(s.variant==='Darkness'){
  const defs=el('defs',{},root);
  const mask=el('mask',{id:'shadow-darkness-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width:360,height:360},defs);
  el('rect',{width:360,height:360,fill:'white'},mask);
  for(const p of s.players)if(p.alive)el('circle',{cx:p.x,cy:p.y,r:95,fill:'black'},mask);
  el('rect',{width:360,height:360,fill:'#10131c',mask:'url(#shadow-darkness-mask)'},root);
 }
 function drawPlayer(i){
  const p=s.players[i];
  if(!p.alive)return;
  const own=expanded&&i===s.viewer;
  el('circle',{cx:p.x,cy:p.y,r:expanded?10:7,fill:color(i),stroke:own||p.protectedUntil>s.clock?'white':'black','stroke-width':own?3:2},root);
  if(expanded)number(p,i,'#101018');
 }
 for(const [i] of s.players.entries())if(!expanded||i!==s.viewer)drawPlayer(i);
 if(expanded&&s.players[s.viewer])drawPlayer(s.viewer);
 const caption=expanded
  ? [s.type==='coop'?'Leben: '+s.lives:'VERSUS',Math.floor(s.score),phase(s),Number.isInteger(s.viewer)?'Du: '+(s.viewer+1):''].filter(Boolean).join(' · ')
  : summary(s);
 el('text',{x:180,y:380,'text-anchor':'middle',fill:'currentColor','font-size':expanded?13:10},root,caption);
 return root;
}

window.ShadowView={render,summary};
})();
