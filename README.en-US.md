**English** | [简体中文](README.md)

# dsh-mail-account

One section in DeepSeek Harness Settings for the accounts of [mcp-email-server](https://github.com/Wh1isper/mcp-email-server): see which incoming and outgoing bindings exist, replace a mailbox authorization code, and run an IMAP/SMTP test — without leaving DSH.

## Features

- Lists every account with its incoming/outgoing binding state, so you can see what the MCP server will actually use.
- Replaces an authorization code in place; the code travels over stdin and is never read back.
- Tests the account against the mail server right after saving, so a wrong code fails where you can see it.
- Walks you through installing `mcp-email-server`, or adding a first account, when either is missing.
- Accepts any executable layout — uvx, pipx or a virtualenv — through a path field on the panel.

## Requirements

- DSH `0.3.0-rc.2` or newer, with the host's local web server published (Desktop, or `dsh web`).
- `mcp-email-server` installed, with at least one account added through its own management page.

`mcp-email-server` ships as PyPI packages plus a Linux container image; there is no exe or msi installer. `uvx mcp-email-server@latest ui` runs it without a permanent install, `pipx install mcp-email-server` installs it, and `pip install mcp-email-server` works inside a virtual environment.

## Install

```sh
dsh plugin --profile <your-profile> add github:Venpor/dsh-mail-account
```

Restart DSH, then open **Settings → Mail auth code**.

## Quick start

Prerequisites: DSH `0.3.0-rc.2` or newer with the local web server, and `mcp-email-server` installed with at least one account added (see Requirements).

1. Open **Settings → Mail auth code**. The section lists the accounts the server already holds.
2. Click **Test incoming** next to an account. A working binding answers in place; a failing one shows the server's own error.
3. To change a code, click **Update incoming code**, paste the authorization code from your mail provider's web settings, and confirm. The panel saves it and runs the test for you.

If the service or its accounts are missing, the same section shows the install options and a button that opens the server's management page.

## Configuration

The CLI path is resolved in this order:

1. the plugin row's config, `config: { exe: '...' }`
2. the environment variable `DSH_MAIL_MCP_EXE`
3. a default: `D:\develop\mail-mcp\.venv\Scripts\mcp-email-server.exe` on Windows, `mcp-email-server` elsewhere

The panel sets the first one for you: **Change path**, then type the full path of the executable. That is the expected case when the server lives somewhere other than the default.

## How the authorization code travels

1. The browser posts it to `POST /api/mail-account/secret` on the host's loopback server.
2. The host passes it to `mcp-email-server account set-secret <account> <incoming|outgoing> --password-stdin` through the child's stdin.
3. It lands in the server's own catalog, e.g. `%USERPROFILE%\.config\mcp-email-server\managed.sqlite3`.

It never appears in argv, never comes back in a response, and is not logged by this plugin.

## Request trust

Every route asks the host's own gate first — `connection.requestRejection`, or `connection.admit` on hosts that have it — so the plugin inherits DSH's Origin fence and browser login instead of deciding for itself. A host that publishes neither falls back to loopback-only.

Writes add one more check: a custom `x-mail-account` header (a foreign page cannot send it without a CORS preflight this server never approves), `application/json`, and a same-origin `Origin` when the browser sends one.

## Limits

- Credentials only. Hosts, ports, TLS, `save_to_sent` and recipient allowlists stay in the `mcp-email-server` management UI.
- A running MCP server may keep the old credential in memory; restart DSH if mail still fails after a successful save. The panel's test talks to the mail server directly, so it tells you whether the code itself is right.
- The default path is Windows-specific; set `exe` or `DSH_MAIL_MCP_EXE` on other layouts.

## Development

No build step and no runtime dependencies.

```sh
git clone https://github.com/Venpor/dsh-mail-account
cd dsh-mail-account
npm test
```

`index.js` is the host half (routes under `/api/mail-account`), `client.js` is the browser half that registers the Settings section. `tests/smoke.mjs` loads both with stub objects and checks the routes and the section registration; it needs no DSH process. Point a test profile at the checkout to iterate.

## License

[MIT](LICENSE)