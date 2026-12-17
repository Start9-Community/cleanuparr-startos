import { sdk } from './sdk'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'

export const dependencies = sdk.Dependencies.of()
  .addDependency(
    sdk.Dependency.optional('radarr', {
      description: i18n('Provides access to the download queue.'),
      metadata: {
        title: 'Radarr',
        icon: 'https://raw.githubusercontent.com/Start9Labs/radarr-startos/5a5a2294d853379513a57398bd1add611916356a/icon.svg',
      },
      versionRange: '>=7.0.3.10918:4',
      kind: 'running',
      healthChecks: ['primary'],
      enabled: async ({ effects }) =>
        (await storeJson.read((s) => s.radarr?.enabled).const(effects)) ??
        false,
    }),
  )
  .addDependency(
    sdk.Dependency.optional('sonarr', {
      description: i18n('Provides access to the download queue.'),
      metadata: {
        title: 'Sonarr',
        icon: 'https://raw.githubusercontent.com/Start9Labs/sonarr-startos/9a9308de22525ca7068db7eec5316c589f25c4f8/icon.svg',
      },
      versionRange: '>=4.0.20.3014:16',
      kind: 'running',
      healthChecks: ['primary'],
      enabled: async ({ effects }) =>
        (await storeJson.read((s) => s.sonarr?.enabled).const(effects)) ??
        false,
    }),
  )
  .addDependency(
    sdk.Dependency.optional('qbittorrent', {
      description: i18n('Provides download client access.'),
      metadata: {
        title: 'qBittorrent',
        icon: 'https://raw.githubusercontent.com/Start9Labs/qbittorrent-startos/04b352b5c56fe9d2fd30c99b53d01e7bb764b615/icon.svg',
      },
      versionRange: '>=5.3.1:2',
      kind: 'running',
      healthChecks: ['primary'],
      enabled: async ({ effects }) =>
        (await storeJson.read((s) => s.qbittorrent?.enabled).const(effects)) ??
        false,
    }),
  )
