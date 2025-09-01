import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fetch from "node-fetch";
import { z } from "zod";

const TRELLO_KEY = process.env.TRELLO_KEY;
const TRELLO_TOKEN = process.env.TRELLO_TOKEN;
const BASE_URL = "https://api.trello.com/1";

const server = new McpServer({
  name: "Trello MCP",
  version: "1.0.0"
});

server.registerTool("listBoards",
  {
    title: "List Trello Boards",
    description: "Get all boards for the authenticated user",
    inputSchema: {}
  },
  async () => {
    const res = await fetch(`${BASE_URL}/members/me/boards?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}`);
    const boards = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(boards, null, 2) }]
    };
  }
);

server.registerTool("createCard",
  {
    title: "Create Trello Card",
    description: "Create a new card in a Trello list",
    inputSchema: {
      listId: z.string().describe("The ID of the list to create the card in"),
      name: z.string().describe("The name/title of the card")
    }
  },
  async ({ listId, name }) => {
    const res = await fetch(`${BASE_URL}/cards?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}&idList=${listId}&name=${encodeURIComponent(name)}`, {
      method: "POST"
    });
    const card = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(card, null, 2) }]
    };
  }
);
// create tool for adding a comment to a card
server.registerTool("addComment",
  {
    title: "Add Comment to Trello Card",
    description: "Add a comment to a Trello card",
    inputSchema: {
      cardId: z.string().describe("The ID of the card to add the comment to"),
      text: z.string().describe("The text of the comment")
    }
  },
  async ({ cardId, text }) => {
    const res = await fetch(`${BASE_URL}/cards/${cardId}/actions/comments?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}&text=${encodeURIComponent(text)}`, {
      method: "POST"
    });
    const comment = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(comment, null, 2) }]
    };
  }
);
// move a card to a different list
server.registerTool("moveCard",
  {
    title: "Move Trello Card",
    description: "Move a Trello card to a different list",
    inputSchema: {
      cardId: z.string().describe("The ID of the card to move"),
      listId: z.string().describe("The ID of the list to move the card to")
    }
  },
  async ({ cardId, listId }) => {
    const res = await fetch(`${BASE_URL}/cards/${cardId}?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}&idList=${listId}`, {
      method: "PUT"
    });
    const card = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(card, null, 2) }]
    };
  }
);
// delete a card
server.registerTool("deleteCard",
  {
    title: "Delete Trello Card",
    description: "Delete a Trello card",
    inputSchema: {
      cardId: z.string().describe("The ID of the card to delete")
    }
  },
  async ({ cardId }) => {
    const res = await fetch(`${BASE_URL}/cards/${cardId}?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}`, {
      method: "DELETE"
    });
    if (res.status === 200) {
      return {
        content: [{ type: "text", text: `Card ${cardId} deleted successfully.` }]
      };
    } else {
      const error = await res.json();
      return {
        content: [{ type: "text", text: `Failed to delete card: ${JSON.stringify(error, null, 2)}` }]
      };
    }
  }
);
// add label to a card
server.registerTool("addLabel",
  {
    title: "Add Label to Trello Card",
    description: "Add a label to a Trello card",
    inputSchema: {
      cardId: z.string().describe("The ID of the card to add the label to"),
      color: z.string().describe("The color of the label (e.g., green, yellow, orange, red, purple, blue, sky, lime, black, or null for no color)"),
      name: z.string().optional().describe("The name of the label")
    }
  },
  async ({ cardId, color, name }) => {
    const res = await fetch(`${BASE_URL}/cards/${cardId}/labels?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}&color=${color}${name ? `&name=${encodeURIComponent(name)}` : ""}`, {
      method: "POST"
    });
    const label = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(label, null, 2) }]
    };
  }
);
const transport = new StdioServerTransport();
await server.connect(transport);
