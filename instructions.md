# Cleanuparr

## Documentation

- [General settings](https://cleanuparr.github.io/docs/configuration/general/) ([source](https://github.com/Cleanuparr/Cleanuparr/blob/main/docs/docs/configuration/general/index.mdx)) — dry runs, authentication and status checks
- [Queue cleaner](https://cleanuparr.github.io/docs/configuration/queue-cleaner/) ([source](https://github.com/Cleanuparr/Cleanuparr/blob/main/docs/docs/configuration/queue-cleaner/index.mdx)) — strike limits and removal conditions
- [Download clients](https://cleanuparr.github.io/docs/configuration/download-client/) ([source](https://github.com/Cleanuparr/Cleanuparr/blob/main/docs/docs/configuration/download-client/index.mdx)) — connection settings and authentication

## Getting set up

1. In StartOS, run **Set Admin Password**. Save the username `admin` and the generated password in your password manager. Start Cleanuparr and sign in through **Web Interface**.
2. Turn on **Dry Run** under **Settings → General**. Leave **Disable Auth for Local Addresses** off so requests through the StartOS proxy still require a login.
3. For services on this server, start each one and run **Connect Radarr**, **Connect Sonarr** or **Connect qBittorrent** from Cleanuparr’s **Actions** in StartOS. Leave **Enable local connection** on. Wait for Cleanuparr to restart after each change.
4. Open Cleanuparr and review the new entries marked **(StartOS)**. Test each one and enable the ones you want to use. Keep **Dry Run** on.
5. Configure a cleanup rule and check the dry run entries in the logs. Only turn off **Dry Run** when every proposed removal is safe. A download client can delete files at Cleanuparr’s request.

For a service on another server, add it manually in Cleanuparr with a reachable address and its credentials. Radarr and Sonarr show their API keys under **Settings → General → Security**.

To disconnect a local service, pause any automation that uses it. Run the same action with **Enable local connection** off. This blocks access through that connection and keeps your settings. Turn it back on to reconnect. Leave the address and key of managed entries unchanged.

## Account recovery

If you already have an account, keep using your existing login. To replace a forgotten password, stop the service in StartOS and run **Reset Admin Password** under **Actions**. Save the new password, then start the service and sign in with the same username. This signs out existing sessions and keeps your connections. If you enabled two-factor authentication, you still need your second factor or a recovery code.

## Limitations

Cleanuparr connects through APIs. Leave features that need direct filesystem access disabled, including orphaned file scans and hardlink checks.

For private outbound traffic, route Cleanuparr through a tunnel before fetching remote blocklists or sending notifications. You can turn off **Status Check** in **Settings → General** to stop checking for upstream releases.
