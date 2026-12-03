(() => {
 'use strict';
 // Deployment-owned configuration. Never populate from invitations or storage.
 const configured = ['https://bbbminigames-server.onrender.com'];
 const origins = configured.map(value => {
  const url = new URL(value);
  if (url.protocol !== 'https:' || value !== url.origin) throw Error('Invalid authority configuration');
  return url.origin;
 });
 Object.defineProperty(window,'AuthorityConfig',{value:Object.freeze({trustedOrigins:Object.freeze([...new Set(origins)])}),writable:false,configurable:false});
})();
