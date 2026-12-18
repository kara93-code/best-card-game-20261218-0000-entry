// Rendering: DOM cards with big costs, suit shapes and values legible at thumbnail size.
import { CARDS, SUITS, shownValue } from './cards.js';
import { intentText } from './opponents.js';

const $ = (id) => document.getElementById(id);

export function lanternRow(el, lit, total, label) {
  el.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const d = document.createElement('div');
    d.className = 'lantern' + (i < lit ? ' lit' : '');
    el.appendChild(d);
  }
  if (label) {
    const s = document.createElement('span');
    s.id = 'lantern-label';
    s.textContent = label;
    el.appendChild(s);
  }
}

export function cardElement(id, lanternsLit, opts) {
  const card = CARDS[id];
  const suit = SUITS[card.suit];
  const el = document.createElement('div');
  el.className = 'card suit-' + card.suit + ((opts && opts.mini) ? ' mini' : '');
  const bonus = card.suit === 'ember' && card.kind === 'strike' && lanternsLit ? '+' + lanternsLit : '';
  el.innerHTML =
    '<div class="cost">' + card.cost + '</div>' +
    '<div class="suit-tag">' + suit.glyph + '</div>' +
    '<div class="card-name">' + card.name + '</div>' +
     '<div class="art"><span class="art-icon">' + (card.icon || suit.glyph) + '</span><small>' + suit.glyph + ' ' + suit.label + '</small></div>' +
    '<div class="card-text">' + card.text + '</div>' +
    '<div class="big-value">' + shownValue(card, lanternsLit) + (bonus ? '<span style="font-size:20px;color:#b63c10">' + bonus + '</span>' : '') + '</div>' +
    ((opts && opts.key) ? '<div class="key-hint">' + opts.key + '</div>' : '');
  return el;
}

export function renderTitle() {
  lanternRow($('title-lanterns'), 9, 12, null);
  const wrap = $('title-cards');
  wrap.innerHTML = '';
  ['kindle', 'cinder', 'eclipse'].forEach((id) => wrap.appendChild(cardElement(id, 6, { mini: true })));
  const lights = $('string-lights');
  lights.innerHTML = '';
  for (let i = 0; i < 26; i++) {
    const d = document.createElement('div');
    d.className = 'string-dot';
    const x = (i / 25) * 1240 + 20;
    d.style.left = x + 'px';
    d.style.top = (8 + Math.sin(i * 1.7) * 16 + (i % 2) * 10) + 'px';
    lights.appendChild(d);
  }
}

export function renderDuel(duel, onPlay) {
  const c = duel.c;
  $('keeper-chip').innerHTML = duel.keeper.name + '<small>' + duel.keeper.style + '</small>';
  $('round-chip').textContent = 'ROUND ' + duel.round;
  const track = $('campaign-track');
  track.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const d = document.createElement('div');
    d.className = 'track-dot' + (i < c.keeperIndex ? ' done' : i === c.keeperIndex ? ' now' : '');
    d.textContent = i < c.keeperIndex ? '\u2713' : String(i + 1);
    track.appendChild(d);
  }
  lanternRow($('lantern-row'), duel.lanterns, 12, duel.lanterns + '/12 lit \u00B7 Ember +' + duel.lanterns);

  $('opponent-portrait').innerHTML =
    '<div class="portrait-face" style="background:' + duel.keeper.skin + '">' +
    '<div class="portrait-hat">' + duel.keeper.hat + '</div>' +
    '<div class="eyes">\u2022 \u2022</div><div class="mouth">' + duel.keeper.mouth + '</div></div>' +
    '<div class="life-bar"><div class="life-fill foe" style="width:' + Math.round(100 * duel.foeLife / duel.foeMax) + '%"></div></div>' +
    '<span class="life-badge"><span class="heart">\u2665</span> ' + duel.foeLife + ' / ' + duel.foeMax + '</span>' +
    (duel.foeBlock ? '<span class="block-badge">\u{1F6E1} ' + duel.foeBlock + '</span>' : '');

  const foeHand = $('opponent-hand');
  foeHand.innerHTML = '';
  for (let i = 0; i < duel.foeHand; i++) {
    const b = document.createElement('div');
    b.className = 'card-back';
    b.textContent = '\u{1F3EE}';
    b.style.transform = 'rotate(' + ((i - (duel.foeHand - 1) / 2) * 7) + 'deg) translateY(' + Math.abs(i - (duel.foeHand - 1) / 2) * 7 + 'px)';
    foeHand.appendChild(b);
  }

  const intent = intentText(duel.intent, duel.lanterns, duel.isQueen);
  $('intent-box').innerHTML = '<div class="intent-label">NEXT INTENT</div><div class="intent-main">' + intent.main + '</div><div class="intent-sub">' + intent.sub + '</div>';

  $('turn-banner').textContent = duel.over ? (duel.over === 'win' ? 'KEEPER DOWN!' : 'THE LIGHTS GO OUT') : 'YOUR TURN';
  $('combo-meter').textContent = 'Combo \u00D7' + duel.combo + ' \u00B7 Ignition at \u00D73 = FLARE ' + Math.max(3, duel.lanterns) + ' \u00B7 Deck ' + c.deck.length;
  $('deck-pile').innerHTML = '\u{1F3EE}<small>DECK ' + duel.drawPile.length + '</small>';
  $('discard-pile').innerHTML = '\u2726<small>USED ' + duel.discard.length + '</small>';
  $('log-box').innerHTML = duel.log.map((l) => '<div>' + l + '</div>').join('');

  $('player-life').innerHTML = '<div class="life-bar wide"><div class="life-fill" style="width:' + Math.round(100 * c.playerLife / c.playerMax) + '%"></div></div>' + '<span class="life-badge"><span class="heart">\u2665</span> ' + c.playerLife + ' / ' + c.playerMax + '</span>' +
    (duel.playerBlock ? '<span class="block-badge">\u{1F6E1} ' + duel.playerBlock + '</span>' : '');
  const energy = $('candle-energy');
  energy.innerHTML = '<span>\u{1F56F}</span>';
  for (let i = 0; i < duel.maxEnergy; i++) {
    const d = document.createElement('div');
    d.className = 'candle' + (i < duel.energy ? ' on' : '');
    energy.appendChild(d);
  }
  const es = document.createElement('span');
  es.textContent = duel.energy + '/' + duel.maxEnergy;
  energy.appendChild(es);
  $('deck-counts').textContent = 'Draw ' + duel.drawPile.length + ' \u00B7 Discard ' + duel.discard.length;

  const hand = $('player-hand');
  hand.innerHTML = '';
  duel.hand.forEach((id, i) => {
    const el = cardElement(id, duel.lanterns, { key: String(i + 1) });
    const playable = duel.canPlay(i);
    el.classList.add(playable ? 'playable' : 'unplayable');
    el.style.transform = 'rotate(' + ((i - (duel.hand.length - 1) / 2) * 4) + 'deg) translateY(' + Math.abs(i - (duel.hand.length - 1) / 2) * 6 + 'px)';
    el.style.animationDelay = (i * 0.07) + 's';
    el.classList.add('dealt');
    if (playable) el.addEventListener('click', () => onPlay(i));
    hand.appendChild(el);
  });
}

