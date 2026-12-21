import { T, utils } from '@start9labs/start-sdk'
import { hash } from 'bcryptjs'
import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'
import { uiPort } from '../utils'

// Only inspect account state or reset an existing account, while stopped.
// Rotate the JWT signing key before committing so old access tokens cannot
// survive a successful reset. Upstream creates the replacement on startup.
const query = String.raw`
import json, os, sqlite3, sys
path = "/config/users.db"
try:
    os.stat(path)
except FileNotFoundError:
    sys.exit(10)
digest = json.load(sys.stdin)
db = sqlite3.connect("file:" + path + ("?mode=rw" if digest else "?mode=ro"), uri=True)
with db:
    if digest:
        db.execute("BEGIN IMMEDIATE")
    rows = db.execute("SELECT id, setup_completed, username FROM users").fetchall()
    if not rows:
        sys.exit(10)
    if len(rows) != 1:
        sys.exit(12)
    user, complete, username = rows[0]
    if digest:
        db.execute("""UPDATE users SET password_hash=?, failed_login_attempts=0,
            lockout_end=NULL, setup_completed=1,
            updated_at=strftime('%Y-%m-%d %H:%M:%f+00:00','now') WHERE id=?""", (digest,user))
        db.execute("DELETE FROM refresh_tokens WHERE user_id=?", (user,))
        try:
            os.unlink("/config/jwt-key.bin")
        except FileNotFoundError:
            pass
    elif not complete:
        sys.exit(11)
print(json.dumps(username))
`

const config = sdk.Mounts.of().mountVolume({
  volume: sdk.volumes.config,
  subpath: null,
  mountpoint: '/config',
  readonly: false,
})

async function account(effects: T.Effects, digest: string | null = null) {
  return sdk.SubContainer.withTemp(
    effects,
    { imageId: 'cleanuparr' },
    config,
    'account-db',
    async (sub) => {
      const { exitCode, stdout } = await sub.exec(['python3', '-c', query], {
        user: 'ubuntu',
        input: JSON.stringify(digest),
      })
      if (exitCode === 0) {
        const username: unknown = JSON.parse(stdout.toString())
        if (typeof username === 'string' && username)
          return { state: 'ready' as const, username }
      }
      if (exitCode === 10) return { state: 'missing' as const }
      if (exitCode === 11) return { state: 'incomplete' as const }
      throw new Error(i18n('Could not verify the local administrator account.'))
    },
  )
}

const origin = 'http://127.0.0.1:' + uiPort

// Only the temporary listener can reach first-run registration. Never start
// the normal web interface until the database confirms a completed account.
async function register(
  username: string,
  password: string,
  signal: AbortSignal,
) {
  const send = (path: string, body: object) =>
    fetch(origin + '/api/auth/setup/' + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      redirect: 'error',
      body: JSON.stringify(body),
      signal,
    })
  const created = await send('account', { username, password })
  if (created.status !== 201) return false
  return (await send('complete', {})).ok
}

async function bootstrap(
  effects: T.Effects,
  username: string,
  password: string,
) {
  const app = sdk.SubContainer.of(
    effects,
    { imageId: 'cleanuparr' },
    config,
    'account-setup',
  )

  let success = false
  await sdk.Daemons.of(effects)
    .addDaemon('cleanuparr', {
      subcontainer: app,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          PORT: String(uiPort),
          TZ: 'Etc/UTC',
          BIND_ADDRESS: '127.0.0.1',
          HTTP_PORTS: '',
          ASPNETCORE_HTTP_PORTS: '',
        },
      },
      ready: {
        display: i18n('Set Admin Password'),
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(effects, origin + '/health/ready', {
            signal,
            accept: (r) => r.ok,
          }),
      },
      requires: [],
    })
    .addOneshot('register', {
      subcontainer: null,
      requires: ['cleanuparr'],
      exec: {
        fn: async (_, signal) => {
          success = await register(
            username,
            password,
            AbortSignal.any([signal, AbortSignal.timeout(15000)]),
          ).catch(() => false)
          return null
        },
      },
    })
    .runUntilSuccess(90000)
  if (!success || (await account(effects)).state !== 'ready')
    throw new Error(
      i18n('Could not create the account. Check the service logs.'),
    )
}

// The label follows the database check. Never put the username, password
// or hash in the package store, or use the label to gate normal startup.
async function updateLabel(effects: T.Effects, configured: boolean) {
  if ((await storeJson.read((s) => s.adminConfigured).once()) !== configured)
    await storeJson.merge(effects, { adminConfigured: configured })
}

export const setAdminPassword = sdk.Action.withoutInput(
  'set-admin-password',
  async ({ effects }) => {
    const configured = await storeJson
      .read((s) => s.adminConfigured)
      .const(effects)
    const warnings = []
    if (configured)
      warnings.push(
        i18n(
          'This replaces the current password and signs out existing sessions. The username and API keys stay unchanged.',
        ),
      )
    // StartOS development builds trace the entire RPC response, even when
    // the password field is masked in the UI.
    if (process.env.STARTOS_ENVIRONMENT?.split('-').includes('dev'))
      warnings.push(
        i18n(
          'This development build logs generated passwords. Use only for testing.',
        ),
      )
    return {
      name: configured
        ? i18n('Reset Admin Password')
        : i18n('Set Admin Password'),
      description: i18n(
        'Generate a random password for the local administrator.',
      ),
      warning: warnings.join(' ') || null,
      group: null,
      visibility: 'enabled',
      allowedStatuses: 'only-stopped',
    }
  },
  async ({ effects }) => {
    const current = await account(effects)
    const password = utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })
    let username = 'admin'
    if (current.state === 'missing') {
      await bootstrap(effects, username, password)
    } else {
      if (
        current.state === 'ready' &&
        !(await storeJson.read((s) => s.adminConfigured).once())
      ) {
        // The database changed since the form was offered. Require a new
        // invocation with the reset warning before replacing a password.
        await updateLabel(effects, true)
        throw new Error(
          i18n(
            'An account already exists. Run Reset Admin Password to continue.',
          ),
        )
      }
      const updated = await account(effects, await hash(password, 12))
      if (updated.state !== 'ready')
        throw new Error(
          i18n('Could not verify the local administrator account.'),
        )
      username = updated.username
    }
    await updateLabel(effects, true)
    return {
      version: '1',
      title: i18n('Login Credentials'),
      message: i18n(
        'Save these credentials now. Start the service and sign in.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: username,
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)

export async function checkAccount(effects: T.Effects) {
  const ready = (await account(effects)).state === 'ready'
  await updateLabel(effects, ready)
  if (ready) {
    await sdk.action.clearTask(effects, 'cleanuparr:set-admin-password')
  } else {
    await sdk.action.createOwnTask(effects, setAdminPassword, 'critical', {
      reason: i18n('Set the admin password before starting the service.'),
    })
  }
  return ready
}
