/**
 * Client side of dsh-mail-account: one Settings section for the accounts
 * mcp-email-server already holds. A code is posted once and never read back.
 */
window.__ModuleLoader__.load({
  id: 'dsh-mail-account',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useState } = React

    const NS = 'dsh-mail-account'

    const DICT = {
      zh: {
        nav: '邮箱授权码',
        title: '邮箱授权码',
        subtitle: '163 邮箱用「客户端授权码」登录 IMAP / SMTP，不是登录密码。改完点一下测试，能连上才算改对。',
        refresh: '刷新',
        refreshing: '刷新中…',
        reading: '正在读取账号…',
        readFailed: '读取账号失败：{error}',
        testIncoming: '测试收件',
        testOutgoing: '测试发件',
        testing: '测试中…',
        replaceIncoming: '更新收件授权码',
        replaceOutgoing: '更新发件授权码',
        newCodeFor: '给 {account} 填新的{role}授权码',
        codeHint: '16 位，163 网页版生成，只显示一次。',
        placeholder: '粘贴授权码',
        saveAndTest: '保存并测试',
        saving: '保存中…',
        cancel: '取消',
        credentialNote: '授权码只走本机接口写入账号库，不经过对话记录，也不会在这里回显。',
        saved: '{account} 的{role}授权码已写入，正在测试连通性…',
        saveFailed: '写入失败：{error}',
        testOk: '{account} {role}连接正常{detail}',
        testFailed: '{account} {role}测试失败：{error}',
        incoming: '收件',
        outgoing: '发件',
        bound: '已配',
        unbound: '未配',
        disabled: '已停用',
        cli: '命令行：{exe}',
        setupMissingTitle: '这台机器上没找到 mcp-email-server',
        setupMissingBody: '这个面板管的不是邮箱本身，而是 mcp-email-server 里已经配好的账号。先把服务装上：',
        setupEmptyTitle: '服务在，但还没有账号',
        setupEmptyBody: '去它的管理界面里加一个账号，回来点「重新检测」。',
        optUv: 'uv（不安装，临时跑）',
        optPipx: 'pipx（装成一条命令）',
        optPip: 'venv + pip（自己管环境）',
        docs: '官方文档',
        releases: '发布页',
        accountHint: '163 的账号这样填：收件 imap.163.com:993（SSL）、发件 smtp.163.com:465（SSL），用户名是完整邮箱，密码填 16 位授权码。',
        openUi: '启动管理界面',
        openingUi: '启动中…',
        recheck: '重新检测',
        uiStarted: '管理界面已启动，浏览器里应该已经打开。加完账号回来点「重新检测」。',
        uiTimeout: '管理界面 15 秒内没起来，多半是 8765 端口被占用。',
        uiExit: '管理界面启动后立刻退出了：{detail}',
        uiMissing: '启动失败：还是找不到 mcp-email-server。',
        changePath: '换个路径',
        pathPrompt: '装到别处了？把 mcp-email-server 可执行文件的完整路径填进来。',
        pathPlaceholder: 'C:\\...\\mcp-email-server.exe',
        savePath: '用这个路径',
        savingPath: '保存中…',
        pathSaved: '路径已保存，正在重新加载。',
        pathNotFound: '这个路径下没有文件。',
        noEditor: '这个 profile 改不了插件配置，请手动在 cordis.patch.yml 里给 mail-account 那行加 exe。',
      },
      en: {
        nav: 'Mail auth code',
        title: 'Mail auth code',
        subtitle: '163 mail signs in to IMAP / SMTP with a client authorization code, not the login password. After changing it, run a test — only a successful connection proves it works.',
        refresh: 'Refresh',
        refreshing: 'Refreshing…',
        reading: 'Reading accounts…',
        readFailed: 'Could not read accounts: {error}',
        testIncoming: 'Test incoming',
        testOutgoing: 'Test outgoing',
        testing: 'Testing…',
        replaceIncoming: 'Replace incoming code',
        replaceOutgoing: 'Replace outgoing code',
        newCodeFor: 'New {role} authorization code for {account}',
        codeHint: '16 characters, generated in the 163 web settings and shown only once.',
        placeholder: 'Paste the authorization code',
        saveAndTest: 'Save and test',
        saving: 'Saving…',
        cancel: 'Cancel',
        credentialNote: 'The code goes straight to the local account store over a loopback route. It never enters the conversation log and is never echoed here.',
        saved: 'Saved the {role} code for {account}; testing connectivity…',
        saveFailed: 'Could not save: {error}',
        testOk: '{account} {role} connection OK{detail}',
        testFailed: '{account} {role} test failed: {error}',
        incoming: 'incoming',
        outgoing: 'outgoing',
        bound: 'configured',
        unbound: 'not set',
        disabled: 'disabled',
        cli: 'CLI: {exe}',
        setupMissingTitle: 'mcp-email-server was not found on this machine',
        setupMissingBody: 'This panel manages accounts that already exist in mcp-email-server. Install the server first:',
        setupEmptyTitle: 'The server is there, but it has no account yet',
        setupEmptyBody: 'Add one in its management UI, then come back and press Re-check.',
        optUv: 'uv (run it without installing)',
        optPipx: 'pipx (install the command)',
        optPip: 'venv + pip (manage the environment yourself)',
        docs: 'Documentation',
        releases: 'Releases',
        accountHint: 'For a 163 mailbox: incoming imap.163.com:993 (SSL), outgoing smtp.163.com:465 (SSL), full address as the user name, the 16-character authorization code as the password.',
        openUi: 'Open management UI',
        openingUi: 'Opening…',
        recheck: 'Re-check',
        uiStarted: 'Management UI started; your browser should have opened it. Add the account, then press Re-check.',
        uiTimeout: 'The management UI did not come up within 15 seconds; port 8765 is probably taken.',
        uiExit: 'The management UI started and exited immediately: {detail}',
        uiMissing: 'Launch failed: mcp-email-server is still not found.',
        changePath: 'Change path',
        pathPrompt: 'Installed somewhere else? Point at the full path of the mcp-email-server executable.',
        pathPlaceholder: 'C:\\...\\mcp-email-server.exe',
        savePath: 'Use this path',
        savingPath: 'Saving…',
        pathSaved: 'Path saved; reloading.',
        pathNotFound: 'There is no file at that path.',
        noEditor: 'This profile cannot edit plugin configuration. Set exe on the mail-account row in cordis.patch.yml.',
      },
    }

    function interpolate(template, vars) {
      return String(template).replace(/\{(\w+)\}/g, (whole, key) => (vars[key] === undefined ? whole : String(vars[key])))
    }

    const CSS = `
.dm-section{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px}
.dm-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.dm-title{font-size:15px;font-weight:600;line-height:22px}
.dm-sub{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dm-btn{box-sizing:border-box;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:26px;cursor:pointer}
.dm-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dm-btn:disabled{opacity:.5;cursor:default}
.dm-btn-primary{border-color:transparent;background:var(--dsw-alias-brand-primary,#3f7fe0);color:var(--dsw-alias-label-inverse,#fff)}
.dm-card{box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.dm-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dm-name{font-weight:600}
.dm-mail{color:var(--dsw-alias-label-secondary);font-size:12px}
.dm-badge{box-sizing:border-box;height:20px;padding:0 8px;border-radius:10px;font-size:11px;line-height:20px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-caption)}
.dm-badge-on{background:var(--dsw-alias-state-success-tertiary);color:var(--dsw-alias-state-success-primary)}
.dm-form{display:flex;flex-direction:column;gap:8px;padding-top:8px;border-top:1px dashed var(--dsw-alias-border-l1)}
.dm-input{box-sizing:border-box;width:100%;height:30px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px}
.dm-cmd{box-sizing:border-box;display:block;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code,monospace);font-size:12px;line-height:18px;word-break:break-all}
.dm-choices{display:flex;flex-direction:column;gap:8px}
.dm-choice{display:flex;flex-direction:column;gap:3px}
.dm-choice-label{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}
.dm-link{color:var(--dsw-alias-brand-primary,#3f7fe0);font-size:12px;line-height:18px;text-decoration:none}
.dm-link:hover{text-decoration:underline}
.dm-hint{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}
.dm-notice{box-sizing:border-box;padding:8px 12px;border-radius:10px;font-size:12px;line-height:18px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary)}
.dm-notice-ok{background:var(--dsw-alias-state-success-tertiary);color:var(--dsw-alias-state-success-primary)}
.dm-notice-err{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}
.dm-empty{color:var(--dsw-alias-label-secondary);font-size:12px}
`

    function api(path) {
      const relative = String(path).replace(/^\/+/, '')
      return typeof document === 'undefined' ? `/${relative}` : new URL(relative, document.baseURI).pathname
    }

    async function call(path, body) {
      const init = body === undefined
        ? { headers: { 'cache-control': 'no-cache' } }
        : {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'cache-control': 'no-cache', 'x-mail-account': '1' },
            body: JSON.stringify(body),
          }
      const response = await fetch(api(path), init)
      let doc
      try { doc = await response.json() } catch { /* fall through to the status */ }
      if (!doc) throw new Error(`HTTP ${response.status}`)
      if (!response.ok || doc.ok === false) throw new Error(doc.error || `HTTP ${response.status}`)
      return doc
    }

    function Badge({ active, text }) {
      return h('span', { className: `dm-badge${active ? ' dm-badge-on' : ''}` }, text)
    }

    function MailSettings(props) {
      const t = typeof props?.t === 'function' ? props.t : (key) => DICT.zh[key] ?? key
      const tr = (key, vars) => interpolate(t(key), vars || {})
      const roleLabel = (role) => (role === 'incoming' ? t('incoming') : t('outgoing'))

      const [st, setSt] = useState({ loading: true, installed: true, accounts: [], exe: '', error: '' })
      const [draft, setDraft] = useState(null)
      const [secret, setSecret] = useState('')
      const [busy, setBusy] = useState('')
      const [notice, setNotice] = useState(null)
      const [pathDraft, setPathDraft] = useState('')
      const [pathOpen, setPathOpen] = useState(false)

      const load = useCallback(async () => {
        setSt((prev) => ({ ...prev, loading: true, error: '' }))
        try {
          const doc = await call('/api/mail-account/accounts')
          setSt({
            loading: false,
            installed: doc.installed !== false,
            accounts: doc.accounts || [],
            exe: doc.exe || '',
            error: doc.error || '',
          })
        } catch (error) {
          setSt((prev) => ({ ...prev, loading: false, error: String(error.message || error) }))
        }
      }, [])

      useEffect(() => { void load() }, [load])
      useEffect(() => { setPathDraft(st.exe || '') }, [st.exe])

      const runTest = async (account, role) => {
        setBusy(`test:${account}:${role}`)
        setNotice(null)
        try {
          const doc = await call('/api/mail-account/test', { name: account, role })
          const data = doc.result?.data || {}
          const message = typeof data.message === 'string' ? data.message : ''
          setNotice({ kind: 'ok', text: tr('testOk', { account, role: roleLabel(role), detail: message ? `: ${message}` : '' }) })
        } catch (error) {
          setNotice({ kind: 'err', text: tr('testFailed', { account, role: roleLabel(role), error: String(error.message || error) }) })
        } finally {
          setBusy('')
        }
      }

      const submit = async (name, role) => {
        if (secret.trim() === '') return
        setBusy(`save:${name}:${role}`)
        setNotice(null)
        try {
          await call('/api/mail-account/secret', { name, role, secret })
          setSecret('')
          setDraft(null)
          setNotice({ kind: 'ok', text: tr('saved', { account: name, role: roleLabel(role) }) })
          await runTest(name, role)
        } catch (error) {
          setNotice({ kind: 'err', text: tr('saveFailed', { error: String(error.message || error) }) })
        } finally {
          setBusy('')
        }
      }

      const openUi = async () => {
        setBusy('ui')
        setNotice(null)
        try {
          const response = await fetch(api('/api/mail-account/ui'), {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-mail-account': '1' },
            body: '{}',
          })
          const doc = await response.json()
          if (doc.ok) {
            setNotice({ kind: 'ok', text: t('uiStarted') })
          } else if (doc.code === 'not_installed') {
            setSt((prev) => ({ ...prev, installed: false }))
            setNotice({ kind: 'err', text: t('uiMissing') })
          } else if (doc.code === 'ui_timeout') {
            setNotice({ kind: 'err', text: t('uiTimeout') })
          } else {
            setNotice({ kind: 'err', text: tr('uiExit', { detail: doc.detail || '' }) })
          }
        } catch (error) {
          setNotice({ kind: 'err', text: String(error.message || error) })
        } finally {
          setBusy('')
        }
      }

      const savePath = async () => {
        const next = pathDraft.trim()
        if (next === '') return
        setBusy('path')
        setNotice(null)
        try {
          const response = await fetch(api('/api/mail-account/exe'), {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-mail-account': '1' },
            body: JSON.stringify({ exe: next }),
          })
          const doc = await response.json()
          if (doc.ok) {
            setPathOpen(false)
            setNotice({ kind: 'ok', text: t('pathSaved') })
            await new Promise((resolve) => setTimeout(resolve, 800))
            await load()
          } else if (doc.code === 'not_found') {
            setNotice({ kind: 'err', text: t('pathNotFound') })
          } else if (doc.code === 'no_editor') {
            setNotice({ kind: 'err', text: t('noEditor') })
          } else {
            setNotice({ kind: 'err', text: doc.error || 'error' })
          }
        } catch (error) {
          setNotice({ kind: 'err', text: String(error.message || error) })
        } finally {
          setBusy('')
        }
      }

      const pathEditor = h('div', { className: 'dm-form' },
        h('div', { className: 'dm-sub' }, t('pathPrompt')),
        h('div', { className: 'dm-row' },
          h('input', {
            className: 'dm-input',
            spellCheck: false,
            placeholder: t('pathPlaceholder'),
            value: pathDraft,
            onChange: (event) => setPathDraft(event.target.value),
          }),
          h('button', {
            className: 'dm-btn dm-btn-primary',
            disabled: busy !== '' || pathDraft.trim() === '',
            onClick: () => void savePath(),
          }, busy === 'path' ? t('savingPath') : t('savePath')),
        ),
      )

      const noticeClass = notice === null
        ? 'dm-notice'
        : notice.kind === 'ok' ? 'dm-notice dm-notice-ok' : 'dm-notice dm-notice-err'

      const header = h('div', { className: 'dm-head' },
        h('div', null,
          h('div', { className: 'dm-title' }, t('title')),
          h('div', { className: 'dm-sub' }, t('subtitle')),
        ),
        h('button', { className: 'dm-btn', onClick: () => void load(), disabled: st.loading },
          st.loading ? t('refreshing') : t('refresh')),
      )

      const setup = (missing) => h('div', { className: 'dm-card' },
        h('div', { className: 'dm-name' }, missing ? t('setupMissingTitle') : t('setupEmptyTitle')),
        h('div', { className: 'dm-sub' }, missing ? t('setupMissingBody') : t('setupEmptyBody')),
        missing ? h('div', { className: 'dm-choices' },
          h('div', { className: 'dm-choice' },
            h('div', { className: 'dm-choice-label' }, t('optUv')),
            h('code', { className: 'dm-cmd' }, 'uvx mcp-email-server@latest ui'),
          ),
          h('div', { className: 'dm-choice' },
            h('div', { className: 'dm-choice-label' }, t('optPipx')),
            h('code', { className: 'dm-cmd' }, 'pipx install mcp-email-server'),
          ),
          h('div', { className: 'dm-choice' },
            h('div', { className: 'dm-choice-label' }, t('optPip')),
            h('code', { className: 'dm-cmd' }, 'pip install mcp-email-server'),
          ),
        ) : null,
        missing ? h('div', { className: 'dm-row' },
          h('a', {
            className: 'dm-link',
            href: 'https://mcp-email-server.wh1isper.top/getting-started/',
            target: '_blank',
            rel: 'noreferrer',
          }, t('docs')),
          h('a', {
            className: 'dm-link',
            href: 'https://github.com/Wh1isper/mcp-email-server/releases',
            target: '_blank',
            rel: 'noreferrer',
          }, t('releases')),
        ) : null,
        h('div', { className: 'dm-hint' }, t('accountHint')),
        h('div', { className: 'dm-row' },
          h('button', {
            className: 'dm-btn dm-btn-primary',
            disabled: busy !== '',
            onClick: () => void openUi(),
          }, busy === 'ui' ? t('openingUi') : t('openUi')),
          h('button', { className: 'dm-btn', disabled: busy !== '', onClick: () => void load() }, t('recheck')),
          h('button', {
            className: 'dm-btn',
            disabled: busy !== '',
            onClick: () => setPathOpen((open) => !open),
          }, t('changePath')),
        ),
      )

      return h('div', { className: 'dm-section' },
        h('style', null, CSS),
        header,
        notice !== null ? h('div', { className: noticeClass }, notice.text) : null,
        st.error !== '' ? h('div', { className: 'dm-notice dm-notice-err' }, tr('readFailed', { error: st.error })) : null,
        st.loading && st.accounts.length === 0 ? h('div', { className: 'dm-empty' }, t('reading')) : null,
        !st.loading && st.installed === false ? setup(true) : null,
        !st.loading && st.installed !== false && st.accounts.length === 0 && st.error === '' ? setup(false) : null,
        pathOpen ? pathEditor : null,
        st.accounts.map((account) => {
          const incoming = account.incoming_binding === 'ACTIVE'
          const outgoing = account.outgoing_binding === 'ACTIVE' || account.has_outgoing === true
          return h('div', { className: 'dm-card', key: account.name },
            h('div', { className: 'dm-row' },
              h('span', { className: 'dm-name' }, account.name),
              h('span', { className: 'dm-mail' }, account.email_address || ''),
              h(Badge, { active: incoming, text: `${t('incoming')} ${incoming ? t('bound') : t('unbound')}` }),
              h(Badge, { active: outgoing, text: `${t('outgoing')} ${outgoing ? t('bound') : t('unbound')}` }),
              account.enabled === false ? h(Badge, { active: false, text: t('disabled') }) : null,
            ),
            h('div', { className: 'dm-row' },
              h('button', {
                className: 'dm-btn',
                disabled: busy !== '',
                onClick: () => void runTest(account.name, 'incoming'),
              }, busy === `test:${account.name}:incoming` ? t('testing') : t('testIncoming')),
              h('button', {
                className: 'dm-btn',
                disabled: busy !== '',
                onClick: () => void runTest(account.name, 'outgoing'),
              }, busy === `test:${account.name}:outgoing` ? t('testing') : t('testOutgoing')),
              h('button', {
                className: 'dm-btn dm-btn-primary',
                onClick: () => { setDraft({ name: account.name, role: 'incoming' }); setSecret('') },
              }, t('replaceIncoming')),
              h('button', {
                className: 'dm-btn',
                onClick: () => { setDraft({ name: account.name, role: 'outgoing' }); setSecret('') },
              }, t('replaceOutgoing')),
            ),
            draft !== null && draft.name === account.name
              ? h('div', { className: 'dm-form' },
                  h('div', { className: 'dm-sub' }, tr('newCodeFor', { account: account.name, role: roleLabel(draft.role) })),
                  h('input', {
                    className: 'dm-input',
                    type: 'password',
                    autoComplete: 'new-password',
                    spellCheck: false,
                    placeholder: t('placeholder'),
                    value: secret,
                    onChange: (event) => setSecret(event.target.value),
                  }),
                  h('div', { className: 'dm-row' },
                    h('button', {
                      className: 'dm-btn dm-btn-primary',
                      disabled: busy !== '' || secret.trim() === '',
                      onClick: () => void submit(account.name, draft.role),
                    }, busy === `save:${account.name}:${draft.role}` ? t('saving') : t('saveAndTest')),
                    h('button', {
                      className: 'dm-btn',
                      disabled: busy !== '',
                      onClick: () => { setDraft(null); setSecret('') },
                    }, t('cancel')),
                  ),
                  h('div', { className: 'dm-hint' }, t('codeHint')),
                  h('div', { className: 'dm-hint' }, t('credentialNote')),
                )
              : null,
          )
        }),
        st.exe
          ? h('div', { className: 'dm-row' },
              h('div', { className: 'dm-hint' }, tr('cli', { exe: st.exe })),
              h('button', { className: 'dm-btn', onClick: () => setPathOpen((open) => !open) }, t('changePath')),
            )
          : null,
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const locale = ctx.locale ?? (typeof ctx.get === 'function' ? ctx.get('locale') : undefined)
        const canLocalize = locale !== undefined && typeof locale.register === 'function' && typeof locale.bind === 'function'
        let t = (key) => DICT.zh[key] ?? key
        let localized = false
        if (canLocalize) {
          try {
            ctx.effect(() => locale.register(NS, DICT), 'dsh-mail-account: dictionaries')
            const bound = locale.bind(NS)
            if (typeof bound === 'function') {
              t = bound
              localized = true
            }
          } catch {
            t = (key) => DICT.zh[key] ?? key
            localized = false
          }
        }
        const options = { name: 'settings.section', id: 'dsh-mail-account.settings', order: 55 }
        if (localized) {
          options.label = () => t('nav')
          options.locale = NS
          options.inject = () => ({ t })
        } else {
          options.label = DICT.zh.nav
          options.inject = () => ({ t })
        }
        ctx.slots.inject('settings.section', () => ctx.slots.register(options, MailSettings))
      },
    }
  },
})
