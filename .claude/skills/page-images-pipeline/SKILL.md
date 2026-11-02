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
2. Traps: `generate --only "calib-*"`, open every frame (a trap that came out clean is a wrong label), copy
   netomazganim's `label-calibration.mjs` with codes[] and also[], then `qa --calibrate`. Every labelled
   HARD code ≥ 90 % recall.
3. Pilot A (people-free) and pilot B (people, plus `pilotb-*-grey` controls) — the go numbers are in the plan
   §6. Light grey replaces navy only if the emblem reads in two more of the four control frames.
4. Batches, people-free first. **Any batch holding people:** `--only "<ids>,*-nopeople"`, or a refused slot's
   people-free twin is never judged. Up to 4 rounds of `generate` → `qa`, then `alt`, then set the eight pair
   captions (skill `page-imagery`) in the sidecars, then `finish` → `stage --dry-run` → `stage`.
5. The `image-qa-reviewer` agent on every staged frame. Its notes go into `review/visionsecurity/decisions.json`
   (the one operator carve-out). `install`, then `sweep-finished.mjs` (rejected frames out of `finished/`),
   `generate --only`, `qa`, `alt`, `finish`, `stage` — until the reviewer returns nothing.
6. `review`: the owner's board at `http://localhost:4310` beside `npm run dev:images`. Then `install`.
7. In the site repo: `gates.minPerContentPage` to 2, `npm run gate`, the label grep (patterns in the
   gitignored `refs/visionsecurity/labels.txt`) over both repos' tracked files and `out/`, merge into `main`,
   gate on `main`. Deploy only on the owner's word: `deploy-site.ps1 -DryRun`, then `-Confirm`.

## Money

Cap US$60 (`runner.costCapUsd`). `--cap` compares with the **whole ledger**, not the run. `status` prints the total.

## Traps

| Trap                                                               | Handling                                                 |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| A rejected frame can return and be bulk-approved                   | sweep after every `install`; prefer regenerate to reject |
| A retry rejected as a near-duplicate of its own earlier attempt    | `qa.deterministic.dupHamming: 6`                         |
| A slot at `maxAttempts` (4) gets `needs-owner.json` and is skipped | move attempts and that file to `masters/…/<slot>/_old/`  |
| A changed scene, a style edit or a polo swap resets approval       | collect them into one bundled digest and ask once        |
| The alt writer does not know a frame is in a pair                  | the eight fixed captions, set by hand after `alt`        |
| `altEn` skips `extraBanned`                                        | the reviewer greps it for maker names                    |
| `IMAGES_DRAFT=1` builds                                            | `deploy-site.ps1` refuses them, `-DeployOnly` included   |

## After deploy

`/projects/` answers 301 to `/gallery/`; each of the 37 routes has ≥ 2 images with width, height, alt and a
caption; the footer note and `og:image` on every page; a sample `/images/*.webp` answers 200 `image/webp` with
the 30-day cache; PageSpeed on `/`, a service and a city; no `/images/` in JSON-LD or `og:image`.
