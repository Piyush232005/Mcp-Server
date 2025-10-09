import { config } from "dotenv";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { GoogleGenAI } from "@google/genai"; // Removed unused 'Type' import

// Load environment variables (like GOOGLE_API_KEY) from .env file
config();

// Array to hold the function declarations retrieved from the Model Context Protocol server
const tools = [];

// Initialize the Google GenAI client
const ai = new GoogleGenAI({
    // It's good practice to provide a fallback, but GOOGLE_API_KEY should be set in .env
    apiKey: process.env.GOOGLE_API_KEY || "", 
});

// Configure the transport to connect to the MCP server running locally via stdio
const transport = new StdioClientTransport({
    command: "node",
    args: ["./mcp.server.js"], // Assumes your server file is named mcp.server.js
});

// Initialize the MCP client
const client = new Client({
    name: "Example-client",
    version: "1.0.0",
});

// Connect the client to the transport (which starts the server process)
await client.connect(transport);

// Use .then() to ensure this runs after the connection is established
client.listTools().then(async (response) => {
    // 1. Process tools from the MCP server into the format required by the Google GenAI SDK
    response.tools.forEach(tool => {
        tools.push({
            name: tool.name,
            description: tool.description,
            parameters: {
                // Ensure the OpenAPI type is "OBJECT" for the main schema
                type: "OBJECT", 
                properties: tool.inputSchema.properties,
                required: tool.inputSchema.required || [],
            }
        });
    });

    // 2. Call the Gemini API with the prompt and the configured tools
    try {
        const aiResponse = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            // 👈 FIX 1: Must be 'contents' (plural) for the prompt
            contents: "add 5 and 10", 
            config: {
                tools: [{
                    // 👈 FIX 2: Must be 'functionDeclarations' (plural) to pass the tools array
                    functionDeclarations: tools,
                }],
            },
        });

        // 3. Output the response (which should contain a function call for "add")
        console.log("AI Response: ", JSON.stringify(aiResponse.candidates[0].content, null, 2));
    
    } catch (error) {
        console.error("An error occurred during generateContent:", error.message);
    }
});