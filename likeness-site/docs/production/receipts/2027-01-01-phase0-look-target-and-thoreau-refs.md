# Phase 0 look target + THOREAU character refs: receipt

**Date:** 2027-01-01 · **Lane:** CLOUD (Claude) · **Tool:** Higgsfield (account generations, no project folder)
**Status:** reference material only. Nothing here is promoted to canon or shipped. The in-game face comes from MetaHuman and the arm from a modelled asset, under the [Character Fidelity Law](../CHARACTER_FIDELITY_LAW_V001.md).
**Founder approvals:** the Phase 0 cap (400 credits), the register correction, the model stack, the THOREAU markers, Soul training and this receipt all came from Brandon's own messages in the session.

---

## 1 · Register correction (founder, binding)

The first Phase 0 pass was written as photoreal live-action film ("real photograph, no game-engine look"). Brandon ruled it the **wrong register**:

> LIKENESS is a AAA UE5/MetaHuman cinematic game — The Last of Us / Detroit: Become Human / Silent Hill / RE territory — with craquelure markings, biomech limbs, forehead eye, gold glasses, and in-game HUD. Look target: **stylized UE5 Lumen realism.**

**Model stack (founder):**

| Job | Model |
|---|---|
| Character refs | Soul 2.0 |
| Emotional / human scenes | Muse 2.0 |
| Action / camera | Kling 4.5 |
| Close-ups, character-heavy shots | MAGI-2 |
| Actual gameplay | Unreal Engine |

Both rules are saved in the account's Higgsfield memory, so every later generation starts from them.

**HUD:** build it in Unreal (UMG) as its own layer. Never generate it: AI video garbles text and numbers (F-TEXT).

## 2 · Phase 0 — superseded photoreal pass (kept as history, not reference)

| Item | Job(s) | Note |
|---|---|---|
| Master stills (4) | `0c6e1fd5`, `851f25ad`, `45d51bbc`, `831dcdbc` | "Master 2" = `851f25ad` |
| Desk stills (4) | `3ceaa506`, `65b1554d`, `41d0a829`, `8f8e6ce4` | |
| Mirror stills (4) | `640d2ee6`, `6233e58e`, `0453c63f`, `6c64a956` | |
| Kling draft / 1080p | `aeae3c6a` / `b85b30a9` | Good door-to-desk push |
| Muse room tone | `b26e2e2f` | |
| Seedance mirror T01 / retake | `cd62bd02` / `9b10b7fc` | T01: mirror went black at 6 s; retake worked |
| MAGI-2 mirror | `5a0cd27a` | Written to the photoreal brief; never reviewed |

Do not use any of these as reference. They are not deleted.

## 3 · Phase 0 — UE5 register (selected)

All takes start from **master 1 `6e0e03dd`** (Room 14 from the doorway: CRT on static, cassette and brass key on the desk, lit lamp, teal curtain blade, peeled wallpaper seam, mirror over the dresser). The alternatives were `60dda211`, `60459ae1` and `36e6d8d7`.

| Model | Shot | Take | Verdict |
|---|---|---|---|
| Kling 4.5 | Camera push, doorway to desk, 1080p | `f1b0b231` (draft `6808ee6d`) | **SELECT.** One spline push, no cuts, lighting holds. Camera-path reference for the Unreal blockout |
| Muse 2.0 | 15 s locked room tone | `ada2cec5` | **SELECT, pending founder listen.** Mean −32 dB, max −8 dB. Claude cannot hear it |
| MAGI-2 | Mirror beat T01 (the reflected lamp switches off at 6 s) | `61ddcea4` | **KILL.** The real lamp went out and the room turned cold at about 6.5 s |
| MAGI-2 | Mirror beat T02 (the reflection is wrong from frame one) | `358199b7` | **SELECT as reference.** The real room stays lit with no cut. The reflection is a cold room with a pale lamp and a dark doorway. The reflected lamp reads pale rather than clearly off |

