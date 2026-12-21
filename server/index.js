#!/usr/bin/env node
// Emailable MCP server for desktop apps (Claude Desktop, Claude Code, Cursor, VS Code...).
// Runs over stdio. Needs EMAILABLE_API_KEY in the environment
// (the .mcpb installer sets it from the user's input).

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./tools.js";

await createServer().connect(new StdioServerTransport());
