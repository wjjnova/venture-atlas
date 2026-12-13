# Venture Atlas 7 · 本地版

需要 Windows、macOS 或 Linux 电脑和 Node.js 22 或更新版本。无需安装其他依赖。下载地址为 https://nodejs.org/ 。

1. 解压整个压缩包。Windows 可以双击 Start.cmd，其他系统在解压后的目录运行 `node launch.cjs`。
2. 保持终端打开。浏览器会打开 http://127.0.0.1:17462/ 。如果系统没有自动打开，请手动访问此地址。
3. 在「更多 → AI 事件与登录」中选 Continue with ChatGPT。首次登录可在 OpenAI 页面核对应用名称、账号、工作区和权限，授权使用 ChatGPT 计划。返回后选择账号可用的模型。
4. 输入问题，查看将发送的世界状态，点击「使用订阅提问」。只有这一步会请求推理，可能消耗套餐用量或余额。选「纳入下一年」后再推进。未授权时可照常模拟。
5. 在「更多 → AI 事件与登录」点「退出登录」可撤销续期，再在终端按 Ctrl+C 关闭。可在 https://chatgpt.com/settings/usage 管理权限和用量。

网页版与本地版的进度分别保存在对应浏览器的 IndexedDB。用「存档」导出 V2 JSON 并在另一端导入即可迁移。可以在同一台设备上使用不同浏览器配置文件隔离进度。切换授权账号并不会自动切换模拟存档。

## 授权与数据

本程序作为本地应用运行，采用 OpenAI 官方动态注册、授权码与 PKCE。应用只监听本机回环地址，不要将其转发到公网。浏览器登录与授权在 OpenAI 页面完成，不需要复制任何密钥或凭据。账号必须有使用 ChatGPT 计划的资格。模型列表和额度由服务端决定，无法读取已有聊天。登录令牌只保留在本地 Node 进程，重启后需再次登录。主目录下的 .agent-league/registrations.json 保留随机主机 ID、注册 ID、账号标识和显示标签，便于重新授权。不要将此文件共享给其他人。清除浏览器 Cookie 或强行关闭程序后若要撤销远端权限，请使用上面的管理链接。

如果部署环境不支持授权，仍可在「更多 → AI 事件与登录」中使用浏览器本地模型或复制提问并粘贴 JSON。模型和社会指标是模拟假设，不适合直接用于投资或政策判断。

官方文档见 https://developers.openai.com/siwc/token-sharing-open-source/sign-in 和 https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference 。

「历史回测」使用随包附带的 FY2012–2025 营收快照，在浏览器内运行，支持筛选和导出 CSV，无需登录。旧版进度仍可读取，如需启用新基准，可先保存检查点再重新开始。

「竞争图谱」可播放模拟订单和并购，试算断单影响。预览不会更改存档。

V5 在「Q/A · What-if」里也可以调用已授权的账号。点击生成会发送问题和界面中可查看的模拟数据，可能消耗套餐用量。分支结果不改写主存档。

Run with Node.js 22+ using `node launch.cjs`. Open http://127.0.0.1:17462 and choose EN. Sign-in is optional. AI requests share your question and simulation context with the selected provider and may consume plan usage. Review all assumptions before running a branch.
