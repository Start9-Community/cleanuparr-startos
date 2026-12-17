import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const connection = z
  .looseObject({
    enabled: z.boolean(),
    token: z.string().min(32),
  })
  .nullable()
  .catch(null)

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  z.looseObject({
    adminConfigured: z.boolean().optional(),
    radarr: connection,
    sonarr: connection,
    qbittorrent: connection,
  }),
)
