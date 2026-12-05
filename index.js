/**
 * Host side of dsh-mail-account.
 *
 * Exposes the mcp-email-server account commands over loopback HTTP so the
 * Settings panel can list accounts, rotate an authorization code and run a
 * connectivity test. The code reaches the CLI through stdin only.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

export const name = 'mail-account'

export const inject = ['webServer']

const PREFIX = '/api/mail-account'
const DEFAULT_EXE = process.platform === 'win32'
  ? 'D:\\develop\\mail-mcp\\.venv\\Scripts\\mcp-email-server.exe'
  : 'mcp-email-server'

function resolveExe(configured) {
  if (typeof configured === 'string' && configured.trim() !== '') return configured.trim()
  const fromEnv = process.env.DSH_MAIL_MCP_EXE
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') return fromEnv.trim()
  return DEFAULT_EXE
}

function runCli(exe, args, input, timeoutMs = 90_000) {
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(exe, args, { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] })
    } catch (error) {
      resolve({ ok: false, missing: true, stdout: '', stderr: messageOf(error) })
      return
    }
    let stdout = ''
    let stderr = ''
    let missing = false
    let settled = false
    const finish = (value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => {
      try { child.kill() } catch { /* already gone */ }
      finish({ ok: false, missing, stdout, stderr: `command timed out after ${Math.round(timeoutMs / 1000)}s` })
    }, timeoutMs)
    child.stdout.on('data', (chunk) => { stdout += chunk })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => {
      if (error?.code === 'ENOENT') missing = true
      finish({ ok: false, missing, stdout, stderr: messageOf(error) })
    })
    child.on('close', (code) => {
      if (stderr.includes('ENOENT')) missing = true
      finish({ ok: code === 0, code, missing, stdout, stderr })
    })
    if (typeof input === 'string') child.stdin.write(input)
    child.stdin.end()
  })
}

/** Keep one management UI at a time; a second launch replaces the first. */
function createUiRunner(exe) {
  let child = null
  const stop = () => {
    if (child !== null && child.exitCode === null) {
      try { child.kill() } catch { /* already gone */ }
    }
    child = null
  }
  const start = () => new Promise((resolve) => {
    stop()
    let proc
    try {
      proc = spawn(exe, ['ui', '--port', '8765'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch (error) {
      resolve({ ok: false, code: 'ui_exit', detail: messageOf(error) })
      return
    }
    child = proc
    let output = ''
    let settled = false
    const finish = (value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => finish({ ok: false, code: 'ui_timeout' }), 15_000)
    const scan = (chunk) => {
      output += chunk
      if (output.includes('listening at')) finish({ ok: true })
    }
    proc.stdout.on('data', scan)
    proc.stderr.on('data', scan)
    proc.on('error', (error) => finish({ ok: false, code: 'ui_exit', detail: messageOf(error) }))
    proc.on('exit', (code) => finish({
      ok: false,
      code: 'ui_exit',
      detail: output.trim().split('\n').slice(-3).join(' ') || `exit ${code}`,
    }))
  })
  return { start, stop }
}

function messageOf(error) {
  if (!error) return 'unknown error'
  if (typeof error === 'string') return error
  return error.message || String(error)
}

function jsonOf(text) {
  const raw = String(text || '').trim()
  if (raw === '') return undefined
  try { return JSON.parse(raw) } catch { /* banner before the document */ }
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start >= 0 && end > start) {
    try { return JSON.parse(raw.slice(start, end + 1)) } catch { /* not JSON */ }
  }
  return undefined
}

function brief(result) {
  const code = typeof result.code === 'number' ? ` (exit ${result.code})` : ''
  const text = String(result.stderr || result.stdout || 'no output').replace(/\s+/g, ' ').trim()
  return `${text.slice(0, 400)}${code}`
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-cache',
  })
  response.end(JSON.stringify(value))
}

function readBody(request, limit = 8192) {
  return new Promise((resolve, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > limit) {
        request.destroy()
        reject(new Error('request body too large'))
      }
    })
    request.on('error', reject)
    request.on('end', () => {
      if (body === '') return resolve({})
      try { resolve(JSON.parse(body)) } catch { reject(new Error('request body is not valid JSON')) }
    })
  })
}

function fromLoopback(request) {
  const address = request.socket?.remoteAddress || ''
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1'
}

/**
 * Reject cross-site writes. A page on a foreign origin cannot satisfy this:
 * the custom header forces a CORS preflight that this server never approves,
 * and a simple form post cannot send application/json.
 */
function guardWrite(request) {
  if (request.headers['x-mail-account'] !== '1') {
    return 'missing x-mail-account header'
  }
  const type = String(request.headers['content-type'] || '').toLowerCase()
  if (!type.startsWith('application/json')) {
    return 'content-type must be application/json'
  }
  const origin = request.headers.origin
  if (typeof origin === 'string') {
    let parsed
    try { parsed = new URL(origin) } catch { return 'cross-origin request rejected' }
    const sameHost = parsed.host !== '' && parsed.host === request.headers.host
    const appScheme = parsed.protocol === 'dsh-app:' || parsed.protocol === 'app:'
    if (!sameHost && !appScheme) return 'cross-origin request rejected'
  }
  return undefined
}

function cleanName(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  return name.length > 0 && name.length <= 128 && !/[\r\n]/.test(name) ? name : undefined
}

function cleanRole(value) {
  return value === 'incoming' || value === 'outgoing' ? value : undefined
}

function absoluteUrl(request) {
  const host = request.headers.host ?? 'localhost'
  const scheme = request.socket?.encrypted === true ? 'https' : 'http'
  try { return new URL(request.url ?? '/', `${scheme}://${host}`).href } catch { return `${scheme}://localhost/` }
}

