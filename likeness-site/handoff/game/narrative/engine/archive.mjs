// LIKENESS : THE GAME — footage archive reference module (Investigation Layer V001)
//
// Executable reference for three mechanics specified in ../INVESTIGATION_LAYER_V001.md:
//   WITNESS INDEX  keyword search over the Room 14 device's recordings (result-capped,
//                  chronological, vocabulary-gated)
//   EDIT BAY       match cuts: pause a clip, pick an element on screen, cut to the other
//                  clip where that element sits closest to the same screen position
//   THE CUT        hidden frames THE OTHER edited out, revealed only by reverse scrubbing
//                  when the clip's condition holds (e.g. the lamp is off)
// Pure and deterministic. Run state changes go through applyEvent() in narrative-engine.mjs,
// so archive viewing is logged, idempotent, transactional and replayable like any decision.

import { evaluate, validateCondition, applyEvent, NarrativeError } from "./narrative-engine.mjs";

export const ARCHIVE_SCHEMA_VERSION = 1;
export const DEFAULT_RESULT_LIMIT = 5;

const tokenize = (text) =>
  String(text).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean);

/** Validate a clip manifest. Returns a list of errors (empty when valid). */
export function validateManifest(m) {
  const errs = [];
  if (m?.schemaVersion !== ARCHIVE_SCHEMA_VERSION) errs.push(`manifest.schemaVersion must be ${ARCHIVE_SCHEMA_VERSION}`);
  const ids = new Set();
  for (const [i, c] of (m?.clips ?? []).entries()) {
    const p = `clips[${i}](${c?.id})`;
    if (typeof c?.id !== "string") { errs.push(`${p}: id missing`); continue; }
    if (ids.has(c.id)) errs.push(`${p}: duplicate id`);
    ids.add(c.id);
    if (typeof c.recorded_at !== "string") errs.push(`${p}: recorded_at must be a sortable string`);
    if (!(c.duration_s > 0)) errs.push(`${p}: duration_s must be > 0`);
    if (typeof c.transcript !== "string" || !c.transcript.trim()) errs.push(`${p}: transcript required (every clip is searchable speech or an explicit [no dialogue] marker)`);
    if (c.requires) errs.push(...validateCondition(c.requires, `${p}.requires`));
    for (const [j, e] of (c.elements ?? []).entries()) {
      const q = `${p}.elements[${j}](${e?.id})`;
      if (typeof e?.id !== "string") errs.push(`${q}: id missing`);
      if (!(e.from_s >= 0 && e.to_s > e.from_s && e.to_s <= c.duration_s)) errs.push(`${q}: bad time range`);
      if (!(e.x >= 0 && e.x <= 1 && e.y >= 0 && e.y <= 1)) errs.push(`${q}: x/y must be normalised 0..1`);
    }
    for (const [j, h] of (c.hidden ?? []).entries()) {
      const q = `${p}.hidden[${j}](${h?.id})`;
      if (typeof h?.id !== "string") errs.push(`${q}: id missing`);
      if (!(h.from_s >= 0 && h.to_s > h.from_s && h.to_s <= c.duration_s)) errs.push(`${q}: bad time range`);
      if (!h.requires) errs.push(`${q}: hidden segments need a requires condition`);
      else errs.push(...validateCondition(h.requires, `${q}.requires`));
    }
  }
  return errs;
}

/** Build an immutable, indexed archive from a manifest. Throws on invalid manifests. */
export function loadArchive(m) {
  const errs = validateManifest(m);
  if (errs.length) throw new NarrativeError("E_ARCHIVE", "manifest failed validation", errs);
  const clips = [...m.clips].sort((a, b) => (a.recorded_at < b.recorded_at ? -1 : a.recorded_at > b.recorded_at ? 1 : a.id < b.id ? -1 : 1));
  const words = new Map(clips.map((c) => [c.id, new Set([...tokenize(c.transcript), ...(c.tags ?? []).flatMap(tokenize)])]));
  return Object.freeze({ id: m.archive_id, clips, byId: new Map(clips.map((c) => [c.id, c])), words });
}

const available = (archive, clip, state) => !clip.requires || (state && evaluate(clip.requires, state));

/**
 * WITNESS INDEX. Every query word must appear in the clip (transcript, authored tags, or the
 * player's own tags). Results are the earliest `limit` matches by recording time; `total` is
 * the full count, so a large number tells the player to narrow the search.
 * assist=true also matches word prefixes of 4+ letters ("danc" -> dancing), as an
 * accessibility option; it is off by default because exact vocabulary is the puzzle.
 */
