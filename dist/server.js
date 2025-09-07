"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const fs_1 = require("fs");
const server = new mcp_js_1.McpServer({
    name: "test",
    version: '1.0.0',
    capabilities: {
        resources: {},
        tools: {},
        prompts: {}
    }
});
server.tool("create-user", "Create a new user in the database", {
    name: zod_1.z.string(),
    email: zod_1.z.string(),
    address: zod_1.z.string(),
    phone: zod_1.z.string()
}, {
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
                { type: "text", text: `User ${id} created successfully.` }
            ]
        };
    }
    catch {
        return {
            content: [
                { type: "text", text: "Failed to save user" }
            ]
        };
    }
});
async function createUser(user) {
    const users = await import("./data/users.json", {
        with: { type: "json" }
    }).then(m => m.default);
    const id = users.length + 1;
    users.push({ id, ...user });
    await fs_1.promises.writeFile("./src/data/users.json", JSON.stringify(users, null, 2));
    return id;
}
async function main() {
    // grants ability to use mcp server-client. 2 main types: 1. standard i/o (for apps running locally) 2. http streaming (web app/ not same network)
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
}
main();
//# sourceMappingURL=server.js.map