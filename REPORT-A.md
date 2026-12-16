# REPORT-A — Licensed-angle blocks + wiring links (STAGED ONLY, not pushed)

Base: `~/workspace/sac-current` @ a356106 (untouched, git status clean).
Staged to: `~/workspace/sac-cync-gap/` preserving filenames. The 4 new pages
(icontrol-replacement-sydney.html, nero-environexus-replacement-sydney.html,
quantify-replacement-sydney.html, cbus-repairs-mosman-sydney.html) were not touched.
electricians.html skipped as instructed.

## Task A — "Specialist programmer + licensed electrical team — one point of contact" block

Each block: heading + short body + 3 bullets, existing section/card/tag/dim classes
and inline styles reused, wording varied per page. Message throughout: George =
C-Bus/Dynalite specialist programmer, 18 years, started at Clipsal in 2008, does
diagnosis/programming; mains-side dimmer/relay replacement by the licensed
electrical team we engage, coordinated in the same booking; one quote, one point
of contact. No licence claimed for George, no electrician names, no one-visit claim.

- `cbus-repair-sydney.html` — new section directly before the "C-Bus Repair
  Questions Answered" FAQ section (after Service Area / Greater Sydney section).
- `dynalite-repair-sydney.html` — Dynalite-tailored block before the FAQ section
  ("Dynalite Questions Answered"), after testimonials.
- `cbus-fault-finding-sydney.html` — card block immediately before
  "Frequently Asked Questions" H2 (article-style page, inline styles matched).
- `cbus-not-working-sydney.html` — card block immediately before
  "Frequently Asked Questions" H2, diagnosis-first wording.
- `residential-home-automation-sydney.html` — section before the
  "Residential Home Automation Questions, Answered" FAQ section (after suburb
  cards); mentions Home Assistant / Apple HomeKit modernisation.
- `cbus-health-check-sydney.html` — assessment-tied block before the
  "Health Check questions" FAQ section; bullet carries the only price used:
  $460 + GST ($506 inc GST).

## Task B — Wiring links

- `services.html` — 4 new cards appended to the "System Down? We Fix It Fast."
  repair grid (same card/icon-box/btn-outline style): iControl Replacement,
  NERO / Environexus Replacement, Quantify Replacement, C-Bus Repairs Mosman.
- `cbus-repair-sydney.html` — "Mosman" in the North Shore suburb card
  (Service Area section) now links to /cbus-repairs-mosman-sydney.
- `index.html` — Mosman suburb chip in "Top Service Areas / Individual Suburb
  Pages" retargeted to /cbus-repairs-mosman-sydney. NOTE: homepage body content
  is duplicated in the file; the chip exists twice (was /services in one copy,
  /cbus-repairs-lower-north-shore-sydney in the other) — both retargeted for
  consistency, no other homepage change.
- `cbus-upgrade-sydney.html` — "Other discontinued systems we rescue" 3-card
  block (iControl / NERO-Environexus / Quantify) before "More from Sydney
  Automation Co." Related Services section.
- `wiser-discontinued-cbus-upgrade-sydney.html` — same 3-card rescue block
  before the "Wiser Upgrade Questions Answered" FAQ section.
- `clipsal-wiser-discontinued-sydney.html` — rescue block in that page's own
  why/why-card styling before the final "Need specialist C-Bus or Dynalite
  support?" CTA section.
- `sitemap.xml` — 4 URLs added before </urlset>: /icontrol-replacement-sydney,
  /nero-environexus-replacement-sydney, /quantify-replacement-sydney,
  /cbus-repairs-mosman-sydney — all weekly, priority 0.8, lastmod 2026-12-16.
  245 → 249 URLs.
- Nav: NOT changed. No obvious dead-platform spot exists — nav dropdowns are
  C-Bus, Dynalite, Commercial/DALI/RAPIX, Areas, Strata/FM, Projects, Guides,
  About; there is no discontinued/rescue grouping and Wiser pages aren't in the
  nav either. Adding one would mean a new dropdown item set across every page —
  left for a separate decision.

## Verification (staged vs base)

- Titles, H1s and description/OG metas: identical on all 11 edited HTML files.
- Christmas bar: `sac-xmas-bar` count 4 → 4 on every edited file, markup untouched.
- JSON-LD: every block parses on every edited file (same count as base).
- Additions grep: clean for Control4 / KNX / Crestron / Savant / RTI /
  accredited / one-visit / fix-in-one-visit / Diava / DLP / Julian.
  Only price in additions: Health Check $460 + GST ($506 inc GST).
- New links: exactly the 4 new slugs — services ×4, cbus-repair Mosman ×1,
  index Mosman ×2 (duplicated chip), rescue ×3 on each of the 3 upgrade pages.
- sitemap.xml: valid XML (parsed), each new slug present once.
- HTML tag balance: identical to base on every file (pre-existing quirks unchanged).
- Base clone untouched; nothing pushed.
