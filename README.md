[English](README.en-US.md) | **简体中文**

# dsh-mail-account

在 DeepSeek Harness 的**设置**里加一节，管理 [mcp-email-server](https://github.com/Wh1isper/mcp-email-server) 的账号：看收件、发件各配了什么，重填授权码，测一次 IMAP/SMTP——不用离开 DSH。

## 功能

- 列出每个账号的收件、发件绑定状态，直接看到 MCP 服务实际会用哪一套。
- 原地替换授权码；授权码只走 stdin，写进去后不会再被读出来。
- 保存后立刻对邮件服务器做一次测试，授权码不对就当场失败，不用去别处猜。
- 服务没装、或者还没账号时，同一节给出安装选项，并提供打开管理界面的按钮。
- 任何布局都能用——uvx、pipx、虚拟环境——在面板里填一个路径就行。

## 前提

- DSH `0.3.0-rc.2` 及以上，且带本机 web 服务（Desktop 或 `dsh web`）。
- 装好 `mcp-email-server`，并且已经用它的管理界面加过至少一个账号。

`mcp-email-server` 只发 PyPI 包（另有 Linux 容器镜像），没有 exe/msi 安装包。`uvx mcp-email-server@latest ui` 可以免安装直接跑，`pipx install mcp-email-server` 装机，虚拟环境里 `pip install mcp-email-server` 也行。

## 安装

```sh
dsh plugin --profile <你的 profile> add github:Venpor/dsh-mail-account
```

重启 DSH，打开 **设置 → 邮箱授权码**。

## 快速上手

前提：DSH `0.3.0-rc.2` 及以上并带本机 web 服务，已经装好 `mcp-email-server` 并加过至少一个账号（见「前提」）。

1. 打开 **设置 → 邮箱授权码**，这一节会列出服务里已有的账号。
2. 点账号旁边的**测试收件**。绑定正常就当场返回结果；失败会显示服务端给的原话。
3. 要换授权码就点**更新收件授权码**，粘贴 163 网页版生成的 16 位授权码并确认。保存后面板会自动接着做测试。

如果服务或账号还不存在，同一节会列出发安装方式，并给一个打开服务管理界面的按钮。

## 配置

命令行路径按顺序取：

1. 插件行的配置 `config: { exe: '...' }`
2. 环境变量 `DSH_MAIL_MCP_EXE`
3. 默认值：Windows 是 `D:\develop\mail-mcp\.venv\Scripts\mcp-email-server.exe`，其它平台是 `mcp-email-server`

第一项可以在面板里直接设：点**换个路径**，填可执行文件的完整路径。装到别处的情况走这里。

## 授权码怎么走

1. 浏览器提交到本机 `POST /api/mail-account/secret`；
2. Host 通过子进程 stdin 交给 `mcp-email-server account set-secret <账号> <incoming|outgoing> --password-stdin`；
3. 落到服务自己的账号库，例如 `%USERPROFILE%\.config\mcp-email-server\managed.sqlite3`。

不进命令行参数、不回传浏览器、插件也不留记录。

## 请求信任

每条路由先问宿主自己的门禁——`connection.requestRejection`，新宿主上是 `connection.admit`——于是沿用 DSH 的 Origin 检查与浏览器登录，而不是自己另判一套。宿主两个服务都没有时退回「只认回环」。

写操作再加一层：自定义头 `x-mail-account`（外部页面发不出来，除非过 CORS 预检，而本服务从不放行）、`application/json`、以及浏览器带了 `Origin` 时必须同源。

## 限制

- 只管凭据。收发服务器、端口、TLS、`save_to_sent`、收件人白名单仍在 `mcp-email-server` 的管理界面里改。
- 正在跑的 MCP 服务可能还拿着旧凭据；保存成功但收信仍失败时重启 DSH。页面上的测试直接连邮件服务器，能先确认授权码本身对不对。
- 默认路径是 Windows 的；别的位置请设 `exe` 或 `DSH_MAIL_MCP_EXE`。

## 开发

没有构建步骤，也没有运行时依赖。

```sh
git clone https://github.com/Venpor/dsh-mail-account
cd dsh-mail-account
npm test
```

`index.js` 是 Host 侧（`/api/mail-account` 下的路由），`client.js` 是浏览器侧，负责注册设置项。`tests/smoke.mjs` 用桩对象加载两半，检查路由注册和设置项注册，不需要真的起 DSH。调试时把测试 profile 指向这个检出目录即可。

## 许可证

[MIT](LICENSE)
