import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { GoogleGenAI, Type } from "@google/genai";

const weatherFunctionDeclaration = {
  name: "get_current_temperature",
  description: "Gets the current temperature for a given location.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      location: {
        type: Type.STRING,
        description: "The city name, e.g. San Francisco",
      },
    },
    required: ["location"],
  },
};

const tools = [];


const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY || "",
});

const transport = new StdioClientTransport({
  command: "node",
  args: ["./mcp.server.js"],
});

const client = new Client({
  name: "Example-client",
  version: "1.0.0",
});

await client.connect(transport);

client.listTools().then((response) => {
  response.tools.forEach(tool => {
    tools.push({
      name: tool.name,
      description: tool.description,
      parameters: {
        type: "OBJECT",
        properties: tool.inputSchema.properties,
        required:tool.inputSchema.required || [],
      }
    });
  })

  console.log(tools);
  
});
