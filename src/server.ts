import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from "zod";
import { promises as fs } from 'fs';

const server =  new McpServer({
  name: "test",
  version: '1.0.0',
  capabilities: {
    resources: {},
    tools: {},
    prompts: {}
  }
});

server.tool("create-user", "Create a new user in the database", {
  name: z.string(),
  email: z.string(),
  address: z.string(),
  phone: z.string()
}, { // annotations - helps the AI understand the tool a bit more.
  title: "Create User",
  readOnlyHint: false, // tells the AI that this is something that manipulate data
  destructiveHint: false, // since this doesn't delete or destroy any data, this is set to false
  idempotentHint: false, //is this a pure function or not
  openWorldHint: true, // does this interact with something external to it's environment?
}, async (params) => {
  try {
    const id = await createUser(params);
    return {
      content: [
        { type: "text", text: `User ${id} created successfully.`}
      ]
    }

  } catch {
    return {
      content: [
        { type: "text", text: "Failed to save user"}
      ]
    }
  }
});

type User = { name: string, email: string, address: string, phone: string };

async function createUser(user: User) {
  const users = await import("./data/users.json", {
    with: { type: "json" }
  }).then(m => m.default);

  const id = users.length + 1;
  users.push({ id, ...user });

  await fs.writeFile("./src/data/users.json", JSON.stringify(users, null, 2));
  return id;
}

async function main() {
  // grants ability to use mcp server-client. 2 main types: 1. standard i/o (for apps running locally) 2. http streaming (web app/ not same network)
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main()