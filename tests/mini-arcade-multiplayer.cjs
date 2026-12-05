// Isolated two-peer regression for all four shared game engines. No remote endpoints.
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const sandbox=vm.createContext({performance:{now:()=>0}});
sandbox.window=sandbox;
for(const file of ["pixel-online.js","arena-online.js","shadow-online.js","trust-online.js","match-network.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),sandbox,{filename:file});

function assert(value, message) { if (!value) throw Error(message); }
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function run(w) {
 const results=[];
 for (const game of ['pixel','arena','shadow','trust']) for (const type of ['coop','versus']) {
  const mode=game==='pixel'?type+':normal:0':{game,type};
  let host,guest,h,g,clock=1000,starts=0,locks=0;
  const queue=[];
  const drain=()=>{let n=0;while(queue.length){assert(++n<1000,'message loop');const [peer,msg]=queue.shift();peer.receive(msg);}};
  const opts={clock:()=>clock,random:()=>.45,transferable:true,schedule:()=>1,cancel:()=>{}};
  host=w.ArcadeMatch.create({...opts,host:true,send:m=>queue.push([guest,m]),onSnapshot:s=>h=s,onStart:()=>starts++});
  guest=w.ArcadeMatch.create({...opts,host:false,send:m=>queue.push([host,m]),onSnapshot:s=>g=s,onLock:()=>locks++});
  const check=(value,label)=>{assert(value,game+' '+type+': '+label);results.push(game+' '+type+': '+label);};
  const tick=()=>{clock+=100;host.tick(.1);drain();};
  const positions=s=>game==='pixel'?s.boards.map(b=>b.player):s.players.map(p=>p.x);
  try{
   host.requestStart(mode,'#abcdef');drain();
   check(h&&g&&host.isActive()&&guest.isActive()&&starts===1&&locks===1,'start handshake');
   for(let i=0;i<32;i++)tick();
   check(g.count===0&&equal(positions(h),positions(g)),'countdown and synchronized snapshot');
   const before=positions(g);
   if(game==='pixel')guest.move(1);else guest.direction(1,0);
   const input=queue[0][1];drain();tick();
   const after=positions(g);
   check(after[0]===before[0]&&after[1]>before[1]&&equal(after,positions(h)),'guest controls only own player');
   if(game!=='pixel'){guest.direction(0,0);drain();tick();}
   const stopped=positions(g);
   host.receive(input);host.receive('{');host.receive(JSON.stringify({kind:'move',seq:999,direction:100}));
   host.receive(JSON.stringify({kind:'direction',seq:999,x:100,y:0}));
   tick();
   check(equal(stopped,positions(g)),'replayed and malformed inputs ignored');
   const previous=g;
   host.disconnect();guest.disconnect();
   tick();check(g===previous,'disconnected guest receives no snapshot');
   check(guest.reconnect()&&host.reconnect(),'reconnect accepted');drain();
   check(equal(positions(h),positions(g))&&!!guest.standbyCheckpoint(),'state resynchronized');
   const checkpoint=host.authorityCheckpoint();
   host.disconnect();guest.disconnect();
   check(host.reconcile({nextEpoch:1,winner:'guest',checkpoint})&&guest.reconcile({nextEpoch:1,winner:'guest',checkpoint}),'authenticated authority handover');
   check(host.reconnect()&&guest.reconnect(),'handover reconnect');drain();
   const old=positions(h);
   clock+=100;if(game==='pixel')host.move(-1);else host.direction(-1,0);drain();
   guest.tick(.1);drain();
   const next=positions(h);
   check(next[0]<old[0]&&next[1]===old[1]&&equal(next,positions(g)),'controls after authority handover');
  }finally{host.dispose();guest.dispose();}
 }
 return results;
}

const passed=run(sandbox);
for(const name of passed)console.log('PASS '+name);
console.log(passed.length+' multiplayer assertions passed');
