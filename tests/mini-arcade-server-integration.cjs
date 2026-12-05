async function runIntegration({api,serve,create,createLobbySession,makeTransport,randomKey}) {
 let now=0, count=0;
 const sessions=[];
 const assert=(v,m)=>{if(!v)throw Error(m);count++;};
 const origin='https://127.0.0.1';
 const server=serve(create('coop:normal:0'),{
   allowedOrigins:[origin],createLobbySession,now:()=>now,
   clock:session=>{sessions.push(session);return {stop(){}};}
 });
 const transport=await makeTransport(server,origin);
 const base=transport.base||origin;
 const opts={trustedOrigins:[base],fetcher:transport.fetch};
 const reject=async(fn,status)=>{try{await fn();return false;}catch(e){return e.status===status;}};
 try {
 for(const game of ['pixel','arena','shadow','trust']) for(const mode of ['coop','versus']){
  const name=game+'/'+mode, begin=count;
  try{
   const preferences=game==='pixel'?{skill:'none',vision:0,color:'#abcdef'}:game==='trust'?{skill:'focus'}:{skill:'none'};
   const settings={game,mode,variant:game==='pixel'?'normal':'Classic',difficulty:0,rules:null,preferences};
   const {member:host,lobby}=await api.createFriendLobby({base,settings},opts);
   assert(lobby.game===game&&lobby.players.length===1,'create');
   const token=server.lobbyRegistry.hostCredential(lobby.id);
   const invite=await opts.fetcher(base+'/lobbies/'+lobby.id+'/invitations',{method:'POST',headers:{Authorization:'Bearer '+token}});
   assert(invite.status===201,'invite');
   const {ticket}=await invite.json();
   const guest=await api.redeemForLobby({base,lobbyId:lobby.id,ticket},{...opts,retryKey:randomKey()});
   const gs=await guest.snapshot();assert(gs.players.length===2,'join');
   assert(await reject(()=>guest.start(gs.settingsRevision),403),'guest start denied');
   assert(await reject(()=>host.start(gs.settingsRevision),409),'unready start denied');
   await guest.setReady(true,gs.settingsRevision);
   const hs=await host.setReady(true,gs.settingsRevision);
   assert(hs.players.every(p=>p.ready),'ready both');
   const start=await host.start(hs.settingsRevision);
   assert(start.status==='started'&&start.matchId===lobby.id,'start match');
   const hc=host.match(start.matchId),gc=guest.match(start.matchId);
   const h=await hc.attach();assert(h.waitingForPlayers,'wait for guest');
   const g=await gc.attach();assert(!g.waitingForPlayers&&g.viewer===1,'guest attachment');
   for(let i=0;i<65;i++){now+=50;for(const session of sessions)session.tick(.05);}
   const before=await gc.snapshot();assert(before.count===0,'countdown');
   const input=game==='pixel'?{kind:'move',direction:1}:{kind:'direction',x:1,y:0};
   assert(await gc.input(input),'guest input accepted');
   assert(!(await gc.input(game==='pixel'?{kind:'move',direction:100}:{kind:'direction',x:100,y:0})),'invalid input rejected');
   const after=await gc.snapshot();assert(after.game===game&&after.viewer===1,'guest snapshot');
   await gc.disconnect();assert(await reject(()=>gc.snapshot(),undefined),'disconnected client rejects');
   const again=await gc.attach();assert(again.viewer===1&&!again.waitingForPlayers,'reconnect');
   await hc.disconnect();await gc.disconnect();
   console.log('PASS '+name+': '+(count-begin)+' checks');
  }catch(e){throw Error(name+': '+e.message);}
 }
 return count;
 }finally{await transport.close();}
}

