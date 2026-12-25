# Steam 数据接口

个人主页用 `content.js` 中的游玩数据展示“游戏经历”。页面暂时不调用此接口，后续可以在 `menus.js` 中接入。静态网页本身可以离线使用，实时数据需要服务器端函数。

## 在 Vercel 中配置

1. 在项目的 Settings → Environment Variables 中为需要的环境设置 `STEAM_API_KEY`。请使用新密钥，不要复用旧版源码中的密钥。
2. `STEAM_ID` 可选。默认值是主页中 Steam 个人资料链接对应的公开 ID。更换账号时请同步更新 `content.js`。
3. 环境变量变更后需要重新部署才会生效。不要将密钥写入前端、Git 仓库或请求示例。

[Steam 密钥管理](https://steamcommunity.com/dev/apikey) · [Vercel 环境变量](https://vercel.com/docs/environment-variables/managing-environment-variables) · [Vercel Node.js 函数](https://vercel.com/docs/functions/runtimes/node-js)

## 查询

以下 GET 路径均由 `api/steam.js` 处理，成功时保留 Steam 的 JSON 结构。

| 路径 | 内容 |
| --- | --- |
| `/api/steam?endpoint=profile` | 公开个人资料 |
| `/api/steam?endpoint=level` | Steam 等级 |
| `/api/steam?endpoint=games` | 游戏库与游玩时长 |
| `/api/steam?endpoint=recent` | 最近游玩的游戏，最多 50 款 |

状态码 400 表示参数不正确，405 表示请求方法不支持，503 表示服务器没有配置密钥，500 表示 Steam 请求失败。前端应在请求失败或数据不可用时保留本地内容。
