/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M524A COMPUTER STATUS: the assignment computer's status and keypad (the archive's M524A; the user's drawing and photo,
 * 2026-12-19). "For anything needing a status this is it" (user, 2026-12-19).
 *
 * The glass: `S8` … `S1` (the sub-groups), then 48 … 1 (the channels of the bank on the glass), each number twice, with a
 * lamp (a dash) each side:
 *   `GRP A ASSIGN`  the outer left dash: the channel is on GCA (Group Control Amplifier) group A;
 *   `CH/S STATUS`   the inner dashes: left = ON (red when muted), right = SOLO;
 *   `GRP B ASSIGN`  the outer right dash: the channel is on GCA group B.
 * `GRP A` and `GRP B` are two of the eight GCA groups (M470G), picked on the keypad: "this is the group assignment for the
 * GCA" (user, 2026-12-19). The original lit a dash for each pair of rows; here each row has its own, so every channel
 * says its own state.
 * The keys: a number then `GRP A` (or `GRP B`) makes GCA number group A (B). A number then `CH` (or `ENTER`) picks that
 * channel, a number then `GRP SUB` that sub-group: its numbers blink. With a channel picked and nothing typed, `GRP A` /
 * `GRP B` put it on that group, or take it off; the red `CH` key turns its ON, `S` its SOLO; `S/OFF` is SOLO CLEAR: it puts
 * every SOLO, PFL and AFL out with one action of the Tap, and is lit while one of them is on (XTM (Ward-Beck XTM console) issue 404).
 * `PFL` (pre-fader listen) and `AFL` (after-fader listen) are the picked channel's listen keys, `S SAFE` its solo safe,
 * and `P/OFF` takes every PFL and AFL out. While solo in place is on, `S` reads `SIP` and the glass says so. A TAP
 * without the listen busses leaves PFL, AFL and `P/OFF` dead. `S`, `PFL` and `AFL` are held keys: a tap leaves the key
 * on, a hold is on only while held (src/core/tap-or-hold.ts).
 * `CLR` clears the number, `ADV` (`GRP SUB`, nothing typed) steps to the next one; the keypad's `GRP B` with nothing
 * typed is `EXIT`: it lets go of the pick. The lower window: `SWITCHER SOURCE` (the pick's source), `MODE` (A number ·
 * B number), `PRE-SET` (the number typed), `CH/GRP` (the pick).
 *
 * Used by: SUB MODULE - Faders.WBSps.ca/web/index.ts (in the place before each CHANNELS module of FADER ROUTE). Style: m524a.css.
 */

import { faders, CHANNELS } from '../../SUB MODULE - Faders.WBSps.ca/web/faders';
import { listenKey as stripListenKey } from '../../SUB MODULE - Faders.WBSps.ca/web/listen-keys';
import { clearKeyName } from '../../SUB MODULE - Faders.WBSps.ca/web/listen-clear';
import { tapOrHold, type HeldKey } from '../../src/core/tap-or-hold';
import { GLASS, glassStart } from './m526';
import { escapeMarkup } from '../../src/core/escape-markup';

/** The pick: a channel or a sub-group, and the number typed so far. Kept for the page: every M524A shows the same. */
/** Field names `n` (the picked number), `A` and `B` (the GCA groups) kept short: this file is loaded at launch and the minifier keeps property names (held: launch size). */
const pick: { kind: 'ch' | 'sg'; n: number; typed: string; A: number; B: number } = { kind: 'ch', n: 0, typed: '', A: 1, B: 2 };
const SUB_GROUPS = 8;
/** The channels of one console bank (SUB MODULE - Channels.WBSps.ca/web/channels.ts BANK). */
const BANK_WIDTH = 8;
/** The banks on screen, each with the domain and the colour of the bucket that shows it (channels.ts says them). */
let banksShown = new Map<number, { domain: string; ink: string }>();

/**
 * Colours the numbers of each bank that a bucket on screen shows, in that bucket's colour.
 *
 * Why: the user asked for it (user, 2026-12-29: "i want to be able to jump the these groups... so i know they are in
 * buckets... i want to see the buckets in there and see how they are connected").
 */
