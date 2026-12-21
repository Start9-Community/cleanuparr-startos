<p align="center">
  <img src="icon.svg" alt="Cleanuparr logo" width="21%" />
</p>

# Cleanuparr on StartOS

> Unless this document describes a difference, upstream behavior applies. See the Documentation section of [instructions.md](instructions.md) for upstream guides.

[Cleanuparr](https://github.com/Cleanuparr/Cleanuparr) monitors download queues and applies cleanup rules through media manager and download client APIs.

## Table of Contents

This reference covers the package’s runtime, persistent state and troubleshooting.

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

The upstream `ghcr.io/cleanuparr/cleanuparr` image runs in `cleanuparr-sub` on x86_64 and aarch64. Its entrypoint prepares the configuration directory and drops privileges to UID and GID 1000 before launching Cleanuparr.

## Volume and Data Layout

The application mounts `config` read-write at `/config`. It holds the SQLite files `cleanuparr.db`, `users.db` and `events.db`, their journals, `jwt-key.bin`, data protection keys and logs.

The package keeps private settings in `startos`. Each enabled local connection mounts the other service’s `public` volume read-only under `keys/<service>` in the package runtime. The web app has access only to its own configuration.

## File Models

The package mirrors the account setup state in `startos/store.json` as `adminConfigured` for the action label and reset warning. It refreshes this field from the application database at initialization and before startup. Editing the field cannot bypass setup.

Each connection action merges an enabled flag and a random loopback token into `startos/store.json`. A missing entry leaves that connection off. The action reuses the token on subsequent runs. Editing the token by hand breaks the match with the app database. Unknown fields survive a merge.

Cleanuparr owns its databases. Each launch sets UTC and the web port, clears the image’s competing HTTP port defaults, and adds the current StartOS root CA to the container’s ephemeral certificate bundle.

## Dependencies

Radarr, Sonarr and qBittorrent are optional. Enabling a local connection registers a running dependency with a primary health check. Each connection follows the service’s bridge address and reads its current `public/api-key`. Manually configured connections are independent of StartOS actions.

## Network Access and Interfaces

The `ui` interface (type `ui`) serves the dashboard, API and live updates over HTTP on internal port 11011. Cleanuparr initiates connections to the configured clients and media managers.

Each enabled connection listens only on loopback. The local ports are 7878 for Radarr and 8989 for Sonarr, plus 8080 for qBittorrent. The listener authenticates the app’s token and forwards API calls to the selected service using its key. StartOS exports no additional interfaces for these connections.

## Installation and First-Run Flow

The package checks the application database before startup. On first setup it runs a temporary web server bound to loopback, calls the upstream registration endpoint and verifies the account after shutdown. Only a completed account permits normal startup. Existing accounts survive upgrades and restores.

## Actions

**Set Admin Password** generates a random 32-character password while the service is stopped. It creates `admin` on a fresh install and returns the username and a masked, copyable password. Save the result immediately. The package keeps no plaintext copy. StartOS development builds can log the action result, so use those builds only for testing.

Once configured, the same action appears as **Reset Admin Password**. It asks for confirmation before replacing the password, keeps the actual username and signs out current sessions. It replaces the local bcrypt hash and clears failed attempts, lockout and refresh tokens. Removing the JWT signing key forces Cleanuparr to create a new one on startup. API keys, two-factor authentication and external login settings survive.

The connection actions require a running app with a configured account. They test the destination and use a temporary container to register a local entry. Repeating an action preserves edits to a matching entry and recreates a deleted entry. A conflicting name, address or token requires review in the app.

Switching access on or off restarts the service. Switching it off stops the local listener and retains the database entry. Reconnecting can resume existing automation. The action returns no credentials.

The helper reads the administrator key from `users.db` and uses Cleanuparr’s API to create disabled entries. It checks the stored token when the API masks a key.

## Tasks

A missing or incomplete local account raises a critical **Set Admin Password** task. It blocks startup until the account is ready and returns if a restored database lacks the account. An interrupted registration keeps the original username when setup resumes.

## Health Checks

The web check requests `/health/ready` and requires a successful HTTP response. Allow 60 seconds for startup and database migrations. For persistent failures, check the service log for errors opening the SQLite files or binding the web port. This check does not test download clients.

Each enabled connection checks the media manager’s system status or qBittorrent’s speed limit mode through the local listener. A failure can indicate a stopped dependency, an unavailable bridge address or a missing or invalid API key. Check the destination’s health and rerun the action after it recovers.

## Backups and Restore

StartOS stops the service and backs up both `config` and `startos`. Restoring brings back the account, settings and event history. The backup includes loopback tokens and any credentials entered manually. The `keys` mount points are excluded. Restored local connections need the corresponding services running on the restore host. Changes made to other services are outside this backup.

## Limitations and Differences

Download access is API-only.

1. Cleanuparr cannot inspect the download client’s filesystem.
2. It can still request destructive operations through a connected client’s API.

## Quick Reference for AI Consumers

These identifiers map StartOS resources to the running service.

```yaml
package_id: cleanuparr
image: ghcr.io/cleanuparr/cleanuparr
architectures: [x86_64, aarch64]
subcontainers: [cleanuparr-sub]
volumes:
  config: /config
  startos: null # package only
  keys: null # read-only dependency mounts in the package runtime
file_models: [startos/store.json]
startos_managed_env_vars: [PORT, TZ, HTTP_PORTS, ASPNETCORE_HTTP_PORTS]
dependencies: [radarr, sonarr, qbittorrent]
interfaces:
  ui: { type: ui, port: 11011 }
actions:
  [set-admin-password, connect-radarr, connect-sonarr, connect-qbittorrent]
tasks: [{ action: set-admin-password, severity: critical }]
health_checks: [cleanuparr, radarr, sonarr, qbittorrent]
```