/**
 * Ask the host's own request gate (Origin fence + browser login) about this
 * request. Returns a rejection status, or undefined when the route may serve
 * it — or when this host publishes no gate at all.
 */
function admissionStatus(ctx, gateCtx, request) {
  const connection = (gateCtx ?? ctx).get?.('connection')
  if (connection === undefined || connection === null) return undefined
  try {
    const reject = connection.requestRejection
    if (typeof reject === 'function') {
      const status = reject.call(connection, request)
      return typeof status === 'number' ? status : undefined
    }
    const admit = connection.admit
    if (typeof admit === 'function') {
      const answer = admit.call(connection, {
        method: request.method ?? 'GET',
        headers: request.headers,
        socket: request.socket,
        url: absoluteUrl(request),
      })
      if (typeof answer?.rejection === 'number') return answer.rejection
      return answer === undefined ? 403 : undefined
    }
  } catch {
    return 403
  }
  return undefined
}

export function apply(ctx, config = {}) {
  const exe = resolveExe(config?.exe)
  const ui = createUiRunner(exe)
  ctx.effect(() => () => ui.stop(), 'dsh-mail-account: management ui')

  // The host's own request gate (Origin fence + browser login), when the host
  // publishes one. Declaring `connection.authentication` is what makes
  // `admit()` legal to call from here.
  let gateCtx
  const gateScope = ctx.inject(['connection', 'connection.authentication'], (loginCtx) => {
    gateCtx = loginCtx
    return () => { if (gateCtx === loginCtx) gateCtx = undefined }
  })
  ctx.effect(() => () => {
    gateCtx = undefined
    void Promise.resolve(gateScope?.dispose?.()).catch(() => {})
  }, 'dsh-mail-account: admission scope')

  const register = (path, handler) => ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: `${PREFIX}${path}`,
    handler: async (request, response) => {
      try {
        const refused = admissionStatus(ctx, gateCtx, request)
        if (refused !== undefined) {
          return sendJson(response, refused, { ok: false, error: 'refused by the host request gate' })
        }
        if (gateCtx === undefined && !fromLoopback(request)) {
          return sendJson(response, 403, { ok: false, error: 'loopback requests only' })
        }
        if (request.method === 'POST') {
          const denied = guardWrite(request)
          if (denied !== undefined) return sendJson(response, 403, { ok: false, error: denied })
        }
        return await handler(request, response)
      } catch (error) {
        return sendJson(response, 500, { ok: false, error: messageOf(error) })
      }
    },
  }))

  register('/accounts', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return sendJson(response, 405, { ok: false, error: 'GET only' })
    }
    const result = await runCli(exe, ['account', 'list', '--json'])
    if (result.missing) {
      return sendJson(response, 200, { ok: true, installed: false, exe })
    }
    const doc = jsonOf(result.stdout)
    if (!result.ok || !doc) {
      return sendJson(response, 200, { ok: true, installed: true, exe, error: brief(result), accounts: [] })
    }
    return sendJson(response, 200, {
      ok: true,
      installed: true,
      exe,
      accounts: doc?.data?.accounts ?? [],
    })
  })

  register('/secret', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const account = cleanName(body.name)
    const role = cleanRole(body.role)
    const secret = typeof body.secret === 'string' ? body.secret.replace(/[\r\n]+/g, '').trim() : ''
    if (account === undefined) return sendJson(response, 400, { ok: false, error: 'invalid account name' })
    if (role === undefined) return sendJson(response, 400, { ok: false, error: 'role must be incoming or outgoing' })
    if (secret.length < 4 || secret.length > 512) return sendJson(response, 400, { ok: false, error: 'implausible secret length' })

    const result = await runCli(exe, ['account', 'set-secret', account, role, '--password-stdin', '--json'], `${secret}\n`)
    const doc = jsonOf(result.stdout)
    if (!result.ok || !doc || doc.ok === false) {
      return sendJson(response, 502, {
        ok: false,
        error: brief({ stderr: result.stderr || doc?.error || '', stdout: result.stdout }),
      })
    }
    return sendJson(response, 200, { ok: true, account, role })
  })

  register('/test', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const account = cleanName(body.name)
    if (account === undefined) return sendJson(response, 400, { ok: false, error: 'invalid account name' })
    const role = cleanRole(body.role)
    const args = ['account', 'test', account]
    if (role !== undefined) args.push(role)
    args.push('--json')

    const result = await runCli(exe, args, undefined, 120_000)
    const doc = jsonOf(result.stdout)
    if (doc) return sendJson(response, 200, { ok: doc.ok !== false, result: doc })
    return sendJson(response, 502, { ok: false, error: brief(result) })
  })

  // Open the server's own management UI, to add an account or change endpoints.
  register('/ui', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const started = await ui.start()
    if (!started.ok && /ENOENT/.test(started.detail || '')) {
      return sendJson(response, 200, { ok: false, code: 'not_installed' })
    }
    return sendJson(response, 200, started)
  })

  // Point the plugin at a different mcp-email-server install.
  register('/exe', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const next = typeof body.exe === 'string' ? body.exe.trim() : undefined
    if (next === undefined) return sendJson(response, 400, { ok: false, error: 'exe must be a string' })
    if (next !== '' && !existsSync(next)) return sendJson(response, 200, { ok: false, code: 'not_found' })

    const editor = typeof ctx.get === 'function' ? ctx.get('configEditor') : undefined
    const entry = ctx.fiber?.entry
    if (!editor || typeof editor.edit !== 'function' || !entry) {
      return sendJson(response, 200, { ok: false, code: 'no_editor', exe })
    }
    await editor.edit(entry, (current) => ({ ...current, exe: next }))
    return sendJson(response, 200, { ok: true, exe: next })
  })
}
