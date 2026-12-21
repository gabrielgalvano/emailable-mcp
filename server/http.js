#!/usr/bin/env node
// Emailable MCP server for web apps (ChatGPT, Grok, Claude.ai custom connectors).
// Serves MCP over Streamable HTTP at /mcp/<secret>. The secret in the path is the only
// thing stopping strangers from spending your credits: keep the URL private.
//
//   EMAILABLE_API_KEY=... node server/http.js
//
// Optional: PORT (default 3000), MCP_SECRET (a random one is made if unset).

import http from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer } from "./tools.js";

const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.MCP_SECRET || randomBytes(18).toString("base64url");
if (SECRET.length < 16) {
  console.error("MCP_SECRET must be at least 16 characters.");
  process.exit(1);
}
if (!process.env.EMAILABLE_API_KEY) {
  console.error("Set EMAILABLE_API_KEY before starting.");
  process.exit(1);
}

const secretOk = (given) => {
  const a = Buffer.from(given || "");
  const b = Buffer.from(SECRET);
  return a.length === b.length && timingSafeEqual(a, b);
};

const readJson = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 1_000_000) reject(new Error("Request too large"));
    });
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : undefined); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });

const send = (res, status, obj) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(obj));
};

http
  .createServer(async (req, res) => {
    const [, first, given] = new URL(req.url, "http://x").pathname.split("/");
    if (first !== "mcp" || !secretOk(given)) return send(res, 404, { error: "Not found" });

    if (req.method !== "POST") {
      // Stateless server: no server-to-client stream, no sessions to close.
      return send(res, 405, { jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed" }, id: null });
    }

    try {
      const body = await readJson(req);
      // A fresh server per request: stateless, so nothing leaks between users.
      const server = createServer();
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      res.on("close", () => { transport.close(); server.close(); });
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch (e) {
      if (!res.headersSent) send(res, 400, { jsonrpc: "2.0", error: { code: -32700, message: String(e.message || e) }, id: null });
    }
  })
  .listen(PORT, () => {
    console.log(`Emailable MCP server running.`);
    console.log(`Local URL:  http://localhost:${PORT}/mcp/${SECRET}`);
    console.log(`Public URL: <your tunnel address>/mcp/${SECRET}`);
    console.log(`Keep this URL private: anyone with it can use your Emailable credits.`);
  });