function paintBanks(): void {
  document.querySelectorAll<HTMLElement>('.m524a-mod [data-m524-row^="ch:"]').forEach((channelRow) => {
    const channel = +channelRow.dataset.m524Row!.slice(3), first = channel - ((channel - 1) % BANK_WIDTH);
    const shown = banksShown.get((first - 1) / BANK_WIDTH);
    channelRow.classList.toggle('m524-shown', !!shown);
    channelRow.style.setProperty('--m524-bank', shown?.ink ?? 'transparent');
    const title = `CHANNELS ${first}-${first + BANK_WIDTH - 1}: ${shown ? `on screen in a ${shown.domain} bucket` : 'not on screen'} (press: the console buckets to these channels)`;
    channelRow.querySelectorAll('b').forEach((number) => { number.title = title; });
  });
}
if (typeof window !== 'undefined') window.addEventListener('xtm-banks-on-screen', (banksEvent) => { banksShown = (banksEvent as CustomEvent).detail; paintBanks(); });


/** One row of the glass: the number twice and its four dashes. */
function row(label: string, kind: 'ch' | 'sg', number: number): string {
  const fader = !faders.online ? null : kind === 'ch' ? faders.ch(number) : faders.group(number);
  const gca = kind === 'ch' ? (fader as { gca?: number } | null)?.gca ?? 0 : 0;
  const onFirstGroup = !!gca && gca === pick.A, onSecondGroup = !!gca && gca === pick.B, on = fader?.on, solo = kind === 'ch' && !!(fader as { solo?: boolean } | null)?.solo;
  const channel = kind === 'ch' && faders.online && faders.s.buses.pfl ? faders.ch(number) : null;
  const listened = !!channel && (channel.pfl || channel.afl);
  const picked = pick.n === number && pick.kind === kind ? ' m524-pick' : '';
  const dash = (className: string, lit: string | false | undefined, why: string) => `<i class="m524-d ${className}${lit ? ` m524-${lit}` : ''}" title="${escapeMarkup(why)}"></i>`;
  const who = kind === 'ch' ? `CH ${number}` : `SUB ${number}`;
  // a module drawn later (its tab first shown) has its bank's colour from the start
  const bankShown = kind === 'ch' ? banksShown.get(Math.floor((number - 1) / BANK_WIDTH)) : undefined;
  return `<div class="m524-row${picked}${bankShown ? ' m524-shown' : ''}" data-m524-row="${kind}:${number}"${bankShown ? ` style="--m524-bank:${escapeMarkup(bankShown.ink)}"` : ''}>
    ${dash('m524-a', onFirstGroup && 'on', `${who}: GRP A (GCA ${pick.A}) ${onFirstGroup ? 'on it' : 'not on it'}`)}<b>${label}</b>${dash('m524-s', fader ? (on ? 'on' : 'mute') : false, `${who}: ${on ? 'ON' : 'MUTED'}`)}
    ${dash('m524-s2', solo ? 'solo' : listened && 'listen', `${who}: SOLO ${solo ? 'on' : 'off'}${listened ? ', on the PFL or AFL bus' : ''}`)}<b>${label}</b>${dash('m524-b', onSecondGroup && 'on', `${who}: GRP B (GCA ${pick.B}) ${onSecondGroup ? 'on it' : 'not on it'}`)}
  </div>`;
}

