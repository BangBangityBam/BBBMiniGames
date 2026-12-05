# Mini Arcade – regression handover

Client work branch: `mini-arcade-cleanup`. The production branch and live v2.3.79 have not been changed.

## Verified baseline

- Client: `674b2f6f13d1d91ff386c0377f664c253685c5ac`.
- Private server: `3d4c2e09898f1f0cf7508bb20177a35c69a1a8d0` (read-only).
- Phases 1–7 implemented; phase 8 remains open pending a real network integration check.
- Browser workflow: 8/8 scenarios passed ([run 47529212672](https://github.com/BangBangityBam/BBBMiniGames/actions/runs/47529212672)).
- Multiplayer workflow: 80/80 checks passed ([run 47533527041](https://github.com/BangBangityBam/BBBMiniGames/actions/runs/47533527041)).
- Earlier isolated checks using actual client/server sources and simulated dependencies: 120/120 HTTP/lobby checks and 306/306 multi-seat session checks. The new test file preserves those scenarios for repeatable local execution. Those earlier results do not certify a new run of this file.
- Earlier static checks: 22 JavaScript syntax, 30 asset digests, 31 HTML integrity checks, 13 isolated functions. No outstanding code defects reported in these checks.

## Reproduce the additional tests

Use Node.js 22+ and a **separate, clean, authorized private server checkout** at the pinned commit. From the client checkout:

```sh
ARCADE_SERVER_DIR=/absolute/path/to/BBBMiniGames-Server node tests/mini-arcade-server-integration.cjs
ARCADE_SERVER_DIR=/absolute/path/to/BBBMiniGames-Server node tests/mini-arcade-server-integration.cjs --loopback
```

The first command uses the actual server request handler in-process. The second opens a real local HTTP socket on an ephemeral loopback port, while using a logical HTTPS origin for the client adapter. It does not validate production TLS, public routing, latency, or browser CORS. No external requests, production credentials, live player data, server source files or secrets belong in this repository. Do not add a private repository token to public CI; these additional tests are intentionally local.

The tests cover all four games in co-op and versus, lobby creation/invitation, readiness, authentication and input validation, reconnects, and 3/8/16-player state isolation/checkpoint recovery. The scripts fail on the first unsuccessful assertion.

## Remaining release gate

Execute the local loopback integration test in a runtime with access to both repositories. Production TLS/browser/network verification is separate. Earlier direct repository downloads failed due to DNS, so no successful real-network result is claimed. Do not merge or deploy automatically.

