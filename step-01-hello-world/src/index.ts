
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "1.0.0",
  });

  server.registerTool(
    "greet",
    {
      description: "Give a friendly greeting to a person.",
      inputSchema: {
        name: z.string().min(1).describe("Name of the person"),
      },
    },
    async ({ name }) => ({
      content: [
        {
          type: "text",
          text: `Hello, ${name}! Welcome to Learn MCP.`,
        },
      ],
    }),
  );

  server.registerTool(
    "get_time",
    {
      description: "Get the current time in an optional IANA timezone.",
      inputSchema: {
        timezone: z.string().optional().describe("IANA timezone, e.g. Asia/Karachi"),
      },
    },
    async ({ timezone }) => {
      const selectedTimezone = timezone || "UTC";

      try {
        const currentTime = new Intl.DateTimeFormat("en-US", {
          dateStyle: "full",
          timeStyle: "long",
          timeZone: selectedTimezone,
        }).format(new Date());

        return {
          content: [
            {
              type: "text",
              text: `Current time in ${selectedTimezone}: ${currentTime}`,
            },
          ],
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: `Invalid timezone: ${selectedTimezone}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  return server;
}

const handler = createMcpHandler(createServer);

export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