**Lesson, now a lint candidate:** two models (Seedance T01, MAGI-2 T01) let a change meant for "inside the mirror only" spill into the real room. A reflection that is wrong from frame one holds; a reflection that switches mid-clip does not. Exact mirror beats belong in Unreal. See the GL-05 mirror test, `MECH_MIRROR_LAG_001` (PR #45): a SceneCapture reflection you control frame by frame.

## 4 · THOREAU character refs

**Identity source:** `public/stills/thoreau-lock-sheet.png` and `thoreau-portrait-clean.png`, already in the repo. They were imported to Higgsfield from this repository's public raw URLs.

**Markers (founder, 2026-12-26: "Thoreau"):** THOREAU carries all four:
1. craquelure markings (fine dark crack lines on scalp, face, neck and hands);
2. a biomechanical **right** arm (black and gunmetal, pistons and cables, blue joint lights);
3. the dark eye mark in the centre of the forehead;
4. round gold wire glasses.

These add to the existing identity lock (Black man, early 30s, medium-deep warm brown skin, mustache and goatee) and match the lock sheet exactly.

> **Canon note, for founder review; this is not a promotion.** Earlier repo notes retired biomech art as off-tone (`AUDIT_AND_INTAKE.md`, `INSPIRATION_INTAKE_006.md` row on biomech DRYA). They also kept the forehead eye as a separate "corruption form" outside the Room 14 slice, pending a canon row (`INSPIRATION_INTAKE_006.md` §row 1). The founder's instruction and the repo's own lock sheet now put all four markers on THOREAU. Those earlier notes are **superseded for THOREAU**, not deleted. The character registry row and `THOREAU_4STEP.md` still need updating to match. That's a founder-approved canon edit for a later PR. DRYA's biomech retirement is unchanged.

**Refs (Nano Banana 3, UE5 MetaHuman register, 18% grey):**

| Ref | Job | Note |
|---|---|---|
| Face, front | `6a6f392d` | Strong match. Reads a little photographic |
| Face, slight three-quarter | `8a954467` | Turn is shallow |
| Turnaround: front, side, back | `57f557dd` | Arm on his right in every view. Lock-sheet outfit |
| Biomech right arm part | `7c46637c` | Five fingers. Shoulder seam is soft |
| Face, right three-quarter | `879dda6c` | |
| Face, three-quarter | `0237bfd2` | |
| Close-up, Room 14 lamp light | `f1f4f634` | |
| Stare over the glasses | `96a6b544` | |

**Soul 2.0 character:** `LKN THOREAU V1`, soul_id `08cbccdf-5071-49f1-acdc-3e9291802095`. Trained on 7 face images: the clean portrait plus `6a6f392d`, `8a954467`, `879dda6c`, `0237bfd2`, `f1f4f634` and `96a6b544`. Status: ready.

**Soul test (Room 14, seated on the bed):** `2ef8c308`, `ec069426`, `637b2306`, `909953d4`.
- The face, glasses, eye mark and craquelure held in 4 of 4.
- **The arm failed in 4 of 4:** it was on his left, in a brass design. Soul 2.0 cannot take a reference image with a trained soul_id, so it never sees the arm design.

**Arm fix (Nano Banana 3 edit of `2ef8c308` with the arm ref and the turnaround):**
- **`e78b7530` SELECT:** the correct arm on his right, a human left arm in the sleeve, everything else unchanged.
- `16ce0fa9` alternative: the arm is thinner and the shoulder looks pasted on.
- Judged from downscaled previews. Check the finger count at full size before use.

**Workflow that works:** Soul 2.0 renders the face and scene, then a Nano Banana edit adds the correct arm from the arm ref. In Unreal, the face is the MetaHuman and the arm is a modelled asset.

## 5 · Spend (this session's own jobs)

| Block | Credits |
|---|---|
| Phase 0 photoreal pass (superseded) | 224 |
| Phase 0 UE5 register: masters 3, Kling 10 + 25, Muse 15, MAGI-2 25 + 25 | 103 |
| **Phase 0 total** (cap 400) | **≈ 327** |
| THOREAU refs and angles (8 stills) | ≈ 6 |
| Soul 2.0 training | 25 |
| Soul test (4 stills) | not shown in the latest ledger page; not counted |
| Arm fix (2 stills) | ≈ 1.5 |

The account ledger also shows spend this session did not submit. This includes about 146 credits on 2026-12-23, Muse and Kling on 2026-12-29, and Seedream on 2026-12-31. It is most likely another session or the Higgsfield app, and it is flagged to the founder, not investigated.

## 6 · Open

- Founder listen on the Muse room tone (`ada2cec5`).
- Finger-count check on the arm fix `e78b7530` at full size.
- Canon edit: character registry row and `THOREAU_4STEP.md` to the four markers (§4 note).
- CF-0 canon THOREAU MetaHuman choice is still open (newest `Thorea_MEta_Iden` vs `finalmeta`; PR #39).
- The mirror beat's final form is the Unreal GL-05 test, once the PC lane builds and captures it.
