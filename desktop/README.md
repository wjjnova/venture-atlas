# Future Rivals · 未来商战

Install Node.js 22 or later. Unzip the folder and double-click Start.cmd on Windows or run `node launch.cjs` in the extracted directory. Keep the terminal open. Visit http://127.0.0.1:17462 if the browser doesn't open. Press Ctrl+C to stop.

## Play

Select a matchup, then choose a plan for either company. Take turns on the same device or leave one side unchanged. Select a scenario and run the match. Results compare the same world with and without the selected plans. Simulations do not predict real outcomes.

## Optional AI

Choose a plan → Ask my AI. Review the prompt before sending. Requests can consume your subscription allowance or incur API fees. Review ideas before selecting one. AI Lab also supports both providers.

- **ChatGPT OAuth** — Choose Get ideas and then Continue with ChatGPT, or sign in first via World → Add event. Review the account, workspace and scope on the authorization page. Account eligibility varies. Sign out using the same menu. The local app keeps access tokens in memory and retains local registration metadata. See https://chatgpt.com/settings/usage for account controls.
- **My API** — Before launching, set RIVALS_ENDPOINT to the full Chat Completions URL, RIVALS_MODEL to the exact model ID, and RIVALS_API_KEY to your provider's key if required. Use a trusted HTTPS endpoint or loopback HTTP. Never put a key into prompts, source files or exported saves. Restart the launcher after changing settings. The launcher sends the selected prompt and a Bearer header if configured. Only configure a key intended for that endpoint.
- **Manual** — Copy the prompt to your preferred model, paste the JSON back and choose Review ideas. Works on mobile too.

Example for a local server with a compatible endpoint, using a model you have installed. Substitute the model ID.

```sh
RIVALS_ENDPOINT=http://127.0.0.1:11434/v1/chat/completions RIVALS_MODEL=your-model-id node launch.cjs
```

PowerShell

```powershell
$env:RIVALS_ENDPOINT = 'http://127.0.0.1:11434/v1/chat/completions'
$env:RIVALS_MODEL = 'your-model-id'
node launch.cjs
```

The server listens only on this computer. Use the online edition on a phone. Saves live in the current browser. Transfer a world via Saves → Export save (JSON) and import on the other device.

## 中文

安装 Node.js 22 或以上版本，解压后双击 Start.cmd，或在解压目录中运行 `node launch.cjs`。右上角可以切换到中文。在对决中为任一方选择策略，双方也可共用一台设备轮流操作。首年事件只影响该场对决，主存档不变。

选择「选择策略 → 请 AI 出谋划策」，可通过 ChatGPT OAuth 登录，或按上方示例配置兼容 API。请求可能产生费用。也可以复制提示词并粘贴模型回复。存档通过 JSON 文件在设备间转移。

## V9 replay

Select any year, inspect **Show the math**, or compare 24 seeds. Use **Match → Open a challenge** to paste a challenge code or load a match file. Desktop saves are local. Transfer worlds to the hosted app using JSON to access manual cloud slots.

## V11

Start with Company. Choose Manage for annual decisions, Match for a race or World for research. Five annual turns end in 2031. Run `node rivals.cjs products` to inspect the business assumptions.

## V10

Use Match → Tesla ventures to set expansion assumptions. Run the match and select Monthly replay or World events. For local automation use `node rivals.cjs schema` and see AGENTS.md.

## V12 Explore

Use Explore → Model a company, or Companies → Model company. Adjust a template or review an AI draft, preview its impact, then save locally. This only changes Explore experiments. New company creation still updates your management world. The V12 models are simulations and include unverified assumptions. For manual or offline use, paste a JSON model. Direct AI requests are optional and can use your plan or API allowance. Read the prompt before sending.

运行探索对战后调整假设，自动与初次结果对比。探索下方提供自定义企业建模，可手动编辑、粘贴 JSON 或选择已连接的 AI。模型须预览后才能应用，保存在当前设备。新建公司会加入经营世界，自定义业务参数仅用于探索。来源与估计需自行核实。
