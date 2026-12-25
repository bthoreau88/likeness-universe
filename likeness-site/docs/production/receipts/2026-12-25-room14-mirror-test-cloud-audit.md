# Room 14 Mirror Test — CLOUD-lane source & asset audit

**Date:** 2026-12-25 · **Lane:** CLOUD (Claude, this repo) · **Engine (canon):** UE 5.8, module `LikenessTheGame`
**Assignment:** START_HERE_Claude_Handoff (05 Dec 2026) — "produce one playable minute": the Room 14 mirror test (Drya crosses, her hand keeps time in the bathroom mirror; Thoreau turns beside her and his reflection follows a beat late; one over-the-shoulder view; ~250 ms / six-frame offset; reversible test map; existing assets; **zero credits**).

## Verdict

**Runtime: UNTESTED — the Unreal checkout is not in this cloud environment, so no build/PIE can run here.** This is the handoff's declared fallback. CLOUD-lane source + asset audit is complete below; the exact missing dependency and the one founder decision are at the end. **Credits spent on this task: 0.**

> Housekeeping, logged honestly: earlier this session, before these docs arrived, ~4–5 credits were spent on a photoreal/Seedance test that is now scrapped as the wrong register (this is a UE5/MetaHuman game, not photoreal video). Not part of this task; noted so the ledger is clean.

## 1 · Source audit — what the task is, against canon

- **Game**: *A Night for Four*, merged (Production Record V001). Psychological chamber horror; two likenesses argue the night their originals ended. OTS third person. **No combat / bodies / gore / sanity meter / death screens — failure is a rewind** (rulings; STORY canon "no combat, no bodies, no guards").
- **The mirror beat** is already specced in-repo: `handoff/mechanics/MECH_MIRROR_LAG_SPEC.md` (`MECH_MIRROR_LAG_001`). Mechanism: a controllable reflection (`AOVSMirrorActor` = mirror plane + `USceneCaptureComponent2D` → RenderTarget) driven by `UOVSMirrorLagComponent`, which records camera/head/eye transforms into a **ring buffer** and replays them to a reflection proxy on a delay. "Answers late" = the ring buffer. Data-driven stages 0–4 via `DT_MirrorLag`; gated by `STATE_02_MIRROR_LAG` from the Room State system.
- **The handoff's specific test = a variant of Stage 1** (`lag_seconds = 0.25`): the nuance (handoff p.2 step 03) is that **Drya stays live and synced** while **only Thoreau's reflection lags** — exclude Thoreau's live mesh from the mirror capture and feed the capture a delayed Thoreau proxy; keep Drya and the room live. Clear poses on replay/reset.
- **Identity lock holds**: the late reflection is Thoreau — wrong only in timing/posture/gaze (`CHR_DARK_THOREAU_001`). No monster redesign, no sting.

## 2 · Asset audit — received vs. in-repo vs. missing

**Received this session (5 PDFs + 11 images):** START_HERE handoff, Game Trailer Sheet, Production Record V001, GAME_ENV G01 book, Character Depth Ledger V005 R2; THOREAU/DRYA/The Other reference renders + sheets.

**Present in this repo (`likeness-site/handoff/…`) — usable now:**
- Mirror spec `mechanics/MECH_MIRROR_LAG_SPEC.md`; greybox milestone `MILESTONE_02_ROOM14_GREYBOX.md`.
- C++ module source `unreal/cpp_rowstructs/Source/LikenessTheGame/**` (+ `INSTALL_CPP_ROWSTRUCTS.md`, `uproject_modules_snippet.json`, import scripts). Room State subsystem staged + compile-checked (UE 5.8 throwaway build, 2026-10-26).
- Canon registries `data/*.csv` (character, level, mechanics, asset_manifest, narrative_beats, …); Unreal/Blender guides; story bible + screenplay (HUMAN-draft).

