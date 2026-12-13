# Future Rivals

## Design before implementation

Read [DESIGN.md](DESIGN.md) for the current product, constraints and open design questions. For new features, simulation changes or UX work, start with design discussion unless the user explicitly authorizes implementation.

- Inspect the relevant screens and simulation logic. Describe the user problem and the decision to make. Ask only about missing information that changes the design.
- Offer two or three materially different approaches, explain tradeoffs, and recommend one. For UI work show the phone and desktop flows. For model changes show a worked example with assumptions, a baseline and how to test it.
- Iterate on feedback. Summarize what changed, unresolved questions and acceptance criteria. Keep drafts in the conversation unless the user asks to save them. Create a separate prototype only when requested.
- Approval of a direction is design feedback. Wait for an explicit request to implement before editing the application, tests, build or deployment. When the user already asks for implementation, proceed within that scope without asking again.
- Keep implementation, publishing and deployment decisions distinct. A design review alone does not authorize a push, PR or live release.

## Simulation and engineering

V11 runs from 2026 through 2031. Use `node rivals.cjs products` to list the 19 product keys and scenario assumptions. In scenario JSON, add `"portfolio":{"govern":2,"routing":0}` to accelerate UiPath governance and pause routing. Funding levels are 0 for pause, 1 for normal funding and 2 for acceleration. Tesla retains the separate business object. Use annual[].portfolio to inspect salesM, profitM, costM, lostM and failedYear. Compare two explicit portfolio settings with the same seed. vsOffM is specific to Tesla. Run `node portfolio.test.cjs` for V11 regression tests.

Use Node.js 22+ in this directory. No API key, login or server is needed for local simulation. The CLI prints one JSON value to stdout. Invalid inputs return nonzero with JSON on stderr.

- `node rivals.cjs schema` gives options, bounds, units and a scenario example.
- `node rivals.cjs companies` lists the starting companies. Use exact IDs.
- `node rivals.cjs run` returns the five-year Tesla vs Uber match and its growth drivers.
- `node rivals.cjs months - < scenario.json` returns 24 monthly ledgers. The orders field is net switching in USD millions.
- `node rivals.cjs world - < scenario.json` returns yearly company results, deals, contracts, events and social indicators. Driver and event keys retain the engine's Chinese labels.
- `node rivals.cjs challenge - < scenario.json > challenge.json` creates a file for Match → Open a challenge. Set side to 0 or 1 for the player. `node rivals.cjs replay - < challenge.json` reruns the original plans for standard worlds. Open edited roster files in the app.

Example scenario.json

```json
{"ids":["TSLA","UBER"],"seed":42,"preset":"live","business":{"fsd":4,"cities":5,"robot":2000,"delay":6}}
```

An optional plans array accepts one entry per side, either null or a plan matching the schema. To isolate Robotaxi, repeat with cities set to zero and hold all other inputs fixed. Use the same roster, seed, plans and horizon. Compare annual company revenueM, final gapPP and monthly fees. vsOffM compares against all three ventures disabled. Report assumptions and distinguish gross business flows from total impact after feedback. Simulation frequencies do not estimate real-world probabilities.

For engineering work edit dist/engine.js and dist/app.js directly. The Worker bundle is generated. Run `node ventures.test.cjs` for V10, then follow README packaging instructions before running cloud.test.cjs.
