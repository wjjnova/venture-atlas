# Future Rivals · 未来商战

## Handoff

V11 is the working baseline. The next design is open. Use the repository and current user feedback as the source of truth. No future feature or release is preapproved.

The central question is whether a player can explain why a company won, identify the assumptions behind that result and test a different decision. Keep the game approachable on a phone, with deeper analysis available on demand. English is the default and Chinese is supported. Keep light and dark themes.

## Current experience

- **Company** is the entry point. Overview displays a portfolio. Manage handles CEO decisions. Ask AI and What if follow the selected firm.
- **Match** compares cumulative revenue growth under shared conditions. Replay, driver attribution, seed sensitivity and asynchronous challenges help players examine a result.
- **World** holds economic assumptions, the relationship network, society, events, research and backtests.

The 2026 opening snapshot leads to five annual settlements ending in 2031. Customer renewals use monthly cohorts during the first two years. Macro conditions and deals settle annually. A match uses the time left in the current world.

The starting roster has 145 firms. Tesla has three specialized operating models. Seven other firms share 19 investment lines. Other companies use the general model. Separate reported figures, estimates, simulation assumptions and outputs. Historical revenue backtests do not validate venture adoption, failure rates or competitive effects.

## Where to look

- [dist/app.js](dist/app.js) contains company navigation, decisions, match replay and save handling. [dist/style.css](dist/style.css) contains responsive styles.
- [dist/engine.js](dist/engine.js) contains world11, products11, settle11, operations10, govern, step, duel and explain9. [dist/history.js](dist/history.js) contains historical data.
- [rivals.cjs](rivals.cjs) exposes the engine locally. See [AGENTS.md](AGENTS.md) for commands. Use the same seed and change one lever when comparing alternatives.
- [worker.mjs](worker.mjs) handles hosted saves. [desktop/launch.cjs](desktop/launch.cjs) handles desktop integrations. GitHub changes and hosted releases are separate. See [README.md](README.md) for local setup and tests.

## Suggested first design review

**Draft question** — Can a new player choose UiPath, decide whether to accelerate orchestration and explain the effect on revenue, margin and a competitor without leaving the company context?

Compare the current flow with two alternatives. For example, start with a board decision or start with an interactive forecast. Identify what the player sees first, what action changes the outcome, when a choice is saved, and how the player can undo it. Include mobile and desktop wireframes. Consider the experience for a firm without dedicated ventures too.

## Review record

When asked to save a proposal, create a versioned Markdown draft in docs/design. Record the goal, scope, alternatives, selected direction, open decisions, evidence, user feedback and testable acceptance criteria. Track design approval and implementation authorization separately. Leave unconfirmed decisions open.
