(() => {
'use strict';
const ns='http://www.w3.org/2000/svg';
function summary(s){return s.boards.map((b,i)=>`Spieler ${i+1} | ${b.score} Punkte${b.alive?'':' | Ausgeschieden'}${b.shield>0?' | Schutz':''}\n`+b.rows.slice(0,12).reverse().map((g,j)=>Array.from({length:7},(_,x)=>j===11&&x===b.player?'●':g>=0&&g!==x?'■':'·').join(' ')).join('\n')).join('\n\n')+(s.type==='coop'?'\nLeben: '+s.lives:'')+(s.count>0?' | Start: '+Math.ceil(s.count):'')+(s.remaining!=null?' | Zeit: '+Math.ceil(s.remaining)+' s':'')+(s.ended?' | Ende':'');}
function render(s){
 if(!document.createElementNS)return null;
 const el=(tag,attrs,parent,label)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(label!==undefined)n.textContent=label;if(parent)parent.appendChild(n);return n;};
 const root=el('svg',{viewBox:'0 0 304 310',width:'100%',role:'img','aria-label':summary(s)});
 for(const [i,b] of s.boards.entries()){
 const x=8+i*148;el('text',{x,y:12,fill:'currentColor','font-size':10},root,`Spieler ${i+1}: ${b.score}`);
 const board=s.variant==='rotation'?el('g',{transform:`translate(${x+70} 140) rotate(${s.angle||0}) scale(.48) translate(${-x-70} -140)`},root):root;
 el('rect',{x,y:20,width:140,height:240,fill:'#101827',rx:3},board);
 const playerColor=/^#[0-9a-f]{6}$/i.test(b.playerColor||'')?b.playerColor:i?'#f6c65b':'#55e5e5';
 const sprite=(cx,cy,attrs={})=>el('circle',{cx,cy,r:7,fill:playerColor,...attrs},board);
 const offset=Number.isFinite(b.offset)?Math.max(0,Math.min(1,b.offset))*20:0;
 for(let j=0;j<13;j++)for(let c=0;c<7;c++){const gap=b.rows[j];const rawTop=20+(11-j)*20+1+offset;const top=Math.max(20,rawTop);const height=Math.min(rawTop+18,260)-top;const v=b.rowVisual?.[j],obs=gap>=0&&gap!==c;if(height>0){el('rect',{x:x+c*20+1,y:top,width:18,height,fill:obs?'#080b10':v?.hidden?playerColor:v?.color||'#202c40',stroke:obs?'#cbd5e1':'#888','stroke-width':.5,rx:2},board);if(v?.hidden&&!obs&&height>=14)sprite(x+c*20+10,top+9);}}
 if(b.alive)sprite(x+b.player*20+10,250,{stroke:b.shield>0||b.armed||b.protectedRow?'white':'none','stroke-width':2,opacity:b.shield>0&&Math.floor(b.shield*8)%2!==0?.25:1});
 else el('text',{x:x+70,y:142,'text-anchor':'middle',fill:'white','font-size':12},root,'Ausgeschieden');
 }
 el('text',{x:152,y:278,'text-anchor':'middle',fill:'currentColor','font-size':12},root,s.type==='coop'?`Leben: ${s.lives}`:'VERSUS');
 el('text',{x:152,y:297,'text-anchor':'middle',fill:'currentColor','font-size':12},root,s.ended?'Ende':s.count>0?`Start: ${Math.ceil(s.count)}`:s.remaining!=null?`Zeit: ${Math.ceil(s.remaining)} s`:s.variant==='reverse'?'Umkehrmodus':s.variant==='rotation'?'Random Rotation':'');return root;
}
window.PixelView={render,summary};
})();
