# Venture Atlas · 创界图谱

A browser-based simulation of 145 companies navigating AI adoption, automation and social change. Switch between Chinese and English from the header.

## Run locally

From the project root, run

```sh
node export-research.cjs
python3 pack-desktop.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [Venture Town](http://127.0.0.1:4173/#game) to manage a firm. Select a character to inspect its connections. Visit [the lab](http://127.0.0.1:4173/#lab) for Q/A and five-year what-if comparisons. Unzip dist/VentureAtlas-Desktop.zip for optional local OAuth support with eligible accounts. See [desktop instructions](desktop/README.md).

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
