import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { RoonExtension } from "roon-kit";

// Roon state
let zones: Map<string, any> = new Map();

// Initialize Roon extension using roon-kit
const extension = new RoonExtension({
  description: {
    extension_id: "com.example.mcp-roon",
    display_name: "MCP Roon Controller",
    display_version: "1.0.0",
    publisher: "Jonathan Ruckert",
    email: "github.pushover482@simplelogin.com",
    website: "https://github.com/jruckert/roon-mcp-server",
  },
  RoonApiBrowse: "not_required",
  RoonApiImage: "not_required",
  RoonApiTransport: "required",
  subscribe_outputs: true,
  subscribe_zones: true,
  log_level: "none",
});

// Handle zone subscriptions
extension.on("subscribe_zones", (_core, _response, body) => {
  const zoneList = body.zones ?? body.zones_added ?? [];
  zoneList.forEach((zone: any) => zones.set(zone.zone_id, zone));

  if (body.zones_changed) {
    body.zones_changed.forEach((zone: any) => zones.set(zone.zone_id, zone));
  }
  if (body.zones_removed) {
    body.zones_removed.forEach((z: any) => zones.delete(z.zone_id));
  }
});

extension.on("core_paired", () => {
  console.error("Roon core paired");
});

extension.on("core_unpaired", () => {
  zones.clear();
  console.error("Roon core unpaired");
});

// Start Roon discovery
extension.start_discovery();
extension.set_status("MCP server running");

// Create MCP server
const server = new McpServer({
  name: "roon-controller",
  version: "1.0.0",
});

// Helper to get Roon core
async function getCore() {
  const core = await extension.get_core();
  if (!core) {
    throw new Error("Roon is not connected. Please approve the extension in Roon Settings → Extensions.");
  }
  return core;
}

// Tool: List all zones
server.registerTool(
  "list_zones",
  { description: "List all available Roon zones" },
  async () => {
    await getCore();
    const zoneList = Array.from(zones.values()).map((z) => ({
      zone_id: z.zone_id,
      display_name: z.display_name,
      state: z.state,
      now_playing: z.now_playing
        ? {
            title: z.now_playing.three_line?.line1,
            artist: z.now_playing.three_line?.line2,
            album: z.now_playing.three_line?.line3,
          }
        : null,
      outputs: z.outputs?.map((o: any) => ({
        output_id: o.output_id,
        display_name: o.display_name,
        volume: o.volume,
      })),
    }));
    return { content: [{ type: "text", text: JSON.stringify(zoneList, null, 2) }] };
  }
);

// Tool: Play/Pause
server.registerTool(
  "play_pause",
  {
    description: "Toggle play/pause on a zone",
    inputSchema: { zone_id: z.string().describe("The zone ID to control") },
  },
  async ({ zone_id }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      const zone = zones.get(zone_id);
      if (!zone) {
        reject(new Error(`Zone with id ${zone_id} not found`));
        return;
      }
      try {
        core.services.RoonApiTransport.control(zone, "playpause");
        resolve({ content: [{ type: "text", text: `Toggled play/pause on zone ${zone_id}` }] });
      } catch (err) {
        reject(new Error(String(err)));
      }
    });
  }
);

// Tool: Play
server.registerTool(
  "play",
  {
    description: "Start playback on a zone",
    inputSchema: { zone_id: z.string().describe("The zone ID to control") },
  },
  async ({ zone_id }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      const zone = zones.get(zone_id);
      if (!zone) {
        reject(new Error(`Zone with id ${zone_id} not found`));
        return;
      }
      try {
        core.services.RoonApiTransport.control(zone, "play");
        resolve({ content: [{ type: "text", text: `Started playback on zone ${zone_id}` }] });
      } catch (err) {
        reject(new Error(String(err)));
      }
    });
  }
);

