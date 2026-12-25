# LKN-SITE-G03 — Immersive Archive

Status: development brief; implementation and asset ingest pending. Base: claude/dreamy-hawking-VcoBe. Do not merge or deploy without founder review.

## Direction
Experimental fashion archive meets cinematic psychological horror. Preserve existing navigation and game clarity. Use carbon, graphite, concrete, archival paper and signal red for editorial sections; retain petrol teal, ivory and violet for cinematic sections. Asymmetrical layouts, redaction, restrained typography, physical page transitions, negative space. No generic glitch effects.

## Asset intake
Reported inventory: 19 prior character/campaign assets, 10 fashion/editorial references, 3 cinematic stills, 7 door-reveal clips (39 total). Counts are intake estimates, not a verified repository manifest. Original reference bytes are not included in this commit. Third-party inspiration is direction only, not production imagery. Confirm public-release clearance before ingest.

## Experience
Default ensemble: Thoreau, Beni, Obie Redd, Teller. Alternate ensemble: Visor, Mimic, Cipher Adept, unmasked Dark Beni variant. Keep typography stationary during the reality switch; maintain environment continuity. Use existing baked-title art as fallback until clean plates are available. Character dossiers use door reveals for Beni, Obie, Teller, Mimic, Adept, Filter and unmasked Dark Beni variant. Thoreau and Visor require static fallback. Use latest supplied Thoreau portrait as photographic authority; masked Dark Beni remains canonical, unmasked variant separately labeled. Preserve locked Visor sword. Fashion experiments must not overwrite canon.

## Implementation requirements
- Audit existing framework, routes, assets and deployment settings before modifying application code.
- Add isolated immersive archive route or feature flag; preserve existing homepage and wishlist/follow paths.
- Responsive editorial index, character dossiers, reality switch, DEATH/MIRROR collection and cinematic archive.
- Lazy-load motion, use poster fallbacks, no autoplay audio; reduced-motion support, keyboard navigation, accessible focus and contrast.
- Door clips reported 854x480; use bounded panels, not full-screen desktop enlargement.
- Maintain source manifest, rights/clearance status, identity authority and asset hashes; avoid duplicate binaries.
- Validate mobile and desktop layout, navigation, performance, identity continuity and build before founder review.

## Gates
G03A: repository and source audit. G03B: cleared asset ingest and implementation. G03C: build, accessibility, performance and visual QC. G03D: consolidated founder review. No paid generation, merge or deployment authorized by this brief.
