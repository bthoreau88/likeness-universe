# STINGER LKN-PCS-001 — RUN-SHEET (ready-to-fire on G02B go)

**Status:** staged, zero-cost. Nothing generates until founder greenlights **G02B + budget**.
**As of 2026-12-19:** Higgsfield balance **0.91 cr** (plan: ultra) → **must top up** before step 1.
Blender bridge **not connected** → optional grey animatic unavailable until you open the Higgsfield
panel in Blender and press Connect.

## Credit budget (real estimates, this session)

| # | Step | Tool / model | Credits | Produces | Gate before next |
|---|------|--------------|--------:|----------|------------------|
| 1 | THOREAU Stage-0 lock | GPT-2 (`gpt_image_2_6`) | 1 | `@thoreau_stage0_lock` (CRP) | Founder approves the face |
| 2 | Room 14 plate *(optional, aids consistency)* | Nano Banana Pro, image | 1 | `@loc_room14` | — |
| 3 | **Two-hander first frame = cheap F-BLEND probe** | Nano Banana Pro, image | 1–2 | `@pcs_start` | **Do two separate identical men read? If blended → fix before any video** |
| 4 | *(optional)* 4s motion probe of the OTS lock-up | Seedance 2.5 | 28 | `-P01` | Motion holds separation |
| 5 | Full 8s render | Seedance 2.5, 16:9 | 56 | `@pcs_T01` | SELECT / RETAKE / KILL |
| 6 | *(later)* 9:16 mobile reframe | Seedance reframe §9 | ~ | mobile cut | — |

- **Minimum to first full render** (still-probe only, skip step 4): **~59 cr**.
- **Safe** (one full retake buffer for an F-BLEND / F-SIDES fix): **~115 cr**.
- Stop rule: 3 retakes on one failure code → redesign the beat, don't burn more.

## Firing order
1 → 2 → 3 → **gate (founder eyes the two-hander still)** → 5 → review → 6.
The still (step 3) is the render's first frame **and** the cheapest possible F-BLEND test — if the
image model can't hold two separate identical faces, no amount of video spend will.

---

## Step 1 prompt — THOREAU Stage-0 lock (GPT-2)
→ see `handoff/canon/VISUAL_CANON.md` (Stage-0 GPT-2 lock — THOREAU). Attach a clip-1 frame.

## Step 2 prompt — Room 14 plate (Nano Banana Pro, image, no people)
```
A cinematic photograph of an empty, lived-in budget motel room at night — the kind of frame a director of photography grabs on set. Wood-panel walls, a single warm practical lamp on a side table throwing a pool of amber light, a cold blue spill leaking from a half-open bathroom doorway on the right, a chained front door, a low bed with rumpled sheets, a short fridge with photos and notes taped to it, candles burned low, thin carpet. Heavy shadow, deep blacks, grounded motel-noir, not washed out. No people in the frame. Shot on an ARRI Alexa 35 with a 24mm lens, Tiffen Black Pro-Mist 1/4, Kodak Vision3 250D film emulation, teal-amber split, soft 35mm film grain. Wide establishing angle from the window side looking across the room toward the bathroom doorway. Photographic, not rendered. No on-screen text, no numbers, no logos.
```

## Step 3 prompt — two-hander first frame + F-BLEND probe (Nano Banana Pro, image)
Attach `@thoreau_stage0_lock` (face for BOTH figures) and `@loc_room14`.
```
A cinematic photograph inside the motel room: two men stand two steps apart, mid-struggle, both in profile facing each other — they have the SAME face and build (from the attached character reference), but they are two separate people, never one reflected or duplicated. The man on the LEFT is lit by a warm practical lamp behind him, his eyes clearly visible behind thin round gold wire glasses, wearing a charcoal hoodie, breathing, alive and reactive. The man on the RIGHT stands in a cold blue spill from the bathroom doorway, unnaturally still; his identical round gold glasses catch the cold light flat and opaque so his eyes are NOT visible; he wears the same silhouette one shade darker, near-black. Both faces rendered with real skin texture, visible pores, melanin-accurate warm-brown tone, never smoothed; shaved-short fade, short connected mustache-and-goatee, a single fine dark open-eye tattoo centered on each forehead, a small gold hoop in each lobe; clean skin, no cracks. Behind the left man: the warm lamp and the taped-photo fridge. Behind the right man: the cold bathroom doorway and the chained door. Shot on an ARRI Alexa 35, 24mm, Tiffen Black Pro-Mist 1/4, deep blacks, grounded motel-noir. Exactly two people, no reflection, no twin effect, no third figure. Photographic, not rendered. No on-screen text, numbers or logos.
```

## Step 5 prompt — full 8s render
→ see `handoff/previs/STINGER_LKN-PCS-001.md`. Use `@pcs_start` as the explicit first frame;
replace placeholder handles with the real Higgsfield project file names before firing.
LINT: BLOCK fails none; probe = step 3 still; CLEARED TO RENDER only after G02B + budget.
