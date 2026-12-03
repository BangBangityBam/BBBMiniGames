(() => {
 'use strict';
 const enc = new TextEncoder(), dec = new TextDecoder();
 const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
 const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
 // A private resume key must be exchanged over the original data channel, not the invite topic.
 const hex = bytes => Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('');
 const validHex = (s,n) => typeof s==='string' && s.length===n && /^[0-9a-f]+$/.test(s);
 function resumeKey(){return hex(crypto.getRandomValues(new Uint8Array(32)));}
 function resumeAttempt(){return hex(crypto.getRandomValues(new Uint8Array(16)));}
 async function resumeProof(key,room,attempt,role){
   if(!validHex(key,64)||!validHex(room,64)||!validHex(attempt,32)||!['host','guest'].includes(role))throw Error('Invalid resume credentials');
   const k=await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g),x=>parseInt(x,16)),{name:'HMAC',hash:'SHA-256'},false,['sign']);
   return hex(await crypto.subtle.sign('HMAC',k,enc.encode(JSON.stringify(['arcade-resume-v1',room,attempt,role]))));
 }
 async function verifyResume(key,room,attempt,role,proof){
   if(!validHex(proof,64))return false;
   try{const expected=await resumeProof(key,room,attempt,role);let diff=0;for(let i=0;i<64;i++)diff|=expected.charCodeAt(i)^proof.charCodeAt(i);return diff===0;}catch{return false;}
 }
 // Bind both peer approvals to the exact decision, room and fresh resume attempt.
 async function authorityProof(key,room,attempt,role,decision){
   if(!validHex(key,64)||!validHex(room,64)||!validHex(attempt,32)||!['host','guest'].includes(role)||!decision||!Number.isSafeInteger(decision.nextEpoch)||decision.nextEpoch<1||!['host','guest'].includes(decision.winner)||!decision.checkpoint)throw Error('Invalid authority decision');
   const payload=JSON.stringify(['arcade-authority-v1',room,attempt,role,decision.nextEpoch,decision.winner,decision.checkpoint]);
   if(payload.length>1600000)throw Error('Authority decision too large');
   const bytes=enc.encode(payload);
   if(bytes.byteLength>6400000)throw Error('Authority decision too large');
   const k=await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g),x=>parseInt(x,16)),{name:'HMAC',hash:'SHA-256'},false,['sign']);
   return hex(await crypto.subtle.sign('HMAC',k,bytes));
 }
 async function verifyAuthority(key,room,attempt,role,decision,proof){
   if(!validHex(proof,64))return false;
   try{const expected=await authorityProof(key,room,attempt,role,decision);let diff=0;for(let i=0;i<64;i++)diff|=expected.charCodeAt(i)^proof.charCodeAt(i);return diff===0;}catch{return false;}
 }
 // One explicitly selected decision per fresh attempt; both roles must approve it.
 function authorityAgreement({key,room,role,epoch=0,now=Date.now,ttl=30000}){
   if(!['host','guest'].includes(role)||!Number.isSafeInteger(epoch)||epoch<0)throw Error('Invalid agreement');
   let pending=null;const used=new Set(),other=role==='host'?'guest':'host';
   return {get epoch(){return epoch;},clear(){pending=null;},
     async begin(attempt,decision){
       if(pending||used.has(attempt)||!validHex(attempt,32)||decision?.nextEpoch!==epoch+1)return null;
       let copy;try{copy=JSON.parse(JSON.stringify(decision));}catch{return null;}
       const p={attempt,decision:copy,expires:now()+ttl,ready:false};pending=p;used.add(attempt);
       try{const proof=await authorityProof(key,room,attempt,role,copy);
         if(pending!==p||now()>=p.expires){if(pending===p)pending=null;return null;}
         p.ready=true;return {type:'authority-approval',attempt,role,proof};
       }catch{if(pending===p)pending=null;return null;}
     },
     async receive(m){const p=pending;
       if(!p||!p.ready||now()>=p.expires||m?.type!=='authority-approval'||m.attempt!==p.attempt||m.role!==other)return null;
       if(!await verifyAuthority(key,room,p.attempt,other,p.decision,m.proof))return null;
       if(pending!==p||now()>=p.expires)return null;
       pending=null;epoch=p.decision.nextEpoch;return p.decision;
     }};
 }
 // Transport-independent retry driver. Keep sending even after local approval;
 // a peer may not yet have received our proof. Caller owns the retry clock.
 function authorityExchange({agreement,send,onAgreed,now=Date.now,ttl=30000}){
   let active=null,closed=false;
   return {async start(attempt,decision){
     if(closed||active)return false;
     const a={expires:now()+ttl,message:null,agreed:false};active=a;
     const message=await agreement.begin(attempt,decision);
     if(closed||active!==a||!message){if(active===a)active=null;return false;}
     a.message=message;return true;
   },async tick(){const a=active;if(closed||!a)return false;
     if(now()>=a.expires){active=null;agreement.clear();return false;}
     if(!a.message)return false;
     try{await send(JSON.stringify(a.message));return true;}catch{return false;}
   },async receive(raw){const a=active;if(closed||!a?.message||a.agreed||now()>=a.expires)return false;
     let m;try{m=JSON.parse(raw);}catch{return false;}
     const d=await agreement.receive(m);
     if(!d||closed||active!==a||a.agreed)return false;
     a.agreed=true;onAgreed(d);return true;
   },close(){closed=true;active=null;agreement.clear();}};
 }
 // Bind approvals to the fresh RTC attempt; do not apply a decision on receipt alone.
 function authorityChannel({key,room,role,epoch,attempt,decision,send,onPrepared,now=Date.now,ttl=30000}){
   const exchange=authorityExchange({agreement:authorityAgreement({key,room,role,epoch,now,ttl}),send,onAgreed:onPrepared,now,ttl});
   return {start:()=>exchange.start(attempt,decision),tick:()=>exchange.tick(),close:()=>exchange.close(),async receive(raw){
     let m;try{m=JSON.parse(raw);}catch{return false;}
     if(m?.type!=='authority-approval'||m.attempt!==attempt)return false;
     return exchange.receive(raw);
   }};
 }
 // A challenge is consumed before returning success, including concurrent verification.
 function resumeGate(key,room,role,{now=Date.now,ttl=30000}={}){
   let pending=null;
   return {issue(){const attempt=resumeAttempt();pending={attempt,expires:now()+ttl};return attempt;},
     clear(){pending=null;},async accept(attempt,proof){const challenge=pending;
       if(!challenge||challenge.attempt!==attempt||now()>=challenge.expires)return false;
       if(!await verifyResume(key,room,attempt,role,proof))return false;
       if(pending!==challenge||now()>=challenge.expires)return false;
       pending=null;return true;
     }};
 }
 // Initial key enrollment over the established data channel only.
 function resumeEnrollment({host,room,send}){
   let key=null, gate=null, attempt=null, ready=false, closed=false, busy=false;
   return {get key(){return ready&&!closed?key:null;},close(){closed=true;key=null;gate?.clear();},
     start(){if(!host&&!closed)send(JSON.stringify({type:'resume-enroll-hello'}));},
     async receive(raw){let m;try{m=JSON.parse(raw);}catch{return false;}
       if(!m||typeof m.type!=='string'||!m.type.startsWith('resume-enroll-'))return false;
       if(closed||ready||busy)return true;
       busy=true;try{
         if(host&&m.type==='resume-enroll-hello'&&!key){key=resumeKey();gate=resumeGate(key,room,'guest');attempt=gate.issue();send(JSON.stringify({type:'resume-enroll-key',key,attempt}));}
         else if(!host&&m.type==='resume-enroll-key'&&!key&&validHex(m.key,64)&&validHex(m.attempt,32)){key=m.key;attempt=m.attempt;const proof=await resumeProof(key,room,attempt,'guest');if(!closed)send(JSON.stringify({type:'resume-enroll-proof',attempt,proof}));}
         else if(host&&m.type==='resume-enroll-proof'&&gate&&await gate.accept(m.attempt,m.proof)){if(!closed){const proof=await resumeProof(key,room,attempt,'host');if(!closed){ready=true;send(JSON.stringify({type:'resume-enroll-confirm',attempt,proof}));}}}
         else if(!host&&m.type==='resume-enroll-confirm'&&key&&m.attempt===attempt&&await verifyResume(key,room,attempt,'host',m.proof)){if(!closed)ready=true;}
       }finally{busy=false;}return true;
     }};
 }
 // Negotiate a fresh RTC attempt without exposing the enrolled key.
 function resumeNegotiation({host,key,room,send,onAccepted,now=Date.now}){
   const gate=host?resumeGate(key,room,'guest',{now}):null;
   let attempt=null, expires=0, closed=false, busy=false, accepted=false;
   return {start(){if(!host&&!closed&&!accepted)send({type:'resume-request'});},
     close(){closed=true;gate?.clear();attempt=null;},
     async receive(m){if(closed||accepted||busy||!m)return false;
       busy=true;try{
         if(host&&m.type==='resume-request'){
           if(!attempt||now()>=expires){attempt=gate.issue();expires=now()+30000;}
           send({type:'resume-challenge',attempt});return true;
         }
         if(!host&&m.type==='resume-challenge'&&validHex(m.attempt,32)){
           attempt=m.attempt;expires=now()+30000;
           const proof=await resumeProof(key,room,attempt,'guest');
           if(!closed)send({type:'resume-response',attempt,proof});return true;
         }
         if(host&&m.type==='resume-response'&&m.attempt===attempt&&await gate.accept(m.attempt,m.proof)){
           const proof=await resumeProof(key,room,attempt,'host');
           if(!closed){accepted=true;send({type:'resume-confirm',attempt,proof});onAccepted(attempt);}return true;
         }
         if(!host&&m.type==='resume-confirm'&&attempt&&m.attempt===attempt&&now()<expires&&await verifyResume(key,room,attempt,'host',m.proof)){
           if(!closed&&now()<expires){accepted=true;onAccepted(attempt);return true;}
         }
         return false;
       }finally{busy=false;}
     }};
 }
 // Only a trusted external observer covering the entire outage can select a branch.
 // Local connectivity flags and peer claims are deliberately not accepted as evidence.
 function selectAuthority({from,to,intervals}={}){
   if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||from>=to||!Array.isArray(intervals))return null;
   let cursor=from,winner=null;
   for(const i of intervals){
     if(!i||i.from!==cursor||!Number.isSafeInteger(i.to)||i.to<=cursor||i.to>to)return null;
     if(typeof i.host!=='boolean'||typeof i.guest!=='boolean'||i.host===i.guest)return null;
     const current=i.host?'host':'guest';if(winner&&winner!==current)return null;
     winner=current;cursor=i.to;
   }
   return cursor===to?winner:null;
 }
 async function signalling(token, role, receive, fail) {
   const raw = Uint8Array.from(token.match(/../g), x => parseInt(x,16));
   const key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
   // ntfy allows at most 64 characters per topic. Base64url keeps the full digest.
   const digest = await crypto.subtle.digest('SHA-256',raw);
   const topic = b64(digest).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
   const url = 'https://ntfy.sh/mini-arcade-'+topic;
   let closed=false, cursor='all', seen=new Set();
   const abort=new AbortController();
   async function poll(){
     while(!closed){
       try {
         const r=await fetch(url+'/json?poll=1&since='+encodeURIComponent(cursor),{signal:abort.signal});
         if(!r.ok) throw Error('Signalling HTTP '+r.status);
         for(const line of (await r.text()).split('\n').filter(Boolean)){
           const m=JSON.parse(line); if(m.event!=='message'||seen.has(m.id)) continue;
           seen.add(m.id); cursor=m.id;
           try {const bytes=un64(m.message); const p=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12)))); if(p.role!==role) await receive(p); } catch(e) { /* ignore invalid packets */ }
         }
       } catch(e){if(!closed) fail(e);}
       await new Promise(r=>setTimeout(r,3000));
     }
   }
   return {start:poll, close(){closed=true;abort.abort();}, async send(p){
     const iv=crypto.getRandomValues(new Uint8Array(12)); const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({...p,role}))));
     const packet=new Uint8Array(12+cipher.length);packet.set(iv);packet.set(cipher,12);
     const body=b64(packet); if(body.length>4096) throw Error('Signalling packet too large');
     const r=await fetch(url,{method:'POST',body,signal:abort.signal});if(!r.ok) throw Error('Signalling HTTP '+r.status);
   }};
 }
 // Separate encrypted signalling session for resume negotiation; never sends the private key.
 async function resumeSignal({host,key,room,onAccepted,onError=()=>{},signalFactory=signalling}){
   let closed=false, signal, outbound=Promise.resolve();
   const protocol=resumeNegotiation({host,key,room,send:m=>{
     outbound=outbound.then(()=>{if(!closed)return signal.send(m);}).catch(e=>{if(!closed)onError(e);});
   },onAccepted:attempt=>{outbound.then(()=>{if(!closed)onAccepted(attempt);});}});
   signal=await signalFactory(room,host?'host':'guest',p=>{
     if(!closed&&['resume-request','resume-challenge','resume-response','resume-confirm'].includes(p?.type))return protocol.receive(p);
   },e=>{if(!closed)onError(e);});
   signal.start();protocol.start();
   return {close(){closed=true;protocol.close();signal.close();}};
 }
 async function connect({token,host,attempt=null,onState,onMessage=()=>{},signalFactory=signalling,peerFactory=()=>new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})}){
   const pc=peerFactory(); let dc, signal, closed=false, accepted=false, heartbeat, lastSeen;
   const urgent=[], bulk=[]; let queued=0, draining=false;
   const high=65536, limit=4*1024*1024;
   function drain(){if(draining||closed||dc?.readyState!=='open')return;draining=true;try{while((urgent.length||bulk.length)&&!closed){const q=urgent.length?urgent:bulk, item=q[0];if((dc.bufferedAmount||0)+item.bytes>high)break;q.shift();queued-=item.bytes;dc.send(item.message);}}catch(e){close();}finally{draining=false;}}
   function enqueue(message){if(closed||dc?.readyState!=='open')throw Error('Channel not open');const bytes=new TextEncoder().encode(message).length;if(bytes>high||queued+bytes>limit){close();throw Error('RTC send queue limit');}let isBulk=false;try{isBulk=JSON.parse(message)?.kind==='snapshot-chunk';}catch{};(isBulk?bulk:urgent).push({message,bytes});queued+=bytes;drain();}
   const fail=e=>{if(!closed) onState('error',String(e));};
   function close(){if(closed)return;closed=true;urgent.length=bulk.length=0;queued=0;clearInterval(heartbeat);signal?.close();dc?.close();pc.close();onState('closed');}
   function bind(c){dc=c;c.bufferedAmountLowThreshold=0;c.onbufferedamountlow=drain;c.onopen=()=>{if(closed||heartbeat!==undefined)return;lastSeen=Date.now();heartbeat=setInterval(()=>{if(Date.now()-lastSeen>=15000){close();return;}try{enqueue('arcade:ping');}catch(e){close();}},3000);onState('paired');};c.onmessage=e=>{if(closed)return;lastSeen=Date.now();if(e.data==='arcade:ping'){try{enqueue('arcade:pong');}catch(e){close();}return;}if(e.data!=='arcade:pong')onMessage(e.data);};c.onclose=close;c.onerror=fail;}
   pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState))close();};
   pc.ondatachannel=e=>bind(e.channel);
   async function publish(type){
     if(pc.iceGatheringState!=='complete') await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{pc.removeEventListener('icegatheringstatechange',check);reject(Error('ICE timeout'));},15000);function check(){if(pc.iceGatheringState==='complete'){clearTimeout(timeout);pc.removeEventListener('icegatheringstatechange',check);resolve();}}pc.addEventListener('icegatheringstatechange',check);check();});
     await signal.send({type,...(attempt===null?{}:{attempt}),sdp:pc.localDescription.toJSON()});
   }
   try {
     signal=await signalFactory(token,host?'host':'guest',async p=>{
       if(closed||accepted||(p.attempt??null)!==attempt||p.type!==(host?'answer':'offer'))return;
       accepted=true;try{await pc.setRemoteDescription(p.sdp);if(!host){await pc.setLocalDescription(await pc.createAnswer());await publish('answer');}}catch(e){fail(e);close();}
     },fail);
     signal.start();
     if(host){bind(pc.createDataChannel('arcade'));await pc.setLocalDescription(await pc.createOffer());await publish('offer');}
   }catch(e){fail(e);close();throw e;}
   return {close,send:enqueue};
 }
 window.ArcadeRTC={selectAuthority,authorityChannel,authorityExchange,authorityAgreement,authorityProof,verifyAuthority,connect,signalling,resumeKey,resumeAttempt,resumeProof,verifyResume,resumeGate,resumeEnrollment,resumeNegotiation,resumeSignal};
})();