// Tool: Pause
server.registerTool(
  "pause",
  {
    description: "Pause playback on a zone",
    inputSchema: { zone_id: z.string().describe("The zone ID to control") },
  },
  async ({ zone_id }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      const zone = zones.get(zone_id);
      if (!zone) {
        reject(new Error(`Zone with id ${zone_id} not found`));
        return;
      }
      try {
        core.services.RoonApiTransport.control(zone, "pause");
        resolve({ content: [{ type: "text", text: `Paused playback on zone ${zone_id}` }] });
      } catch (err) {
        reject(new Error(String(err)));
      }
    });
  }
);

// Tool: Next track
server.registerTool(
  "next_track",
  {
    description: "Skip to next track",
    inputSchema: { zone_id: z.string().describe("The zone ID to control") },
  },
  async ({ zone_id }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      const zone = zones.get(zone_id);
      if (!zone) {
        reject(new Error(`Zone with id ${zone_id} not found`));
        return;
      }
      core.services.RoonApiTransport.control(zone, "next");
      resolve({ content: [{ type: "text", text: `Skipped to next track on zone ${zone_id}` }] });
    });
  }
);

// Tool: Previous track
server.registerTool(
  "previous_track",
  {
    description: "Go to previous track",
    inputSchema: { zone_id: z.string().describe("The zone ID to control") },
  },
  async ({ zone_id }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      const zone = zones.get(zone_id);
      if (!zone) {
        reject(new Error(`Zone with id ${zone_id} not found`));
        return;
      }
      core.services.RoonApiTransport.control(zone, "previous");
      resolve({ content: [{ type: "text", text: `Went to previous track on zone ${zone_id}` }] });
    });
  }
);

// Tool: Set volume
server.registerTool(
  "set_volume",
  {
    description: "Set volume on an output",
    inputSchema: {
      output_id: z.string().describe("The output ID to control"),
      volume: z.number().describe("Volume level (interpretation depends on output)"),
    },
  },
  async ({ output_id, volume }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      try {
        // Find the Output object by output_id
        let outputObj: any | undefined;
        for (const zone of zones.values()) {
          outputObj = zone.outputs?.find((o: any) => o.output_id === output_id);
          if (outputObj) break;
        }
        if (!outputObj) {
          reject(new Error(`Output with id ${output_id} not found`));
          return;
        }
        core.services.RoonApiTransport.change_volume(outputObj, "absolute", volume);
        resolve({ content: [{ type: "text", text: `Set volume to ${volume} on output ${output_id}` }] });
      } catch (err) {
        reject(new Error(String(err)));
      }
    });
  }
);

// Tool: Stop playback
server.registerTool(
  "stop",
  {
    description: "Stop playback on a zone",
    inputSchema: { zone_id: z.string().describe("The zone ID to stop") },
  },
  async ({ zone_id }) => {
    const core = await getCore();
    return new Promise((resolve, reject) => {
      const zone = zones.get(zone_id);
      if (!zone) {
        reject(new Error(`Zone with id ${zone_id} not found`));
        return;
      }
      core.services.RoonApiTransport.control(zone, "stop");
      resolve({ content: [{ type: "text", text: `Stopped playback on zone ${zone_id}` }] });
    });
  }
);

// Tool: Get now playing
server.registerTool(
  "now_playing",
  {
    description: "Get what's currently playing on a zone",
    inputSchema: { zone_id: z.string().describe("The zone ID to query") },
  },
  async ({ zone_id }) => {
    await getCore();
    const zone = zones.get(zone_id);
    if (!zone) throw new Error(`Zone ${zone_id} not found`);

    const np = zone.now_playing;
    const result = np
      ? {
          state: zone.state,
          title: np.three_line?.line1,
          artist: np.three_line?.line2,
          album: np.three_line?.line3,
          length: np.length,
          seek_position: zone.seek_position,
        }
      : { state: zone.state, message: "Nothing playing" };

    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }
);

// Start the MCP server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Roon MCP server running");
}

await main();