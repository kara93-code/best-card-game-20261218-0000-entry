// Duel engine: one core loop — light lanterns, Ember cards grow, spend the glow.
import { CARDS, STARTER_DECK, REWARD_POOL } from './cards.js';
import { keeperAt } from './opponents.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export class Campaign {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.keeperIndex = 0;
    this.deck = STARTER_DECK.slice();
    this.playerLife = 20;
    this.playerMax = 20;
    this.totalLanterns = 0;
    this.totalRounds = 0;
    this.bestCombo = 0;
    this.damageTaken = { strike: 0, double: 0, drain: 0 };
  }
}

export class Duel {
  constructor(campaign) {
    this.c = campaign;
    this.keeper = keeperAt(campaign.keeperIndex);
    this.foeLife = this.keeper.life;
    this.foeMax = this.keeper.life;
    this.foeBlock = 0;
    this.playerBlock = 0;
    this.lanterns = 0;              // of 12; each one is +1 to every Ember strike
    this.round = 1;
    this.maxEnergy = 3;
    this.energy = 3;
    this.drawPile = shuffle(campaign.deck, campaign.rng);
    this.discard = [];
    this.hand = [];
    this.foeHand = 5;
    this.moveIndex = 0;
    this.combo = 0;
    this.log = [];
    this.over = null;               // 'win' | 'loss'
    // Opening hand always teaches the hook: light lanterns, then strike harder.
    for (const id of ['kindle', 'spark']) {
      const at = this.drawPile.indexOf(id);
      if (at >= 0) this.hand.push(this.drawPile.splice(at, 1)[0]);
    }
    this.drawCards(5 - this.hand.length);
    this.say('<b>' + this.keeper.name + '</b> takes the far chair.');
    this.say('Light lanterns: Ember strikes grow <b>+1</b> each.');
  }

  get intent() {
    const move = this.keeper.moves[this.moveIndex % this.keeper.moves.length];
    // Enrage: a keeper under 30% life hits harder, telegraphed in the intent.
    if ((move.kind === 'strike' || move.kind === 'double') && this.foeLife <= Math.floor(this.foeMax * 0.3)) {
      return { ...move, value: move.value + 3, label: move.label + ' — ENRAGED' };
    }
    return move;
  }
  get isQueen() { return this.c.keeperIndex === 5; }

  say(html) { this.log.push(html); if (this.log.length > 5) this.log.shift(); }

  drawCards(n) {
    for (let i = 0; i < n && this.hand.length < 7; i++) {
      if (!this.drawPile.length) { this.drawPile = shuffle(this.discard, this.c.rng); this.discard = []; }
      if (!this.drawPile.length) break;
      this.hand.push(this.drawPile.pop());
    }
  }

  lightLanterns(n, events) {
    const before = this.lanterns;
    this.lanterns = Math.min(12, this.lanterns + n);
    const lit = this.lanterns - before;
    if (lit > 0) {
      this.c.totalLanterns += lit;
      events.push({ type: 'lantern', amount: lit });
      this.say('<b>' + this.lanterns + '/12</b> lanterns lit — Ember +' + this.lanterns + '.');
      if (Math.floor(this.lanterns / 4) > Math.floor(before / 4)) {
        this.energy += 1; this.drawCards(1);
        this.say('A row of four flares: <b>+1 candle, draw 1</b>.');
        events.push({ type: 'rowbonus' });
      }
    }
    return lit;
  }

  hurtFoe(amount, events, label) {
    const blocked = Math.min(this.foeBlock, amount);
    this.foeBlock -= blocked;
    const dealt = amount - blocked;
    this.foeLife -= dealt;
    events.push({ type: 'damage', amount: dealt, blocked, label });
    if (this.foeLife <= 0) { this.foeLife = 0; this.over = 'win'; }
    return dealt;
  }

  hurtPlayer(amount, kind, events) {
    const blocked = Math.min(this.playerBlock, amount);
    this.playerBlock -= blocked;
    const dealt = amount - blocked;
    this.c.playerLife -= dealt;
    this.c.damageTaken[kind] = (this.c.damageTaken[kind] || 0) + dealt;
    events.push({ type: 'hurt', amount: dealt, blocked });
    if (this.c.playerLife <= 0) { this.c.playerLife = 0; this.over = 'loss'; }
    return dealt;
  }

  canPlay(handIndex) {
    const card = CARDS[this.hand[handIndex]];
    return !this.over && card && card.cost <= this.energy;
  }

