# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- On image updates, check the SQLite key lookups and masked-key handling in `startos/actions/connect.ts` against the pinned release. Exercise Cleanuparr’s own download client test because its API negotiation makes an extra request before the authenticated probe.
