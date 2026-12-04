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
const ns='http://www.w3.org/2000/svg';
const layouts=new WeakMap();

function update(node,attrs,label){
 for(const [key,value] of Object.entries(attrs)){
  if(value===null){node.removeAttribute(key);continue;}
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

function drawHazard(layer,index,tag,attrs,label){
 let node=layer.children[index];
 if(node?.localName!==tag){
  const replacement=document.createElementNS(ns,tag);
  if(node)node.replaceWith(replacement);
  else layer.appendChild(replacement);
  node=replacement;
 }
 update(node,attrs,label);
}

function render(s,previous){
 if(!document.createElementNS)return null;
 const single=Object.hasOwn(s,'board');
 if(single&&!s.board)return null;
 const boardCount=single?1:s.players.length;
 let root=previous,layout=layouts.get(root);
 if(!layout||layout.single!==single||layout.boards.length!==boardCount){
  root=element('svg',{viewBox:single?'0 0 360 410':'0 0 730 410',width:'100%',role:'img'});
  const boards=Array.from({length:boardCount},(_,index)=>{
   const field=element('g',{transform:`translate(${index*370} 20)`},root);
   element('rect',{width:360,height:360,fill:'#243247'},field);
   const hazards=element('g',{},field);
   const player=element('circle',{r:7,fill:single||index===0?'#55e5e5':'#f6c65b'},field);
   const label=element('text',{x:180,y:-5,fill:'currentColor','text-anchor':'middle'},field);
   return {hazards,player,label};
  });
  const caption=element('text',{x:single?180:365,y:400,fill:'currentColor','text-anchor':'middle','font-size':14},root);
  layout={single,boards,caption};
  layouts.set(root,layout);
 }
 const text=summary(s);
 update(root,{'aria-label':text});
 const effects=s.illusion!==false&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function draw(p,i,values,board){
  const color=p.swap?'#65baff':'#ff6978';
  const glow=p.swap?'#ff6978':'#65baff';
  let index=0;
  for(const h of values){
   if(h.kind==='rule'){
    drawHazard(board.hazards,index++,'text',{x:180,y:40,fill:'white','text-anchor':'middle','font-size':18},h.still?'STOPP!':'BEWEGEN!');
   }else if(Number.isFinite(h.drawX)&&Number.isFinite(h.drawY)&&h.drawX>=0&&h.drawX<=360&&h.drawY>=0&&h.drawY<=360){
    drawHazard(board.hazards,index++,'circle',{cx:h.drawX,cy:h.drawY,r:13,
     fill:h.fake||!h.active?'none':color,stroke:color,
     'stroke-dasharray':h.fake||!h.active?'6 5':'none',opacity:h.active?1:.45,
     style:effects&&h.active?`filter:drop-shadow(0 0 4px ${glow})`:null});
   }
  }
  while(board.hazards.childElementCount>index)board.hazards.lastElementChild.remove();
  update(board.player,{display:p.alive?'inline':'none',cx:p.x,cy:p.y,opacity:p.protectedUntil>s.clock?.5:1});
  const label=single?'Du · P'+(i+1):'P'+(i+1);
  update(board.label,{},label+(p.reverse?' ↔':''));
 }
 if(single)draw(s.board,s.viewer,s.board.hazards,layout.boards[0]);
 else s.players.forEach((p,i)=>draw(p,i,s.boards[i],layout.boards[i]));
 const caption=single?[mode(s),Math.floor(s.score),phase(s)].join(' · '):text;
 update(layout.caption,{},caption);
 return root;
}
window.TrustView={render,summary};
})();
