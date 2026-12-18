// Ember Duel — main loop: title, six keepers, deckbuilding between duels.
import { Campaign, Duel } from './engine.js';
import { renderTitle, renderDuel, renderEnd, showScreen, showPlayed, floater } from './render.js';
import { sfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261218);
let campaign = new Campaign(seed);
let duel = null;
let choices = [];
let chosenReward = null;
let busy = false;

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = 'scale(' + scale + ')';
  stage.style.marginTop = Math.max(0, (innerHeight - 720 * scale) / 2) + 'px';
}
addEventListener('resize', fitStage);
fitStage();

function startDuel() {
  duel = new Duel(campaign);
  chosenReward = null;
  showPlayed(null, 0);
  showScreen('duel');
  renderDuel(duel, playCard);
}

function playCard(index) {
  if (busy || !duel || duel.over) return;
  const events = duel.playCard(index);
  if (!events) return;
  sfx.play();
  for (const ev of events) {
    if (ev.type === 'played') showPlayed(ev.id, duel.lanterns);
    if (ev.type === 'damage' && ev.amount > 0) { floater('-' + ev.amount, 150, 150, ''); sfx.hit(); shake('opponent-portrait'); }
    if (ev.type === 'damage' && ev.amount === 0 && ev.blocked) floater('BLOCKED', 120, 150, 'block');
    if (ev.type === 'snuff') { floater('SNUFFED -' + ev.amount, 500, 150, 'bad'); sfx.hurt(); }
    if (ev.type === 'ignition') { floater('FLARE -' + ev.amount, 500, 300, ''); sfx.lantern(); }
    if (ev.type === 'lantern') { floater('\u{1F3EE} +' + ev.amount, 560, 86, ''); sfx.lantern(); }
    if (ev.type === 'block') { floater('\u{1F6E1} +' + ev.amount, 90, 470, 'block'); sfx.block(); }
    if (ev.type === 'heal' && ev.amount > 0) { floater('+' + ev.amount + ' \u2665', 90, 470, 'heal'); sfx.heal(); }
  }
  renderDuel(duel, playCard);
  if (duel.over) setTimeout(showEnd, 1100);
}

function shake(id) {
  const el = document.getElementById(id);
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function endTurn() {
  if (busy || !duel || duel.over) return;
  busy = true;
  const events = duel.endTurn();
  for (const ev of events) {
    if (ev.type === 'hurt' && ev.amount > 0) { floater('-' + ev.amount, 90, 470, 'hurt'); sfx.hurt(); shake('player-bar'); }
    if (ev.type === 'hurt' && ev.amount === 0 && ev.blocked) floater('BLOCKED', 90, 470, 'block');
    if (ev.type === 'foeblock') floater('\u{1F6E1} +' + ev.amount, 150, 150, 'block');
  }
  showPlayed(null, 0);
  renderDuel(duel, playCard);
  busy = false;
  if (duel.over) setTimeout(showEnd, 1100);
}

function showEnd() {
  choices = duel.over === 'win' ? duel.rewardChoices() : [];
  showScreen('end');
  renderEnd(duel, choices, (id) => { chosenReward = id; sfx.lantern(); });
  if (duel.over === 'win') sfx.win(); else sfx.loss();
}

function nextStep() {
  if (duel.over === 'win' && campaign.keeperIndex < 5) {
    if (chosenReward) campaign.deck.push(chosenReward);
    campaign.keeperIndex += 1;
    campaign.playerLife = Math.min(campaign.playerMax, campaign.playerLife + 6);
    startDuel();
  } else {
    campaign = new Campaign(seed + Math.floor(Math.random() * 99999));
    startDuel();
  }
}

document.getElementById('btn-start').addEventListener('click', () => { sfx.lantern(); startDuel(); });
document.getElementById('btn-end').addEventListener('click', endTurn);
document.getElementById('btn-next').addEventListener('click', nextStep);
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleMute(); return; }
  if (!document.getElementById('screen-title').classList.contains('hidden') && (k === 'enter' || k === ' ')) { startDuel(); return; }
  if (!document.getElementById('screen-end').classList.contains('hidden') && k === 'enter') { nextStep(); return; }
  if (k >= '1' && k <= '7') playCard(Number(k) - 1);
  if (k === 'e' || k === ' ') { e.preventDefault(); endTurn(); }
});

renderTitle();
showScreen('title');

// Screenshot poses (?shot=duel|title|win|loss) drive the real engine to a mid-action state.
const shot = params.get('shot');
if (shot) {
  const posed = applyShot(shot, seed);
  campaign = posed.campaign;
  duel = posed.duel;
  if (shot === 'title') { renderTitle(); showScreen('title'); }
  else if (shot === 'win' || shot === 'loss') {
    choices = duel.rewardChoices();
    showScreen('end');
    renderEnd(duel, choices, () => {});
    if (shot === 'win') {
      const first = document.querySelector('#reward-cards .card');
      if (first) first.classList.add('chosen');
    }
  } else {
    showScreen('duel');
    renderDuel(duel, playCard);
    if (posed.playedId) showPlayed(posed.playedId, duel.lanterns);
    if (posed.selectedIndex != null) {
      const el = document.querySelectorAll('#player-hand .card')[posed.selectedIndex];
      if (el) { el.classList.add('selected'); const badge = document.createElement('div'); badge.className = 'damage-preview'; badge.textContent = posed.previewText; el.appendChild(badge); }
      const arrow = document.getElementById('target-arrow');
      document.getElementById('stage').appendChild(arrow);
      arrow.textContent = '\u2B06';
      arrow.classList.add('show');
    }
    if (posed.floaterText) floater(posed.floaterText, 150, 140, '');
  }
}
