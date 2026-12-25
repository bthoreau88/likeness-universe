# Mirror Lag — Install & PIE (MECH_MIRROR_LAG_001 · GL-05)

**Lane:** authored in CLOUD (this repo); **build + prove in PC** (UE 5.8 workstation).
Implements `handoff/mechanics/MECH_MIRROR_LAG_SPEC.md`, in the START_HERE handoff variant:
**Drya stays live and synced; only Thoreau's reflection answers late** in one OTS view.

Greybox-grade: it lags the proxy's **transform** (the "turn answers late" read) and locks
gaze. Per-bone pose replay and the `MH_Dark_Thoreau` swap (stages 3–4) are staged as marked
extension points — they need assets that don't exist yet.

## What this adds (new files)

```
Source/LikenessTheGame/Public/OVSMirrorActor.h          # the controllable mirror (SceneCapture -> RT)
Source/LikenessTheGame/OVSMirrorActor.cpp
Source/LikenessTheGame/Public/OVSMirrorLagComponent.h   # ring-buffer brain + FMirrorLagRow (DT row)
Source/LikenessTheGame/OVSMirrorLagComponent.cpp
data/DT_MirrorLag.csv                                   # stage schema (spec §4)
```

No new module dependencies — `AOVSMirrorActor` / `UOVSMirrorLagComponent` and the SceneCapture
use only the `Engine` module already in `LikenessTheGame.Build.cs`. It **consumes** the existing
`UOVSRoomStateSubsystem` (`STATE_02_MIRROR_LAG`); it does not add a new state system.

## 1 · Build (editor closed — this adds reflected UCLASS/USTRUCT; Live Coding can't, trap 1)

Copy `Source/LikenessTheGame/**` over the project (as in `INSTALL_CPP_ROWSTRUCTS.md`), then:

```
"C:\Program Files\Epic Games\UE_5.8\Engine\Build\BatchFiles\Build.bat" LikenessTheGameEditor Win64 Development -project="C:\OVS\LIKENESS_THE_GAME\LikenessTheGame\LikenessTheGame.uproject" -waitmutex
```

Must end `Build succeeded`. Sanity check in the editor Python console:

```python
import unreal
print(unreal.OVSMirrorActor.static_class().get_name())          # -> OVSMirrorActor
print(unreal.OVSMirrorLagComponent.static_class().get_name())   # -> OVSMirrorLagComponent
```

## 2 · Import `DT_MirrorLag`

Import `data/DT_MirrorLag.csv` as a DataTable with row struct **`MirrorLagRow`** to
`/Game/OVS_LIKENESS/09_Data/DT_MirrorLag` (same pattern/script as the 9 registries; first
column `stage_id` is the Row Name). Verify 5 rows: `STATE_00_NORMAL`, `STAGE_MICRO_LAG`,
`STAGE_GAZE_DESYNC`, `STAGE_POSE_CONTRA`, `STAGE_PRESENCE`.

## 3 · Material (one-time art asset)

Make `MI_Mirror_RT` (instance of a simple unlit/emissive material) with a **Texture2D
parameter named `RT`** fed to Emissive/BaseColor. Optionally add low-res grain/scanline for
the VHS look (spec §6). The actor binds the RenderTarget to that `RT` param at runtime.

## 4 · Place in Room 14 (reversible — work in a sandbox copy of the map)

1. **Mirror:** add an `AOVSMirrorActor` on the right-wall mirror (the separate wall mirror, not
   the medicine cabinet). Orient so the glass faces the room — the reflecting normal is the
   actor's **+X** by default (`MirrorNormalLocal`). Set `MirrorMaterial = MI_Mirror_RT`.
2. **Source = Thoreau:** tag Thoreau's pawn/actor `OVS_ReflectionSource`.
3. **Proxy = Thoreau's reflection stand-in:** place a second Thoreau (greybox mannequin is
   fine) co-located with Thoreau, tag it `OVS_ReflectionProxy`. The component sets its mesh to
   `bVisibleInSceneCaptureOnly` (seen only in the mirror) and sets the real Thoreau's mesh to
   `bHiddenInSceneCapture` (never in the mirror) — so the glass shows the proxy, late.
4. **Brain:** add `UOVSMirrorLagComponent` to the mirror actor (or any persistent actor). Set
   `MirrorLagTable = DT_MirrorLag`. Leave `SourceActor`/`ReflectionProxyActor` empty to auto-find
   by tag, or wire them directly.
5. **Drya is untouched** — no proxy, no tags. Her real reflection stays accurate and in sync.
6. **Trigger:** inspecting `PROP_MIRROR_001` already sets `STATE_02_MIRROR_LAG` (GL-03). The
   component flips to `STAGE_MICRO_LAG` on that state change and back to `STATE_00_NORMAL`
   (clearing the buffer) when the room resets.

## 5 · Acceptance (PIE — spec §8 + handoff)

- [ ] `STATE_00_NORMAL`: the mirror reads as an ordinary mirror; Thoreau's reflection is in sync.
- [ ] Inspect `PROP_MIRROR_001` → log `OVSRoomState: 0 -> 1` → Thoreau's reflection now **turns a
      beat late**, while **Drya's reflection stays synced**. One OTS framing.
- [ ] Edit `lag_seconds` in `DT_MirrorLag`, re-import → the lag visibly changes (data-driven proof).
- [ ] `SetActiveStage("STAGE_GAZE_DESYNC")` → the reflection keeps facing you after you look away.
- [ ] No sting, no gore; the reflection is unmistakably Thoreau (`CHR_DARK_THOREAU_001` lock).
- [ ] Capture gated by proximity/facing; record the frame time with the mirror on vs off.
- [ ] Screenshot: the mirror mid-divergence (Thoreau's reflection out of sync, Drya's in sync);
      capture OTS widescreen **and** a vertical framing.

## 6 · Extension points (next, need assets / deeper work)

- **Stage 3 (pose contradiction):** play `ANIM_DarkThoreau_MirrorHold_01` on the proxy instead of
  replaying. **Stage 4 (presence):** swap proxy to `MH_Dark_Thoreau`, hold stillness.
- **Audio:** fire `cue_mirror_low` / `cue_mirror_wrong` on divergence — a low wrong-room tone,
  never a jump-scare sting.
- **Per-bone lag:** record/replay component-space bone transforms into the ring buffer (→ a
  `UPoseableMeshComponent` proxy) so a blink or a half-word also answers late, not only the turn.
- On build, update `mechanics_registry.csv` `MECH_MIRROR_LAG_001.unreal_class` to
  `AOVSMirrorActor` / `UOVSMirrorLagComponent` (currently `BP_OVS_MirrorLagController`), then
  `npm run validate:production` (spec §4, registry-first).

## 7 · Known traps to re-read first

`GAME_LANE.md` §3: full build for new reflected types (1); `LIKENESSTHEGAME_API` macro (3);
CSV key column (4); MCP can't author Cast/Break/typed-GetDataTableRow nodes, so this logic is
C++ on purpose (5); stay in Play long enough for timers (10).
