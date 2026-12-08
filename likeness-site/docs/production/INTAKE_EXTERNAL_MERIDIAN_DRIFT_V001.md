# External intake — Meridian Drift (MIT) V001

| Field | Value |
|---|---|
| Date | 2026-12-08 |
| Requested by | Founder ("Is there anything from this that we could adopt for our game?" → "Yes do it") |
| Source | `https://github.com/Kaktus2017UA/Meridian-Drift` @ `0ab3fe5d51f87622e14c10de889f6030af1efaa7` (2026-12-04, public alpha v0.1.0) |
| Licence | Code and project files: **MIT**, © 2026 Yaroslav Klochnyk (`LICENSE` SHA-256 `ec053ba2…d05df`). Third-party art in its release zips keeps its own licences. Epic template content is under the UE EULA |
| What it is | A UE 5.8 survival sim. Four LLM-driven survivors (Codex CLI, with a local Ollama/Qwen fallback); a Python bridge inside the editor; a FastAPI harness; a web control room; a Cloudflare view-only stream |
| How it was reviewed | Shallow clone into a session scratch folder. The README and selected files were read. **Nothing was run.** Nothing is copied into this repo by this note |
| Status | **Reference only.** Adoption happens per item, inside a GAME_LANE task, with attribution (§4) |

## 1. Adopt (candidates)

| # | Item | Source file (SHA-256) | Our use | Lane / task | Conditions |
|---|---|---|---|---|---|
| A1 | **Editor remote-execution runner.** Runs a Python file or inline code inside the live UE editor through Epic's `PythonScriptPlugin` `remote_execution` module, bound to 127.0.0.1 | `Tools/AlienPlanet/ue_run.py` (`51306c8d…e6f8`); setting `[/Script/PythonScriptPlugin.PythonScriptPluginSettings] bRemoteExecution=True` in `Config/DefaultEngine.ini` | Repeatable, receipt-friendly editor jobs instead of manual or agent clicking: building `L_Dellwood_Room14` from the locked greybox, DataTable re-import + PIE screenshot, measuring room bounds | PC — **GL-17** first, then GL-01 | Sandbox only, never the original project. Needs the editor running, so the G06 memory limit still applies. Enable remote execution in the sandbox's config only. Bind to 127.0.0.1 only |
| A2 | **CC0 asset fetcher with a provenance file** | `Tools/AlienPlanet/fetch_polyhaven.py` (`80411b5f…b222`) | Room 14 dressing from Poly Haven (fabrics, plaster, wood, grime, vintage props) with automatic source records | PC or CLOUD — **GL-07** dressing | Extend it to record **SHA-256 per downloaded file** and the download date. Theirs records only URL, licence and resolution, which is below our ASSET_SOURCING standard. Write into a new intake batch; never straight into the project |
| A3 | **UE 5.8 built-in MCP plugins**: `ModelContextProtocol`, `MCPClientToolset`, `AllToolsets` | `GalaxyAtlasDemo.uproject` (`0f5409f2…5ada`) | Possible Epic-native replacement or complement for the third-party Unreal MCP bridge (127.0.0.1:8000) used in PC sessions | PC — evaluation task, after G06 | **Unverified.** Test in the sandbox copy, recording what tools it exposes, its network binding and its stability. Do not enable in the original project |
| A4 | **Game ↔ local web sync pattern.** Unreal API calls stay on the game thread (slate post-tick callback); a background thread exchanges JSON with a localhost server | `Tools/SurvivalSim/ue_bridge/sim_bridge.py` (`9a38be5d…c00e`) | Prototype pattern for the read-only companion projection in `handoff/game/narrative/UE_NARRATIVE_STATE_ADAPTER_SPEC_V001.md` §9 | PC — prototype only | Editor Python cannot ship. The production path stays C++ per the adapter spec. The web side reads only; there is never a write path back to game state |

## 2. Do not adopt

| Item | Reason |
|---|---|
| LLM-driven characters, dialogue and actions (`harness/mind.py`, `codex.py`, `llm.py`) | Every LIKENESS line is human-authored and goes through read-aloud and cold read under the OVS Dialogue Naturalism Law. Narrative state is deterministic and replayable (G01A.3 engine). Character identity and performance are locked. A model improvising THOREAU or DRYA breaks all three |
| Runtime "director" that turns freeform operator text into world events (`harness/director.py`) | Same as above. We already use the safe form: typed, validated conditions and effects authored ahead of time |
| Editor-hosted runtime (`-game` through the editor, no packaged build) | The G05 finish line requires a packaged development build |
| Public view-only stream (`broadcast/`, Cloudflare quick tunnel) | Publication is founder-gated; not needed |
| Their art and level scripts (alien terrain, trees, crashed ship); Epic mannequins | Off-tone for Room 14 and not ours to reuse as identity |
| Codex CLI / ChatGPT-plan integration | Out of scope for the game |

## 3. Side evidence

The project states "16 GB+ RAM" as its requirement and was tested on 32 GB, for a scene with no MetaHumans. This supports CF-0b (the 64 GB upgrade) in `CHARACTER_FIDELITY_LAW_V001.md` (PR #39).

## 4. How to adopt an item

1. Copy only the specific file into the target path inside the task that needs it.
2. Keep the MIT notice. Add a header comment naming the source repo, commit `0ab3fe5d`, file path and licence, and copy their `LICENSE` text alongside, for example as `THIRD_PARTY_LICENSES/meridian-drift-MIT.txt`.
3. Diff against the SHA-256 recorded above. If upstream has changed, re-review before copying.
4. Record the adoption in that task's receipt.