/** Gives the M524A for the bucket whose first channel is `first`. */
export function m524aHtml(first: number): string {
  const from = glassStart(first);
  const blocks: string[] = [`<div class="m524-blk">${Array.from({ length: SUB_GROUPS }, (_, subGroupIndex) => row(`S${SUB_GROUPS - subGroupIndex}`, 'sg', SUB_GROUPS - subGroupIndex)).join('')}</div>`];
  for (let blockIndex = GLASS / 12 - 1; blockIndex >= 0; blockIndex--) {
    const rows: string[] = [];
    for (let rowInBlock = 12; rowInBlock >= 1; rowInBlock--) {
      const channel = from + blockIndex * 12 + rowInBlock - 1;
      rows.push(channel <= CHANNELS ? row(String(channel), 'ch', channel) : '<div class="m524-row m524-none"></div>');
    }
    blocks.push(`<div class="m524-blk">${rows.join('')}</div>`);
  }
  const keyButton = (key: string, label: string, className = '', subLabel = '') => `<button type="button" class="m524-k ${className}" data-m524="${key}"${faders.online ? '' : ' disabled'}>${label}${subLabel ? `<small>${subLabel}</small>` : ''}</button>`;
  const listenKey = (key: string, label: string, className: string) => {
    const html = keyButton(key, label, className);
    return faders.online && !faders.s.buses.pfl ? html.replace('<button ', '<button disabled title="This Audio Tap has no PFL / AFL busses: update it" ') : html;
  };
  const inPlace = faders.soloInPlace();
  // The two clear keys are lamps too: S/OFF while any SOLO, PFL or AFL is on, P/OFF while any PFL or AFL is on. Each
  // says which channels in its name (XTM issue 404).
  const keysLit = faders.listenKeysLit();
  const named = (html: string, lit: boolean, name: string) => (html.includes(' title="') ? html : html.replace('<button ', `<button aria-label="${escapeMarkup(name)}" title="${escapeMarkup(name)}" `)).replace('class="m524-k ', `class="m524-k ${lit ? 'm524-lit ' : ''}`);
  const soloOff = named(keyButton('soloff', 'S/OFF', 'm524-amber'), keysLit.any, faders.clearKeyName('S/OFF'));
  const listenOff = named(listenKey('listenoff', 'P/OFF', 'm524-amber'), keysLit.beforeFader.length + keysLit.afterFader.length > 0, clearKeyName('P/OFF', { ...keysLit, solo: [] }, inPlace));
  const pickText = pick.n ? `${pick.kind === 'ch' ? 'CH' : 'SUB'} ${pick.n}` : '—';
  const source = pick.n && faders.online ? (pick.kind === 'ch' ? faders.ch(pick.n).label || faders.ch(pick.n).flow : faders.group(pick.n).label || faders.group(pick.n).flow) || 'NONE' : '—';
  return `<section class="wbs-mod m524a-mod" data-m524a="${from}" aria-label="M524A COMPUTER STATUS">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M524A</span></div>
    <div class="m524-glass notranslate">
      <div class="m524-heads"><span>GRP A<br>ASSIGN</span><span>CH/S<br>STATUS</span><span>GRP B<br>ASSIGN</span></div>
      ${blocks.join('')}
    </div>
    ${inPlace ? '<div class="m524-in-place" role="status">SOLO IN PLACE</div>' : ''}
    <div class="m524-keys">
      ${soloOff}${keyButton('status', 'CH/S', 'm524-white')}${keyButton('solo', inPlace ? 'SIP' : 'S', inPlace ? 'm524-red' : 'm524-amber')}${soloOff}
      ${listenKey('pfl', 'PFL', 'm524-amber')}${listenKey('afl', 'AFL', 'm524-white')}${keyButton('safe', 'S SAFE', 'm524-white')}${listenOff}
      <i class="m524-lamp${pick.n ? ' lit' : ''}" title="${pick.n ? `picked: ${pickText}` : 'nothing picked'}"></i>${keyButton('enter', 'ENTER', 'm524-white')}${keyButton('on', 'CH', 'm524-red')}${keyButton('b', 'GRP B', 'm524-red')}
    </div>
    <div class="m524-win notranslate">
      <span>SWITCHER SOURCE<b>${escapeMarkup(String(source).toUpperCase().slice(0, 14))}</b></span><span>MODE<b>A${pick.A} B${pick.B}</b></span>
      <span>PRE-SET<b>${escapeMarkup(pick.typed || '—')}</b></span><span>CH/GRP<b>${escapeMarkup(pickText)}</b></span>
    </div>
    <div class="m524-pad">
      ${['1', '2', '3'].map((digit) => keyButton(digit, digit, 'm524-cap')).join('')}${keyButton('ch', 'CH', 'm524-cap')}
      ${['4', '5', '6'].map((digit) => keyButton(digit, digit, 'm524-cap')).join('')}${keyButton('swr', 'SWR', 'm524-cap')}
      ${['7', '8', '9'].map((digit) => keyButton(digit, digit, 'm524-cap')).join('')}${keyButton('a', 'GRP<br>A', 'm524-cap')}
      ${keyButton('clr', 'CLR', 'm524-cap')}${keyButton('0', '0', 'm524-cap')}${keyButton('sub', 'GRP<br>SUB', 'm524-cap', 'ADV')}${keyButton('exit', 'GRP<br>B', 'm524-cap', 'EXIT')}
    </div>
    <div class="wbs-mod-does">COMPUTER STATUS</div>
  </section>`;
}

/** Draws every M524A on the page again (a key changed the pick or the number typed). */
function redraw(): void {
  document.querySelectorAll<HTMLElement>('.m524a-mod[data-m524a]').forEach((module) => { module.outerHTML = m524aHtml(+module.dataset.m524a!); });
  paintBanks();
}

/** Takes the PFL and AFL key of every channel out. */
function allListenOff(): void {
  for (let channelNumber = 1; channelNumber <= CHANNELS; channelNumber++) {
    const fader = faders.ch(channelNumber);
    if (fader.pfl) faders.set({ ch: channelNumber, pfl: false });
    if (fader.afl) faders.set({ ch: channelNumber, afl: false });
  }
}

