# LIKENESS : THE GAME — Investigation Layer V001

**Witness Index · Edit Bay · The Cut · Dellwood Loop**

- **Status:** PROPOSED design. Founder direction 2026-12-11:
  > Add an element of HER STORY, IMMORTALITY and SHENMUE into LIKENESS : THE GAME's mechanics and ecosystem, where it can enhance the gameplay and make it more immersive.

  The founder wrote "shummue". This is read as *Shenmue*. A shoot-'em-up would break the no-combat rule.
- **Canon effect:** none. Nothing here is canon until the founder signs off. Mechanic IDs below are *proposed* and are not in `handoff/data` canon yet.
- **Executable reference:** `engine/archive.mjs`, tested by `tests/archive.test.mjs` (9 tests, synthetic fixture).
- **Builds on:**
  - the narrative-state engine and Unreal adapter spec in this folder (PR #36);
  - `handoff/story/STORY_BIBLE.md` (draft; GL-16 unsigned);
  - Tape 03 Branching Narrative Bible V.002;
  - the Character Fidelity Law (PR #39);
  - the OVS Dialogue Naturalism Law.

## 1. What we take from each game, and what we don't

Mechanics are not owned. Names, UI layouts, text, footage, characters and presentation are. We translate the **idea** into an original LIKENESS form and copy nothing.

| Reference | The idea worth taking | Our original form | Not taken |
|---|---|---|---|
| *Her Story* (2015) | A database of recorded testimony searched by typed keywords. Results are capped, so the player must think of the right word. The story is assembled out of order, in the player's head | **WITNESS INDEX**: the Room 14 device's archive of what guests "told the device", searched by word | Its police-interview framing, its desktop UI, its result-grid presentation |
| *Immortality* (2022) | Navigating footage by match cuts on objects and faces; a hidden presence in the cuts that is found by scrubbing | **EDIT BAY** (match cuts on story props) and **THE CUT** (the frames THE OTHER removed, found only in reverse with the lamp off) | Its film-history archive, its characters, its specific reveal device |
| *Shenmue* (1999) | A small place made dense and alive: everything can be opened, people keep routines, a notebook records leads, mundane ritual carries story | **DELLWOOD LOOP**: the motel as a dense micro-world with routines, rituals and an auto-kept notebook | Open-city scale, combat, QTE brawling, its world and cast |

**Why these three fit LIKENESS specifically** (story bible §2–§3):
- THE OTHER is "a man who recorded everything and edited their tapes so he would come out as the reasonable one".
- The canon tape is *TAPE 03 — FINAL CUT*.
- DRYA's line is "You love the version of me you can rewind".
- The central theme is **editing love**.

A game whose core verbs are *search the recordings*, *cut between them* and *find what was edited out* is the theme turned into play. The Tape 03 Bible already calls the website "the witness record" and the motel a "mini-open world" (Rule 04). This layer gives both a job.

## 2. Fiction anchor

The device in Room 14 keeps recordings:
- the **guest testimonies**, since "both of them rented Room 14 and told the device";
- **THE OTHER's camcorder tapes**;
- the **eave cameras** (Journey Stage I, 03:14).

THOREAU, the player, "has never been recorded". He is the only person in the motel who appears in none of the footage. That is a free, unsettling search result: typing his own name returns nothing until late in the game.

## 3. Mechanic A — WITNESS INDEX (`MECH_WITNESS_INDEX_001`, proposed)

**Where:** the CRT in Room 14 (an inspectable prop already in the kit). Optionally, a read-only mirror on the companion site (§8).

| Rule | Detail | Reference behaviour |
|---|---|---|
| Search by word | Every word in the query must appear in the clip's transcript, its authored tags, or the player's own tags | `search()` |
| Results capped | The earliest **5** matches by recording time are shown, and the **true total** is displayed, so "key — 6 recordings" tells the player to narrow the search | `search().total` / `.results` |
| Exact vocabulary | No stemming by default: "keys" ≠ "key". Learning the right words *is* the investigation | test "exact words…" |
| Assist mode | An optional accessibility setting adds prefix matching for 4+ letters. Default off | test "accessibility assist" |
| Locked recordings | A clip with `requires` (for example `ROOM_MEMORY ≥ 30`) is invisible to search until the room is "awake" enough. This **prevents early spoilers by search** | test (T04) |
| Player tags | The player can label a clip with their own words, which then become searchable | test "player tags" |
| Watching teaches the character | Viewing a clip commits its effects (facts, evidence, flags) as a logged event, so THOREAU's later lines can acknowledge it (W01 rule) | `viewClip()` |

**Player knowledge vs character knowledge (binding).**
- A player may *read* a word in the index before THOREAU has *heard* it.
- Lines may only acknowledge facts in run state, which come from watched clips and visited nodes. They never come from search hits.
- The validator's W01 check (G01A.3) enforces this.

## 4. Mechanic B — EDIT BAY (`MECH_EDIT_BAY_001`, proposed)

**Where:** the same deck, while a clip is paused.

**The match cut.**
- Pause, and the props visible on screen become selectable: key 14, the cassette, the stopwatch, the camcorder, the glasses, the mirror.
- Selecting one cuts to **another recording showing the same element**. The cut lands on the occurrence closest to where it sat on screen (`matchCut()`), so the cut *feels* like an edit.
- **Props are the navigation.** This gives every story object (GL-18 cassette, key 14, mirror) a second job, beyond inspection, as a hyperlink through time.
- Faces are **not** selectable elements. That keeps identity-locked characters out of a mechanic that could be read as treating people as objects, and it fits "Recording someone isn't the same as seeing them".

**The Cut** (`MECH_THE_CUT_001`, proposed; part of the Edit Bay):
- **Rule.** Some clips contain frames THE OTHER removed from his edit. They appear **only while scrubbing in reverse**, and only when the clip's condition holds (`hiddenAt()`). Forward playback never shows them.
- **The canon condition is the lamp.** House rule 3 is "Please keep the lamp on; THE OTHER enters only in the dark".
  - To see what was cut, the player must turn the lamp **off**.
  - That raises `DARK_DRIFT`, and THE OTHER may enter.
  - The response is the existing hide mechanic (HUSH, GL-19). There is no combat.
- **Why it matters.** Risk is tied to revelation, the house rules gain teeth, and the mirror-lag and hide mechanics become part of one loop.
- **What a revealed cut does:** it commits facts, raises `DARK_DRIFT`, and feeds the Tape Contradiction state (`STATE_04`: side A rewrites the room, side B is the truth).

## 5. Mechanic C — DELLWOOD LOOP (`MECH_DELLWOOD_LOOP_001`, proposed)

**Dense, not wide.** The rooms are those the Bible and screenplay already name: Room 14, the front office, the hallway, the vending and key-machine alcove, and the courtyard pool.

| Element | Detail |
|---|---|
| Everything opens | Drawers, the phone, the ledger, the key machine, the ice bucket. Each has `inspect_text` (the existing DataTable) and, where it matters, state. Inspecting can **teach index vocabulary**: a name in the ledger, a word on a matchbook |
| Routines | NETTIE does her crossword in pen, and the crossword fills in as the story advances. DESMOND buys keys from a machine that only sells keys. The red phone rings with courtesy calls at fixed moments. Each routine is authored as a schedule of nodes in the narrative graph, not as AI |
| Rituals | The arrival ritual, the key exchange, the ice machine: mundane actions that carry meaning (Bible §04 "Mini-Open World"; story bible "mundane ritual") |
| Notebook | Auto-kept. It records leads, **and every new searchable word the player has met**, so the Witness Index never asks the player to remember vocabulary they were shown but forgot |

**Time — founder decision required.** The story bible says the clock is stuck at 3:14 until the ending ("3:15, the first time the clock has moved"). A Shenmue-style day would contradict that. The proposed resolution keeps canon:
- **The night loops.** Routines run in *loop time*: the same sequence of moments each pass, ending back at 3:14.
- The player learns the schedule and the world changes only through **facts the character has learned**, never through the clock.
- **Decision D-IL-1:** accept loop time, or keep routines static.

## 6. How the three interlock

```
 DELLWOOD LOOP ──inspect/listen──► new words + props in the notebook
        ▲                                  │
        │                                  ▼
 facts change routines,            WITNESS INDEX ──search──► recordings
 NETTIE's crossword, lines                 │                     │
        ▲                                  ▼                     ▼
        └──────── watch = facts ◄── EDIT BAY match cut on a prop ─┘
                                           │
                                   reverse + lamp off
                                           ▼
                           THE CUT ──► DARK_DRIFT ↑ ──► THE OTHER enters ──► HUSH (hide)
```

Every arrow is a typed effect or condition in the narrative engine. Nothing is improvised at runtime: no AI-generated lines or events. This is consistent with the Dialogue Law and the Meridian Drift intake's "do not adopt" list.

## 7. Narrative-state integration (what changed in the engine)

**`applyEvent()`** (new, in `narrative-engine.mjs`):
- Archive viewing is committed exactly like a decision: transactional, idempotent by event id, and logged with its effects.
- Saves replay it, and `deserialize()` verifies interleaved decisions and archive events.
- The 17 existing tests are unchanged and pass. Golden checksums are unchanged.

**`archive.mjs`** (new): `loadArchive`, `validateManifest`, `search`, `matchCut`, `elementsAt`, `hiddenAt`, `viewClip`, `viewHidden`, `watched`, `projectArchive`.

**Variables used:**

| Variable | Role in this layer |
|---|---|
| `ROOM_MEMORY` | Gates locked recordings |
| `DARK_DRIFT` | Raised by revealed cuts |
| `EVIDENCE_STACK` | Receives tapes and frames |
| `APP_SYNC` | The companion archive's agreement with the game (§8) |

**UE mapping** (extends the adapter spec):
- The clip manifest becomes a `UNarrativeArchiveAsset` (a DataAsset) imported from JSON at edit time.
- The deck UI calls the subsystem's `Search`, `MatchCut` and `ViewClip`.
- Element time ranges can be **exported automatically from Sequencer object tracks** (§9). Nothing here is compiled.

## 8. Ecosystem — the companion site as the witness record

- The site already has `/room-testifies`, `/evidence` and `/tapes` surfaces.
- When the game exists, the companion can show **your** witness record: `projectArchive()` lists only the clips the player has watched, plus the cuts they have revealed. It is read-only and spoiler-safe, and it never includes the transcripts of unwatched clips.
- Optional diegetic twist, tied to `APP_SYNC` (Bible §11 "Website Mirror"): when `APP_SYNC` is low, the site's index disagrees with the game. That's an authored contradiction, not a bug.
- **No write path from web to game** (Integration rule, OVS-LKN-COORD-G01 §04).

## 9. Production pipeline impact

| Stage | Requirement |
|---|---|
| Footage source (**decision D-IL-2**) | **Recommended:** in-engine capture of MetaHuman performances, rendered through a camcorder / VHS / CRT look. The degraded image is canon (camcorder tapes, a CRT), it lowers the per-frame fidelity bar honestly, and it reuses CF-7 performance capture. **Alternative:** live-action FMV with cast actors, which needs casting, likeness releases and a shoot. Both obey the Character Fidelity Law for faces |
| Transcripts | Every line is human-written and passes read-aloud plus an **independent cold read** (Dialogue Law). For a search-driven game the writing *is* the game. The synthetic fixture lines are placeholders and must never ship |
| Clip manifest | JSON per `engine/archive.mjs` rules:<br>• `id`, `recorded_at`, `duration_s`, `speaker`;<br>• `transcript` (or an explicit `[no dialogue]`), `tags`;<br>• `elements` (prop id, time range, normalised x/y);<br>• `hidden` segments (with a condition);<br>• `requires`, `effects`.<br>Validated by `validateManifest()` |
| Element tracking | Export prop screen positions from Sequencer object tracks per clip (PC lane, editor script; the Meridian Drift A1 runner is the candidate tool). Hand-tagging is the fallback |
| Subtitles / audio | The transcript is the subtitle source of truth. Audio must match it word for word, so search never lies |
| Accessibility | Controller text entry with an on-screen keyboard; prefix-search assist; captions on by default; a photosensitivity setting for VHS noise and scrub flicker; reduced-motion scrub (respect the site's reduced-motion law on the companion) |

## 10. Scope and gates

This **does not enter the G05 Room 14 first slice.** That slice stays: inspect, mirror, one tape beat, packaged capture. The first slice of *this* layer comes after G05.

**IL-1 minimum playable** (post-G05):
- one tape;
- 8–12 recordings;
- the Witness Index on the Room 14 CRT;
- one match-cut prop (key 14);
- one Cut behind the lamp;
- the notebook recording vocabulary;
- no new rooms.

Proposed GAME_LANE tasks:

| Task | Lane | Work | Done when |
|---|---|---|---|
| GL-23 | CLOUD | Archive reference module + tests (**this PR**) | 26/26 narrative tests pass |
| GL-24 | HUMAN | Write the IL-1 testimony script: 8–12 clips, under the Dialogue Law | Read-aloud + cold-read receipts; founder sign-off |
| GL-25 | CLOUD | Browser prototype of the deck: search, cap and total, pause/select/match-cut, reverse scrub, using the synthetic fixture first | Playwright evidence; no canon text. **Done 2026-12-11:** `browser/deck/`, 17/17 checks (`evidence/2026-12-11-gl25-deck/`) |
| GL-26 | PC | UE: `UNarrativeArchiveAsset`, the CRT deck UI, Sequencer element export, lamp-gated Cut wired to HUSH | PIE capture of search → cut → reveal → hide |
| GL-27 | HUMAN | Decisions D-IL-1..4 (§12) | Decision receipt |

## 11. Risks

| Risk | Mitigation |
|---|---|
| Search spoils the ending ("other", "final cut") | `requires` gates on recordings; vocabulary appears only when the notebook has met it; the result cap |
| Dialogue-heavy design exposes weak writing | The Dialogue Law cold read is a hard gate (GL-24) before any footage is produced |
| Shenmue density explodes the scope | "Dense, not wide": named rooms only; every interactable is a DataTable row; no new rooms without founder approval |
| Looking like a copy of the reference games | Original names (§3–§5), an original deck UI built on the OVS look, no borrowed text, layouts or footage |
| THE OTHER becomes a combat threat | He is handled only by hiding (HUSH) and light. Combat stays banned |

## 12. Founder decisions (2026-12-11)

| # | Question | Disposition |
|---|---|---|
| **D-IL-1** | Loop time or static routines? | **Fixed routines** (founder). Recorded as: the night loops in *loop time*, the clock stays at 3:14, and every routine runs the same authored schedule each pass. Routines and lines change only through facts the character has learned. *If "fixed" meant fully static, with no loop, say so and this row changes* |
| **D-IL-2** | Footage source? | **In-engine with a camcorder look** (founder). MetaHuman performances, rendered through camcorder/VHS/CRT treatment, under the Character Fidelity Law |
| **D-IL-3** | Gate the Cut with the lamp? | **Lamp gate, with a hint safety valve.** The founder delegated the call; the reasoning is in §12.1. Provisional: the founder can reverse it at any review |
| **D-IL-4** | Companion witness record? | **Yes: each player's own watched recordings, read-only** (founder). `projectArchive()`: watched clips and revealed cuts only; never unwatched transcripts; no write path to the game. *When* it ships stays tied to the game existing |

### 12.1 Why the lamp gate (D-IL-3)

**Options considered:**
- (a) Lamp off.
- (b) A passive threshold, for example `ROOM_MEMORY ≥ n`.
- (c) Always visible in reverse.

**Why (a):**
1. It is **canon**: house rule 3 ("Please keep the lamp on") gets a reason to be broken.
2. It makes revelation a **choice with a cost**: DARK_DRIFT rises, THE OTHER may enter, and the player hides (HUSH). That joins the Cut, the house rules, mirror lag and the hide mechanic into one loop.
3. It fits the theme. The truth about THE OTHER's edit is only visible in the dark he lives in.

(b) is invisible to the player and feels arbitrary. (c) removes the tension entirely.

**The risk of (a):** players who never think to turn the lamp off miss the Cut. The safety valve, which must ship with it:
- The first time the player scrubs in reverse over a cut segment with the lamp **on**, the tape shows a visible **splice glitch** (a frame jump, a timecode skip) for a moment.
- The notebook logs "the tape jumps here", with the timecode.
- After a second sighting, the notebook adds NETTIE's line about the lamp.

This teaches the rule without stating it, in keeping with "nothing is explained; everything is evidenced".

**Engine impact:** none. A segment's `requires` is already a typed condition, so the lamp flag is data. The splice-glitch hint is presentation, plus an `archive.splice_seen` event (GL-25 prototype, GL-26 UE).