export function search(archive, query, { state = null, playerTags = {}, limit = DEFAULT_RESULT_LIMIT, assist = false } = {}) {
  const q = tokenize(query);
  if (q.length === 0) return { query: [], total: 0, results: [] };
  const hits = archive.clips.filter((c) => {
    if (!available(archive, c, state)) return false;
    const w = new Set([...archive.words.get(c.id), ...(playerTags[c.id] ?? []).flatMap(tokenize)]);
    return q.every((t) => w.has(t) || (assist && t.length >= 4 && [...w].some((x) => x.startsWith(t))));
  });
  return { query: q, total: hits.length, results: hits.slice(0, limit).map((c) => ({ id: c.id, recorded_at: c.recorded_at, duration_s: c.duration_s })) };
}

/**
 * EDIT BAY. From (clipId, t), selecting elementId cuts to the other available clip that
 * shows the same element, choosing the occurrence whose screen position is closest to where
 * it was selected. Ties break by recording time, then id. Returns null if no cut exists.
 */
export function matchCut(archive, { clipId, t, elementId }, { state = null } = {}) {
  const src = archive.byId.get(clipId);
  if (!src) throw new NarrativeError("E_ARCHIVE", `unknown clip ${clipId}`);
  const here = (src.elements ?? []).find((e) => e.id === elementId && t >= e.from_s && t <= e.to_s);
  if (!here) return null;
  let best = null;
  for (const c of archive.clips) {
    if (c.id === clipId || !available(archive, c, state)) continue;
    for (const e of c.elements ?? []) {
      if (e.id !== elementId) continue;
      const d = Math.hypot(e.x - here.x, e.y - here.y);
      if (!best || d < best.d - 1e-9) best = { d, clipId: c.id, t: e.from_s };
    }
  }
  return best ? { clipId: best.clipId, t: best.t, distance: Number(best.d.toFixed(4)) } : null;
}

/** Elements selectable at time t in a clip (what the player can click on when paused). */
export function elementsAt(archive, clipId, t) {
  const c = archive.byId.get(clipId);
  return (c?.elements ?? []).filter((e) => t >= e.from_s && t <= e.to_s).map((e) => ({ id: e.id, x: e.x, y: e.y }));
}

/**
 * THE CUT. While playing in reverse through a hidden segment, the segment is revealed only if
 * its condition holds against current run state. Forward playback never reveals it.
 */
export function hiddenAt(archive, state, { clipId, t, direction }) {
  if (direction !== "reverse") return null;
  const c = archive.byId.get(clipId);
  const h = (c?.hidden ?? []).find((x) => t >= x.from_s && t <= x.to_s);
  if (!h || !evaluate(h.requires, state)) return null;
  return { id: h.id, from_s: h.from_s, to_s: h.to_s };
}

/** Commit "the player watched this clip" to run state (its effects: facts, evidence, flags). */
export function viewClip(archive, state, { clipId, eventId }) {
  const c = archive.byId.get(clipId);
  if (!c) throw new NarrativeError("E_ARCHIVE", `unknown clip ${clipId}`);
  if (!available(archive, c, state)) throw new NarrativeError("E_ARCHIVE_LOCKED", `clip ${clipId} is not available`);
  return applyEvent(state, { eventId, kind: "archive.view", ref: clipId, effects: c.effects ?? [] });
}

/** Commit a revealed hidden segment to run state. */
export function viewHidden(archive, state, { clipId, hiddenId, eventId }) {
  const h = (archive.byId.get(clipId)?.hidden ?? []).find((x) => x.id === hiddenId);
  if (!h) throw new NarrativeError("E_ARCHIVE", `unknown hidden segment ${clipId}/${hiddenId}`);
  if (!evaluate(h.requires, state)) throw new NarrativeError("E_ARCHIVE_LOCKED", `segment ${hiddenId} is not revealable now`);
  return applyEvent(state, { eventId, kind: "archive.hidden", ref: `${clipId}/${hiddenId}`, effects: h.effects ?? [] });
}

/** Clips and hidden segments the player has watched in a run, from the event log. */
export function watched(state) {
  const clips = new Set(), hidden = new Set();
  for (const e of state.log) {
    if (e.kind === "archive.view") clips.add(e.ref);
    if (e.kind === "archive.hidden") hidden.add(e.ref);
  }
  return { clips: [...clips].sort(), hidden: [...hidden].sort() };
}

/**
 * Read-only companion projection: only clips the player has watched (in any run recorded into
 * discoveredClips) are listed, with time and speaker; no transcripts of unwatched clips, no
 * hidden-segment existence for segments not yet revealed.
 */
export function projectArchive(archive, discoveredClips = [], discoveredHidden = []) {
  const seen = new Set(discoveredClips);
  return Object.freeze({
    kind: "likeness.companion.archive",
    schemaVersion: 1,
    readOnly: true,
    clips: archive.clips.filter((c) => seen.has(c.id)).map((c) => ({ id: c.id, recorded_at: c.recorded_at, speaker: c.speaker ?? null, duration_s: c.duration_s })),
    revealedCuts: [...discoveredHidden].sort(),
    totalClipsKnown: seen.size,
  });
}
