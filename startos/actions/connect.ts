import { FileHelper, T, utils } from '@start9labs/start-sdk'
import type { manifest as radarrManifest } from 'radarr-startos/startos/manifest'
import type { manifest as sonarrManifest } from 'sonarr-startos/startos/manifest'
import type { manifest as qbittorrentManifest } from 'qbittorrent-startos/startos/manifest'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { address, services, Service, testConnection } from '../connections'
import { uiPort } from '../utils'

// Use Cleanuparr's own API to validate and create disabled entries. The
// administrator key stays inside this short-lived container.
const configure = String.raw`
import json, sqlite3, sys, urllib.request
args = json.load(sys.stdin)
service, name, url, token = (args[k] for k in ("id", "name", "url", "token"))
users = sqlite3.connect("file:/config/users.db?mode=ro", uri=True)
user = users.execute("SELECT api_key FROM users WHERE setup_completed=1").fetchone()
if not user:
    sys.exit(10)

def api(path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d/api/configuration/" % args["port"] + path,
        data=json.dumps(body).encode() if body else None,
        headers={"X-Api-Key":user[0], "Content-Type":"application/json"})
    with urllib.request.urlopen(req, timeout=10) as result:
        return json.load(result)

client = service == "qbittorrent"
path = "download_client" if client else service
entries = api(path)["clients" if client else "instances"]
for entry in entries:
    target = (entry["host" if client else "url"] or "").rstrip("/")
    if target == url:
        db = sqlite3.connect("file:/config/cleanuparr.db?mode=ro", uri=True)
        table = "download_clients" if client else "arr_instances"
        match = db.execute("SELECT 1 FROM "+table+" WHERE lower(id)=? AND api_key=?", (entry["id"].lower(), token)).fetchone()
        sys.exit(0 if match else 11)
    if entry["name"] == name or target == args["direct"]:
        sys.exit(11)

body = dict(name=name, enabled=False, apiKey=token)
if client:
    api(path, dict(body, typeName="qBittorrent", host=url))
else:
    api(path+"/instances", dict(body, url=url, version=4 if service=="sonarr" else 6))
`

function mounts(id: Service) {
  const base = sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.config,
    subpath: null,
    mountpoint: '/config',
    readonly: true,
  })
  const options = {
    volumeId: 'public',
    subpath: null,
    readonly: true,
    mountpoint: '/mnt/public',
  } as const
  switch (id) {
    case 'radarr':
      return base.mountDependency<typeof radarrManifest>({
        ...options,
        dependencyId: id,
      })
    case 'sonarr':
      return base.mountDependency<typeof sonarrManifest>({
        ...options,
        dependencyId: id,
      })
    case 'qbittorrent':
      return base.mountDependency<typeof qbittorrentManifest>({
        ...options,
        dependencyId: id,
      })
  }
}

async function connect(effects: T.Effects, id: Service, token: string) {
  const target = await address(effects, id).once()
  const published = await sdk
    .getServiceManifest(
      effects,
      id,
      (m) => m?.volumes.includes('public') ?? false,
    )
    .once()
  if (!target || !published)
    throw new Error(
      i18n('Install or update the local service and start it first.'),
    )
  const { title, localPort } = services[id]
  await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'cleanuparr' },
    mounts(id),
    'connect-' + id,
    async (sub) => {
      const key = (
        await FileHelper.string(sub.subpath('/mnt/public/api-key'))
          .read()
          .once()
      )?.trim()
      if (!key || !(await testConnection(id, target, key)))
        throw new Error(i18n('Check the local service and its API key.'))
      const { exitCode } = await sub.exec(['python3', '-c', configure], {
        user: 'ubuntu',
        input: JSON.stringify({
          id,
          name: title + ' (StartOS)',
          url: 'http://127.0.0.1:' + localPort,
          direct: 'http://' + target,
          token,
          port: uiPort,
        }),
      })
      if (exitCode === 10)
        throw new Error(
          i18n('Set the admin password before starting the service.'),
        )
      if (exitCode === 11)
        throw new Error(
          i18n(
            'A conflicting connection already exists. Review it in the web interface.',
          ),
        )
      if (exitCode !== 0)
        throw new Error(
          i18n('Could not save the connection. Check the application logs.'),
        )
    },
  )
}

const names = {
  radarr: i18n('Connect Radarr'),
  sonarr: i18n('Connect Sonarr'),
  qbittorrent: i18n('Connect qBittorrent'),
}
export function connectionAction(id: Service) {
  return sdk.Action.withInput(
    `connect-${id}`,
    {
      name: names[id],
      description: i18n(
        'Test the local connection and add a disabled entry in Cleanuparr.',
      ),
      warning: null,
      group: null,
      visibility: 'enabled',
      allowedStatuses: 'only-running',
    },
    sdk.InputSpec.of({
      enabled: sdk.Value.toggle({
        name: i18n('Enable local connection'),
        description: i18n(
          'Switch off to block access and keep the entry. Changes restart the service.',
        ),
        default: true,
      }),
    }),
    async () => ({
      enabled: (await storeJson.read((s) => s[id]?.enabled).once()) ?? true,
    }),
    async ({ effects, input: { enabled } }) => {
      const current = await storeJson.read((s) => s[id]).once()
      const token =
        current?.token ??
        utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })
      if (enabled) await connect(effects, id, token)
      if (enabled !== current?.enabled)
        await storeJson.merge(effects, { [id]: { enabled, token } })
      return {
        version: '1',
        title: names[id],
        message: enabled
          ? i18n(
              'Connection tested. Review the entry in Cleanuparr before enabling it.',
            )
          : i18n('Local access disabled.'),
        result: null,
      }
    },
  )
}
