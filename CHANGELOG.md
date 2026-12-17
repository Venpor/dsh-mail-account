# Changelog

本项目的所有重要变更记录在此。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.1.3] - 2026-12-17

### 变更

- 声明 DSH 最低兼容版本 `0.3.0-rc.2`：`package.json` 增加 `engines.dsh`，中英文 README 的「前提」同步写明；无行为改动。

## [0.1.2] - 2026-12-15

### 新增

- `tests/smoke.mjs` 与 `npm test`：用桩对象加载 Host 与浏览器两半，检查五个路由与设置项注册。
- `.gitignore`：忽略 `node_modules/` 与打包出的 tarball。

### 变更

- README：中文为主文档（`README.md`），英文移到 `README.en-US.md`；两版都加了 `English | 简体中文` 切换行，快速开始补了前置条件。

## [0.1.1] - 2026-12-14

### 变更

- 路由先走宿主自己的请求门禁——`connection.requestRejection`，新宿主上是 `connection.admit`——两个都没有时退回只认回环。

### 修复

- 在延迟解析 `locale` 的宿主上设置页加载失败：客户端模块的 inject 列表只写了 `slots`，却读取 `ctx.locale`，面板报 “cannot get property locale without inject” 后不再渲染。现已声明 `locale`。

## [0.1.0] - 2026-12-02

### 新增

- `mcp-email-server` 账号的设置节：绑定状态总览、原地替换授权码、IMAP/SMTP 测试。
- Host 路由：列出账号、写入授权码、运行测试、拉起服务自己的管理页、把插件指向另一份可执行文件。
- 写操作的门禁：宿主自己的请求检查、自定义头、JSON 内容类型、同源 `Origin`。
