import { env, SELF } from "cloudflare:test";
import { describe, it, expect } from "vitest";

const protocolMeta = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {},
};

async function callTool(
  name: string,
  args: Record<string, unknown> = {},
  id = 1,
) {
  return SELF.fetch("https://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "MCP-Protocol-Version": "2026-07-28",
      "Mcp-Method": "tools/call",
      "Mcp-Name": name,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        _meta: protocolMeta,
        name,
        arguments: args,
      },
    }),
  });
}

async function listTools() {
  return SELF.fetch("https://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "MCP-Protocol-Version": "2026-07-28",
      "Mcp-Method": "tools/list",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: { _meta: protocolMeta },
    }),
  });
}

describe("Step 02 MCP tools", () => {
  it("rejects GET requests to the MCP endpoint", async () => {
    const response = await SELF.fetch("https://example.com/mcp");
    expect(response.status).toBe(405);
  });

  it("lists all four customer note tools", async () => {
    const response = await listTools();
    const body = await response.json() as {
      result: { tools: Array<{ name: string }> };
    };

    expect(response.status).toBe(200);
    expect(body.result.tools.map((tool) => tool.name)).toEqual([
      "list_notes",
      "get_note",
      "create_note",
      "delete_note",
    ]);
  });

  it("creates, lists, retrieves, and deletes a customer note", async () => {
    const customer = `Test Customer ${crypto.randomUUID()}`;

    const createResponse = await callTool(
      "create_note",
      {
        customer,
        content: "Testing the Step 02 MCP server.",
      },
      2,
    );
    const created = await createResponse.json() as {
      result: { structuredContent: { note: { id: string } } };
    };

    expect(createResponse.status).toBe(200);
    const noteId = created.result.structuredContent.note.id;
    expect(noteId).toBeTruthy();

    const listResponse = await callTool("list_notes", {}, 3);
    const listed = await listResponse.json() as {
      result: { structuredContent: { notes: Array<{ id: string }> } };
    };

    expect(listed.result.structuredContent.notes.some(
      (note) => note.id === noteId,
    )).toBe(true);

    const getResponse = await callTool(
      "get_note",
      { note_id: noteId },
      4,
    );
    const retrieved = await getResponse.json() as {
      result: { structuredContent: { note: { id: string; customer: string } } };
    };

    expect(retrieved.result.structuredContent.note.id).toBe(noteId);
    expect(retrieved.result.structuredContent.note.customer).toBe(customer);

    const deleteResponse = await callTool(
      "delete_note",
      { note_id: noteId },
      5,
    );
    const deleted = await deleteResponse.json() as {
      result: { structuredContent: { deleted: boolean } };
    };

    expect(deleted.result.structuredContent.deleted).toBe(true);

    const finalListResponse = await callTool("list_notes", {}, 6);
    const finalList = await finalListResponse.json() as {
      result: { structuredContent: { notes: Array<{ id: string }> } };
    };

    expect(finalList.result.structuredContent.notes.some(
      (note) => note.id === noteId,
    )).toBe(false);
  });

  it("returns a recoverable error for a missing note", async () => {
    const response = await callTool(
      "get_note",
      { note_id: "477c9ce9-7d5c-429f-a00b-ab6e5ce249b1" },
      7,
    );
    const body = await response.json() as {
      result: { isError?: boolean };
    };

    expect(response.status).toBe(200);
    expect(body.result.isError).toBe(true);
  });
});
