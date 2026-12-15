/**
 * Smoke test: load both halves of the plugin with stub host/client objects
 * and assert the routes and the Settings section get registered.
 * Nothing here touches a real DSH process.
 */
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const dir = dirname(dirname(fileURLToPath(import.meta.url)))
const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`)
}

// ---------- host half ----------
const host = await import(pathToFileURL(join(dir, 'index.js')).href)
check('host exports name', host.name === 'mail-account', host.name)
check('host injects webServer', Array.isArray(host.inject) && host.inject.includes('webServer'), JSON.stringify(host.inject))

const routes = []
const hostCtx = {
  effect(fn) { const off = fn(); return typeof off === 'function' ? off : () => {} },
  webServer: { register(route) { routes.push(route); return () => {} } },
  get() { return undefined },
  inject(deps, cb) { cb(hostCtx); return { dispose() {} } },
  logger: { info() {} },
}
host.apply(hostCtx, { exe: 'C:/fake/mcp-email-server.exe' })
check('host registers 5 routes', routes.length === 5, routes.map((r) => r.path).join(', '))
check('route paths', routes.every((r) => r.path.startsWith('/api/mail-account/')), routes.map((r) => r.path).join(', '))
check('all routes are exact', routes.every((r) => r.kind === 'exact'))

// ---------- client half ----------
const factories = []
globalThis.window = { __ModuleLoader__: { load(entry) { factories.push(entry) } } }
const React = {
  createElement: () => null,
  useState: (init) => [init, () => {}],
  useEffect: () => {},
  useCallback: (fn) => fn,
}
globalThis.require = (id) => {
  if (id === 'react') return React
  throw new Error('unexpected require: ' + id)
}
await import(pathToFileURL(join(dir, 'client.js')).href)
check('client registers one factory', factories.length === 1, factories.map((f) => f.id).join(', '))

const plugin = factories[0].factory(globalThis.require)
check('client exposes apply', typeof plugin.apply === 'function')
check('client injects slots and locale',
  Array.isArray(plugin.inject) && plugin.inject.includes('slots') && plugin.inject.includes('locale'),
  JSON.stringify(plugin.inject))

const registered = []
const clientCtx = {
  effect: (fn) => { const off = fn(); return typeof off === 'function' ? off : () => {} },
  locale: {
    register(ns, dict) { this._ns = ns; this._dict = dict; return () => {} },
    bind(ns) { return (key) => (this._dict.zh[key] ?? key) },
  },
  slots: {
    inject(name, cb) { this._inject = name; return cb() },
    register(options, component) { registered.push({ options, component }); return () => {} },
  },
}
plugin.apply(clientCtx)
check('client injects settings.section', clientCtx.slots._inject === 'settings.section', String(clientCtx.slots._inject))
check('client registers one section', registered.length === 1, String(registered.length))
check('section id', registered[0]?.options.id === 'dsh-mail-account.settings', String(registered[0]?.options.id))
check('section label resolves', registered[0]?.options.label() === '邮箱授权码', String(registered[0]?.options.label?.()))
check('section component is a function', typeof registered[0]?.component === 'function')
check('locale dictionary has zh+en', Boolean(clientCtx.locale._dict?.zh && clientCtx.locale._dict?.en))

// ---------- client without locale service (fallback path) ----------
const registered2 = []
const bareCtx = {
  effect: (fn) => { fn(); return () => {} },
  slots: {
    inject(name, cb) { this._inject = name; return cb() },
    register(options, component) { registered2.push({ options, component }); return () => {} },
  },
}
plugin.apply(bareCtx)
check('fallback label is a string', typeof registered2[0]?.options.label === 'string', String(registered2[0]?.options.label))

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length === 0 ? 0 : 1)
