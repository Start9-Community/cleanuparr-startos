import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'cleanuparr',
  title: 'Cleanuparr',
  license: 'GPL-3.0',
  packageRepo: 'https://github.com/Start9-Community/cleanuparr-startos',
  upstreamRepo: 'https://github.com/Cleanuparr/Cleanuparr',
  marketingUrl: 'https://cleanuparr.github.io',
  donationUrl: 'https://github.com/sponsors/Cleanuparr',
  description: { short, long },
  volumes: ['config', 'startos', 'keys'],
  images: {
    cleanuparr: {
      source: {
        dockerTag:
          'ghcr.io/cleanuparr/cleanuparr:2.11.5@sha256:0280612b25c544389bd48e9c2ee638f5c64b4ee64d9670c43dc4f83b398c7cb8',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
