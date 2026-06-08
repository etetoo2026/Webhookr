# Webhookr

> Self-hosted webhook inspector — catch, inspect, and replay HTTP webhooks in real time

## What it does
Spins up a local (or self-hosted) HTTP server that catches any incoming POST request, stores the headers and body, and displays them in a live web UI. Like `webhook.site` but self-hosted, with replay and filtering. Useful for debugging Stripe, GitHub, Twilio, or any webhook integration.

## Quick Start
```bash
npx webhookr               # start on port 4000
# or install globally:
npm install -g webhookr
webhookr --port 4000

# Expose to internet via tunnel:
webhookr --tunnel          # uses localtunnel automatically
# → https://random-name.loca.lt/hook/your-endpoint-id
```

## Features
- Unique endpoint URL per session: `/hook/<uuid>`
- Real-time web UI — requests appear instantly (WebSocket push)
- Inspect full request: method, headers, body (JSON/form/raw)
- Replay any captured request with one click
- Filter by content-type, status, source IP
- Export requests as cURL commands
- Persistent storage (SQLite) across restarts
- `--tunnel` flag auto-creates a public URL via `localtunnel`

## Tech Stack
| Tool | Why |
|------|-----|
| Node.js + TypeScript | HTTP server |
| `fastify` | Lightweight request handling |
| `ws` | WebSocket for real-time UI push |
| `better-sqlite3` | Persistent request storage |
| React (UI) | Live request list + detail view |
