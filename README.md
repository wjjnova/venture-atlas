# Future Rivals · 未来商战

A browser-based simulation of 145 companies navigating AI adoption, automation and social change. Switch between Chinese and English from the header.

## Run locally

From the project root, run

```sh
node export-research.cjs
python3 pack-desktop.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [Venture Town](http://127.0.0.1:4173/#game) to manage a firm. Select a character to inspect its connections. Visit [the lab](http://127.0.0.1:4173/#lab) for Q/A and five-year what-if comparisons. Unzip dist/FutureRivals-Desktop.zip for optional local OAuth support with eligible accounts. See [desktop instructions](desktop/README.md).

## Model

The simulation starts in 2026. Historical snapshots through FY2025 and rolling revenue backtests live in dist/history.js. Rebuild the CSVs to inspect sources and errors. Backtests evaluate revenue models only. Private company estimates, orders, strategic ratings, policy responses and future events are scenario inputs or synthetic outcomes. The game uses illustrative emblems. No affiliation with the companies depicted.

The lab clones the current world and runs both paths from the same random seed. The model can propose bounded changes to launch delay, first-year cost, growth, agent capability and seat exposure. Inspect and edit these before comparison. Model access is optional. Browser saves stay local.

## Tests

Use Node.js 22+ and Python 3. No package installation required.

```sh
for test in engine.test.js *.test.cjs; do node "$test" || exit 1; done
```

## 中文

运行上方命令后打开企业小镇，选择公司并制定年度策略。实验室支持基于模拟快照提问，也能手动设置假设。点击对照推演不会覆盖存档。财务回测只检验营收模型，模拟订单、并购及经营结果不代表真实交易或投资建议。

## V6 · CEO Office

Open [CEO Office](http://127.0.0.1:4173/#ceo). Pick an incumbent or found a company. The mandate requires 50% revenue growth over five years with a nonnegative final margin. A shortened final term uses the equivalent compound rate. Time passes in every view. Switching employers ends the current term upon approval.

Each year unlock at most one research node, hire from an industry rival and decide whether to fund the board agenda. Each path unlocks left to right. The project budget in percentage points is the smaller of 6 and the integer part of 2 + 12 × nonnegative cash / revenue. These expenses reduce operating margin separately from strategy investment. Traits stay between 0 and 100. Agenda choices increase bidding utility in the existing sector allocation model. They do not guarantee orders. All assumed effects and costs are game rules.

The preview holds the seed and starting world fixed. It compares next year with no new decisions against the proposal. Approval stores the baseline, executed plan and results in the same timeline as Town and Q/A. The revenue basket uses the overview selection and averages company revenue relative to entry, including zero for exits. It is not a portfolio of equity returns.

## V7 · Duel

Open the root page to race two companies over five years or the time remaining. Figures above the controls show simulated revenue in USD. The bars start at equal lengths and track revenue relative to the starting year. The winner is determined by the difference in cumulative revenue growth, in percentage points. The highlighted annual driver is the largest positive mean difference in model contributions, not an exact decomposition of compounded growth. A company that exits has zero standalone revenue. Duel does not write to the timeline. Manage starts in the original world, with its original settings.

[Overview](http://127.0.0.1:4173/#overview) retains the full dashboard. More groups the town, network, society, timeline, comparison, sampling, backtests, AI events and account sign-in.

## V8 · Play a rematch

Start with Tesla vs Ford, Anthropic vs OpenAI or NVIDIA vs AMD. Take either side, play both on one device, or leave both on their original strategies. Choose a long-term trend or a year-one event. Match events replace any pending event for that match only. The timeline is cloned, then both sides compete within the same sector budgets. The control removes both new plans while preserving the same scenario and seed.

A plan selects a persistent operating strategy, a launch expense of 2%, 4% or 6% of first-year revenue and one advantage in customer bids. Production, compliance and distribution advantages decay. Research starts in the second year. The AI proposes combinations and explains them. Only those three recognized mechanics affect the engine. The names and narratives do not independently change outcomes. All coefficients are game assumptions. See [desktop setup](desktop/README.md) for OAuth and compatible APIs.

Use an English or Chinese browser interface on mobile or desktop. The app manifest and touch icon support home-screen shortcuts. Hosting and desktop storage are separate. No multiplayer account or cloud save service is included.
