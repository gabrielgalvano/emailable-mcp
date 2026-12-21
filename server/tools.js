// Emailable MCP tools, shared by the desktop (stdio) and web (HTTP) servers.
// Four tools: verify one email, start a batch, fetch batch results, check credits.
// Needs EMAILABLE_API_KEY in the environment.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const API_BASE = process.env.EMAILABLE_API_BASE || "https://api.emailable.com/v1";
const API_KEY = process.env.EMAILABLE_API_KEY;
// Safety cap so one call can't burn through the team's credits.
const MAX_BATCH = Number(process.env.EMAILABLE_MAX_BATCH || 50);

async function call(method, path, params = {}) {
  if (!API_KEY) {
    throw new Error("EMAILABLE_API_KEY is not set. Add your Emailable API key in the extension settings.");
  }
  const url = new URL(API_BASE + path);
  const init = { method, headers: { Authorization: `Bearer ${API_KEY}` } };
  if (method === "GET") {
    for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v));
  } else {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(params);
  }
  const res = await fetch(url, init);
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  // 249 = Emailable is still verifying; caller should retry shortly.
  if (res.status === 249) return { pending: true, ...body };
  if (!res.ok) {
    const msg = body.message || body.raw || res.statusText;
    const hints = {
      401: "The API key is invalid or missing.",
      402: "Not enough Emailable credits.",
      403: "This key is not allowed to do that.",
      429: "Rate limited by Emailable; wait a moment and retry.",
    };
    throw new Error(`Emailable API ${res.status}: ${msg}${hints[res.status] ? " — " + hints[res.status] : ""}`);
  }
  return body;
}

const ok = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const fail = (err) => ({ content: [{ type: "text", text: String(err.message || err) }], isError: true });

export function createServer() {
  const server = new McpServer({ name: "emailable", version: "1.0.0" });

  server.registerTool(
    "verify_email",
    {
      title: "Verify one email",
      description:
        "Check whether a single email address is deliverable using Emailable. Uses 1 credit (unknown results are refunded by Emailable). " +
        "Returns state (deliverable / undeliverable / risky / unknown), reason, score 0-100, and flags such as accept_all, disposable, role, free, did_you_mean.",
      inputSchema: {
        email: z.string().email().describe("The email address to verify"),
        smtp: z.boolean().optional().describe("Do the SMTP check (default true). false is faster but less accurate."),
        accept_all: z.boolean().optional().describe("Run the extra accept-all (catch-all) check. Slower."),
        timeout: z.number().int().min(2).max(30).optional().describe("Seconds to wait before returning (2-30)."),
      },
      annotations: { readOnlyHint: false, openWorldHint: true },
    },
    async ({ email, smtp, accept_all, timeout }) => {
      try {
        const r = await call("GET", "/verify", { email, smtp, accept_all, timeout });
        if (r.pending) return ok({ email, state: "pending", note: "Emailable is still verifying this address. Call verify_email again in a few seconds; it won't charge twice." });
        const { state, reason, score, accept_all: aa, disposable, role, free, did_you_mean, domain, smtp_provider, mx_record } = r;
        return ok({ email, state, reason, score, accept_all: aa, disposable, role, free, did_you_mean, domain, smtp_provider, mx_record });
      } catch (e) { return fail(e); }
    }
  );

  server.registerTool(
    "verify_batch",
    {
      title: "Start a batch verification",
      description:
        `Start verifying a list of email addresses (max ${MAX_BATCH} per call). Uses 1 credit per address. ` +
        "Returns a batch id; then call get_batch_results with that id. Before calling with many addresses, tell the user how many credits it will use.",
      inputSchema: {
        emails: z.array(z.string()).min(1).describe("Email addresses to verify"),
      },
      annotations: { readOnlyHint: false, openWorldHint: true },
    },
    async ({ emails }) => {
      try {
        const unique = [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))];
        if (unique.length > MAX_BATCH) {
          return fail(new Error(`That's ${unique.length} addresses; the limit is ${MAX_BATCH} per batch (set by EMAILABLE_MAX_BATCH). Split the list.`));
        }
        const r = await call("POST", "/batch", { emails: unique.join(",") });
        return ok({ batch_id: r.id, submitted: unique.length, message: r.message, next: "Call get_batch_results with this batch_id." });
      } catch (e) { return fail(e); }
    }
  );

  server.registerTool(
    "get_batch_results",
    {
      title: "Get batch results",
      description: "Fetch the status or results of a batch started with verify_batch. If still processing, it returns progress; call again later.",
      inputSchema: {
        batch_id: z.string().describe("The batch id from verify_batch"),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ batch_id }) => {
      try {
        const r = await call("GET", "/batch", { id: batch_id });
        if (!r.emails) {
          return ok({ batch_id, status: "processing", processed: r.processed, total: r.total, message: r.message });
        }
        const results = r.emails.map((e) => ({ email: e.email, state: e.state, reason: e.reason, score: e.score, did_you_mean: e.did_you_mean ?? null }));
        return ok({ batch_id, status: "complete", total_counts: r.total_counts, reason_counts: r.reason_counts, results });
      } catch (e) { return fail(e); }
    }
  );

  server.registerTool(
    "get_account",
    {
      title: "Check Emailable credits",
      description: "Show the Emailable account owner and how many verification credits are left. Free.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () => {
      try {
        const r = await call("GET", "/account");
        return ok({ owner_email: r.owner_email, available_credits: r.available_credits });
      } catch (e) { return fail(e); }
    }
  );
  return server;
}
