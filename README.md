# Future Rivals · 未来商战

A browser-based simulation of 145 companies navigating AI adoption, automation and social change. Switch between Chinese and English from the header.

## V12 · Explore and model a company

Explore revision 3 uses dated SEC 10-K data for 17 companies. [Financial scoring and validation](docs/design/filing-calibration.md) covers the replay protocol, limitations and original filings. Run `node research/evaluate.cjs` to regenerate scores and `node filings.test.cjs` to verify them.

Explore runs separate V12 experiments. Start with Tesla and Uber, change a single assumption, then run again. The original stays fixed for that pair and world during this session. Open **Model a company** to edit, generate or import a reviewed model for an existing or new company. Company management and saved worlds retain the V11 rules. No credentials are needed for manual editing or running the simulation.

- `node rivals.cjs run '{"models12":{}}'` runs Explore defaults. Omitting models12 preserves V11.
- `node rivals.cjs template PATH` returns an editable model. Pass the reviewed object under models12.PATH. Commands months and world expose monthly market and input flows.
- `node validate-models.cjs 200` reproduces the paired sensitivity and neutral-driver checks. See [validation notes](docs/design/v12-validation.md) for scope, assumptions and limitations.
- Explore revision 2 covers 21 specialists. Run `node validate-rivals.cjs 100` for ten paired comparisons and `node symmetry.test.cjs` for accounting and compatibility checks. See [results and limitations](docs/design/v12-rivals.md). `node rivals.cjs products12` lists the Explore projects and relative allocation weights. `products` still lists the V11 management projects.
- Optional Chromium tests require Python Playwright, a running local server on 4173 and the scripts `python tests/mobile.py`, `python tests/explore.py` and `python tests/insights.py`.

## V11 · Company, Match and World

Open Companies. Select a business, inspect the portfolio or choose Manage for hiring, technology, board decisions and the annual plan. Ask AI and What if follow that company. Match runs a separate head-to-head simulation. World contains the economic controls and research tools.

The 2026 opening snapshot supports five annual transitions through 2031. Advancing a year reduces the remaining forecast by one. Legacy saves load up to 2031 into a separate local autosave. Keep the original file to retain later history. The archived V1 entry now redirects to the company page.

NVIDIA, Microsoft, Google, OpenAI, Anthropic, UiPath and SpaceX have 19 investment lines alongside Tesla's specialized operating model. Select Pause, Fund or Accelerate. Changes save to this world and immediately recompute the end-year projection. The comparison pauses the selected company's ventures with the same seed. The remaining firms use the existing company-level economic model.

All venture sizes, risks and margins are scenario assumptions. A sale claim depends on years funded, launch delay, adoption, technology and operating strategy. Claims in the same market share a pool capped at its largest addressable market. Robotaxi fares reduce Waymo's available pool. Accelerating costs 1.8 times base, raises adoption strength by 55% and reduces annual failure risk by 20% relative to base. Failure stops subsequent sales and funding for that line. The rival exposure is 14% of sales capped at 4% of the rival's prior revenue per line. Changes in annual flows feed revenue and margins, subject to simulation bounds. Historical backtests do not validate these coefficients.

## V10 · Five years, with monthly operations in years one and two

Match → Tesla ventures → Apply → Run match → Monthly replay. Use the slider to review a month. Open a card to pause for details. Select a completed year and World events to inspect simulated customer movement, large supplier contracts, technology, employment, restrictions and deals.

Every active company competes for twelve monthly renewal cohorts in each of the first two years. Each month redistributes a finite pool and carries retention into the next bid. The engine sums net orders at year end. Years three through five use annual renewal rounds. Macro conditions, margins, transactions and exits settle annually. Historical backtests retain the annual model. V9 invitations still use V9 rules.

