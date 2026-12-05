# 邮箱授权码（dsh-mail-account）

DSH 设置里的一节，管 `mcp-email-server` 的账号：列出账号和收发绑定状态、重填授权码、当场测一次连通性。服务没装或还没账号时，这一节显示安装与添加账号的步骤。

## 这一节能做什么

- 列账号（`account list --json`）：名称、邮箱、收件/发件是否配好、是否停用；
- 更新收件/发件授权码：提交即写入账号库，保存后自动测一次；
- 测试收件/发件：真的去连 `imap.163.com:993` / `smtp.163.com:465`，结果直接显示；
- 引导：服务缺失时给安装命令；没有账号时一键拉起 `mcp-email-server` 自己的管理界面。

## 凭据怎么走

浏览器 → 本机 `POST /api/mail-account/secret`（只监听回环地址）→ 子进程 stdin → `mcp-email-server account set-secret <账号> <角色> --password-stdin` → 服务自己的账号库。

不进 argv、不回传、不进会话记录、不写日志。插件不保存凭据。

## 请求信任

每条路由先过宿主自己的门禁（`connection.requestRejection`，新宿主为 `connection.admit`），沿用 DSH 的 Origin 检查与浏览器登录；宿主没有该服务时退回只认回环。写操作额外要求 `x-mail-account` 请求头、JSON 类型、同源 Origin。

## 配置

`config.exe` → `DSH_MAIL_MCP_EXE` → 平台默认值。第一项可以在面板里点「换个路径」直接写，装到别处的不用去改 YAML。

## 限制

- 只改授权码；服务器地址、端口、TLS、`save_to_sent`、白名单仍在服务自己的管理界面里改。
- 正在跑的 MCP 服务可能缓存旧凭据，必要时重启 DSH；页面上的测试是直连邮件服务器的。
- 依赖 Host 的 `webServer` 服务，没有它插件保持不激活。
- 中英双语，跟随 DSH 语言设置。
