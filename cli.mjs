#!/usr/bin/env node
import { checkDiscovery, endpoint } from './discovery.mjs';

const usage = `VidoGrid MCP setup
  vidogrid url             Print the remote server URL
  vidogrid config cursor   Print Cursor JSON
  vidogrid config vscode   Print VS Code JSON
  vidogrid config codex    Print Codex TOML
  vidogrid check           Verify public OAuth discovery without signing in

https://vidogrid.org/mcp`;

switch (process.argv.slice(2).join(' ')) {
  case '':
  case 'help':
  case '-h':
  case '--help':
    console.log(usage);
    break;
  case 'url':
    console.log(endpoint);
    break;
  case 'config cursor':
    console.log(JSON.stringify({ mcpServers: { vidogrid: { url: endpoint } } }, null, 2));
    break;
  case 'config vscode':
    console.log(JSON.stringify({ servers: { vidogrid: { type: 'http', url: endpoint } } }, null, 2));
    break;
  case 'config codex':
    console.log(`[mcp_servers.vidogrid]\nurl = "${endpoint}"`);
    break;
  case 'check':
    try {
      await checkDiscovery();
      console.log(`OK: OAuth discovery verified for ${endpoint}`);
    } catch (error) {
      console.error(`OAuth discovery failed: ${error.message}`);
      process.exitCode = 1;
    }
    break;
  default:
    console.error(usage);
    process.exitCode = 2;
}
