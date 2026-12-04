(() => {
'use strict';
// Fetch adapter for a same-origin authority endpoint; credentials stay in memory.
function endpoint(base,trustedOrigins) {
 if(typeof base!=='string')throw Error('Invalid authority endpoint');
 if(base!==''){
  let url;try{url=new URL(base);}catch{throw Error('Invalid authority endpoint');}
  if(url.username||url.password||url.search||url.hash||url.pathname!=='/'||!['https:','http:'].includes(url.protocol)|| (url.protocol==='http:'&&!['127.0.0.1','[::1]'].includes(url.hostname)))throw Error('Invalid authority endpoint');
  base=url.origin;
 }else if(globalThis.location && globalThis.location.protocol!=='https:' && !(globalThis.location.protocol==='http:'&&['127.0.0.1','[::1]'].includes(globalThis.location.hostname)))throw Error('Invalid authority endpoint');
 if(trustedOrigins!==undefined){
  if(!Array.isArray(trustedOrigins)||!trustedOrigins.every(x=>typeof x==='string'))throw Error('Invalid authority trust policy');
  const origin=base||globalThis.location?.origin;
  if(!origin||!trustedOrigins.includes(origin))throw Error('Untrusted authority endpoint');
 }
 return base;
}
function create({base='',token,matchId,fetcher=globalThis.fetch,timeout=5000,trustedOrigins}) {
 base=endpoint(base,trustedOrigins);
 if(!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid credential');
 if(matchId!==undefined&&(typeof matchId!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(matchId)))throw Error('Invalid match ID');
 let id=null,seq=0,generation=0, lifecycle=Promise.resolve(), watching=false, stopWatch=null;
 function serialize(fn){const next=lifecycle.then(fn);lifecycle=next.catch(()=>{});return next;}
 async function request(path,connection,body){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeout);
  try{const headers={Authorization:'Bearer '+token};if(matchId!==undefined)headers['X-Match-Id']=matchId;if(connection)headers['X-Connection-Id']=connection;if(body!==undefined)headers['Content-Type']='application/json';
   // The server sends Cache-Control: no-store for responses. Keep the browser's CORS preflight cache usable.
   const r=await fetcher(base+path,{method:path==='/snapshot'?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal,redirect:'error',credentials:'omit'});
   if(!r.ok)throw Object.assign(Error('Authority HTTP '+r.status),{status:r.status});return await r.json();
  }finally{clearTimeout(timer);}
 }
 function current(){if(!id)throw Error('Not attached');return id;}
 const api={attach(){return serialize(async()=>{const g=++generation;id=null;const result=await request('/attach');if(g!==generation)throw Error('Superseded attachment');if(!/^[a-f0-9]{64}$/.test(result.id))throw Error('Invalid connection ID');id=result.id;seq=0;return result.snapshot;});},async snapshot(){const g=generation;const result=await request('/snapshot',current());if(g!==generation)throw Error('Superseded connection');return result;},async input(p){const g=generation;const result=await request('/input',current(),{...p,seq:++seq});if(g!==generation)throw Error('Superseded connection');return result.accepted===true;},disconnect(){stopWatch?.();return serialize(async()=>{const old=current();++generation;id=null;await request('/disconnect',old);});}};
 api.watch=({onSnapshot,onError=()=>{},onUnavailable=()=>{},interval=250,activeInterval,retry=1000}={})=>{
  if(typeof onSnapshot!=='function'||!Number.isFinite(interval)||interval<50||!Number.isFinite(retry)||retry<50)throw Error('Invalid watch options');
  if(activeInterval!==undefined&&(!Number.isFinite(activeInterval)||activeInterval<50||activeInterval>interval))throw Error('Invalid active interval');
  if(watching)throw Error('Already watching');watching=true;
  let stopped=false,timer;
  const stop=()=>{
   if(stopped)return;
   stopped=true;watching=false;stopWatch=null;clearTimeout(timer);
  };
  async function poll(){
   let delay=interval;
   const started=performance.now();
   const attaching=!id,g=generation;
   try{
    const snapshot=attaching?await api.attach():await api.snapshot();
    if(!stopped)onSnapshot(snapshot,started);
    if(activeInterval!==undefined&&!snapshot.waitingForPlayers&&!snapshot.ended){
     delay=Math.max(50,activeInterval-(performance.now()-started));
    }
   }catch(error){
    if(stopped)return;
    // A rejected connection ID can be renewed, but a rejected membership credential cannot.
    if(attaching&&error.status===401&&generation===g+1){
     stop();
     onUnavailable();
     return;
    }
    if(g===generation){id=null;++generation;}
    delay=retry;
    onError(error);
   }finally{
    if(!stopped)timer=setTimeout(poll,delay);
   }
  }
  stopWatch=stop;poll();return stop;
 };
 return Object.freeze(api);
}
// Lobby callers supply deployment configuration separately from untrusted invitation data.
function createForLobby({base,token,matchId},{trustedOrigins,fetcher,timeout}={}){
 if(!Array.isArray(trustedOrigins)||trustedOrigins.length===0)throw Error('Authority trust policy required');
 return create({base,token,matchId,trustedOrigins,fetcher,timeout});
}
function lobbyPath(id){
 if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))throw Error('Invalid lobby ID');
 return '/lobbies/'+id;
}
async function requestLobby(base,path,token,{fetcher,timeout,method,retryKey,body}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const headers={};
  if(token!==undefined)headers.Authorization='Bearer '+token;
  if(retryKey)headers['X-Redemption-Key']=retryKey;
  if(body!==undefined)headers['Content-Type']='application/json';
  const response=await fetcher(base+path,{method,headers,body:JSON.stringify(body),signal:controller.signal,cache:'no-store',redirect:'error',credentials:'omit'});
  if(!response.ok)throw Object.assign(Error('Authority HTTP '+response.status),{status:response.status});
  return await response.json();
 }finally{clearTimeout(timer);}
}
async function enterLobby({base,settings},{trustedOrigins,fetcher=globalThis.fetch,timeout=5000}={},publicSearch=false){
 if(!Array.isArray(trustedOrigins)||!trustedOrigins.length)throw Error('Authority trust policy required');
 base=endpoint(base,trustedOrigins);
 if(!base.startsWith('https://'))throw Error('Lobby creation requires HTTPS');
 const options={fetcher,timeout,method:'POST',body:settings};
 let result;
 if(publicSearch){
  options.retryKey=redemptionKey();
  result=await retryRequest(()=>requestLobby(base,'/matchmaking',undefined,options),3,500);
 }else result=await requestLobby(base,'/lobbies',undefined,options);
 const {token,lobby}=result;
 const member=createLobbyMember({base,lobbyId:lobby.id,token},{trustedOrigins,fetcher,timeout});
 return {member,lobby};
}
const createFriendLobby=(settings,options)=>enterLobby(settings,options);
const findPublicLobby=(settings,options)=>enterLobby(settings,options,true);
const friendLobbyStorageKey='miniArcade.friendLobby';
function restoreFriendLobby(options){
 try{
  const saved=JSON.parse(sessionStorage.getItem(friendLobbyStorageKey));
  return saved?createLobbyMember(saved,options):null;
 }catch{return null;}
}
async function listPublicLobbies({base},{trustedOrigins,fetcher=globalThis.fetch,timeout=5000}={}){
 if(!trustedOrigins?.length)throw Error('Authority trust policy required');
 base=endpoint(base,trustedOrigins);
 const {lobbies}=await requestLobby(base,'/public-lobbies',undefined,{fetcher,timeout,method:'GET'});
 return lobbies;
}
async function joinPublicLobby({base,lobbyId,retryKey},{trustedOrigins,fetcher=globalThis.fetch,timeout=5000}={}){
 if(!trustedOrigins?.length)throw Error('Authority trust policy required');
 base=endpoint(base,trustedOrigins);
 const path='/public-'+lobbyPath(lobbyId).slice(1)+'/join';
 const options={fetcher,timeout,method:'POST',retryKey};
 const {token,lobby}=await retryRequest(()=>requestLobby(base,path,undefined,options),3,500);
 return {lobby,member:createLobbyMember({base,lobbyId,token},{trustedOrigins,fetcher,timeout})};
}
function createLobbyMember({base,lobbyId,token},{trustedOrigins,fetcher=globalThis.fetch,timeout=5000}={}){
 if(!Array.isArray(trustedOrigins)||!trustedOrigins.length)throw Error('Authority trust policy required');
 base=endpoint(base,trustedOrigins);
 const path=lobbyPath(lobbyId);
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid credential');
 return Object.freeze({
  rememberForResume(){
   try{sessionStorage.setItem(friendLobbyStorageKey,JSON.stringify({base,lobbyId,token}));}
   catch{}
  },
  forgetForResume(){
   try{
    const saved=JSON.parse(sessionStorage.getItem(friendLobbyStorageKey));
    if(saved?.token===token)sessionStorage.removeItem(friendLobbyStorageKey);
   }catch{}
  },
  snapshot:()=>requestLobby(base,path,token,{fetcher,timeout,method:'GET'}),
  async setReady(ready,settingsRevision){
   const {lobby}=await requestLobby(base,path+'/ready',token,{fetcher,timeout,method:'POST',body:{ready,settingsRevision}});
   return lobby;
  },
  async updateRules(rules,settingsRevision){
   const {lobby}=await requestLobby(base,path+'/rules',token,{fetcher,timeout,method:'POST',body:{...rules,settingsRevision}});
   return lobby;
  },
  async updatePreferences(preferences,settingsRevision){
   const {lobby}=await requestLobby(base,path+'/preferences',token,{fetcher,timeout,method:'POST',body:{preferences,settingsRevision}});
   return lobby;
  },
  async setSeatSearch(settingsRevision,open){
   const {lobby}=await requestLobby(base,path+'/fill',token,{fetcher,timeout,method:'POST',body:{settingsRevision,open}});
   return lobby;
  },
  async start(settingsRevision,expectedPlayers){
   const {lobby}=await requestLobby(base,path+'/start',token,{fetcher,timeout,method:'POST',body:{settingsRevision,expectedPlayers}});
   return lobby;
  },
  match(matchId){
   if(matchId!==lobbyId)throw Error('Invalid lobby match');
   return create({base,token,matchId,trustedOrigins,fetcher,timeout});
  },
  async invite(page=globalThis.location?.href){
   const link=new URL(page);
   if(link.protocol!=='https:'||link.username||link.password||!base.startsWith('https:'))throw Error('Invitations require HTTPS');
   const {ticket}=await requestLobby(base,path+'/invitations',token,{fetcher,timeout,method:'POST'});
   if(typeof ticket!=='string'||!/^[a-f0-9]{64}$/.test(ticket))throw Error('Invalid ticket');
   link.search='';
   link.hash=new URLSearchParams({authority:base,lobby:lobbyId,ticket}).toString();
   return link.href;
  },
 });
}
async function redeemForLobby({base='',lobbyId,ticket},{trustedOrigins,fetcher=globalThis.fetch,timeout=5000,retryKey}={}){
 if(!Array.isArray(trustedOrigins)||!trustedOrigins.length)throw Error('Authority trust policy required');
 base=endpoint(base,trustedOrigins);
 if(!(base||globalThis.location?.origin||'').startsWith('https://'))throw Error('Enrollment requires HTTPS');
 if(typeof ticket!=='string'||!/^[a-f0-9]{64}$/.test(ticket))throw Error('Invalid ticket');
 if(retryKey!==undefined&&(typeof retryKey!=='string'||!/^[a-f0-9]{64}$/.test(retryKey)))throw Error('Invalid redemption key');
 const path=lobbyId===undefined?'/redeem':lobbyPath(lobbyId)+'/join';
 const {token}=await requestLobby(base,path,ticket,{fetcher,timeout,method:'POST',retryKey});
 if(lobbyId!==undefined)return createLobbyMember({base,lobbyId,token},{trustedOrigins,fetcher,timeout});
 return createForLobby({base,token},{trustedOrigins,fetcher,timeout});
}
function redemptionKey(crypto=globalThis.crypto){if(!crypto?.getRandomValues)throw Error('Secure randomness unavailable');return Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');}
// Retain one secret for the entire bounded enrollment attempt; never persist it.
async function redeemWithRetry(invitation,{trustedOrigins,fetcher,timeout=5000,attempts=3,delay=500,crypto=globalThis.crypto}={}){
 if(!Number.isInteger(attempts)||attempts<1||attempts>5||!Number.isFinite(delay)||delay<0||delay>5000||!Number.isFinite(timeout)||timeout<1||timeout>10000)throw Error('Invalid retry policy');
 const {base='',lobbyId,ticket}=invitation;
 const origins=Array.isArray(trustedOrigins)?[...trustedOrigins]:trustedOrigins;
 const retryKey=redemptionKey(crypto);
 return retryRequest(()=>redeemForLobby({base,lobbyId,ticket},{trustedOrigins:origins,fetcher,timeout,retryKey}),attempts,delay);
}
async function retryRequest(request,attempts,delay){
 for(let i=0;i<attempts;i++){
  try{return await request();}
  catch(e){if(i===attempts-1||!(e instanceof TypeError||e.name==='AbortError'||e.name==='SyntaxError'||e.status>=500&&e.status<=599))throw e;}
  await new Promise(resolve=>setTimeout(resolve,delay));
 }
}
// Consume a private fragment before network activity; never put tickets in query strings.
function consumeInvitation({location,history},{trustedOrigins}={}){
 const url=new URL(location.href), params=new URLSearchParams(url.hash.slice(1));
 if(!params.has('authority')&&!params.has('ticket'))return null;
 history.replaceState(null,'',url.pathname+url.search);
 const hasLobby=params.has('lobby');
 if(url.protocol!=='https:'||url.search||params.size!==(hasLobby?3:2)||params.getAll('authority').length!==1||params.getAll('ticket').length!==1||params.getAll('lobby').length>1)throw Error('Invalid authority invitation');
 if(!Array.isArray(trustedOrigins)||!trustedOrigins.length)throw Error('Authority trust policy required');
 const base=endpoint(params.get('authority'),trustedOrigins),ticket=params.get('ticket');
 if(!base.startsWith('https://')||!/^[a-f0-9]{64}$/.test(ticket))throw Error('Invalid authority invitation');
 if(!hasLobby)return Object.freeze({base,ticket});
 const lobbyId=params.get('lobby');
 lobbyPath(lobbyId);
 return Object.freeze({base,lobbyId,ticket});
}
const api={create,createForLobby,createFriendLobby,restoreFriendLobby,findPublicLobby,listPublicLobbies,joinPublicLobby,createLobbyMember,redeemForLobby,redemptionKey,redeemWithRetry,consumeInvitation};
if(typeof module!=='undefined')module.exports=api;else globalThis.AuthorityClient=api;
})();
