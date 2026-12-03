(() => {
  'use strict';
  const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('');
  const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
  function invitation(url, token = random(32)) {
    const link = new URL(url); link.hash = 'online=' + token; return link.href;
  }
  function parse(url) {
    return new URL(url).hash.match(/^#online=([a-f0-9]{64})$/)?.[1] || null;
  }
  window.ArcadeOnline = Object.freeze({invitation, parse});
})();
