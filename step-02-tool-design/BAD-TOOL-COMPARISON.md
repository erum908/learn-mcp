# Bad Tool vs Good Tool Design

| Feature | Bad Design | Good Design |
|---|---|---|
| Tool name | `do_stuff` is vague | `create_note` clearly explains the action |
| Description | Missing | Explains when the tool should be used |
| Input schema | Empty and loose | Zod schema with required fields and limits |
| Validation | No meaningful validation | Checks customer name and note content |
| Output | Generic text | Structured output with a useful summary |
| Error handling | No useful error handling | Returns clear, recoverable errors |

## Why Good Tools Get Called More Often

Good tool names and descriptions help AI models understand which tool matches the user's request. Clear input schemas show exactly what information is required and prevent invalid inputs. Structured outputs and useful error messages make results easier to understand and recover from.

The bad tool `do_stuff` does not explain its purpose or required inputs. A model may not know when to select it or what information to provide. The good tools use specific names, clear descriptions, validated inputs, and structured outputs, making correct tool selection more reliable.
