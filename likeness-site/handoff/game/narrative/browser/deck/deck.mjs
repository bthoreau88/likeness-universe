// GL-25 — Investigation Layer deck prototype (browser). PROTOTYPE ONLY, NOT CANON.
// Drives the real reference engine (../../engine/*.mjs) with the SYNTHETIC test manifest.
// Footage is simulated: each "recording" is a drawn camcorder frame with timecode,
// subtitles and the props it contains at their manifest positions.
import { loadGraph, startRun, applyEvent } from "../../engine/narrative-engine.mjs";
import { loadArchive, search, matchCut, elementsAt, hiddenAt, viewClip, viewHidden, watched, projectArchive } from "../../engine/archive.mjs";

const $ = (s) => document.querySelector(s);
const PROP_LABEL = { KEY_14: "key 14", STOPWATCH: "stopwatch" };
const LAMP_FLAG = "test_lamp_off"; // fixture's lamp condition
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const manifest = await (await fetch("../../fixtures/ARCHIVE_TEST_MANIFEST.synthetic.json")).json();
const graph = loadGraph(await (await fetch("../../fixtures/T03_01_dellwood_checkin.bible-v002.json")).json());
const A = loadArchive(manifest);

let state = startRun(graph, "deck");
let seq = 0;
const ev = (p) => `${p}#${++seq}`;
const deck = { clipId: null, t: 0, playing: 0, timer: null, paused: true };
const notebook = { words: new Set(), entries: [] };
const spliceSightings = new Map(); // hiddenId -> count
const otherIn = { shown: false };

// ---------------------------------------------------------------- helpers
const fmt = (s) => `00:${String(Math.floor(s)).padStart(2, "0")}:${String(Math.floor((s % 1) * 30)).padStart(2, "0")}`;
const lampOff = () => state.flags[LAMP_FLAG] === true;
// notebook keeps meaningful words only (still searchable either way)
const STOP = new Set("the and with was for that this what you your are not but from have has had his her its our out one does did into anymore another test line".split(" "));
const words = (t) => [...new Set(t.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)))];

function note(text, kind = "lead") {
  notebook.entries.push({ kind, text });
  renderNotebook();
}

// subtitles: transcript revealed proportionally across the clip's first 80%
function subtitleAt(clip, t) {
  if (clip.transcript.startsWith("[")) return clip.transcript;
  const w = clip.transcript.split(" ");
  const n = Math.min(w.length, Math.ceil((t / (clip.duration_s * 0.8)) * w.length));
  return w.slice(0, n).join(" ");
}

// ---------------------------------------------------------------- rendering
function renderResults(res) {
  const ul = $("#results");
  ul.innerHTML = "";
  $("#count").textContent = res.query.length ? `${res.total} recording${res.total === 1 ? "" : "s"}${res.total > res.results.length ? ` · showing earliest ${res.results.length}` : ""}` : "";
  for (const r of res.results) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tape";
    b.dataset.clip = r.id;
    const seen = watched(state).clips.includes(r.id);
    b.innerHTML = `<span class="tc">${r.recorded_at.slice(11)}</span><span>${r.id}</span><span class="dur">${r.duration_s}s${seen ? " · seen" : ""}</span>`;
    b.addEventListener("click", () => load(r.id));
    li.append(b);
    ul.append(li);
  }
}

function renderFrame() {
  const c = A.byId.get(deck.clipId);
  const screen = $("#screen");
  screen.querySelectorAll(".prop").forEach((p) => p.remove());
  if (!c) { $("#tc").textContent = "--:--:--"; $("#sub").textContent = "NO TAPE"; return; }
  $("#tc").textContent = `${c.id} · ${fmt(deck.t)} / ${fmt(c.duration_s)} · ${c.recorded_at.slice(11)}`;
  $("#sub").textContent = subtitleAt(c, deck.t);
  $("#scrub").max = c.duration_s;
  $("#scrub").value = deck.t;
  screen.classList.toggle("dark", lampOff());
  $("#rec").textContent = deck.playing > 0 ? "▶ PLAY" : deck.playing < 0 ? "◀◀ REV" : "❚❚ PAUSE";
  // props on screen; selectable only while paused
  for (const e of elementsAt(A, c.id, deck.t)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "prop";
    b.dataset.element = e.id;
    b.style.left = `${e.x * 100}%`;
    b.style.top = `${e.y * 100}%`;
    b.textContent = PROP_LABEL[e.id] ?? e.id;
    b.disabled = !deck.paused;
    b.title = deck.paused ? `Cut on ${PROP_LABEL[e.id] ?? e.id}` : "Pause to select";
    b.addEventListener("click", () => cutOn(e.id));
    screen.append(b);
  }
  // reverse-scrub over a cut segment
  const rev = deck.playing < 0 || deck.dragDir < 0;
  const segs = (c.hidden ?? []).filter((h) => deck.t >= h.from_s && deck.t <= h.to_s);
  const shown = rev ? hiddenAt(A, state, { clipId: c.id, t: deck.t, direction: "reverse" }) : null;
  screen.classList.toggle("cut", !!shown);
  screen.classList.toggle("glitch", rev && segs.length > 0 && !shown && !reduceMotion);
  $("#cutlabel").textContent = shown ? "FRAMES NOT IN THE EDIT" : rev && segs.length ? "— TAPE JUMPS —" : "";
  if (rev && segs.length) onReverseOverCut(c, segs[0], shown);
}

function renderNotebook() {
  $("#nb-words").textContent = [...notebook.words].sort().join(" · ") || "—";
  const ol = $("#nb-entries");
  ol.innerHTML = "";
  for (const e of notebook.entries.slice(-8)) {
    const li = document.createElement("li");
    li.className = e.kind;
    li.textContent = e.text;
    ol.append(li);
  }
}

