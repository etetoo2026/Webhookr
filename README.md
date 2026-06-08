# Webhookr

> Self-hosted webhook inspector — catch, inspect, and replay HTTP webhooks in real time

## What it does
Spins up a local HTTP server that catches any incoming POST request, stores the headers and body, and displays them in a live web UI. Like `webhook.site` but self-hosted, with replay and filtering. Useful for debugging Stripe, GitHub, Twilio, or any webhook integration.

## Quick Start
```bash
git clone https://github.com/MrHassan2027/Webhookr
cd Webhookr
npm install
npm run dev
# UI at http://localhost:3000 — webhooks arrive at http://localhost:4000/hook/<uuid>
```

## Features
- Unique endpoint URL per session: `/hook/<uuid>`
- Real-time web UI — requests appear instantly (WebSocket push)
- Inspect full request: method, headers, body (JSON/form/raw)
- Replay any captured request with one click
- Filter by content-type, status, source IP
- Export requests as cURL commands

## Tech Stack
| Tool | Why |
|------|-----|
| Node.js + TypeScript | HTTP server |
| `fastify` | Lightweight request handling |
| `ws` | WebSocket for real-time UI push |
| `better-sqlite3` | Persistent request storage |
| React (UI) | Live request list + detail view |
