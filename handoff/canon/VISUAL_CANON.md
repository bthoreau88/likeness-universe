# LIKENESS — Visual Canon: Characters & Infection-Stage Model

**Status:** HUMAN-lane canon, founder-approved. · **Owner:** Brandon (OVS) · **Source SHA at authoring:** `5d1c32e`
**Last decision:** 2026-12-17 — founder confirmed the infection-stage model (Decision VC-001 = "A").

This is the authoritative record of LIKENESS character identity and how the "infection" look
progresses. It reconciles the grounded motel-noir baseline with the sci-fi / viral / biomech
"TAPE-03" art. Site-facing identity still lives in `src/lib/registry.ts`; this doc is the
canon behind it and the brief for all image/video generation.

---

## VC-001 — The Infection-Stage Model (APPROVED, option A)

The craquelure ("likeness" skin-cracking) is **progressive, not baseline**. The cracking *is*
the infection %, so the look and the game mechanic are the same thing. This keeps the base
identity grounded and keeps the "no combat, no bodies, no guards" story law intact — biomech
and weapon/combat UI are a **late-stage or alt-timeline layer, never the baseline**.

| Stage | Infection | Look | Reference |
|------|-----------|------|-----------|
| **Stage 0 — Baseline / LOCK** | 0% | Clean skin. Third-eye tattoo + gold hoops present (permanent). | The two moody portrait clips (THOREAU); DRYA at rest |
| **Stage 1–2 — Progression** | ~15–40% | Viral craquelure spreads face → neck. Metallic facial accents begin. | DRYA locked face sheet (~mid); TAPE-03 menu (THOREAU 18%, DRYA 37%) |
| **Stage 3 — Deep / "the Other"** | high | Craquelure over body, biomech integration, "viral tracery". | TAPE-03 equipment/menu art |

**Permanent markers (all stages, both leads):** forehead third-eye tattoo; gold hoop earrings.
**Progressive (added by stage):** craquelure; metallic/crystal facial accents; biomech.

---

## Character locks

### THOREAU — `CHR_THOREAU_001` — THE HOST
- Black man, lean composed build, early-30s register (do not age up/down).
- **Hair:** shaved-short fade (baseline). Bald = a later/menu look, not Stage 0.
- Short mustache connected into a chin goatee. Thin round gold wire glasses.
- Medium-deep warm brown skin. Forehead third-eye tattoo (permanent). Gold hoop each lobe.
- **Drift risk:** generic AI face, age shift, missing glasses, wrong facial hair, over-glamorization, baseline craquelure.

### DRYA — `CHR_DRYA_001` — THE WITNESS
- Black woman, late-20s register, dancer's carriage.
- **Hair:** long natural black curls/coils (face shots); high ponytail is the locked-sheet styling.
- Medium-deep warm brown skin. Forehead third-eye tattoo (permanent). Multiple ear piercings + gold hoops.
- **Eye crystal studs = a later wardrobe/makeup layer, NOT base identity.**
- **Drift risk:** generic glamour model, body-type drift, victim-only staging, baseline craquelure/studs.
- **Authoritative reference:** founder's `OVS FACE CONSISTENCY SHEET — DRYA` (STATUS: LOCKED, v1.0).

### DARK THOREAU / THE OTHER — `CHR_DARK_THOREAU_001` — THE DOUBLE
- Same identity as THOREAU — wrong timing, posture, gaze, breath, response delay only.
- The split half-lit "parametric/unrigged" portrait clip is its visual key.
- **Drift risk:** monster redesign, gore-first escalation.

---

## Generation tool split
- **GPT-2 (Higgsfield):** hero **detail face** / Stage-0 lock — sharpest pore/iris/lash read. (Higher credit cost.)
- **Nano Banana Pro ("Nano Banana 3"):** multi-pose **consistency sheet** — holds one identity across angles. Build THOREAU's sheet here to match DRYA's.
- Backdrop: OVS flat **neutral gray** seamless, shadowless (never white).

### Stage-0 GPT-2 lock — THOREAU (attach a clip-1 frame)
```
A Black man photographed chest-up, head level and squared to camera, a lean composed build, neutral guarded expression, eyes directly to camera, lips closed and relaxed. Very short clean-shaved fade, dark hair cropped close to the scalp. A short dark mustache connected into a neat chin goatee. Thin round gold wire-frame glasses sitting level on the nose. Medium-deep warm brown skin, even and healthy, matte, with real natural texture — no cracks, no markings, no blemishing. Centered on the forehead midline just above and between the brows, a single small stylized open-eye tattoo in fine dark linework with short radiating lashes — crisp and symmetrical. A small gold hoop earring in each earlobe. He wears a plain black ribbed tank, no logos.

Flat neutral gray seamless studio background, shadowless, no gradient, no visible seam. Classical beauty lighting — soft key from slightly above and camera-left at 35 degrees, soft fill at chest level from camera-right, subtle hair light behind defining the crown, soft underlight bounce lifting the eye sockets. Chest-up portrait.

Extreme face fidelity. Real skin texture with visible pores, fine peach fuzz along the jawline and upper lip, subtle subsurface scattering on the nose bridge cheeks and ears, micro-expression detail in the eyes and mouth corners, individual lash detail, real moisture and reflection in the iris with visible iris pattern, real lip texture, hair strand-by-strand at the hairline with baby hairs and flyaways, fabric weave at the collar and shoulder, real metal detail on the glasses and earrings.

Hyperrealistic photography. Real human skin texture with visible pores, subtle subsurface scattering on the cheeks, nose bridge, and ears, fine peach fuzz catching light along the jawline and cheekbones, slight skin imperfections — natural unevenness, not retouched. Hair rendered strand by strand with realistic flyaways, baby hairs at the hairline, individual strands catching light, light transmission through the hair ends. Fabric rendered with real weave detail, real weight, real drape. Eyes with real reflection, real moisture, real depth in the iris. Jewelry with real metal surface detail. Kodak Vision3 500T film emulation, visible fine film grain, subtle chromatic aberration at the frame edges, soft lens vignette, cinematic color grade with warm mid-tones and slightly cooled shadows. Lived-in, not pristine. Photographic, not rendered.
```

