import { FileHelper, T } from '@start9labs/start-sdk'
import { mkdir } from 'node:fs/promises'
import { createServer, request } from 'node:http'
import {
  uiHostId as radarrHost,
  uiPort as radarrPort,
} from 'radarr-startos/startos/utils'
import {
  uiHostId as sonarrHost,
  uiPort as sonarrPort,
} from 'sonarr-startos/startos/utils'
import {
  uiHostId as qbittorrentHost,
  uiPort as qbittorrentPort,
} from 'qbittorrent-startos/startos/utils'
import { sdk } from './sdk'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'

// These ports belong to this service's loopback namespace. The upstream
// addresses come from StartOS and can change without editing the app database.
export const services = {
  radarr: {
    title: 'Radarr',
    hostId: radarrHost,
    internalPort: radarrPort,
    localPort: 7878,
    probe: '/api/v3/system/status',
  },
  sonarr: {
    title: 'Sonarr',
    hostId: sonarrHost,
    internalPort: sonarrPort,
    localPort: 8989,
    probe: '/api/v3/system/status',
  },
  qbittorrent: {
    title: 'qBittorrent',
    hostId: qbittorrentHost,
    internalPort: qbittorrentPort,
    localPort: 8080,
    probe: '/api/v2/transfer/speedLimitsMode',
  },
} as const
export type Service = keyof typeof services

export function address(effects: T.Effects, id: Service) {
  const { hostId, internalPort } = services[id]
  return sdk.host.getBridgeAddress(effects, {
    packageId: id,
    hostId,
    internalPort,
    ssl: false,
  })
}

function auth(id: Service, key: string): Record<string, string> {
  if (id === 'qbittorrent') return { authorization: 'Bearer ' + key }
  return { 'x-api-key': key }
}

export async function testConnection(
  id: Service,
  host: string,
  key: string,
  signal?: AbortSignal,
) {
  const timeout = AbortSignal.timeout(8000)
  try {
    const res = await fetch('http://' + host + services[id].probe, {
      headers: auth(id, key),
      redirect: 'error',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    if (!res.ok) {
      await res.body?.cancel()
      return false
    }
    if (id === 'qbittorrent') return /^[01]$/.test((await res.text()).trim())
    return (await res.json()).appName === services[id].title
  } catch {
    return false
  }
}

const mountedFor = new Map<Service, string>()
async function readKey(effects: T.Effects, id: Service, host: string | null) {
  const published = await sdk
    .getServiceManifest(
      effects,
      id,
      (m) => m?.volumes.includes('public') ?? false,
    )
    .const()
  if (!host || !published) {
    mountedFor.delete(id)
    return null
  }
  const location = sdk.volumes.keys.subpath(id)
  try {
    if (mountedFor.get(id) !== host) {
      await mkdir(location, { recursive: true })
      await sdk.mount(effects, {
        location,
        target: {
          packageId: id,
          volumeId: 'public',
          readonly: true,
          subpath: null,
          idmap: [],
        },
      })
      mountedFor.set(id, host)
    }
    return (
      await FileHelper.string(location + '/api-key')
        .read()
        .const(effects)
    )?.trim()
  } catch {
    mountedFor.delete(id)
    return null
  }
}

// Only the per-install loopback token goes into the application's database.
// Route API requests to one fixed target, with no redirects or forwarded cookies.
function serve(
  id: Service,
  token: string,
  host: string | null,
  key: string | null | undefined,
  signal: AbortSignal,
) {
  const [header, value] = Object.entries(auth(id, token))[0]
  const server = createServer((req, res) => {
    const path = req.url ?? ''
    // Cleanuparr probes the removed legacy endpoint first. A 404 selects
    // the current qBittorrent API, while a 403 aborts the connection.
    if (
      id === 'qbittorrent' &&
      req.method === 'GET' &&
      path === '/version/api' &&
      req.headers[header] === value
    ) {
      res.writeHead(404).end()
      return
    }
    const apiPath = /^\/api(?:\/|\?|$)/
    if (
      req.headers[header] !== value ||
      !apiPath.test(path) ||
      !apiPath.test(new URL(path, 'http://localhost').pathname)
    ) {
      res.writeHead(403).end()
      return
    }
    if (!host || !key) {
      res.writeHead(503).end()
      return
    }
    const headers = auth(id, key)
    for (const name of ['accept', 'content-type', 'content-length']) {
      const h = req.headers[name]
      if (typeof h === 'string') headers[name] = h
    }
    const upstream = request(
      'http://' + host,
      { method: req.method, path, headers },
      (reply) => {
        for (const name of [
          'content-type',
          'content-length',
          'content-encoding',
          'retry-after',
        ]) {
          const h = reply.headers[name]
          if (h !== undefined) res.setHeader(name, h)
        }
        res.writeHead(reply.statusCode ?? 502)
        reply.on('error', () => res.destroy())
        reply.pipe(res)
      },
    )
    upstream.on('error', () => {
      if (!res.headersSent) res.writeHead(502)
      res.end()
    })
    upstream.setTimeout(300000, () => upstream.destroy())
    res.on('close', () => upstream.destroy())
    req.pipe(upstream)
  })
  return new Promise<null>((resolve, reject) => {
    if (signal.aborted) return resolve(null)
    server.once('error', reject)
    server.once('close', () => resolve(null))
    server.listen(services[id].localPort, '127.0.0.1')
    signal.addEventListener(
      'abort',
      () => {
        server.close()
        server.closeAllConnections()
      },
      { once: true },
    )
  })
}

export async function connectionDaemon(effects: T.Effects, id: Service) {
  const token = await storeJson
    .read((s) => (s[id]?.enabled ? s[id].token : null))
    .const(effects)
  if (!token) {
    mountedFor.delete(id)
    return null
  }
  const host = await address(effects, id).const()
  const key = await readKey(effects, id, host)
  const { title, localPort } = services[id]
  return {
    subcontainer: null,
    exec: {
      fn: (_: null, signal: AbortSignal) => serve(id, token, host, key, signal),
    },
    ready: {
      display: title,
      fn: async (signal: AbortSignal) =>
        (await testConnection(id, '127.0.0.1:' + localPort, token, signal))
          ? { result: 'success' as const, message: i18n('Connected') }
          : {
              result: 'failure' as const,
              message: i18n('Check the local service and its API key.'),
            },
    },
    requires: [],
  }
}
