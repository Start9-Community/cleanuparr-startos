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
          'ghcr.io/cleanuparr/cleanuparr:2.11.3@sha256:cdfeff21366be8a1018b90af9e98467f555ace2b738a5a50961546bdf673c1f5',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
