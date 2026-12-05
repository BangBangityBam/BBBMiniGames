/* Shared menu primitives. Game-specific navigation and persistence stay with callers. */
(() => {
  'use strict';
  function button(label, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.addEventListener('click', action);
    return node;
  }
  function heading(label) {
    const node = document.createElement('h2');
    node.textContent = label;
    return node;
  }
  function group(label, expanded = false) {
    const node = document.createElement('details');
    node.className = 'settings-group';
    node.open = expanded;
    const summary = document.createElement('summary');
    summary.textContent = label;
    const content = document.createElement('div');
    content.className = 'settings-group-content';
    node.append(summary, content);
    return { node, content };
  }
  window.arcadeMenu = Object.freeze({ button, heading, group });
})();
