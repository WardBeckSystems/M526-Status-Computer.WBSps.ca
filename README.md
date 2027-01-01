# STATUS: the lit numbers of the console (M526, M524A)

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **M526 Status Computer** | CHANNEL STATUS | [#faders](https://xtm.wbsps.ca/#faders) | [M526](https://github.com/WardBeckSystems/MODULES.COMPUTERS.M526) | [web](https://github.com/WardBeckSystems/Status.WBSps.ca/tree/main/web) |
| **M524A Computer Status Module** | COMPUTER STATUS | [#fadersroute](https://xtm.wbsps.ca/#fadersroute) | [M524A](https://github.com/WardBeckSystems/MODULES.COMPUTERS.M524A-24V-Dual-Lamp-Relay-Power-Supply) | [web](https://github.com/WardBeckSystems/Status.WBSps.ca/tree/main/web) |
<!-- /made:top -->

M526-Status-Computer.WBSps.ca holds the M526 of the Ward-Beck XTM: the display module of the archive (1987), a black glass with
its numbers printed on it, each lit from behind.

- **CHANNEL 48 … 1** down the left. A number lights when its channel is assigned (to MASTER 1, MASTER 2 or a SUB):
  white while the channel is on, red while it is muted. A channel that is not assigned stays dark.
- **The right column** says the same of the buses for the 48 channels on the glass: AUX 1 … 4 (a channel that is on
  sends to it), MSTR 1M / 2M (assigned to MASTER 1 / 2; 1S / 2S for a stereo channel), SUB 1 … 8 (red while the
  sub-group is muted), MIX BUS 1 … 8 (a channel is on GCA n). SPARE and AUX 5 … 8 stay dark, as on the console of the
  archive.
- The glass shows the 48 channels of the bank that its bucket shows: 1-48, 49-96 or 97-128.
- A channel number is a key. Push it to open `CH PATH`: the whole signal path of that channel, in its own bucket.
- It has no Tap code. It reads the console from the poll of the faders (`GET /api/faders`).
- The XTM shows it in each FADERS bucket, before the CHANNELS module (M470B).
- The user asked for it (user, 2026-12-19: "I would like a channel status module called an M526 it is in the archive.
  It should light up like lights when the channel in the bank is muted and assigned").

GCA means Group Control Amplifier. SDP means Session Description Protocol.

### M524A COMPUTER STATUS (FADER ROUTE)

The assignment computer: its glass, its keys and its keypad, from the user's drawing (2026-12-19).

- **The glass:** S8 … S1, then the 48 channels of the bank, each number twice, with a dash lamp each side.
  - GRP A ASSIGN / GRP B ASSIGN (the outer dashes): the channel is on GCA group A / B. "This is the group assignment
    for the GCA" (user, 2026-12-19). A and B are two of the eight GCAs, set on the keypad (number, then GRP A).
  - CH/S STATUS (the inner dashes): left white = ON, red = muted; right amber = SOLO.
- **The keys:** a number then CH (or ENTER) picks a channel, a number then GRP SUB a sub-group; its numbers blink. Then
  GRP A / GRP B put the channel on that GCA or take it off, the red CH key turns it on or off, S solos it, S/OFF is
  SOLO CLEAR: it turns every SOLO, PFL and AFL off with one action of the Tap. PFL, AFL and S SAFE work the picked
  channel's listen and solo safe keys, and P/OFF takes every PFL and AFL off. S/OFF and P/OFF are lit while they have
  something to turn off, and their tooltips name the channels. While solo in place is on, S reads SIP and the glass says SOLO IN PLACE. CLR clears the number, ADV steps to the next, EXIT lets go.
- **The window:** SWITCHER SOURCE (the pick's source), MODE (the GCAs of A and B), PRE-SET (the number typed), CH/GRP.
- Its keys write the console through the faders' client (POST /api/faders), as a fader's own keys do.

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

### M526 Status Computer

#### What it is for

The M526 is a display: it shows which channels are in use, which are muted, and which buses they feed. Look at it before you go on the air and when a sound is missing.

#### How it works

The glass reads the state of the console from the Audio Tap. The column at the left has 48 channel numbers, the highest at the top. It shows 1 to 48, 49 to 96 or 97 to 128, with the bank that the console shows. A white number is assigned to a bus and on. A red number is assigned but off. A dark number is not assigned. The columns at the right light for the buses in use.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **CHANNEL** | Shows the state of each channel: white is on, red is muted, dark is not assigned. Click a number to see the whole signal path of that channel. |
| 2 | **SPARE 1 to SPARE 4** | Have no function. They stay dark. |
| 3 | **AUX 1 to AUX 8** | AUX 1 to AUX 4 light when a channel that is on sends to that bus. AUX 5 to AUX 8 always stay dark. |
| 4 | **MSTR 1M, 2M, 1S, 2S** | 1M and 2M light when a channel is on that master. 1S and 2S light when a stereo channel is on it. |
| 5 | **SUB 1 to SUB 8** | Light when a channel feeds the sub group. The number is red when the group is muted. |
| 6 | **MIX BUS 1 to MIX BUS 8** | Light when a channel is on the GCA master with the same number. |

#### How to find why a channel is silent

1. Look for the number of the channel in the CHANNEL column.
2. If it is red, push CH ON on its fader strip.
3. If it is dark, push M1 and M2 on its routing face.
4. If it is white, click the number.
5. Follow the path in the window to the point where the sound stops.

**Result:** The number is white, and the channel is in the mix.

#### How to check the console before a show

1. Look at the CHANNEL column: each channel that you need must be white.
2. Look for red numbers in the SUB column.
3. Make sure that 1M and 2M are lit.

**Result:** All the channels of the show go to the two masters.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The number of your channel is not on the glass. | The glass shows another group of 48 channels. | Go to the bank of your channel with the keys of the M470B. |
| You send to AUX 5 to AUX 8, but the lamps stay dark. | The display shows only aux buses 1 to 4. | Look at the masters of the M479 in the SUMMING bucket. |
| The whole glass is dark. | The Audio Tap does not run, or no channel is assigned. | Start the Ward-Beck Audio Tap. |

### M524A Computer Status Module

#### What it is for

The M524A shows the state of all channels and groups on one glass, and it lets you work a channel by its number. Use it when the channel is not on the screen: you type the number and push the key.

#### How it works

The glass has the eight sub groups and 48 channels. Each number has four marks: GRP A at the outer left, ON at the inner left, SOLO at the inner right and GRP B at the outer right. The ON mark is red when the channel is muted. To work a channel, type its number and push ENTER. The keys then act on that pick. All M524A modules share one pick.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Glass** | Shows SUB 8 to SUB 1 and 48 channels, with the marks GRP A, ON, SOLO and GRP B. Click a channel number to move the console to its bank. The number of the pick blinks. |
| 2 | **S/OFF** | SOLO CLEAR. Turns off the SOLO, the PFL and the AFL of all channels with one press. The key is lit while one of them is on. Its tooltip names the channels. SOLO SAFE and the mode of SOLO do not change. |
| 3 | **CH/S** | Has no action. The state of the picked channel is always in the window. |
| 4 | **S** | Turns the SOLO of the picked channel on or off. While solo in place is on, the key reads SIP. A tap leaves the key on. A hold keeps it on only while you hold it. |
| 5 | **PFL** | Turns the pre-fader listen of the picked channel on or off. A tap leaves the key on. A hold keeps it on only while you hold it. |
| 6 | **AFL** | Turns the after-fader listen of the picked channel on or off. A tap leaves the key on. A hold keeps it on only while you hold it. |
| 7 | **S SAFE** | Turns SOLO SAFE of the picked channel on or off. |
| 8 | **P/OFF** | Turns off the PFL and AFL of all channels. A SOLO stays on. The key is lit while a PFL or an AFL is on. |
| 9 | **Lamp** | Lights while a channel or a sub group is picked. |
| 10 | **ENTER** | Picks the channel whose number you typed. |
| 11 | **CH (red)** | Turns the picked channel or sub group on or off. |
| 12 | **GRP B (red)** | Puts the picked channel on group B, or takes it off. |
| 13 | **Window** | Shows SWITCHER SOURCE, MODE, PRE-SET and CH/GRP. MODE tells which GCA masters are group A and group B: at the start, 1 and 2. PRE-SET is the number that you type, and CH/GRP is the pick. |
| 14 | **0 to 9** | Type a number of three digits at most. |
| 15 | **CH** | Picks the channel whose number you typed. |
| 16 | **SWR** | Has no action. |
| 17 | **GRP A** | Puts the picked channel on group A, or takes it off. After a number from 1 to 8, it makes that GCA master group A. |
| 18 | **CLR** | Clears the number that you typed. |
| 19 | **GRP SUB/ADV** | Picks the sub group whose number you typed. With no number it goes to the next one. |
| 20 | **GRP B/EXIT** | After a number from 1 to 8, it makes that GCA master group B. With no number it lets go of the pick. |

#### How to mute channel 37 by its number

1. Push 3, then 7.
2. Push ENTER.
3. Make sure that CH/GRP in the window shows 37.
4. Push the red CH key.

**Result:** The ON mark of channel 37 is red, and the channel is off.

#### How to put a channel on a GCA master

1. Push 3, then GRP A: GCA 3 is now group A.
2. Push the number of the channel, then ENTER.
3. Push GRP A.

**Result:** The mark at the outer left of the channel lights.

#### How to clear a SOLO that somebody left on

1. Look at the SOLO marks on the glass.
2. Push S/OFF.

**Result:** All SOLO marks go out, and the masters carry the whole mix.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The red keys do nothing. | No channel is picked: the lamp is dark. | Type a number and push ENTER. |
| The pick changes while you work. | Another M524A changed it. All of them share one pick. | Agree with the other operator, then pick your channel again. |
| All keys are grey. | The Audio Tap does not answer. | Start the Ward-Beck Audio Tap on this computer. |
<!-- /made:manual -->

## How to use

<!-- made:use -->
Open the XTM at [#faders](https://xtm.wbsps.ca/#faders) and [#fadersroute](https://xtm.wbsps.ca/#fadersroute).

The steps of each job are in the [Manual](#manual).
<!-- /made:use -->

## Ins and outs

<!-- made:io -->
In: nothing; out: nothing.

It runs in the page of the XTM: no engine in the Audio Tap, so no MXL flow of its own.
<!-- /made:io -->

## Hooks and handles

<!-- made:hooks -->
### Face

| Export | File | What it is |
|---|---|---|
| `m524aHtml(first)` | [web/m524a.ts](web/m524a.ts) | Gives the M524A for the bucket whose first channel is `first`. |
| `wireM524a()` | [web/m524a.ts](web/m524a.ts) | Listens once for the keys of every M524A. |
| `const GLASS` | [web/m526.ts](web/m526.ts) | The channels on the glass. |
| `const glassStart` | [web/m526.ts](web/m526.ts) | Gives the first channel on the glass for a bucket that starts at channel `first`. |
| `m526Html(first)` | [web/m526.ts](web/m526.ts) | Gives the M526 for the bucket whose first channel is `first`. |
| `channelNumberClick(clickEvent)` | [web/m526.ts](web/m526.ts) | Handles a click on a channel number of the glass: that channel's whole signal path opens in a bucket by itself (`CH PATH`, 'xtm-channel-path'). |

`data-*` handles (the code looks for them): `data-m524`, `data-m524a`, `data-m526-ch`.

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-m524-row`, `data-m526`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

**Install and deploy.** This repository has faces only. The XTM builds them; there is nothing to install alone.

1. Get the XTM with its modules:
   `git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca.git`
2. In the XTM folder, run `npm install`.
3. Run `npm run dev` to work on the faces, or `npm run build` to make `dist/`.
4. To publish, the XTM maintainer runs `python3 deploy.py` in the XTM.

The Audio Tap must run for live values.

## Reuse it

<!-- made:reuse -->
- **As a face**: the XTM mounts this repo as `Status.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder.
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md). From the XTM's folder:

```sh
node tools/module-test.mjs Status.WBSps.ca
```
<!-- /made:test -->

## API (application programming interface)

This repository has no API of its own. Its faces use the API of the faders
([Faders](https://github.com/WardBeckSystems/M470F-Faders.WBSps.ca)), on the Ward-Beck Audio Tap, port 8467.

| Method and path | Body | Sent by |
|---|---|---|
| `GET /api/faders` | none | M526 and M524A read channels and sub-groups |
| `POST /api/faders` | `{"ch": 1, "gca": 1}` (`0` takes the channel off its group) | M524A, GRP A and GRP B |
| `POST /api/faders` | `{"ch": 1, "on": false}` or `{"group": 1, "on": false}` | M524A, red CH |
| `POST /api/faders` | `{"ch": 1, "solo": true}` | M524A, S |
| `POST /api/faders` | `{"listen_clear": true}` | M524A, S/OFF (an older Tap refuses it: the keys then go out one by one) |

The keys SWR and CH/S of the M524A change nothing. The window shows the source and the state at all times.

## MIDI 2.0

The profile is [midi/README.md](midi/README.md) and [midi/profile.json](midi/profile.json) (draft, generated).
This module has no Tap plugin, thus it is not a MIDI (Musical Instrument Digital Interface) 2.0 device yet.

## Files

| File | Job |
|---|---|
| [web/m526.ts](web/m526.ts) | The M526 face and its channel number keys |
| [web/m526.css](web/m526.css) | The style of the M526 |
| [web/m524a.ts](web/m524a.ts) | The M524A face, its pick and its keys |
| [web/m524a.css](web/m524a.css) | The style of the M524A |
| [module.json](module.json) | The module cards: model, view, guide |
| [test/module-test.json](test/module-test.json) | What the module test checks |

## Licence

Apache 2.0: [LICENSE](LICENSE), [NOTICE](NOTICE).
