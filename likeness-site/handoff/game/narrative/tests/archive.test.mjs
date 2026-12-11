// node --test handoff/game/narrative/tests/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadGraph, startRun, decide, applyEvent, serialize, deserialize, newDiscovery, recordDiscovery, NarrativeError } from "../engine/narrative-engine.mjs";
import { loadArchive, validateManifest, search, matchCut, elementsAt, hiddenAt, viewClip, viewHidden, watched, projectArchive } from "../engine/archive.mjs";

const fx = (f) => JSON.parse(fs.readFileSync(new URL(`../fixtures/${f}`, import.meta.url)));
const RAW = fx("ARCHIVE_TEST_MANIFEST.synthetic.json");
const A = loadArchive(RAW);
const G = loadGraph(fx("T03_01_dellwood_checkin.bible-v002.json"));
const rejects = (fn, code) => assert.throws(fn, (e) => e instanceof NarrativeError && e.code === code, `expected ${code}`);

test("manifest validation catches bad ranges, positions and missing conditions", () => {
  assert.deepEqual(validateManifest(RAW), []);
  const bad = structuredClone(RAW);
  bad.clips[0].elements[0].x = 1.5;
  bad.clips[1].hidden[0].requires = undefined;
  bad.clips[2].transcript = "";
  const e = validateManifest(bad).join("\n");
  assert.match(e, /x\/y must be normalised/);
  assert.match(e, /hidden segments need a requires condition/);
  assert.match(e, /transcript required/);
  rejects(() => loadArchive(bad), "E_ARCHIVE");
});

test("WITNESS INDEX: exact words, all must match, chronological, capped at 5 with a true total", () => {
  const s0 = startRun(G, "r");
  const r = search(A, "key", { state: s0 });
  assert.equal(r.total, 6, "T04 is locked; the other six mention or are tagged key");
  assert.deepEqual(r.results.map((x) => x.id), ["T05", "T01", "T02", "T03", "T06"], "earliest five by recording time");
  assert.deepEqual(search(A, "key drawer", { state: s0 }).results.map((x) => x.id), ["T01"]);
  assert.equal(search(A, "keys", { state: s0 }).total, 0, "no stemming by default: vocabulary is the puzzle");
  assert.equal(search(A, "", { state: s0 }).total, 0);
});

test("WITNESS INDEX: accessibility assist adds prefix matching (4+ letters only)", () => {
  const s0 = startRun(G, "r");
  assert.equal(search(A, "danc", { state: s0 }).total, 0, "T04 is still locked");
  const s1 = applyEvent(s0, { eventId: "mem", effects: [{ var: "ROOM_MEMORY", op: "set", value: 40 }] });
  assert.equal(search(A, "danc", { state: s1 }).total, 0, "exact mode");
  assert.deepEqual(search(A, "danc", { state: s1, assist: true }).results.map((x) => x.id), ["T04"]);
  assert.equal(search(A, "ke", { state: s1, assist: true }).total, 0, "short prefixes never expand");
});

test("WITNESS INDEX: player tags make clips findable by the player's own words", () => {
  const s0 = startRun(G, "r");
  assert.equal(search(A, "lighthouse", { state: s0 }).total, 0);
  assert.deepEqual(search(A, "lighthouse", { state: s0, playerTags: { T03: ["lighthouse"] } }).results.map((x) => x.id), ["T03"]);
});

test("EDIT BAY: match cut lands on the closest on-screen occurrence of the same element", () => {
  assert.deepEqual(elementsAt(A, "T01", 5).map((e) => e.id), ["KEY_14"]);
  const cut = matchCut(A, { clipId: "T01", t: 5, elementId: "KEY_14" });
  assert.deepEqual(cut, { clipId: "T02", t: 10, distance: 0.0283 });
  assert.equal(matchCut(A, { clipId: "T01", t: 15, elementId: "KEY_14" }), null, "element not on screen at that time");
  assert.equal(matchCut(A, { clipId: "T02", t: 3, elementId: "STOPWATCH" }), null, "no other clip shows it");
});

test("THE CUT: hidden frames appear only in reverse and only when the condition holds", () => {
  let s = startRun(G, "r");
  assert.equal(hiddenAt(A, s, { clipId: "T02", t: 22, direction: "reverse" }), null, "lamp on");
  rejects(() => viewHidden(A, s, { clipId: "T02", hiddenId: "H1", eventId: "h" }), "E_ARCHIVE_LOCKED");
  s = applyEvent(s, { eventId: "lamp", effects: [{ flag: "test_lamp_off", value: true }] });
  assert.equal(hiddenAt(A, s, { clipId: "T02", t: 22, direction: "forward" }), null, "forward never reveals");
  assert.deepEqual(hiddenAt(A, s, { clipId: "T02", t: 22, direction: "reverse" }), { id: "H1", from_s: 20, to_s: 26 });
  s = viewHidden(A, s, { clipId: "T02", hiddenId: "H1", eventId: "h" });
  assert.ok(s.facts.includes("test_cut_frames_seen"));
  assert.equal(s.vars.DARK_DRIFT, 5);
});

test("viewing a clip is a logged, idempotent event that teaches the character facts", () => {
  let s = startRun(G, "r");
  s = viewClip(A, s, { clipId: "T02", eventId: "v1" });
  const again = viewClip(A, s, { clipId: "T02", eventId: "v1" });
  assert.equal(again, s, "double-click / retried event is a no-op");
  assert.deepEqual(s.facts, ["test_stopwatch"]);
  assert.deepEqual(s.vars.EVIDENCE_STACK, ["test_tape_b"]);
  assert.deepEqual(watched(s), { clips: ["T02"], hidden: [] });
  rejects(() => viewClip(A, s, { clipId: "T04", eventId: "v2" }), "E_ARCHIVE_LOCKED");
});

test("archive events interleaved with graph decisions survive save, load and replay verification", () => {
  let s = startRun(G, "mix");
  s = viewClip(A, s, { clipId: "T01", eventId: "mix:v1" });
  s = decide(G, s, { decisionId: "mix#0", to: "D10" });
  s = viewClip(A, s, { clipId: "T02", eventId: "mix:v2" });
  s = decide(G, s, { decisionId: "mix#1", to: "D40" });
  const text = serialize({ run: s, discovery: newDiscovery("p") }, "2026-12-11T00:00:00.000Z");
  const back = deserialize(text, G);
  assert.equal(back.replayVerified, true);
  assert.deepEqual(back.run, s);
  // a resealed save that drops an archive effect no longer matches its own log
  const env = JSON.parse(text);
  env.run.facts = env.run.facts.filter((f) => f !== "test_stopwatch");
  rejects(() => deserialize(JSON.stringify({ ...env, checksum: undefined }), G), "E_SAVE_CHECKSUM");
});

test("companion archive projection lists only watched clips and revealed cuts", () => {
  let s = startRun(G, "p");
  s = viewClip(A, s, { clipId: "T01", eventId: "p1" });
  const w = watched(s);
  const p = projectArchive(A, w.clips, w.hidden);
  assert.equal(p.readOnly, true);
  assert.deepEqual(p.clips.map((c) => c.id), ["T01"]);
  assert.doesNotMatch(JSON.stringify(p), /stopwatch|drawer|Dancing|H1/i);
  // discovery ledger still works alongside: graph nodes visited are unaffected by archive events
  assert.deepEqual(recordDiscovery(newDiscovery("p"), s).chapters.T03_01.nodes, ["D01"]);
});
