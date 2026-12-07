# Phase 4B–4C: PSLE fraction display

This branch adds native MathML rendering for simple numeric fractions and mixed numbers in Mathematics question text, MC choices, feedback, glossary definitions, hints, guided steps, worked examples, sorting, matching, true/false and fraction-bar captions. Raw answer strings are unchanged; sorting uses an explicit raw data value instead of rendered text.

No external renderer is required. The regular expression intentionally leaves dates with three slash-separated numbers, decimal ratios and URLs unchanged. Two-part date-like tokens in mathematics text are ambiguous. SVG number-line labels, parent views, and structured answer entry/marking are outside this stage. The curriculum, data and server grading are not changed.

Run `node --test test/psle-math-render.test.mjs` for the renderer tests, then `npm test` for upstream regression tests. Launch locally with `npm start`, use a test learner, and check the opening pizza question, mixed numbers, choices and help on desktop and mobile. Do not merge until reviewed.

## Phase 4D: structured answer entry

Eligible Mathematics numeric items now receive only an answer-format preference, never the expected value. The learner can switch between ordinary text/number, fraction and mixed-number entry. The client validates positive mixed numbers, non-negative fraction fields, missing components and zero denominators before sending Jane's existing raw answer string. Equivalent fractions are not simplified client-side; original grading, retries and mastery remain in place. Mixed-number fractional parts must be non-zero and proper. Text entry remains available, including comparison signs and help requests; negative structured fractions are not supported in this stage.

Run `node --test test/psle-answer-input.test.mjs` after `npm run build`. Test the first pizza question, format changes, Enter submission, retry, hints and next-question resets in a browser. Exact rational grading, server-side format constraints and full regressions remain Phase 4E/4G work.

## Phase 4E: exact numerical marking

The approved lab's rational comparison approach is adapted for Jane's raw answer strings in `src/psle-numeric.js`. Mathematics free-entry procedural and authored numeric items, bonuses and fraction-bar questions compare integer cross-products with BigInt. Explicit authored tolerances remain supported; number-line and non-Mathematics grading stay unchanged. The existing wrong-form nudge, simplest-form retry, points and mastery pathways are reused. Explicit mixed-number and numeric decimal-place instructions are recognised. Unit suffixes on authored numeric items are still permissive, not unit validation. No algebra, partial credit or automatic rounding is added. Invalid raw input is handled as an incorrect answer; structured inputs retain their existing client validation.

Run `node --test test/psle-numeric.test.mjs`, then `npm run build && npm test`. The full application integration and regression tests must pass before merging.

## Phase 4F: Mathematics-only curriculum scope

Default builds now emit only Mathematics topics, same-subject prerequisite edges and compatible aliases/hidden records. Original source curriculum is untouched; original prerequisites between retained maths skills are retained and cross-subject edges are omitted, not inferred. The worker excludes whole mixed-subject packs (including cross-subject skill/teaching references) to preserve quest indexes and prevent incomplete quest awards. Old nonmath transient pointers are cleared, not mastery records. Default local learner data is isolated in gitignored `local-data-psle/`; CLI tools use the same directory. Use a fresh storage namespace for any future cloud deployment; do not reuse an original Jane account's data. Existing mixed-subject example packs are not runnable in this scope; authored PSLE quest content is Phase 5. The placement publisher accepts a maths diagnostic spanning at least three domains. The original free-play diagnostic budget is unchanged. The map shows only the active island, and the different-subject choice becomes a different maths topic.

For targeted tests: `node --test test/psle-scope.test.mjs`. For original Jane regression checks, run `PSLE_ALL_SUBJECTS=1 npm run build && PSLE_ALL_SUBJECTS=1 npm test` (old tests assume all subjects); then rebuild the actual product with `npm run build`. Run end-to-end smoke tests in maths scope before merge. Keep a separate DATA_DIR for test learners. No MOE syllabus alignment is claimed: this is the existing Mathematics taxonomy only.

## Phase 4G–4H: local verification and acceptance

Use Node 22 or newer. From a fresh clone of this development branch, run:

```sh
npm ci
npm run verify:psle
npm start
```

The verifier builds the actual Mathematics taxonomy, runs the targeted tests and starts the real Node server using a temporary test learner directory. It checks static assets, the first fraction question, equivalent answer marking, bonus format nudges, map, parent data, and rejection of non-Mathematics exploration. Optional `npm run verify:psle -- --upstream` also runs the original all-subject regression suite and restores the maths build. It does not publish or deploy anything. Browser acceptance: visit http://localhost:8787, check fraction and mixed-number entry, zero denominator handling, hints, the Mathematics map, and http://localhost:8787/parent. The test code was added for local execution; complete Node server and browser checks were not run in the connector environment.
