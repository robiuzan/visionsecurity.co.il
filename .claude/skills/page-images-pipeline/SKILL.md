---
name: page-images-pipeline
description: The operator runbook for visionsecurity.co.il page images on the fleet toolkit (Media Studio/page-images) — brief, digest and the owner's one yes, approve, trap calibration, the pilot, generate/qa rounds with the people-free twin rule, alt and the eight pair captions, finish, stage, the reviewer gate, the owner's board, install, the gate, the deploy checks, and the known toolkit traps. Use when running or debugging any page-images step for this site. Triggers: "generate the images", "run the pipeline", "approve the batch", "the board", "install the images", "תמונות לאתר".
---

# Page images — the operator runbook

Policy: CLAUDE.md §15. Config: `Media Studio/sites/visionsecurity/` (`site.json`, `style.md`, `judge.json`,
`slots.json`, `plan-generator.mjs`, `prepare-brand.mjs`, `prepare-refs.mjs`, `make-traps.mjs`,
`make-polo-controls.mjs`). All commands from `Media Studio`: `node page-images/cli.mjs <cmd> --site visionsecurity`.

## Before anything

- `git status --short page-images` is empty (sibling sessions move the toolkit; never `port` a dirty tree).
- `doctor` all green. `plan lint` 0 violations.

## The run

1. `brief` → `node sites/visionsecurity/make-traps.mjs` → `node sites/visionsecurity/make-polo-controls.mjs`
   → `digest`. Send `sites/visionsecurity/plan-digest.md`. **Only after the owner's yes in chat:**
   `approve --batch <id> --by "owner in chat"`. Never stamp `approved:` by hand.
2. Traps: `generate --only "calib-*"`, open every frame (a trap that came out clean is a wrong label; a
   half-shown flaw is `weak`), record the extra flaws each shows in `also`, then
   `node sites/visionsecurity/label-calibration.mjs` and `qa --calibrate`. Every labelled HARD code ≥ 90 %
   recall. Done 2026-11-02: 20 traps, 100 % recall on every scored code, 19/19 verdicts. Re-score after any
   `judge.json` edit (`qa --calibrate --only "visionsecurity-calib-NN,…"` for the codes it touched).
3. Pilot A (people-free) and pilot B (people, plus `pilotb-*-grey` controls) — the go numbers are in the plan
   §6. Light grey replaces navy only if the emblem reads in two more of the four control frames.
4. Batches, people-free first. **Any batch holding people:** `--only "<ids>,*-nopeople"`, or a refused slot's
   people-free twin is never judged. Up to 4 rounds of `generate` → `qa`, then `alt`, then
   `node sites/visionsecurity/set-pair-captions.mjs` (the eight fixed captions, validated), then `finish` →
   `stage --dry-run` → `stage`.
5. The `image-qa-reviewer` agent on every staged frame. Its notes go into `review/visionsecurity/decisions.json`
   (the one operator carve-out). `install` (it moves a regenerated frame's record to `finished/rejected/`
   itself, so no sweep script is needed), then `generate --only`, `qa`, `alt`, `finish`, `stage` — until the
   reviewer returns nothing. Word-only problems never cost a render: `node sites/visionsecurity/fix-words.mjs
<edits.json>` (validated by `validateAlt`), then `finish --only` and `stage --only`.
   **The reviewer's bar** (calibrated 2026-11-02 after round 3 kept 4 of 21): regenerate only for an
   installer error a viewer can point at (a route ending in nothing, hinge-side devices, a folded ladder,
   empty switch ports, any mark or reflection). A sound difference from the plan — a lens facing a
   photographer who stands in the covered area, a D11 pair in two similar rooms — is a note, and the words
   are fixed instead. Rounds 1–6 took 60 people-free frames to 53 cleared; 8 were re-planned.
6. `review`: the owner's board at `http://localhost:4310` beside `npm run dev:images`. Then `install`.
7. In the site repo: `gates.minPerContentPage` to 2, `npm run gate`, the label grep (patterns in the
   gitignored `refs/visionsecurity/labels.txt`) over both repos' tracked files and `out/`, merge into `main`,
   gate on `main`. Deploy only on the owner's word: `deploy-site.ps1 -DryRun`, then `-Confirm`.

## A new page on an approved plan — reuse only, no render

A new route (a guide, a solution) can carry already-approved frames instead of new renders (done
2026-11-13 for six guides). Pick people-free entries that are not a D11 pair member and not from a city
page; a guide's `lead` source must have a thumbnail (`thumb: true` or be a lead), and its `/guides/`
card needs a `thumb` reuse row of the same source. Add the `reuse` rows to `slots.json` **and** to the
site's `content/images/plan.json` (never re-run `plan-generator.mjs` for this: it re-quotes every
slot's `context` from the current `data/*.ts`). The new route must already be in the site's data
(`plan lint` reads the lists). Then `plan lint` (0 violations, no route under 2), `stage --only <source
ids> --dry-run` (each line: `kept: already approved with these pixels; placements +N from the plan`),
`stage --only <source ids>`, and `npm run gate`. The alt and caption of a reused frame are its own —
check they read true on the new page before choosing it.

## Money

Cap US$60 (`runner.costCapUsd`). `--cap` compares with the **whole ledger**, not the run. `status` prints the total.

## Traps

| Trap                                                               | Handling                                                         |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| A rejected frame can return and be bulk-approved                   | fixed in the toolkit (install/stage); prefer regenerate          |
| A judge false alarm amends the prompt with a wrong fix             | `strip-fix.mjs --attempt N <slot>`, then `qa --force`            |
| `qa --force --only <slot>` re-judges EVERY attempt of that slot    | it re-amends older attempts: strip the duplicates after          |
| `scene-mismatch` disabled → brief differences filed as HARD codes  | keep it on as a soft note (8 of 9 pilot frames, 2026-11-02)      |
| A fix note that contradicts the SCENE (ladder vs no ladder)        | the model splits the difference: change the scene instead        |
| A retry rejected as a near-duplicate of its own earlier attempt    | `qa.deterministic.dupHamming: 4` (the contract floor)            |
| The generator turns every camera toward the photographer           | put the photographer where the camera should look                |
| It cannot draw a cable or trunking route that reaches a device     | hide every cable in the wall; never name a route to draw         |
| A scene writer adds a ladder, drill and bag to a people-free frame | say "no ladder, no tool" in the slot subject                     |
| The digest batch id changes with every QA or reviewer fix note     | describe the owner's yes by its prompts; re-digest, then approve |
| A slot at `maxAttempts` (4) gets `needs-owner.json` and is skipped | move attempts and that file to `masters/…/<slot>/_old/`          |
| A changed scene, a style edit or a polo swap resets approval       | collect them into one bundled digest and ask once                |
| The alt writer does not know a frame is in a pair                  | the eight fixed captions, set by hand after `alt`                |
| `altEn` skips `extraBanned`                                        | the reviewer greps it for maker names                            |
| `IMAGES_DRAFT=1` builds                                            | `deploy-site.ps1` refuses them, `-DeployOnly` included           |

## After deploy

`/projects/` answers 301 to `/gallery/`; each of the 43 routes with images (126 placements, 2026-11-14) has
≥ 2 images with width, height, alt and a caption (the card thumbnails on `/solutions/` and `/guides/`
use the card's own text instead, CLAUDE.md §15 D18); the footer note and `og:image` on every page; a sample
`/images/*.webp` answers 200 `image/webp` with the 30-day cache; PageSpeed on `/`, a service and a city; no
`/images/` in JSON-LD or `og:image`.
