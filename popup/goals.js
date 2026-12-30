'use strict';
const goalList = document.getElementById('goal-list');
const goalText = document.getElementById('goal-text');
const goalSite = document.getElementById('goal-site');
let goals = [];
async function saveGoals() { await chrome.storage.local.set({personalChessGoals: goals}); }
function renderGoals() {
  goalList.replaceChildren();
  for (const goal of goals) {
    const row = document.createElement('div');
    row.className = 'goal-row';
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = goal.done;
    check.setAttribute('aria-label', 'Marcar meta como concluída');
    check.addEventListener('change', async () => { goal.done = check.checked; await saveGoals(); });
    const label = document.createElement('span');
    label.textContent = goal.site + ': ' + goal.text;
    const remove = document.createElement('button');
    remove.type = 'button'; remove.textContent = 'Remover';
    remove.addEventListener('click', async () => { goals = goals.filter(item => item.id !== goal.id); await saveGoals(); renderGoals(); });
    row.append(check, label, remove); goalList.appendChild(row);
  }
}
document.getElementById('goal-add').addEventListener('click', async () => {
  const text = goalText.value.trim(); if (!text) return;
  goals.push({id:crypto.randomUUID(),site:goalSite.value,text,done:false});
  await saveGoals(); goalText.value = ''; renderGoals();
});
chrome.storage.local.get('personalChessGoals').then(data => { goals = Array.isArray(data.personalChessGoals) ? data.personalChessGoals : []; renderGoals(); });
