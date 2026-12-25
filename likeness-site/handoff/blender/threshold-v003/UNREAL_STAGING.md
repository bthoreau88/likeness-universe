# V003 promotional threshold | Unreal staging handoff

**Status: authored in Blender 4.3.2, interchange prepared; Unreal import, gameplay,
packaged build and streaming not executed.** This is an original, web-facing liminal
installation, **not** the locked G02 Room 14 geometry or an approved narrative level.
Do not replace `L_Dellwood_Room14`, `Lvl_Room14`, or change canonical registry IDs.

## Assets and dimensions

Use `LKN_THRESHOLD_V003_INTERCHANGE.zip` in an isolated staging location. Its
manifest records the hashes of the native Blender file, GLB and FBX. The editable
source uses metres and an approximately 5.15 m × 10.8 m physical shell, 2.9 m ceiling.
There are 146 source mesh objects and 14,904 evaluated triangles in the web draw
mesh. Separate lights and materials remain editable in Blender. The black-glass
material appearance varies with renderer; do not assume a Blender mirror or
reflection transfers to Unreal.

## PC lane — import and verify, never silently promote

1. Follow `docs/production/GAME_LANE.md` and `UNREAL.md` preflight. Record actual
   project path, branch, UE build, sandbox, plugins and hardware. No engine upgrade
   or new project scaffold. Preserve all existing game files.
2. Unpack the FBX and GLB into temporary staging. Import static meshes into
   `Content/OVS_LIKENESS/Art_Staging/WebsiteThresholdV003/` in the existing
   development sandbox. FBX export: selected meshes only, metric scene units,
   applied scale, -Y forward, Z up, no animation. Verify import orientation,
   dimensions, pivots, collision and material slots in the installed editor.
3. In a new **review-only** map (working name `L_WebThreshold_V003_Review`),
   reconstruct the lighting from the original and mirror Blender renders. Keep
   motivated warm practicals, teal portal and a restrained red mirror state.
   Use simple perimeter collision; don't restrict movement to the exported
   rendered surfaces themselves. Establish a first-person pawn with a 1.55 m
   eye height and the interaction reach in the JSON metadata.
4. Reuse the existing interaction component / input framework where applicable.
   The web proof has one noncanonical aperture action: move into reach, activate,
   toggle original/mirror presentation. The browser geometry bounds and portal
   reach are in `public/second-hand-archive/assets/threshold/threshold-meta.json`
   (metres, Blender X/Y plane and Z up). Treat shared web UI states as **demo
   presentation**, not canonical evidence or game-save states. No dialogue,
   object puzzle or story mechanic introduced.
5. Verify import scale, collision, reach, material response, state toggle,
   controller/keyboard navigation, and packaged development build. Capture
   actual in-editor and continuous runtime proof with build hash and frame time.
6. Web player remains a local WebGL prototype, not Unreal running inside the
   static Pages site. Any future Unreal-streamed web experience needs a separate
   approved serving/compute architecture and measured device/latency review.

No change to the main Room 14 project, no live deployment and no paid service.
