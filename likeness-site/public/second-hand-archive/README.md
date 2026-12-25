# LIKENESS : SECOND HAND — Immersive Archive V001

An isolated, dependency-free browser prototype for founder review. Opens at
`/second-hand-archive/index.html` inside the static exported site (including the
GitHub Pages base path). No changes to the canonical Next routes, registry, story,
or live Pages branch. Do not deploy or merge without founder approval.

## Local preview
From `likeness-site/` run `npm run dev` and open
`http://localhost:3000/second-hand-archive/index.html`. Alternatively, run a
static HTTP server rooted at `public/` and open the same relative URL.
The user must click Sound to enable the existing room-tone cue.

## Media
`asset-manifest.json` records all 29 exact-byte source assets. The 7 `.jpg`
door thumbnails are frame extractions (not generated images).
The ten supplied third-party fashion-inspiration images are design references
only; they are not copied into the public site. No synthetic identities were
generated. The unmasked Dark Beni material is labeled a campaign variant and the
Filter authority sheet remains pending. The Piper has a study, not a separate
poster. No new story relationships, costumes, or assets have been canonized.
All clips open in a bounded, muted video player by user action. Existing original
room-tone audio is reused at its relative static path.

## Review requirements
Run `npm run validate:production`, `npm run test:production`, `npm run lint`,
and a base-path static build before merging. Review desktop, mobile, keyboard,
screen reader, asset loading, motion continuity and identity in an actual
browser. No integrated application/route build or deployment is implied.