### Stage-0 GPT-2 lock — DRYA (attach the LOCKED face sheet)
```
A Black woman photographed chest-up, head level and squared to camera, the poise and carriage of a dancer, a composed guarded expression with a quiet emotional force held behind the eyes, eyes directly to camera, lips closed and relaxed. Long natural black hair in voluminous defined curls and coils, parted and framing the face, falling past the shoulders. Medium-deep warm brown skin, even and healthy, matte, with real natural texture — no cracks, no markings, no facial gems. Full dark brows, large dark-brown almond eyes, full even lips, high cheekbones, a soft strong jaw. Centered on the forehead midline just above and between the brows, a single small stylized open-eye tattoo in fine dark linework — crisp and symmetrical. Several small gold hoop earrings and studs along each ear. She wears a plain black thin-strap camisole, no logos.

Flat neutral gray seamless studio background, shadowless, no gradient, no visible seam. Classical beauty lighting — soft key from slightly above and camera-left at 35 degrees, soft fill at chest level from camera-right, subtle hair light behind defining the crown, soft underlight bounce lifting the eye sockets. Chest-up portrait.

Extreme face fidelity. Real skin texture with visible pores, fine peach fuzz along the jawline, subtle subsurface scattering on the nose bridge cheeks and ears, micro-expression detail in the eyes and mouth corners, individual lash detail, real moisture and reflection in the iris with visible iris pattern, real lip texture, hair strand-by-strand at the hairline with baby hairs and flyaways through the curls, fabric weave at the strap and collarbone, real metal detail on the earrings.

Hyperrealistic photography. Real human skin texture with visible pores, subtle subsurface scattering on the cheeks, nose bridge, and ears, fine peach fuzz catching light along the jawline and cheekbones, slight skin imperfections — natural unevenness, not retouched. Hair rendered strand by strand with realistic flyaways, baby hairs at the hairline, individual strands catching light, light transmission through the hair ends. Fabric rendered with real weave detail, real weight, real drape. Eyes with real reflection, real moisture, real depth in the iris. Jewelry with real metal surface detail. Kodak Vision3 500T film emulation, visible fine film grain, subtle chromatic aberration at the frame edges, soft lens vignette, cinematic color grade with warm mid-tones and slightly cooled shadows. Lived-in, not pristine. Photographic, not rendered.
```

---

## VC-002 — Home hero = post-credits fight stinger (APPROVED 2026-12-19)

The home hero is a **post-credits fight stinger**: titles/credits settle, then a hard cut to a
fight — **THOREAU vs THE OTHER** (his double; same face, wrong timing). Founder ruling: this is an
**intentional rule-break** — the Stage-3 / alt-timeline stinger that promises the game's dark
future. Logged as the canon **exception**; the main story stays "no combat, no bodies, no guards".

- **Delivery:** photoreal cinematic (AI video) → **G02B + budget, HELD**. Zero-cost now = previs + timed prompt.
- **The hard part (F-BLEND):** two identical faces. Canon keeps them identical in *design*; the engine gets separation only through **locked screen sides, a warm/cold light split, the Other's glasses blanked (eyes never seen), and its half-beat-late "wrongness"** — never a tight frontal 50/50 two-shot. One allowed visual difference: the Other's wardrobe a shade darker in value.
- **Previs/prompt:** `handoff/previs/STINGER_LKN-PCS-001.md` (held draft, CLEARED TO RENDER: no).

---

## Home-hero concept — "One room, many doors" — SUPERSEDED 2026-12-19

> Replaced by the post-credits fight stinger (VC-002). Kept for history; the windows prototype was declined.

A façade of doors / lit windows — each frames the **same** motel Room 14 in a different state
(warm/intact, flooded, ember, empty, craquelure-crawling, the Double standing too still). As the
viewer scrolls/drifts, doors slide past; occasionally two show the same instant from different
angles — the tell that it's all one place. Externalizes THOREAU's fractured psyche: many rooms,
one mind. The split-face clip is the moment a door resolves into THOREAU / the Other.

**Build path**
- **Now (zero cost):** WebGL/canvas door-window grid of procedurally-lit room states, scroll-drift, reduced-motion static fallback. Ships as the live home hero with no generation.
- **Later (G02B + budget):** each cell becomes a short looping AI video (MAGI-2/Seedance) of a room-state, a few featuring THOREAU/DRYA, composited into the grid.

---

## Open / held
- **G02B** (original-character imagery + motion authority) + a credit budget: still HELD. No paid generation until founder authorizes both.
- THOREAU Nano-Banana-Pro consistency sheet: to build (match DRYA's locked sheet).
- Decide whether to update `registry.ts` identityLock copy to cite the stage model explicitly.
