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
   const r=await fetcher(base+path,{method:path==='/snapshot'?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal,cache:'no-store',redirect:'error',credentials:'omit'});
   if(!r.ok)throw Error('Authority HTTP '+r.status);return await r.json();
  }finally{clearTimeout(timer);}
 }
 function current(){if(!id)throw Error('Not attached');return id;}
 const api={attach(){return serialize(async()=>{const g=++generation;id=null;const result=await request('/attach');if(g!==generation)throw Error('Superseded attachment');if(!/^[a-f0-9]{64}$/.test(result.id))throw Error('Invalid connection ID');id=result.id;seq=0;return result.snapshot;});},async snapshot(){const g=generation;const result=await request('/snapshot',current());if(g!==generation)throw Error('Superseded connection');return result;},async input(p){const g=generation;const result=await request('/input',current(),{...p,seq:++seq});if(g!==generation)throw Error('Superseded connection');return result.accepted===true;},disconnect(){stopWatch?.();return serialize(async()=>{const old=current();++generation;id=null;await request('/disconnect',old);});}};
 api.watch=({onSnapshot,onError=()=>{},interval=250,retry=1000}={})=>{
  if(typeof onSnapshot!=='function'||!Number.isFinite(interval)||interval<50||!Number.isFinite(retry)||retry<50)throw Error('Invalid watch options');
  if(watching)throw Error('Already watching');watching=true;
  let stopped=false,timer;
  async function poll(){let delay=interval;const g=generation;try{const snapshot=id?await api.snapshot():await api.attach();if(!stopped)onSnapshot(snapshot);}catch(e){if(!stopped){if(g===generation){id=null;++generation;}delay=retry;onError(e);}}finally{if(!stopped)timer=setTimeout(poll,delay);}}
  const stop=()=>{if(stopped)return;stopped=true;watching=false;stopWatch=null;clearTimeout(timer);};stopWatch=stop;poll();return stop;
 };
 return Object.freeze(api);
}
// Lobby callers supply deployment configuration separately from untrusted invitation data.
function createForLobby({base,token,matchId},{trustedOrigins,fetcher,timeout}={}){
 if(!Array.isArray(trustedOrigins)||trustedOrigins.length===0)throw Error('Authority trust policy required');
 return create({base,token,matchId,trustedOrigins,fetcher,timeout});
}
async function redeemForLobby({base='',ticket},{trustedOrigins,fetcher=globalThis.fetch,timeout=5000,retryKey}={}){
 if(!Array.isArray(trustedOrigins)||!trustedOrigins.length)throw Error('Authority trust policy required');
 base=endpoint(base,trustedOrigins);
 if(!(base||globalThis.location?.origin||'').startsWith('https://'))throw Error('Enrollment requires HTTPS');
 if(typeof ticket!=='string'||!/^[a-f0-9]{64}$/.test(ticket))throw Error('Invalid ticket');
 if(retryKey!==undefined&&(typeof retryKey!=='string'||!/^[a-f0-9]{64}$/.test(retryKey)))throw Error('Invalid redemption key');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const r=await fetcher(base+'/redeem',{method:'POST',headers:{Authorization:'Bearer '+ticket,...(retryKey?{'X-Redemption-Key':retryKey}:{})},signal:controller.signal,cache:'no-store',redirect:'error',credentials:'omit'});
 if(!r.ok)throw Object.assign(Error('Authority HTTP '+r.status),{status:r.status});
 const {token}=await r.json();return createForLobby({base,token},{trustedOrigins,fetcher,timeout});
 }finally{clearTimeout(timer);}
}
function redemptionKey(crypto=globalThis.crypto){if(!crypto?.getRandomValues)throw Error('Secure randomness unavailable');return Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');}
// Retain one secret for the entire bounded enrollment attempt; never persist it.
async function redeemWithRetry(invitation,{trustedOrigins,fetcher,timeout=5000,attempts=3,delay=500,crypto=globalThis.crypto}={}){
 if(!Number.isInteger(attempts)||attempts<1||attempts>5||!Number.isFinite(delay)||delay<0||delay>5000||!Number.isFinite(timeout)||timeout<1||timeout>10000)throw Error('Invalid retry policy');
 const {base='',ticket}=invitation;
 const origins=Array.isArray(trustedOrigins)?[...trustedOrigins]:trustedOrigins;
 const retryKey=redemptionKey(crypto);
 for(let i=0;i<attempts;i++){
  try{return await redeemForLobby({base,ticket},{trustedOrigins:origins,fetcher,timeout,retryKey});}
  catch(e){if(i===attempts-1||!(e instanceof TypeError||e.name==='AbortError'||e.name==='SyntaxError'||e.status>=500&&e.status<=599))throw e;}
  await new Promise(resolve=>setTimeout(resolve,delay));
 }
}
// Consume a private fragment before network activity; never put tickets in query strings.
function consumeInvitation({location,history},{trustedOrigins}={}){
 const url=new URL(location.href), params=new URLSearchParams(url.hash.slice(1));
 if(!params.has('authority')&&!params.has('ticket'))return null;
 history.replaceState(null,'',url.pathname+url.search);
 if(url.protocol!=='https:'||url.search||params.size!==2||params.getAll('authority').length!==1||params.getAll('ticket').length!==1)throw Error('Invalid authority invitation');
 if(!Array.isArray(trustedOrigins)||!trustedOrigins.length)throw Error('Authority trust policy required');
 const base=endpoint(params.get('authority'),trustedOrigins),ticket=params.get('ticket');
 if(!base.startsWith('https://')||!/^[a-f0-9]{64}$/.test(ticket))throw Error('Invalid authority invitation');
 return Object.freeze({base,ticket});
}
if(typeof module!=='undefined')module.exports={create,createForLobby,redeemForLobby,redemptionKey,redeemWithRetry,consumeInvitation};else globalThis.AuthorityClient={create,createForLobby,redeemForLobby,redemptionKey,redeemWithRetry,consumeInvitation};
})();
