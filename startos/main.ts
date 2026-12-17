import { connectionDaemon } from './connections'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { uiPort } from './utils'
import { checkAccount } from './actions/account'

export const main = sdk.setupMain(async ({ effects }) => {
  if (!(await checkAccount(effects)))
    throw new Error(i18n('Set the admin password before starting the service.'))
  const app = sdk.SubContainer.of(
    effects,
    { imageId: 'cleanuparr' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.config,
      subpath: null,
      mountpoint: '/config',
      readonly: false,
    }),
    'cleanuparr-sub',
  )
  await app.writeFile(
    '/etc/ssl/certs/ca-certificates.crt',
    `\n${await sdk.getRootCa(effects)}\n`,
    { flag: 'a' },
  )
  const radarr = await connectionDaemon(effects, 'radarr')
  const sonarr = await connectionDaemon(effects, 'sonarr')
  const qbittorrent = await connectionDaemon(effects, 'qbittorrent')
  return sdk.Daemons.of(effects)
    .addDaemon('radarr', () => radarr)
    .addDaemon('sonarr', () => sonarr)
    .addDaemon('qbittorrent', () => qbittorrent)
    .addDaemon('cleanuparr', {
      subcontainer: app,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          PORT: String(uiPort),
          TZ: 'Etc/UTC',
          // Kestrel binds PORT itself. Clear the image's competing defaults.
          HTTP_PORTS: '',
          ASPNETCORE_HTTP_PORTS: '',
        },
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 60000,
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://127.0.0.1:${uiPort}/health/ready`,
            {
              signal,
              accept: (r) => r.ok,
              successMessage: i18n('The web interface is ready'),
              errorMessage: i18n('The web interface is not ready'),
            },
          ),
      },
      requires: [],
    })
})
