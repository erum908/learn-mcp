https://learn-mcp-step-01.erum-mcp.workers.dev/mcp

# Step 01 — Hello World

**Live MCP Server URL:**
https://learn-mcp-step-01.erum-mcp.workers.dev/mcp

## Project Overview

This project implements a minimal remote MCP server using TypeScript and Cloudflare Workers.

The server uses:
- MCP SDK v2 (`@modelcontextprotocol/server`)
- Cloudflare stateless MCP handler (`agents/mcp/server`)
- Zod for input validation
- Streamable HTTP transport

## Available Tools

### 1. greet

- Input: `name` (required string)
- Purpose: Returns a friendly greeting.
- Example response: `Hello, Erum! Welcome to Learn MCP.`

### 2. get_time

- Input: `timezone` (optional IANA timezone)
- Default timezone: UTC
- Purpose: Returns the current time for the requested timezone.
- Tested timezone: `Asia/Karachi`

## Run Locally

Open the project directory:

```bash
cd /workspaces/learn-mcp/step-01-hello-world
```

Install dependencies:

```bash
npm install
```

Generate Cloudflare types and check TypeScript:

```bash
npm run typecheck
```

Start the local development server:

```bash
npm run dev
```

The local MCP endpoint is:

```text
http://localhost:8787/mcp
```

## Test with MCP Inspector

Start MCP Inspector in another terminal:

```bash
npx @modelcontextprotocol/inspector
```

Open the Inspector URL shown in the terminal.

Select **Streamable HTTP** as the transport and enter the server URL.

For local testing:

```text
http://localhost:8787/mcp
```

For remote testing:

```text
https://learn-mcp-step-01.erum-mcp.workers.dev/mcp
```

Connect and open the Tools tab.

Both tools were successfully tested:

- `greet` — successfully returned a greeting.
- `get_time` — successfully returned the time using `Asia/Karachi`.

## Deploy to Cloudflare

Authenticate with Cloudflare:

```bash
npx wrangler login
```

Check authentication:

```bash
npx wrangler whoami
```

Deploy the Worker:

```bash
npx wrangler deploy
```

Deployed Worker:

```text
learn-mcp-step-01
```

Live MCP endpoint:

```text
https://learn-mcp-step-01.erum-mcp.workers.dev/mcp
```

## Claude and ChatGPT Integration

The remote MCP endpoint is deployed and tested successfully using MCP Inspector.

- Claude integration: Successfully connected and tested.
- Both `greet` and `get_time` tools worked successfully in Claude.
- ChatGPT integration: Not completed because custom MCP connections are not available on the Free plan.

Screenshots required for submission:

- `claude.png` — Successfully added.
- `chatgpt.png` — Not available due to Free plan limitation.

## Submission Checklist

- [x] Project scaffold created in `step-01-hello-world/`.
- [x] TypeScript type checking completed successfully.
- [x] MCP server implemented with `greet` and `get_time`.
- [x] Local MCP Inspector testing completed.
- [x] Cloudflare authentication verified.
- [x] Worker deployed successfully.
- [x] Remote MCP Inspector connection verified.
- [x] Claude integration tested successfully.
- [ ] ChatGPT integration tested (Free plan limitation).
- [x] `claude.png` screenshot added.
- [ ] `chatgpt.png` screenshot added (Free plan limitation).
- [ ] Changes committed and pushed to the fork.
- [ ] `step-01-done` tag created and pushed.
- [ ] Submission form completed.
- [ ] Changes committed and pushed to the fork.
- [ ] `step-01-done` tag created and pushed.
- [ ] Submission form completed.

## Reflection

Maine TypeScript aur Cloudflare Workers se apna pehla remote MCP server banana aur deploy karna seekha.
Sab se mushkil kaam Codespaces setup aur server connection tha, lekin MCP Inspector se testing karke maine isay solve kiya.
Ab main aglay steps mein MCP servers aur AI assistants ke darmiyan integration aur advanced tools banana seekhna chahti hoon.