The Tesla scenario starts from [1.74 million reported active FSD subscriptions](https://ir.tesla.com/_flysystem/s3/sec/000162828026066738/tsla-20261021-gen.pdf#page=8) in Q3 2026, including upfront purchases. The monthly paying fraction, growth, $99 fee, $16 fare, 25% platform fee, city approvals, capacity and robot economics are editable inputs or fixed scenario assumptions. Cities count expansion beyond the opening footprint. One vehicle sale is displaced per 25,000 rides. Ford and GM absorb 40% each and Tesla 20%. Optimus diverts up to 5% of its sales from each of ABB, Figure and Boston Dynamics, limited to 15% of each incumbent's prior revenue. Yearly growth adds only changes in venture flows. Historical company growth may already reflect some of these lines. No separate predictive validation exists for the venture coefficients.

For Codex and other local agents, see [the CLI guide](AGENTS.md). Use Node 22 or newer. Run `node ventures.test.cjs` for scenario, accounting and CLI checks.

## Run locally

From the project root, run

```sh
node export-research.cjs
python3 pack-desktop.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [Company](http://127.0.0.1:4173/#company) to manage a firm. Visit [the lab](http://127.0.0.1:4173/#lab) for Q/A and five-year what-if comparisons. Unzip dist/FutureRivals-Desktop.zip for optional local OAuth support with eligible accounts. See [desktop instructions](desktop/README.md).

## Model

The simulation starts in 2026. Historical snapshots through FY2025 and rolling revenue backtests live in dist/history.js. Rebuild the CSVs to inspect sources and errors. Backtests evaluate revenue models only. Private company estimates, orders, strategic ratings, policy responses and future events are scenario inputs or synthetic outcomes. The game uses illustrative emblems. No affiliation with the companies depicted.

The lab clones the current world and runs both paths from the same random seed. The model can propose bounded changes to launch delay, first-year cost, growth, agent capability and seat exposure. Inspect and edit these before comparison. Model access is optional. Browser saves stay local.

## Tests

Use Node.js 22+ and Python 3. No package installation required.

```sh
for test in engine.test.js *.test.cjs; do node "$test" || exit 1; done
```

## 中文

运行上方命令后打开公司页面，选择公司并制定年度策略。实验室支持基于模拟快照提问，也能手动设置假设。点击对照推演不会覆盖存档。财务回测只检验营收模型，模拟订单、并购及经营结果不代表真实交易或投资建议。

## Annual management

Open [Company](http://127.0.0.1:4173/#company) and select Manage. Pick an incumbent or found a company. The mandate requires 50% revenue growth over five years with a nonnegative final margin. A shortened final term uses the equivalent compound rate. Time passes in every view. Switching employers ends the current term upon approval.

Each year unlock at most one research node, hire from an industry rival and decide whether to fund the board agenda. Each path unlocks left to right. The project budget in percentage points is the smaller of 6 and the integer part of 2 + 12 × nonnegative cash / revenue. These expenses reduce operating margin separately from strategy investment. Traits stay between 0 and 100. Agenda choices increase bidding utility in the existing sector allocation model. They do not guarantee orders. All assumed effects and costs are game rules.

The preview holds the seed and starting world fixed. It compares next year with no new decisions against the proposal. Approval stores the baseline, executed plan and results in the same timeline as Town and Q/A. The revenue basket uses the overview selection and averages company revenue relative to entry, including zero for exits. It is not a portfolio of equity returns.

## V7 · Duel

Open Match to race two companies over five years or the time remaining. Figures above the controls show simulated revenue in USD. The bars start at equal lengths and track revenue relative to the starting year. The winner is determined by the difference in cumulative revenue growth, in percentage points. The highlighted annual driver is the largest positive mean difference in model contributions, not an exact decomposition of compounded growth. A company that exits has zero standalone revenue. Duel does not write to the timeline. Manage starts in the original world, with its original settings.

[World](http://127.0.0.1:4173/#overview) groups the network, society, timeline, AI events and research tools.

## V8 · Play a rematch

Start with Tesla vs Ford, Anthropic vs OpenAI or NVIDIA vs AMD. Take either side, play both on one device, or leave both on their original strategies. Choose a long-term trend or a year-one event. Match events replace any pending event for that match only. The timeline is cloned, then both sides compete within the same sector budgets. The control removes both new plans while preserving the same scenario and seed.

A plan selects a persistent operating strategy, a launch expense of 2%, 4% or 6% of first-year revenue and one advantage in customer bids. Production, compliance and distribution advantages decay. Research starts in the second year. The AI proposes combinations and explains them. Only those three recognized mechanics affect the engine. The names and narratives do not independently change outcomes. All coefficients are game assumptions. See [desktop setup](desktop/README.md) for OAuth and compatible APIs.

Use an English or Chinese browser interface on mobile or desktop. The app manifest and touch icon support home-screen shortcuts. Hosting and desktop storage are separate.

## V9 · Explain a win

Select **Run match**. The chart starts both companies at zero cumulative revenue growth. Choose a year to pause. **Turning point** finds the last lead reversal. If neither side overtakes the other, **Biggest swing** finds the largest absolute annual change in the gap.

**Show the math** attributes the gap to measured inputs and game assumptions. Each annual rate component in percentage points is multiplied by the previous year's revenue divided by opening revenue. Left minus right gives its contribution to the gap. Contributions reconcile before rounding. These are accounting contributions within the model. Interactions mean that removing a factor can change other factors in later years.

The no-shock run removes only execution shocks. **Try 24 seeds** uses the starting seed plus multiples of 7919 modulo one million. These counts describe sensitivity within this model. See the historical error report for separate revenue backtests.

**Challenge a friend** locks the starting conditions and rival plan. Send the link or load it through **Match → Open a challenge**. A modified world travels as a JSON file containing its current roster and events. Review before sharing. Challenge scores are recomputed locally. No game server adjudicates the match.

**Saves** offers three manual cloud slots per signed-in account on the hosted version. Local autosaves stay on the device. The server requires a trusted gateway that strips client identity headers and supplies authenticated user IDs, plus an R2 binding named SAVES. Never expose the worker directly without this gateway. Run the local export and packaging steps above before `node build.cjs`. Run `node replay.test.cjs` and `node cloud.test.cjs` to check attribution, challenges, account isolation and conditional writes.

## V12 手机体验

默认进入探索，调整假设后再次运行可比较同一起点的结果。首页下方「自定义企业模型」支持选择已有公司或新建公司、编辑多条业务、核对 AI 草案或导入 JSON。保存前先预览。自定义业务模型仅在本机探索对战生效，经营世界保留 V11。详见[验证记录](docs/design/v12-validation.md)。
