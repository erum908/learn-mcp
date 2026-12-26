import { McpServer } from "@modelcontextprotocol/server";

export function registerBadTool(server: McpServer) {
  server.registerTool(
    "do_stuff",
    {
      inputSchema: {},
    },
    async (args: any) => {
      return {
        content: [
          {
            type: "text" as const,
            text: `Done: ${JSON.stringify(args)}`,
          },
        ],
      };
    },
  );
}