/** Does what key `key` says. Why: the keys of every M524A go through here (one listener for the page). */
function press(key: string): void {
  const typed = +pick.typed;
  const take = (kind: 'ch' | 'sg') => { const highest = kind === 'ch' ? CHANNELS : SUB_GROUPS; if (typed >= 1 && typed <= highest) { pick.kind = kind; pick.n = typed; } pick.typed = ''; };
  const channel = pick.kind === 'ch' && pick.n ? faders.ch(pick.n) : null, group = pick.kind === 'sg' && pick.n ? faders.group(pick.n) : null;
  const flip = (field: 'on') => { if (channel) faders.set({ ch: pick.n, [field]: !channel[field] }); else if (group) faders.set({ group: pick.n, [field]: !group[field] }); };
  /** `GRP A` / `GRP B`: a number typed picks GCA number as the group; else the picked channel goes on it, or off it. */
  const assignGroup = (which: 'A' | 'B') => {
    if (pick.typed) { if (typed >= 1 && typed <= 8) pick[which] = typed; pick.typed = ''; return; }
    if (channel) faders.set({ ch: pick.n, gca: channel.gca === pick[which] ? 0 : pick[which] });
  };
  if (/^\d$/.test(key)) pick.typed = (pick.typed + key).replace(/^0+/, '').slice(0, 3);
  else if (key === 'clr') pick.typed = '';
  else if (key === 'ch' || key === 'enter') take('ch');
  else if (key === 'sub') { if (pick.typed) take('sg'); else if (pick.n) pick.n = pick.n % (pick.kind === 'ch' ? CHANNELS : SUB_GROUPS) + 1; }
  else if (key === 'a') assignGroup('A');
  else if (key === 'b') assignGroup('B');
  else if (key === 'exit') { if (pick.typed) assignGroup('B'); else pick.n = 0; }
  else if (key === 'on') flip('on');
  else if (key === 'soloff') void faders.clearListenKeys().then(redraw); // SOLO CLEAR: the lamp follows the Tap, never the press
  else if (key === 'safe') { if (channel) faders.set({ ch: pick.n, solo_safe: !channel.solo_safe }); }
  else if (key === 'listenoff') allListenOff();
  else if (key === 'solo' || key === 'pfl' || key === 'afl') return; // held keys: heldKeyAt, below
  else if (key === 'swr' || key === 'status') { /* `SWR` and `CH/S` show the pick's source and status: drawn below */ }
  redraw();
}

/**
 * Gives the held key of the S, PFL or AFL key under `target`, for the picked channel; null for any other key, a dead key
 * and no channel picked. Why: a tap latches and a hold is momentary, as on the strip (XTM issue 405). The module is
 * drawn again at each change; the release still finds its key, because the rule keeps the key and not the element.
 */
function heldKeyAt(target: Element): HeldKey | null {
  const button = target.closest<HTMLButtonElement>('.m524a-mod [data-m524]');
  if (!button || button.disabled || pick.kind !== 'ch' || !pick.n) return null;
  return stripListenKey(pick.n, button.dataset.m524!, redraw);
}

let wired = false;
/** Listens once for the keys of every M524A. */
export function wireM524a(): void {
  if (wired) return;
  wired = true;
  // before the click listeners below: the held keys stop their own clicks
  tapOrHold(document, heldKeyAt);
  // a channel's number: the console buckets to its bank of eight
  document.addEventListener('click', (clickEvent) => {
    const channelRow = (clickEvent.target as Element | null)?.closest?.('.m524a-mod b')?.closest<HTMLElement>('[data-m524-row^="ch:"]');
    if (!channelRow) return;
    clickEvent.stopPropagation();
    window.dispatchEvent(new CustomEvent('xtm-console-bank', { detail: { bank: Math.floor((+channelRow.dataset.m524Row!.slice(3) - 1) / BANK_WIDTH) } }));
  }, true);
  // the racks are drawn again as they turn: their numbers take the colours again
  document.addEventListener('rack-pages', () => requestAnimationFrame(paintBanks));
  document.addEventListener('click', (clickEvent) => {
    const button = (clickEvent.target as Element | null)?.closest?.<HTMLElement>('.m524a-mod [data-m524]');
    if (!button || (button as HTMLButtonElement).disabled) return;
    clickEvent.stopPropagation();
    press(button.dataset.m524!);
  }, true);
}