**Named in the handoff but NOT in what I received (the runtime package):**
- The actual `.uproject` / UE 5.8 install / PIE machine · `Dellwood_Set.glb` + the other 6 GLBs · the two editable Blender scenes · the nine camera studies · `Manifest.csv` / `Review.csv` (the repo has `handoff/data/asset_manifest.csv`, not the handoff's `Manifest.csv`).
- These live on the **PC workstation** (`C:\OVS\LIKENESS_THE_GAME\…`, UE 5.8.0, local git `master`, **no remote**) per GAME_LANE §2 — unreachable from CLOUD.

## 3 · Relevant systems — current status (from GAME_LANE §2, "reported" = PC transcript only, no proof in repo)

| System | Status | Note |
|---|---|---|
| Game project (`.uproject`, UE 5.8.0) | reported | PC only; local git `master`, no remote (GL-02 open) |
| Unreal MCP bridge (VibeUE 5.8) | reported | PC only |
| C++ module + 9 DataTables | reported | `/Game/OVS_LIKENESS/09_Data/DT_*` |
| Room 14 greybox | reported (Unreal map `Lvl_Room14`, pre-G02, unmeasured) · **locked (Blender G02: 5.4864 × 3.81 × 2.5908 m)** | rebuild as `L_Dellwood_Room14` = GL-17 (memory-blocked) |
| 5 evidence props / Inspect UI | reported | incl. `PROP_MIRROR_001` |
| Inspect logic | **blocked** (GL-01, PC) | converge on staged C++ component; strip debug |
| Room State subsystem | staged, compile-checked | not yet built in game project |
| **Mirror lag** | **spec only** | next CLOUD task = GL-05 |

## 4 · Exact missing dependency (for the runtime test to exist)

1. **A UE 5.8 PC workstation** with the checkout + MCP bridge (not available in CLOUD). *Primary blocker.*
2. **GL-01** — inspect converged + built (PC). 3. **GL-03/GL-04** — inspect→`STATE_02_MIRROR_LAG` hook (CLOUD author → PC build).
4. **GL-05/GL-06** — mirror-lag component authored (CLOUD) → built + captured (PC).
5. **GL-17** — Room 14 greybox rebuilt to the G02-locked scale (PC, memory-blocked).

## 5 · Runtime checklist (handoff "Review.csv" equivalent) — all UNTESTED

| Check (MECH_MIRROR_LAG_SPEC §8 / handoff p.2) | Result | Reason |
|---|---|---|
| Mirror reads as normal at `STATE_00_NORMAL` | UNTESTED | no build in CLOUD |
| Inspect `PROP_MIRROR_001` → `STATE_02_MIRROR_LAG` | UNTESTED | GL-03 not built |
| Stage 1 micro-lag visibly late (Thoreau only; Drya synced) | UNTESTED | GL-05 not authored/built |
| Edit `lag_seconds`, re-import → behavior changes (data-driven) | UNTESTED | no editor |
| Capture gated by proximity; no activation hitch; frame times | UNTESTED | no PIE |
| No sting / no gore; identity holds | UNTESTED (design: compliant) | needs on-screen read |
| OTS widescreen + vertical capture | UNTESTED | no build |

## 6 · Canon preservation check (design-level, CLOUD)

No-combat/no-bodies/no-guards: **intact** (reflection timing only). Mental illness as experience, never diagnosis: **intact**. Pregnancies never shown/never framed as wrongs: **not touched**. Specialist review gate (clinical / lived-experience / alcohol): **still required before any real-history material is recorded** — not triggered by the mirror test. Drift flags: `mechanics_registry.unreal_class = BP_OVS_MirrorLagController` but spec+reality want C++ `AOVSMirrorActor`/`UOVSMirrorLagComponent` (update on build per spec §4); `docs/11_Unreal_Claude_Setup.md` says "UE 5.7" while current canon is **5.8** (fix the doc).

## 7 · Founder decision

The handoff's creative question — *"does the delayed turn read as something wrong with Thoreau's memory while Drya stays present?"* — **cannot be answered until the PC lane produces a viewable take** (it needs a build + a blind read). The decision that is actually available now, and that unblocks everything, is:

**Do you want me (CLOUD lane, zero credits) to author the mirror-test code now — the minimal `UOVSRoomStateComponent` + `AOVSMirrorActor` + `UOVSMirrorLagComponent` + `DT_MirrorLag`, in the Drya-live / Thoreau-late variant, staged in `handoff/unreal/cpp_rowstructs/` like the inspect component and ready for a PC build — or hold until GL-01 (inspect) is green on the workstation first?**

**Decision (2026-12-25): "Author the code now."** → see §8.

## 8 · Update — mirror-test code staged (CLOUD, GL-05)

Authored, zero credits, ready for the PC to compile. Room State already existed
(`UOVSRoomStateSubsystem`, `STATE_02_MIRROR_LAG`) so it's consumed, not rebuilt. New files under
`handoff/unreal/cpp_rowstructs/`:

- `Source/LikenessTheGame/Public/OVSMirrorActor.h` + `OVSMirrorActor.cpp` — controllable mirror:
  `USceneCaptureComponent2D` → RenderTarget on the glass, player camera reflected across the mirror
  plane; capture gated by proximity/facing + N-frame cadence + low-res RT (spec §6).
- `Source/LikenessTheGame/Public/OVSMirrorLagComponent.h` (+ `FMirrorLagRow`, `FOVSMirrorStage`) +
  `OVSMirrorLagComponent.cpp` — the ring-buffer brain. Records the SOURCE (Thoreau) transform,
  replays it to the PROXY `lag_seconds` late; sets `bHiddenInSceneCapture` on real Thoreau and
  `bVisibleInSceneCaptureOnly` on the proxy, so **Drya and the room stay live/synced and only
  Thoreau's reflection lags**. Subscribes to `OnRoomStateChanged`; clears the buffer on reset.
- `data/DT_MirrorLag.csv` — 5 stages (schema from spec §4).
- `INSTALL_MIRROR_LAG.md` — build + DT import + level wiring + PIE acceptance + extension points.

Greybox scope: lags the **transform** (the "turn answers late" read) and gaze. Stage 3 (pose
contradiction), stage 4 (`MH_Dark_Thoreau` swap), audio cues, and per-bone pose-lag are marked
extension points (need assets that don't exist yet). No module-dependency change (`Engine` only).
Parity inputs unchanged → no new drift. **Runtime still UNTESTED** — needs the PC lane (GL-05 build →
GL-06 capture); the founder's creative read ("Thoreau's memory wrong while Drya stays present?")
waits on that first PIE take + a blind read.