  playCard(handIndex) {
    if (!this.canPlay(handIndex)) return null;
    const id = this.hand.splice(handIndex, 1)[0];
    const card = CARDS[id];
    this.energy -= card.cost;
    this.combo += 1;
    this.c.bestCombo = Math.max(this.c.bestCombo, this.combo);
    const events = [{ type: 'played', id }];
    if (card.kind === 'strike') {
      let amount = card.value + (card.suit === 'ember' ? this.lanterns : 0);
      if (card.pierce && this.foeBlock > 0) amount += card.pierce;
      const dealt = this.hurtFoe(amount, events, card.name);
      this.say('<b>' + card.name + '</b> hits for <b>' + dealt + '</b>' + (card.suit === 'ember' && this.lanterns ? ' (incl. +' + this.lanterns + ' lanterns)' : '') + '.');
    }
    if (card.kind === 'lantern') this.lightLanterns(card.value, events);
    if (card.light) this.lightLanterns(card.light, events);
    if (card.kind === 'block') { this.playerBlock += card.value; events.push({ type: 'block', amount: card.value }); this.say('<b>' + card.name + '</b>: +' + card.value + ' block.'); }
    if (card.block) { this.playerBlock += card.block; events.push({ type: 'block', amount: card.block }); }
    if (card.kind === 'heal') { const h = Math.min(card.value, this.c.playerMax - this.c.playerLife); this.c.playerLife += h; events.push({ type: 'heal', amount: h }); this.say('<b>' + card.name + '</b>: heal ' + h + '.'); }
    if (card.heal) { const h = Math.min(card.heal, this.c.playerMax - this.c.playerLife); this.c.playerLife += h; events.push({ type: 'heal', amount: h }); }
    if (card.kind === 'trick' && card.value && card.weaken) { this.hurtFoe(card.value, events, card.name); }
    if (card.weaken) { this.intentWeaken = (this.intentWeaken || 0) + card.weaken; this.say('Her intent weakens by <b>' + card.weaken + '</b>.'); }
    if (card.halve) { this.intentHalved = true; this.say('Eclipse: her intent is <b>halved</b>.'); }
    if (card.draw) this.drawCards(card.draw);
    if (card.energy) this.energy += card.energy;
    this.discard.push(id);
    // Ignition: every third card in a turn, the lit lanterns flare back.
    if (!this.over && this.combo % 3 === 0) {
      const flare = Math.max(3, this.lanterns);
      const dealt = this.hurtFoe(flare, events, 'Ignition');
      events.push({ type: 'ignition', amount: dealt });
      this.say('<b>IGNITION \u00D73</b> — lanterns flare for <b>' + dealt + '</b>!');
    }
    return events;
  }

  endTurn() {
    if (this.over) return [];
    const events = [];
    const move = this.intent;
    let value = move.value - (this.intentWeaken || 0);
    if (this.intentHalved) value = Math.floor(value / 2);
    value = Math.max(0, value);
    if (move.kind === 'strike') {
      const bonus = this.isQueen ? Math.floor(this.lanterns / 3) : 0;
      const dealt = this.hurtPlayer(value + bonus, 'strike', events);
      this.say('<b>' + move.label + '</b> — you take <b>' + dealt + '</b>.');
    } else if (move.kind === 'double') {
      const a = this.hurtPlayer(value, 'double', events);
      const b = this.over ? 0 : this.hurtPlayer(value, 'double', events);
      this.say('<b>' + move.label + '</b> — two hits, <b>' + (a + b) + '</b> through.');
    } else if (move.kind === 'block') {
      this.foeBlock += value;
      events.push({ type: 'foeblock', amount: value });
      this.say('<b>' + move.label + '</b> — she gains ' + value + ' block.');
    } else if (move.kind === 'snuff') {
      const lost = Math.min(value, this.lanterns);
      this.lanterns -= lost;
      events.push({ type: 'snuff', amount: lost });
      this.say('<b>' + move.label + '</b> — ' + lost + ' lanterns go dark! Ember bonus drops.');
    } else if (move.kind === 'drain') {
      const dealt = this.hurtPlayer(value, 'drain', events);
      this.drainNext = true;
      this.say('<b>' + move.label + '</b> — ' + dealt + ' damage, a candle is stolen.');
    }
    this.moveIndex += 1;
    this.intentWeaken = 0;
    this.intentHalved = false;
    this.foeHand = 3 + Math.floor(this.c.rng() * 4);
    if (this.over) return events;
    this.round += 1;
    this.c.totalRounds += 1;
    this.maxEnergy = Math.min(8, 2 + this.round);
    this.energy = this.maxEnergy - (this.drainNext ? 1 : 0);
    this.drainNext = false;
    this.playerBlock = 0;
    this.combo = 0;
    this.drawCards(2);
    this.say('Round <b>' + this.round + '</b> — ' + this.energy + ' candles.');
    return events;
  }

  rewardChoices() {
    const pool = shuffle(REWARD_POOL, this.c.rng);
    return pool.slice(0, 3);
  }

  scoreBreakdown() {
    const life = this.c.playerLife;
    const lanterns = this.lanterns;
    const combo = this.c.bestCombo;
    const keepers = this.c.keeperIndex + (this.over === 'win' ? 1 : 0);
    const total = life * 40 + lanterns * 90 + combo * 60 + keepers * 250;
    return { life, lanterns, combo, keepers, total, rounds: this.round };
  }
}
