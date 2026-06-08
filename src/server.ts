import Fastify from "fastify";
import { WebSocketServer, WebSocket } from "ws";
import { RequestStore } from "./store";
import http from "http";

const PORT = parseInt(process.env.PORT ?? "4000", 10);
const store = new RequestStore();
const clients = new Map<string, Set<WebSocket>>();

const app = Fastify({ logger: false });

// Create a new webhook endpoint
app.post("/api/endpoints", async (_req, reply) => {
  const id = store.createEndpoint();
  return reply.send({ id, url: `/hook/${id}` });
});

// Get requests for an endpoint
app.get<{ Params: { id: string } }>("/api/endpoints/:id/requests", async (req, reply) => {
  const requests = store.getRequests(req.params.id);
  return reply.send(requests);
});

// Replay a request
app.post<{ Params: { id: string } }>("/api/requests/:id/replay", async (req, reply) => {
  const request = store.getRequest(req.params.id);
  if (!request) return reply.code(404).send({ error: "Not found" });
  notifyClients(request.endpointId, { type: "replay", request });
  return reply.send({ ok: true });
});

// Catch incoming webhooks
app.all<{ Params: { endpointId: string } }>("/hook/:endpointId", async (req, reply) => {
  const { endpointId } = req.params;
  if (!store.endpointExists(endpointId)) return reply.code(404).send({ error: "Unknown endpoint" });

  const saved = store.saveRequest({
    endpointId,
    method: req.method,
    headers: JSON.stringify(req.headers),
    body: typeof req.body === "string" ? req.body : JSON.stringify(req.body ?? ""),
    contentType: (req.headers["content-type"] as string) ?? "",
    sourceIp: req.ip,
  });

  notifyClients(endpointId, { type: "request", request: saved });
  return reply.code(200).send({ ok: true });
});

function notifyClients(endpointId: string, data: unknown) {
  const sockets = clients.get(endpointId);
  if (!sockets) return;
  const msg = JSON.stringify(data);
  for (const ws of sockets) {
    if (ws.readyState === WebSocket.OPEN) ws.send(msg);
  }
}

const server = http.createServer(app.server);
const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", (ws, req) => {
  const endpointId = new URL(req.url ?? "", "http://x").searchParams.get("endpoint") ?? "";
  if (!clients.has(endpointId)) clients.set(endpointId, new Set());
  clients.get(endpointId)!.add(ws);
  ws.on("close", () => clients.get(endpointId)?.delete(ws));
});

app.ready().then(() => {
  server.listen(PORT, () => {
    console.log(`Webhookr running at http://localhost:${PORT}`);
    console.log(`Create endpoint: POST http://localhost:${PORT}/api/endpoints`);
  });
});
