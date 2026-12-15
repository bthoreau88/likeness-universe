# Receipt — GL-20 / CF-0: canon THOREAU MetaHuman pick (provisional)

| Field | Value |
|---|---|
| Scan date | 2026-12-11 (workstation, read-only; nothing opened in the editor, moved or deleted) |
| Rule | `receipts/2026-11-27-CF-0-thoreau-canon-rule-and-CF-0b-recommendation.md` (founder-delegated: "newer ones; look for words like FINAL") |
| Scope searched | C: and D: (all `MetaHumans` folders to depth 7). H: (the external drive) was not connected |
| Full data | Kept on the workstation at `C:\OVS\_review\cf0\mh_candidates.csv`: 56 rows with paths and face hashes. Private paths are withheld here |
| Method | For each MetaHuman folder: file count, size, newest file, and a **face hash**. The face hash is SHA-256 over the sorted list of (path under `Face\`, file SHA-256) |

## Result

**Provisional canon `CHR_THOREAU_001`:** `Thorea_MEta_Iden` in the **UE 5.8 game project on D:** (`TSMOT_GAME_2026 5.8`).
- Face hash: `EBA1D4EDAD442490`.
- 95 files, 901 MB.
- Face assets last changed 2026-07-18. This is the **newest THOREAU face on the machine, and the only one already in a UE 5.8 project.**
- An identical face (same face hash) is in the earlier `TSMOT_GAME_2026` copy on D: (2025-12-21).

**The "FINAL" rule conflicts with "newer".**
- Only one THOREAU copy has FINAL in its path: the 2024-02 project named `finalmeta`, face hash `D0374BE76DC313EF`. That's the *oldest* generation; the same face is also in the 2024 Polycam-scan project.
- "finalmeta" looks like a project name, not a "final version" label.
- Picking it would contradict the founder's "should be the newer ones". The newest copy was picked instead. **Founder to confirm or overrule.**

## THOREAU face generations found (all REFERENCE, none deleted)

| Face hash | Copies | Newest face change | Label |
|---|---:|---|---|
| `EBA1D4EDAD442490` | 2 (D:) | 2026-07-18 | **Canon (provisional)** |
| `2F6198ABAD73D5C9` | 1 | 2025-09-18 | REFERENCE |
| `474FA271AB54750B` (`MT_THBXY`, dressed) / `2575F4A9EBDB14FA` (its autosave) | 2 | 2025-07-21 | REFERENCE (outfit build) |
| `3893FC41CA39B436` | 1 | 2025-07-07 | REFERENCE |
| `F73B16D29FADC8DA` / `2C510E8F6DAAC9BD` (autosave) | 2 | 2025-06-30 | REFERENCE |
| `2014C7E547024453` | 1 | 2025-06-14 | REFERENCE |
| `79709C0C84AB5A52` | 2 | 2025-06-07 | REFERENCE |
| `0F99E1FA5F10072B` | 2 | 2025-05-19 | REFERENCE |
| `22E6298E957DEC63` | 1 | 2024-12-27 | REFERENCE |
| `1D5D177FCAC9A9DA` | 3 | 2025-03-12 | REFERENCE |
| `AC34C1E8DCDB3A51` | 1 | 2024-05-14 | REFERENCE |
| `578006667A3BFCDB` | 1 | 2024-02-25 | REFERENCE |
| `D0374BE76DC313EF` | 2 (incl. `finalmeta`) | 2024-02-25 | REFERENCE |

**Not candidates.** These were recorded and not assessed:
- `Brandon` (a separate identity);
- `META_REAUX_002/003/004` (2025-08/09; a separate identity, the founder's own "Reaux" build);
- `NinaMeta` (consent check required before any use);
- stock or sample MetaHumans (Ada, Taro, Kellan).

## Limits

- **A face hash proves identity of bytes, not of looks.** Re-saving a MetaHuman changes the bytes even when the face looks the same, so "different hash" does not prove "different face".
- The founder's view is that most copies differ only by outfit. That is plausible, but it was **not verified visually**.
- **Visual verification** comes in CF-6 Q10 (identity sign-off) once the canon copy renders in the UE 5.8 sandbox. That waits on the RAM upgrade, because the editor can't load with the current free memory (1.1 GiB free on 2026-12-11).
- **Archive** (GL-13 step 0) is still pending: the external drive (H:) was not connected during the scan.
