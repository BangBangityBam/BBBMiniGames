(()=>{'use strict';
function phase(s){
 if(s.count>0)return 'Start: '+Math.ceil(s.count);
 if(!s.ended)return 'Spiel läuft';
 if(s.type==='coop')return 'Ende';
 return s.winner===null?'Unentschieden':'Spieler '+(s.winner+1)+' gewinnt';
}
function mode(s){return s.type==='coop'?'Leben: '+s.lives:'VERSUS';}
function summary(s){
 const own=s.board&&Number.isInteger(s.viewer)?' | Du: '+(s.viewer+1):'';
 return 'Trust Your Eyes | '+s.variant+' | '+mode(s)+' | '+Math.floor(s.score)+' | '+phase(s)+own;
}
function render(s){
 if(!document.createElementNS)return null;
 const single=Object.hasOwn(s,'board');
 if(single&&!s.board)return null;
 const el=(tag,attrs,parent,label)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  if(parent)parent.appendChild(node);
  if(label)node.textContent=label;
  return node;
 };
 const root=el('svg',{viewBox:single?'0 0 360 410':'0 0 730 410',width:'100%',role:'img','aria-label':summary(s)});
 function draw(p,i,hazards){
  const g=el('g',{transform:`translate(${single?0:i*370} 20)`},root);
  el('rect',{width:360,height:360,fill:'#243247'},g);
  const color=p.swap?'#65baff':'#ff6978';
  for(const h of hazards){
   if(h.kind==='rule'){
    el('text',{x:180,y:40,fill:'white','text-anchor':'middle','font-size':18},g,h.still?'STOPP!':'BEWEGEN!');
    continue;
   }
   if(!Number.isFinite(h.drawX)||!Number.isFinite(h.drawY)||h.drawX<0||h.drawX>360||h.drawY<0||h.drawY>360)continue;
   el('circle',{cx:h.drawX,cy:h.drawY,r:13,fill:h.fake||!h.active?'none':color,stroke:color,'stroke-dasharray':h.fake||!h.active?'6 5':'none',opacity:h.active?1:.45,...(s.illusion!==false&&h.active&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?{style:`filter:drop-shadow(0 0 4px ${p.swap?'#ff6978':'#65baff'})`}:{})},g);
  }
  if(p.alive)el('circle',{cx:p.x,cy:p.y,r:7,fill:single||i===0?'#55e5e5':'#f6c65b',opacity:p.protectedUntil>s.clock?.5:1},g);
  const label=single?'Du · P'+(i+1):'P'+(i+1);
  el('text',{x:180,y:-5,fill:'currentColor','text-anchor':'middle'},g,label+(p.reverse?' ↔':''));
 }
 if(single)draw(s.board,s.viewer,s.board.hazards);
 else s.players.forEach((p,i)=>draw(p,i,s.boards[i]));
 const caption=single?[mode(s),Math.floor(s.score),phase(s)].join(' · '):summary(s);
 el('text',{x:single?180:365,y:400,fill:'currentColor','text-anchor':'middle','font-size':14},root,caption);
 return root;
}
window.TrustView={render,summary};
})();
