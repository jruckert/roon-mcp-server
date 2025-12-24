# Roon MCP Server

A Model Context Protocol (MCP) server that enables AI assistants like Claude to control your Roon music system. Search your library, control playback, adjust volume, and browse your music collection through natural language.

## Features

- **Playback Control** — Play, pause, stop, skip tracks across any Roon zone
- **Volume Control** — Adjust volume on individual outputs
- **Library Search** — Search for artists, albums, tracks, playlists, and more
- **Library Browsing** — Navigate through your music collection by category
- **Multi-Zone Support** — Control any zone in your Roon setup
- **Now Playing** — See what's currently playing in any zone

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Roon](https://roonlabs.com/) Core running on your network
- [Claude Desktop](https://claude.ai/download) or another MCP-compatible client

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jruckert/roon-mcp-server.git
   cd roon-mcp-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

4. **Authorize the extension in Roon**
   
   Run the server once manually to trigger the authorization prompt:
   ```bash
   npm start
   ```
   
   Then open Roon and go to **Settings → Extensions** and click **Enable** next to "MCP Roon Controller".

## Configuration

### Claude Desktop

Add the following to your Claude Desktop configuration file:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "roon": {
      "command": "node",
      "args": ["/path/to/roon-mcp-server/dist/index.js"]
    }
  }
}
```

Replace `/path/to/roon-mcp-server` with the actual path to your installation.

**Windows path example:**
```json
{
  "mcpServers": {
    "roon": {
      "command": "node",
      "args": ["C:/Users/YourName/projects/roon-mcp-server/dist/index.js"]
    }
  }
}
```

Restart Claude Desktop after updating the configuration.

## Usage

Once configured, you can control Roon through natural language in Claude:

- "Play some music in the Office"
- "Search for Pink Floyd"
- "Play The Dark Side of the Moon in the living room"
- "Skip to the next track"
- "Set volume to 40"
- "What's playing right now?"
- "Pause the music"
- "Show me my playlists"

## Available Tools

### Playback Control

| Tool | Description |
|------|-------------|
| `list_zones` | List all available Roon zones and their current state |
| `play` | Start playback on a zone |
| `pause` | Pause playback on a zone |
| `play_pause` | Toggle play/pause on a zone |
| `stop` | Stop playback on a zone |
| `next_track` | Skip to next track |
| `previous_track` | Go to previous track |
| `now_playing` | Get details about what's currently playing |

### Volume Control

| Tool | Description |
|------|-------------|
| `set_volume` | Set absolute volume level on an output |

### Library Search & Browse

| Tool | Description |
|------|-------------|
| `search` | Search the library for artists, albums, tracks, etc. |
| `browse` | Drill into a search result to see contents |
| `play_item` | Play or queue an item from search/browse results |
| `browse_library` | Browse root library categories |
| `browse_category` | Browse within a library category with pagination |

## Project Structure

```
roon-mcp-server/
├── src/
│   └── index.ts        # Main server implementation
├── dist/               # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run directly (for testing)
npm start

# Build and run
npm run dev
```

## Troubleshooting

### "Roon is not connected" error

1. Make sure your Roon Core is running
2. Check that you've enabled the extension in Roon Settings → Extensions
3. Ensure the server and Roon Core are on the same network

### Extension not appearing in Roon

1. Run `npm start` manually and check for errors
2. Verify your firewall isn't blocking UDP broadcast (used for Roon discovery)

### Claude Desktop not seeing the tools

1. Verify your `claude_desktop_config.json` syntax is valid JSON
2. Check the path to `dist/index.js` is correct
3. Restart Claude Desktop completely

### Search or browse not working

Make sure you've authorized the extension with browse permissions. You may need to disable and re-enable the extension in Roon Settings → Extensions.

## Dependencies

- [@modelcontextprotocol/sdk](https://www.npmjs.com/package/@modelcontextprotocol/sdk) — MCP server SDK
- [roon-kit](https://www.npmjs.com/package/roon-kit) — Modern Roon API wrapper with TypeScript support
- [zod](https://www.npmjs.com/package/zod) — Schema validation

## License

MIT

## Acknowledgments

- [Roon Labs](https://roonlabs.com/) for the Roon API
- [Anthropic](https://anthropic.com/) for the Model Context Protocol
- [roon-kit](https://github.com/Stevenic/roon-kit) by Steve Ickman for the modernized Roon API wrapper