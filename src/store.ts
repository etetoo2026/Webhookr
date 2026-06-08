import Database from "better-sqlite3";
import { v4 as uuid } from "uuid";

export interface WebhookRequest {
  id: string;
  endpointId: string;
  method: string;
  headers: string;
  body: string;
  contentType: string;
  sourceIp: string;
  receivedAt: string;
}

export class RequestStore {
  private db: Database.Database;

  constructor(dbPath = "webhookr.db") {
    this.db = new Database(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS endpoints (
        id TEXT PRIMARY KEY,
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS requests (
        id TEXT PRIMARY KEY,
        endpoint_id TEXT,
        method TEXT,
        headers TEXT,
        body TEXT,
        content_type TEXT,
        source_ip TEXT,
        received_at TEXT DEFAULT (datetime('now'))
      );
    `);
  }

  createEndpoint(): string {
    const id = uuid().replace(/-/g, "").slice(0, 12);
    this.db.prepare("INSERT INTO endpoints (id) VALUES (?)").run(id);
    return id;
  }

  endpointExists(id: string): boolean {
    return !!this.db.prepare("SELECT 1 FROM endpoints WHERE id = ?").get(id);
  }

  saveRequest(req: Omit<WebhookRequest, "id" | "receivedAt">): WebhookRequest {
    const id = uuid();
    this.db.prepare(`
      INSERT INTO requests (id, endpoint_id, method, headers, body, content_type, source_ip)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.endpointId, req.method, req.headers, req.body, req.contentType, req.sourceIp);
    return this.getRequest(id)!;
  }

  getRequest(id: string): WebhookRequest | undefined {
    const row = this.db.prepare("SELECT * FROM requests WHERE id = ?").get(id) as any;
    if (!row) return undefined;
    return { id: row.id, endpointId: row.endpoint_id, method: row.method,
             headers: row.headers, body: row.body, contentType: row.content_type,
             sourceIp: row.source_ip, receivedAt: row.received_at };
  }

  getRequests(endpointId: string, limit = 50): WebhookRequest[] {
    const rows = this.db.prepare(
      "SELECT * FROM requests WHERE endpoint_id = ? ORDER BY received_at DESC LIMIT ?"
    ).all(endpointId, limit) as any[];
    return rows.map(r => ({ id: r.id, endpointId: r.endpoint_id, method: r.method,
      headers: r.headers, body: r.body, contentType: r.content_type,
      sourceIp: r.source_ip, receivedAt: r.received_at }));
  }
}
