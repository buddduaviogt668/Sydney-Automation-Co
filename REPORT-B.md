# REPORT-B — 4 new pages staged (not pushed)

Base clone: `~/workspace/sac-current` HEAD `a356106`. Shell/nav/footer/Christmas bar copied from `cbus-vs-dynalite.html` (`sac-xmas-bar` markup present on all 4); Quick Answer orange `sac-quick-answer` box after hero, markup/style copied from `cbus-repair-sydney.html`. Staged only in `~/workspace/sac-cync-gap/` — nothing pushed, no existing pages edited.

Note: the testimonials carousel tail of `cbus-vs-dynalite.html` was deliberately not copied (it names an electrician who must not be named); footer, nav scripts, floating call CTA, chatbot and lead-capture scripts were kept.

## Pages

| File | Title (chars) | Meta description (chars) | Main-content words* | FAQs |
|---|---|---|---|---|
| `icontrol-replacement-sydney.html` | HPM iControl Replacement Sydney \| Sydney Automation Co. (55) | HPM iControl dead or unsupported in Sydney? Assessment first, then a replacement path to C-Bus, Dynalite or Home Assistant. Based in Menai. Call 0422 469 739. (158) | 1,273 | 6 |
| `nero-environexus-replacement-sydney.html` | NERO EnviroNexus Replacement Sydney \| Sydney Automation Co. (59) | NERO EnviroNexus failing or unsupported in Sydney? Assessment first, then replacement onto C-Bus, Dynalite or Home Assistant. Based in Menai. Call 0422 469 739. (160) | 1,298 | 6 |
| `quantify-replacement-sydney.html` | Quantify qDevice Replacement Sydney \| Sydney Automation Co. (59) | Quantify qDevice system dead or unsupported in Sydney? Assessment first, then a staged replacement onto C-Bus or Dynalite. Based in Menai. Call 0422 469 739. (157) | 1,277 | 6 |
| `cbus-repairs-mosman-sydney.html` | C-Bus Repairs Mosman Sydney \| Sydney Automation Co. (51) | C-Bus repairs in Mosman and the lower north shore — fault finding, module replacement and reprogramming. Specialist programmer, 18 years. Call 0422 469 739. (156) | 1,225 | 6 |

\* Main-content words = hero + Quick Answer + article + FAQs + CTA, excluding copied shell (nav/mob-nav/footer ≈ 580 words; total visible per page 1,804–1,877).

## Content notes

- Rescue pages (iControl / NERO EnviroNexus / Quantify): symptoms, why repair is limited on a discontinued platform, replacement paths (C-Bus / Dynalite + RAPIX DALI / Home Assistant + Apple HomeKit layer), assessment-first staged changeover reusing suitable cabling, Health Check-style assessment entry. Explicit "not an agent" honesty line on each; George = C-Bus/Dynalite specialist programmer, 18 years, started at Clipsal in 2008; mains-side work by the licensed electrical team we engage; specialist programmer + licensed electrical team, one point of contact. Touchscreens replacement-only throughout.
- Mosman: suburb template structure (areas / faults / how a repair works / why SAC / FAQs / related / Health Check box / CTA). Links `/smart-home-automation-mosman` and `/case-study-lighting-automation-repair-mosman` without duplicating them. Nearby links use pages that exist in the clone: `/cbus-smart-home-balmoral`, `/smart-home-automation-cremorne`, `/smart-home-automation-neutral-bay`, plus `/cbus-repairs-lower-north-shore-sydney`.
- Rescue pages cross-link each other (dead-platform cluster) + `/cbus-upgrade-sydney` + `/clipsal-wiser-discontinued-sydney` + `/cbus-health-check-sydney` + `/residential-home-automation-sydney`.
- Every page: Quick Answer box, Health Check link with $460 + GST ($506 inc GST) as the only pricing, Google review link https://g.page/r/CQK7ChOgqNZ2EBM/review (hero + CTA), ★ 5.0 · 18 five-star, hours Mon–Fri 7am–5pm, phone 0422 469 739, "respond within 2 business hours, same-day where we can" as the only same-day wording.

## Verification (all 4 pages, scripted)

- Grep clean: no Control4 / KNX / Crestron / Savant / RTI (word-boundary), no Diava / DLP / Julian, no accreditation, no "fix in one visit". Only prices present: $460 / $506.
- JSON-LD parses: LocalBusiness + FAQPage + BreadcrumbList per page; aggregateRating 5.0 / 18; openingHoursSpecification Mon–Fri 07:00–17:00 with no Review objects inside it; no nested `itemReviewed` in reviews.
- FAQ schema = visible FAQs verbatim (6 each, generated from the same source data and compared after parsing).
- Exactly 1 H1 per page; HTML tags balanced (parser check, no unclosed/stray tags).
- Canonical self + og:title/description/url/type/site_name/image/locale + twitter tags present and unique per page.
- All internal links (68–70 unique per page incl. shell) resolve to files in the clone or the 4 new slugs — zero missing.
- Christmas bar (`sac-xmas-bar`) present on all 4.

## Open items for parent

- Sitemap/nav inclusion and any push are out of scope here (stage only) — new slugs will need sitemap entries when released.
- Word counts sit at the top of the 900–1,300 main-content band; trim further only if a stricter total-page count is intended (shell alone is ~580 words, so a total-page band would need a different shell decision).