function runLargeSessions(createLobbySession){
 let passed=0;
 for(const game of ['pixel','arena','shadow','trust']) for(const mode of ['coop','versus']) for(const count of [3,8,16]){
  const name=game+'/'+mode+'/'+count;const begin=passed;
  const assert=(v,m)=>{if(!v)throw Error(name+': '+m);passed++;};
  const preferences=game==='pixel'?{skill:'none',vision:0,color:'#123456'}:game==='trust'?{skill:'focus'}:{skill:'none'};
  const lobby={id:name,game,mode,settingsRevision:1,settings:{variant:game==='pixel'?'normal':'Classic',difficulty:0,rules:null},players:new Map(Array.from({length:count},(_,i)=>['p'+i,{id:'p'+i,slot:i,preferences}]))};
  const session=createLobbySession(lobby);
  const peers=Array.from({length:count},(_,i)=>session.attachPlayer('p'+i));
  assert(peers.every(Boolean),'all attach');
  assert(session.attachPlayer('unknown')===null,'unknown identity rejected');
  const snapshots=peers.map(p=>p.snapshot());
  assert(snapshots.every((v,i)=>v.viewer===i&&v.game===game),'viewer identity');
  assert(snapshots.every(v=>game==='pixel'||game==='trust'?!!v.board&&!v.boards&&!v.players:v.players.length===count),'snapshot roster and private boards');
  for(let i=0;i<65;i++)session.tick(.05);
  assert(peers.every(p=>p.snapshot().count===0),'countdown');
  const i=count-1;
  const coord=v=>game==='pixel'?v.board.player:game==='trust'?v.board.x:v.players[v.viewer].x;
  const before=peers.map(p=>coord(p.snapshot()));
  const input=game==='pixel'?{kind:'move',direction:1,seq:1}:{kind:'direction',x:1,y:0,seq:1};
  assert(peers[i].input(input),'last-seat input accepted');
  assert(!peers[i].input(input),'replay rejected');
  session.tick(.05);
  const after=peers.map(p=>coord(p.snapshot()));
  assert(after[i]>before[i]&&after.slice(0,i).every((v,j)=>v===before[j]),'input affects only own player');
  if(game!=='pixel')assert(peers[i].input({kind:'direction',x:0,y:0,seq:2}),'stop input');
  const old=peers[i];old.disconnect();
  assert(old.snapshot()===null&&!old.input({...input,seq:5}),'disconnected seat invalid');
  peers[i]=session.attachPlayer('p'+i);
  assert(peers[i].snapshot().viewer===i&&old.snapshot()===null,'reconnect only new connection');
  const checkpoint=session.checkpoint();
  const restored=createLobbySession(lobby,{checkpoint});
  const restoredPeers=Array.from({length:count},(_,i)=>restored.attachPlayer('p'+i));
  assert(restoredPeers.every((p,i)=>JSON.stringify(p.snapshot())===JSON.stringify(peers[i].snapshot())),'checkpoint recovery identical');
  let rejected=false;try{createLobbySession(lobby,{checkpoint:{...checkpoint,settingsRevision:99}});}catch{rejected=true;}
  assert(rejected,'mismatched revision rejected');
  for(const p of [...peers,...restoredPeers])p.disconnect();
  console.log('PASS '+name+': '+(passed-begin)+' checks');
 }
 return passed;
}

'use strict';
// Read-only tests against a separately checked-out private server. Never copy server source here.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {randomBytes}=require('node:crypto');
const api=require('../authority-client.js');
const expected='3d4c2e09898f1f0cf7508bb20177a35c69a1a8d0';
const root=process.env.ARCADE_SERVER_DIR;
if(!root)throw Error('Set ARCADE_SERVER_DIR to a local private server checkout.');
const dir=fs.realpathSync(root);
const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'}).trim();
if(git('rev-parse','HEAD')!==expected||git('status','--porcelain'))throw Error('Use a clean server checkout at '+expected);
const {serve}=require(path.join(dir,'authority-http.cjs'));
const {create,createLobbySession}=require(path.join(dir,'authority-session.cjs'));
// Use real Node HTTP request/response routing without sockets by default.
// Optional loopback mode opens an actual HTTP socket, using a logical HTTPS
// client origin to exercise the same lobby code. This does not test TLS or CORS in a browser.
const loopback=process.argv.includes('--loopback');
async function makeTransport(server,origin){
 let local;
 if(loopback){
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  local='http://127.0.0.1:'+server.address().port;
 }
 const fetcher=async(url,opts={})=>{
  const u=new URL(url);
  if(u.origin!==origin)throw Error('External request refused');
  const headers=Object.fromEntries(Object.entries(opts.headers||{}).map(([k,v])=>[k.toLowerCase(),v]));
  headers.origin=origin;
  if(loopback)return fetch(local+u.pathname+u.search,{...opts,headers,redirect:'error'});
  return new Promise((resolve,reject)=>{
   const req={url:u.pathname+u.search,method:opts.method||'GET',headers,socket:{remoteAddress:'127.0.0.1'},
    async *[Symbol.asyncIterator](){if(opts.body!==undefined)yield Buffer.from(opts.body);}};
   let status=200;
   const res={setHeader(){},writeHead(s){status=s;this.headersSent=true;},end(body){
    resolve({status,ok:status>=200&&status<300,json:async()=>JSON.parse(body)});
   }};
   const handler=server.listeners('request')[0];
   Promise.resolve(handler(req,res)).catch(reject);
  });
 };
 return {base:origin,fetch:fetcher,close:async()=>{
  if(loopback)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections?.();});
  else server.emit('close');
 }};
}
(async()=>{
 const integration=await runIntegration({api,serve,create,createLobbySession,makeTransport,randomKey:()=>randomBytes(32).toString('hex')});
 const large=runLargeSessions(createLobbySession);
 if(integration!==120||large!==306)throw Error('Unexpected check count '+integration+'/'+large);
 console.log('PASS '+integration+' client/server + '+large+' large-session checks ('+(loopback?'loopback HTTP':'in-process HTTP')+')');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
