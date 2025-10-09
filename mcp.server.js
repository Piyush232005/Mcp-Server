import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";


// Create an MCP server
const server = new McpServer({
  name: "demo-server",
  version: "1.0.0",
});

// Add an addition tool
server.registerTool("addTwoNumbers",
  {
    title:"Add Two Numbers",
    description:"Adds two numbers together",
    inputSchema: {
      a: z.number().describe("the first numner"), 
      b: z.number().describe("the second number")
    },
  },
  async ({a, b}) => {
    return {
      content : [{type: "text" ,text: String(a + b)}]
    }  
  }
);



//Start receving message on stdin and sending response on stdout
const transport = new StdioServerTransport();
await server.connect(transport);