function renderStatus() {
  $("#lamp").setAttribute("aria-pressed", String(!lampOff()));
  $("#lamp").textContent = lampOff() ? "Lamp: OFF" : "Lamp: ON";
  $("#room").textContent = state.vars.ROOM_MEMORY >= 30 ? "The room is awake." : "The room is quiet.";
  if (lampOff() && state.vars.DARK_DRIFT >= 5 && !otherIn.shown) {
    otherIn.shown = true;
    $("#other").hidden = false;
  }
  window.__deck = { state, notebook: { words: [...notebook.words], entries: notebook.entries }, watched: watched(state), projection: projectArchive(A, watched(state).clips, watched(state).hidden), deck: { ...deck, timer: undefined } };
}

// ---------------------------------------------------------------- actions
function doSearch(q) {
  const res = search(A, q, { state, assist: $("#assist").checked });
  renderResults(res);
  renderStatus();
  return res;
}

function load(clipId, t = 0) {
  stop();
  deck.clipId = clipId;
  deck.t = t;
  // watching = the character hears it: commit once per clip
  state = viewClip(A, state, { clipId, eventId: `view:${clipId}` });
  const c = A.byId.get(clipId);
  const fresh = words(c.transcript).filter((w) => !notebook.words.has(w));
  fresh.forEach((w) => notebook.words.add(w));
  if (fresh.length) note(`${clipId}: new words — ${fresh.slice(0, 6).join(", ")}${fresh.length > 6 ? "…" : ""}`, "words");
  renderFrame();
  renderStatus();
  renderNotebook();
}

function stop() {
  clearInterval(deck.timer);
  deck.timer = null;
  deck.playing = 0;
  deck.paused = true;
  $("#play").textContent = "▶ Play";
  $("#rev").textContent = "◀◀ Reverse";
}

function run(dir) {
  if (!deck.clipId) return;
  if (deck.playing === dir) { stop(); renderFrame(); return; }
  stop();
  deck.playing = dir;
  deck.paused = false;
  (dir > 0 ? $("#play") : $("#rev")).textContent = "❚❚ Pause";
  const c = A.byId.get(deck.clipId);
  deck.timer = setInterval(() => {
    deck.t = Math.max(0, Math.min(c.duration_s, deck.t + dir * 0.25));
    if (deck.t <= 0 || deck.t >= c.duration_s) stop();
    renderFrame();
  }, 50);
}

function cutOn(elementId) {
  const cut = matchCut(A, { clipId: deck.clipId, t: deck.t, elementId }, { state });
  if (!cut) { note(`No other recording shows the ${PROP_LABEL[elementId] ?? elementId} there.`, "dead"); return; }
  note(`Cut on ${PROP_LABEL[elementId] ?? elementId}: ${deck.clipId} → ${cut.clipId}`, "cut");
  load(cut.clipId, cut.t);
}

function onReverseOverCut(clip, seg, shown) {
  if (shown) {
    if (!state.decisions.includes(`cut:${clip.id}/${seg.id}`)) {
      state = viewHidden(A, state, { clipId: clip.id, hiddenId: seg.id, eventId: `cut:${clip.id}/${seg.id}` });
      note(`${clip.id} ${fmt(seg.from_s)}: frames that are not in the edit.`, "cut");
      renderStatus();
    }
    return;
  }
  // lamp on: the safety-valve hint (spec §12.1)
  const key = `${clip.id}/${seg.id}`;
  const pass = deck.passId;
  if (spliceSightings.get(`${key}@pass`) === pass) return;
  spliceSightings.set(`${key}@pass`, pass);
  const n = (spliceSightings.get(key) ?? 0) + 1;
  spliceSightings.set(key, n);
  if (n <= 2) state = applyEvent(state, { eventId: `splice:${key}:${n}`, kind: "archive.splice_seen", ref: key, effects: [] });
  if (n === 1) note(`${clip.id} ${fmt(seg.from_s)}: the tape jumps here.`, "lead");
  if (n === 2) note(`House rule 3: "Please keep the lamp on." (placeholder line; NETTIE's real line is GL-24 writing)`, "rule");
  renderStatus();
}

// ---------------------------------------------------------------- wiring
deck.passId = 0;
$("#search").addEventListener("submit", (e) => { e.preventDefault(); doSearch($("#q").value); });
$("#play").addEventListener("click", () => { deck.passId++; run(1); });
$("#rev").addEventListener("click", () => { deck.passId++; run(-1); });
$("#scrub").addEventListener("pointerdown", () => { deck.passId++; stop(); });
$("#scrub").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  deck.dragDir = Math.sign(v - deck.t) || deck.dragDir;
  deck.t = v;
  renderFrame();
  deck.dragDir = 0;
});
$("#lamp").addEventListener("click", () => {
  state = applyEvent(state, { eventId: ev("lamp"), kind: "room.lamp", effects: [{ flag: LAMP_FLAG, value: !lampOff() }] });
  renderFrame();
  renderStatus();
});
$("#wake").addEventListener("click", () => {
  state = applyEvent(state, { eventId: ev("dev.wake"), kind: "dev", effects: [{ var: "ROOM_MEMORY", op: "set", value: 40 }] });
  renderStatus();
  doSearch($("#q").value);
});
$("#hide").addEventListener("click", () => { $("#other").hidden = true; note("You hid. (HUSH hide mechanic stub — GL-19.)", "rule"); });
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, button")) return;
  if (e.key === " ") { e.preventDefault(); deck.passId++; run(1); }
  if (e.key.toLowerCase() === "r") { deck.passId++; run(-1); }
});

renderFrame();
renderNotebook();
renderStatus();
document.title = "ready";
