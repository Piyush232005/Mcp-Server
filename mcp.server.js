import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransposrt } from "@modelcontextprotocol/sdk/server/stdio.js";  
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { z } from "zod";
``;
// Create an MCP server
const server = new McpServer({
  name: "demo-server",
  version: "1.0.0",
});

// Add an addition tool
server.registerTool(
  "addTwoNumbers",
  {
    title: "Add Two Numbers",
    description: "Adds two numbers together",
    inputSchema: z.object({
      a: z.number().description("The first number"),
      b: z.number().description("The second number")
    }),
  },
  async ({ a, b }) => {
    return {
      content: [{ type: "text", text: String(a + b) }],
    };
  }
);



//Start receving message on stdin and sending response on stdout
const transport = new StdioServerTransposrt();
await server.connect(transport);

// Set up Express and HTTP transport
// const app = express();
// app.use(express.json());

// app.post('/mcp', async (req, res) => {
//     // Create a new transport for each request to prevent request ID collisions
//     const transport = new StreamableHTTPServerTransport({
//         sessionIdGenerator: undefined,
//         enableJsonResponse: true
//     });

//     res.on('close', () => {
//         transport.close();
//     });

//     await server.connect(transport);
//     await transport.handleRequest(req, res, req.body);
// });

// const port = parseInt(process.env.PORT || '3000');
// app.listen(port, () => {
//     console.log(`Demo MCP Server running on http://localhost:${port}/mcp`);
// }).on('error', error => {
//     console.error('Server error:', error);
//     process.exit(1);
// });
