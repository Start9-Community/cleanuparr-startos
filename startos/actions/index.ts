import { sdk } from '../sdk'
import { connectionAction } from './connect'
import { setAdminPassword } from './account'

export const actions = sdk.Actions.of()
  .addAction(setAdminPassword)
  .addAction(connectionAction('radarr'))
  .addAction(connectionAction('sonarr'))
  .addAction(connectionAction('qbittorrent'))
