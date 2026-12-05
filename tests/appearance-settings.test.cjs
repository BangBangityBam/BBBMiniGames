// Run: node --test tests/appearance-settings.test.cjs
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');

function testAppearance(source) {
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 class Element{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attrs={};this.listeners={};this.style={setProperty(){},removeProperty(){}};this._text="";this.open=false;}
  get textContent(){return this._text+this.children.map(c=>c.textContent||"").join("")}
  set textContent(v){this._text=v;this.children=[]}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  add(n){this.append(n)}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,v){this.listeners[k]=v}
  showModal(){this.open=true}
  close(){this.open=false;this.listeners.close?.()}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 }
 const body=new Element("body"),root=new Element("html");
 const descendants=(e)=>[e,...e.children.flatMap(descendants)];
 const document={body,documentElement:root,createElement:t=>new Element(t),getElementById:id=>descendants(body).find(e=>e.id===id),querySelectorAll:s=>descendants(body).filter(e=>e.tagName==="SELECT"&&Object.hasOwn(e.dataset,"appearance"))};
 const themes=[{name:"Saved theme",colors:Object.fromEntries(["bg","panel","fg","accent","edge","shadow"].map(k=>[k,"#123456"]))}];
 const initial={theme:"dark",appDesign:"gaming",customThemes26:themes,activeTheme26:0,best:[123,456],designs:[{name:"Custom"}],seal:"untouched",rounds:[3],unknown:{keep:true}};
 let raw=JSON.stringify(initial),writes=0,blocked=false;
 const localStorage={getItem:()=>raw,setItem:(key,value)=>{if(blocked)throw Error("Quota");raw=value;writes++}};
 let alerts=0;const window={arcadeUi:{language:()=>0,translate:v=>v,ignoreRepeatedOpeningClick(){}},addEventListener(){},dispatchEvent(){}};
 function Option(name,value){const e=new Element("option");e.textContent=name;e.value=value;return e}
 new Function("window","document","localStorage","matchMedia","Option","alert","Event",source)(window,document,localStorage,()=>({matches:false,addEventListener(){}}),Option,()=>{alerts++},function Event(){});
 const api=window.arcadeAppearance;const button=api.settingsButton();
 assert(button.dataset.appearance==="settings","Shared settings category missing");
 button.onclick();api.openSettings();assert(body.children.length===1,"Duplicate dialog");
 let dialog=body.children[0];const rows=dialog.children.filter(x=>x.className==="arcade-appearance-row");
 assert(rows.length===2&&dialog.open,"Missing settings rows");assert(writes===0,"Opening changed saved data");
 const scheme=rows[0].children[0].children[0],design=rows[1].children[0].children[0];
 assert(scheme.value==="dark"&&design.value==="gaming","Saved choices not loaded");
 scheme.value="light";scheme.onchange();assert(JSON.parse(raw).theme==="light","Scheme change failed");assert(JSON.parse(raw).activeTheme26===0,"Scheme deactivated theme");
 rows[0].children[1].onclick();assert(JSON.parse(raw).theme==="device"&&scheme.value==="device","Scheme reset failed");
 rows[1].children[1].onclick();assert(JSON.parse(raw).appDesign==="retro"&&JSON.parse(raw).activeTheme26===-1&&design.value==="retro","Design reset failed");
 blocked=true;scheme.value="dark";scheme.onchange();assert(scheme.value==="device"&&alerts===1,"Failed storage write not reverted");
 blocked=false;
 for(const k of ["customThemes26","best","designs","seal","rounds","unknown"])assert(JSON.stringify(JSON.parse(raw)[k])===JSON.stringify(initial[k]),"Saved data changed: "+k);
 dialog.children.at(-1).onclick();assert(body.children.length===0,"Dialog not removed");button.onclick();assert(body.children.length===1,"Cannot reopen dialog");
}

test('shared appearance dialog preserves saved progress and handles storage failures', () => {
  testAppearance(readFileSync(resolve(__dirname, '../arcade-appearance.js'), 'utf8'));
});
test('quick restart has one settings control', () => {
  const game = readFileSync(resolve(__dirname, '../game.js'), 'utf8');
  if (game.includes('onchange="cfg.quickRestart24=this.checked;save()"') ||
      !game.includes('cfg.quickRestart24 = qc.checked;')) throw Error('Unexpected quick restart controls');
});
