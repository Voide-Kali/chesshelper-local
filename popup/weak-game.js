'use strict';
const weakGameToggle = document.getElementById('weak-game-toggle');
chrome.storage.local.get('weakGame').then(({weakGame}) => { weakGameToggle.checked = weakGame === true; });
weakGameToggle.addEventListener('change', () => {
  chrome.storage.local.set({weakGame: weakGameToggle.checked}).catch(() => {
    weakGameToggle.checked = !weakGameToggle.checked;
  });
});
