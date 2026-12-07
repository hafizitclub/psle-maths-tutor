# Phase 4B–4C: PSLE fraction display

This branch adds native MathML rendering for simple numeric fractions and mixed numbers in Mathematics question text, MC choices, feedback, glossary definitions, hints, guided steps, worked examples, sorting, matching, true/false and fraction-bar captions. Raw answer strings are unchanged; sorting uses an explicit raw data value instead of rendered text.

No external renderer is required. The regular expression intentionally leaves dates with three slash-separated numbers, decimal ratios and URLs unchanged. Two-part date-like tokens in mathematics text are ambiguous. SVG number-line labels, parent views, and structured answer entry/marking are outside this stage. The curriculum, data and server grading are not changed.

Run `node --test test/psle-math-render.test.mjs` for the renderer tests, then `npm test` for upstream regression tests. Launch locally with `npm start`, use a test learner, and check the opening pizza question, mixed numbers, choices and help on desktop and mobile. Do not merge until reviewed.