export function showPlayed(id, lanternsLit) {
  const zone = $('played-card');
  zone.innerHTML = '';
  if (!id) return;
  const el = cardElement(id, lanternsLit, { mini: true });
  el.classList.add('dealt');
  zone.appendChild(el);
}

export function floater(text, x, y, cls) {
  const d = document.createElement('div');
  d.className = 'floater' + (cls ? ' ' + cls : '');
  d.textContent = text;
  d.style.left = x + 'px';
  d.style.top = y + 'px';
  $('floaters').appendChild(d);
  setTimeout(() => d.remove(), 1300);
}

export function renderEnd(duel, choices, onChoose) {
  const win = duel.over === 'win';
  const finalKeeper = duel.c.keeperIndex === 5;
  lanternRow($('end-lanterns'), win ? 12 : duel.lanterns, 12, null);
  const title = $('end-title');
  title.textContent = win ? (finalKeeper ? 'ALL 12 LANTERNS LIT' : 'VICTORY') : 'DEFEAT';
  title.className = win ? '' : 'loss';
  const score = duel.scoreBreakdown();
  if (win) {
    $('end-sub').textContent = duel.keeper.name + ' bows and trims your wick. ' + (finalKeeper ? 'The market glows because of you.' : 'Keeper ' + (duel.c.keeperIndex + 1) + ' of 6 down — heal +6, then onward.');
  } else {
    const taken = duel.c.damageTaken;
    $('end-sub').textContent = 'The lanterns gutter out in round ' + duel.round + '. Damage taken: strikes ' + taken.strike + ' \u00B7 double hits ' + taken.double + ' \u00B7 candle thieves ' + taken.drain + '.';
  }
  $('score-breakdown').innerHTML =
    cell(score.total, 'SCORE') + cell(score.life + ' \u2665', 'LIFE LEFT') +
    cell(score.lanterns + '/12', 'LANTERNS LIT') + cell('\u00D7' + score.combo, 'BEST COMBO') +
    cell(score.keepers + '/6', 'KEEPERS DOWN');
  const reward = $('reward-zone');
  const next = $('btn-next');
  if (win && !finalKeeper) {
    reward.classList.remove('hidden');
    $('reward-label').textContent = 'Choose 1 card to add to your deck (' + duel.c.deck.length + ' cards)';
    const wrap = $('reward-cards');
    wrap.innerHTML = '';
    choices.forEach((id) => {
      const el = cardElement(id, duel.lanterns, {});
      el.addEventListener('click', () => {
        wrap.querySelectorAll('.card').forEach((x) => x.classList.remove('chosen'));
        el.classList.add('chosen');
        onChoose(id);
      });
      wrap.appendChild(el);
    });
    next.textContent = 'Next keeper \u25B6';
  } else {
    reward.classList.add('hidden');
    next.textContent = win ? 'Play again \u25B6' : 'Try the table again \u25B6';
  }
}

function cell(num, label) {
  return '<div class="score-cell"><div class="score-num">' + num + '</div><div class="score-label">' + label + '</div></div>';
}

export function showScreen(name) {
  ['title', 'duel', 'end'].forEach((s) => $('screen-' + s).classList.toggle('hidden', s !== name));
}
