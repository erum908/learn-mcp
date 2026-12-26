import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const noteSchema = z.object({
  id: z.string().uuid(),
  customer: z.string(),
  content: z.string(),
  createdAt: z.string(),
});

type Note = z.infer<typeof noteSchema>;

function toolError(message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true as const,
  };
}

function createServer(NOTES: KVNamespace) {
  const server = new McpServer({
    name: "learn-mcp-step-02",
    version: "1.0.0",
  });

  server.registerTool(
    "list_notes",
    {
      title: "List customer notes",
      description:
        "List all saved customer notes from the Stockroom. Use this when someone asks to see, review, or find their saved notes.",
      inputSchema: z.object({}),
      outputSchema: z.object({
        notes: z.array(noteSchema),
        count: z.number().int().nonnegative(),
      }),
      annotations: { readOnlyHint: true },
    },
    async () => {
      try {
        const allNotes: Note[] = [];
        let cursor: string | undefined;

        do {
          const page = await NOTES.list({
            prefix: "note:",
            ...(cursor ? { cursor } : {}),
          });

          const results = await Promise.all(
            page.keys.map(async (key) => {
              const value = await NOTES.get(key.name);
              if (!value) return null;

              try {
                return noteSchema.parse(JSON.parse(value));
              } catch {
                return null;
              }
            }),
          );

          allNotes.push(
            ...results.filter((note): note is Note => note !== null),
          );

          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);

        allNotes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

        const result = {
          notes: allNotes,
          count: allNotes.length,
        };

        return {
          structuredContent: result,
          content: [
  {
    type: "text" as const,
    text:
  result.count === 0
    ? "No customer notes are currently saved."
    : `Found ${result.count} customer note(s):\n\n${result.notes
        .map(
          (note, index) =>
            `${index + 1}. ID: ${note.id}\nCustomer: ${note.customer}\nNote: ${note.content}\nCreated: ${note.createdAt}`,
        )
        .join("\n\n")}`,
            },
          ],
        };
      } catch {
        return toolError("Could not list notes. Please try again.");
      }
    },
  );

  server.registerTool(
    "get_note",
    {
      title: "Get a customer note",
      description:
        "Retrieve one saved customer note using its exact note ID.",
      inputSchema: z.object({
        note_id: z.string().uuid().describe("The unique ID of the note."),
      }),
      outputSchema: z.object({
        note: noteSchema,
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ note_id }) => {
      try {
        const value = await NOTES.get(`note:${note_id}`);

        if (!value) {
          return toolError(
            `No note found with ID ${note_id}. Use list_notes to check saved note IDs.`,
          );
        }

        const note = noteSchema.parse(JSON.parse(value));

        return {
          structuredContent: { note },
          content: [
            {
              type: "text" as const,
              text: `Customer: ${note.customer}\nNote: ${note.content}\nCreated: ${note.createdAt}\nNote ID: ${note.id}`,

            },
          ],
        };
      } catch {
        return toolError("Could not retrieve this note. Please try again.");
      }
    },
  );

  server.registerTool(
    "create_note",
    {
      title: "Create a customer note",
      description:
        "Save a new note about a Stockroom customer. Use this when someone asks to record, save, or remember customer information.",
      inputSchema: z.object({
        customer: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .describe("Customer or company name."),
        content: z
          .string()
          .trim()
          .min(1)
          .max(1000)
          .describe("The information to save about the customer."),
      }),
      outputSchema: z.object({
        note: noteSchema,
      }),
    },
    async ({ customer, content }) => {
      try {
        const note: Note = {
          id: crypto.randomUUID(),
          customer,
          content,
          createdAt: new Date().toISOString(),
        };

        await NOTES.put(`note:${note.id}`, JSON.stringify(note));

        return {
          structuredContent: { note },
          content: [
            {
              type: "text" as const,
              text: `Saved a note for ${note.customer}.`,
            },
          ],
        };
      } catch {
        return toolError("Could not save the note. Please try again.");
      }
    },
  );

  server.registerTool(
    "delete_note",
    {
      title: "Delete a customer note",
      description:
        "Permanently delete one saved customer note using its exact note ID. Only use this when the user clearly asks to delete that note.",
      inputSchema: z.object({
        note_id: z.string().uuid().describe("The unique ID of the note."),
      }),
      outputSchema: z.object({
        deleted: z.boolean(),
        note_id: z.string().uuid(),
      }),
      annotations: { destructiveHint: true },
    },
    async ({ note_id }) => {
      try {
        const existing = await NOTES.get(`note:${note_id}`);

        if (!existing) {
          return toolError(
            `No note found with ID ${note_id}. Use list_notes to check saved note IDs.`,
          );
        }

        await NOTES.delete(`note:${note_id}`);

        const result = {
          deleted: true,
          note_id,
        };

        return {
          structuredContent: result,
          content: [
            {
              type: "text" as const,
              text: "The customer note was deleted.",
            },
          ],
        };
      } catch {
        return toolError("Could not delete the note. Please try again.");
      }
    },
  );

  return server;
}

export default {
  fetch(request, env, ctx) {
    const handler = createMcpHandler(() => createServer(env.NOTES), { legacy: "reject" });
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
