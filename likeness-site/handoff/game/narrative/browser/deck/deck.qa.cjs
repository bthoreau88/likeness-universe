/* eslint-disable @typescript-eslint/no-require-imports -- standalone QA script run with the preinstalled Playwright (CommonJS) */
// GL-25 deck prototype QA in real Chromium.
// Usage: QA_BASE=http://localhost:8790 QA_OUT=<dir> AXE=<axe.min.js> node deck.qa.cjs   (QA_BASE serves handoff/game/narrative/)
const { chromium } = require("playwright");
const fs = require("fs");
const BASE = process.env.QA_BASE, OUT = process.env.QA_OUT;
const results = [];
const check = (name, pass, detail) => { results.push({ name, pass: !!pass, detail }); console.log(`${pass ? "PASS" : "FAIL"} ${name}`); };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const meta = { browser: `chromium ${b.version()}`, startedAt: new Date().toISOString() };
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto(`${BASE}/browser/deck/`);
  await p.waitForFunction(() => document.title === "ready");
  const D = () => p.evaluate(() => window.__deck);
  const search = async (q) => { await p.fill("#q", q); await p.click("#search button[type=submit]"); };
  const ids = () => p.$$eval("#results .tape", (els) => els.map((e) => e.dataset.clip));
  const scrub = (values) => p.evaluate((vs) => {
    const s = document.querySelector("#scrub");
    s.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    for (const v of vs) { s.value = v; s.dispatchEvent(new Event("input", { bubbles: true })); }
  }, values);
  await p.screenshot({ path: `${OUT}/01-initial.png` });

  // 1. Witness index
  await search("key");
  check("search 'key' shows true total and earliest five, chronological", (await p.textContent("#count")).includes("6 recordings · showing earliest 5") && (await ids()).join() === "T05,T01,T02,T03,T06", { count: await p.textContent("#count"), ids: await ids() });
  await p.screenshot({ path: `${OUT}/02-search-key.png` });
  await search("keys");
  check("exact vocabulary: 'keys' finds nothing", (await ids()).length === 0, await p.textContent("#count"));
  await p.check("#assist"); await search("danc");
  check("locked recording stays hidden even with assist", (await ids()).length === 0);
  await p.click("#wake"); await search("danc");
  check("after the room wakes, assist finds the locked recording", (await ids()).join() === "T04", await ids());
  await p.uncheck("#assist");

  // 2. Watching teaches words and facts
  await search("drawer"); await p.click('#results .tape[data-clip="T01"]');
  let d = await D();
  check("watching T01 commits its fact and fills the notebook with heard words", d.state.facts.includes("test_key_location") && d.notebook.words.includes("drawer") && !d.notebook.words.includes("the") && d.watched.clips.includes("T01"), { facts: d.state.facts, words: d.notebook.words.slice(0, 8) });

  // 3. Edit bay match cut
  await scrub([5]);
  const enabled = await p.$eval('.prop[data-element="KEY_14"]', (e) => !e.disabled);
  await p.screenshot({ path: `${OUT}/03-paused-prop.png` });
  await p.click('.prop[data-element="KEY_14"]');
  d = await D();
  check("paused prop is selectable and cuts to the closest other recording (T01 → T02 @ 10s)", enabled && d.deck.clipId === "T02" && d.deck.t === 10 && d.notebook.entries.some((e) => /Cut on key 14: T01 → T02/.test(e.text)), { clip: d.deck.clipId, t: d.deck.t });
  await p.screenshot({ path: `${OUT}/04-after-cut.png` });

  // 4. The Cut with the lamp ON: splice-glitch hint, no reveal
  await scrub([25, 23, 21]);
  const jump = await p.textContent("#cutlabel");
  await p.screenshot({ path: `${OUT}/05-lamp-on-tape-jumps.png` });
  await scrub([24, 22]);
  d = await D();
  check("lamp on: reverse over the cut shows only a jump; notebook logs it, then the house rule on the 2nd pass",
    jump.includes("TAPE JUMPS") && !d.state.facts.includes("test_cut_frames_seen") &&
    d.notebook.entries.some((e) => /tape jumps here/.test(e.text)) && d.notebook.entries.some((e) => /House rule 3/.test(e.text)),
    { label: jump, entries: d.notebook.entries.map((e) => e.text) });
  await scrub([12, 14]);
  check("forward scrubbing over the cut never reveals or glitches", (await p.textContent("#cutlabel")) === "");

  // 5. Lamp OFF: reveal, DARK_DRIFT, THE OTHER, hide
  await p.click("#lamp");
  await scrub([25, 22]);
  d = await D();
  const label = await p.textContent("#cutlabel");
  await p.screenshot({ path: `${OUT}/06-lamp-off-revealed.png` });
  check("lamp off + reverse reveals the cut frames and commits them (DARK_DRIFT 5)", label.includes("NOT IN THE EDIT") && d.state.facts.includes("test_cut_frames_seen") && d.state.vars.DARK_DRIFT === 5, { label, drift: d.state.vars.DARK_DRIFT });
  const otherVisible = await p.isVisible("#other");
  await p.click("#hide");
  check("THE OTHER's approach prompts hiding (HUSH stub), never combat", otherVisible && !(await p.isVisible("#other")));

  // 6. Companion projection: only watched recordings, no transcripts
  d = await D();
  const proj = JSON.stringify(d.projection);
  check("companion projection lists only watched recordings and the revealed cut, no transcripts",
    d.projection.readOnly && d.projection.clips.map((c) => c.id).join() === "T01,T02" && d.projection.revealedCuts.join() === "T02/H1" && !/drawer|stopwatch|Dancing/i.test(proj), d.projection);

  // 7. Replay integrity of the whole session's log
  const replayOk = await p.evaluate(async () => {
    const E = await import("../../engine/narrative-engine.mjs");
    const g = E.loadGraph(await (await fetch("../../fixtures/T03_01_dellwood_checkin.bible-v002.json")).json());
    const s = window.__deck.state;
    const text = E.serialize({ run: s, discovery: null });
    return E.deserialize(text, g).replayVerified;
  });
  check("the session's mixed event log (views, lamp, splice hints, cut) replays and verifies", replayOk === true);

  // 8. Keyboard + accessibility
  const k = await ctx.newPage(); await k.goto(`${BASE}/browser/deck/`); await k.waitForFunction(() => document.title === "ready");
  await k.keyboard.press("Tab"); await k.keyboard.type("key"); await k.keyboard.press("Enter");
  check("keyboard: Tab to search, type, Enter", (await k.$$eval("#results .tape", (e) => e.length)) === 5);
  await p.addScriptTag({ content: fs.readFileSync(process.env.AXE, "utf8") });
  const axe = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length })));
  check("axe WCAG 2.2 AA: no serious/critical violations", !axe.some((v) => /serious|critical/.test(v.impact)), axe);
  const rm = await b.newContext({ reducedMotion: "reduce" }); const r = await rm.newPage();
  await r.goto(`${BASE}/browser/deck/`); await r.waitForFunction(() => document.title === "ready");
  const anim = await r.evaluate(() => { const s = document.querySelector("#screen"); s.classList.add("glitch"); return getComputedStyle(s).animationName; });
  check("reduced motion: tape-jump flicker animation is disabled", anim === "none", anim);
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const mp = await m.newPage();
  await mp.goto(`${BASE}/browser/deck/`); await mp.waitForFunction(() => document.title === "ready");
  const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  await mp.screenshot({ path: `${OUT}/07-mobile.png`, fullPage: true });
  check("mobile 390px: no horizontal overflow", !overflow);
  check("no page or console errors", errors.length === 0, errors);

  await b.close();
  const summary = { meta: { ...meta, finishedAt: new Date().toISOString() }, passed: results.filter((x) => x.pass).length, failed: results.filter((x) => !x.pass).length, results };
  fs.writeFileSync(`${OUT}/deck-qa-results.json`, JSON.stringify(summary, null, 1));
  console.log(`${summary.passed} passed, ${summary.failed} failed`);
  process.exit(summary.failed ? 1 : 0);
})();
