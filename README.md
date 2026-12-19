# VidoGrid MCP

Connect an AI assistant to [VidoGrid](https://vidogrid.org/mcp) to generate images and video, narrate a script, compose music, dub clips or edit footage. VidoGrid hosts the Model Context Protocol (MCP) server. This repository contains a setup guide and a zero-dependency command-line tool for configuring clients and checking OAuth discovery.

## Connect

| Setting | Value |
| --- | --- |
| Name | `vidogrid` |
| Server URL | `https://mcp.vidogrid.org/mcp` |
| Transport | Streamable HTTP |
| Authentication | OAuth in your browser |

Open the [setup guide](https://vidogrid.org/mcp) for Claude, ChatGPT, Cursor and other clients. Add the remote server, sign in to VidoGrid and review the permissions. You can revoke access in [Connections](https://vidogrid.org/settings/connections).

For Claude Code, run the following command, then open `/mcp` and select `vidogrid` to authorize.

```sh
claude mcp add --transport http --scope user vidogrid https://mcp.vidogrid.org/mcp
```

For Codex, add the server and complete the browser sign-in.

```sh
codex mcp add vidogrid --url https://mcp.vidogrid.org/mcp
codex mcp login vidogrid
```

For Cursor, merge the following entry into your MCP configuration.

```json
{
  "mcpServers": {
    "vidogrid": {
      "url": "https://mcp.vidogrid.org/mcp"
    }
  }
}
```

## Try a first request

> List the VidoGrid models that can animate an image. Show me the credit estimate for a six-second shot of a paper boat sailing through a city puddle. Wait for my approval before starting.

Setup and price checks are free. Generation uses your [studio credits](https://vidogrid.org/pricing). If a job times out, check recent tasks before submitting it again. Ask your assistant for the download link and save the result before the link expires.

## Tool reference

All tool names start with `vidogrid_`. For example, `vidogrid_list_models` returns the current models and their supported settings.

| Goal | Tool suffixes |
| --- | --- |
| Check credits and model options | `balance`, `list_models` |
| Use files and character references | `upload`, `prepare_media`, `save_character`, `list_characters` |
| Create and edit visuals | `generate_image`, `generate_video`, `upscale`, `edit_video` |
| Work with audio | `voiceover`, `music`, `dub`, `change_voice`, `separate_stems` |
| Find jobs and download results | `list_media`, `get_task` |

For a private reference file, upload it in [Connections](https://vidogrid.org/settings/connections) and provide the upload ID to your assistant. Use media you have permission to share.

## Optional setup CLI

You can connect directly using the URL above. To generate configuration snippets from this repository, run these commands with Node.js 22 or newer.

```sh
node cli.mjs url
node cli.mjs config cursor
node cli.mjs config vscode
node cli.mjs config codex
node cli.mjs check
```

When installed as a package, use `vidogrid` in place of `node cli.mjs`. Merge the output into your existing configuration. The CLI never edits files or stores credentials.

Only `check` makes network requests. It reads the server's unauthenticated HTTP 401 challenge, protected resource metadata and authorization server metadata. The check runs without an account and never invokes a generation tool. A successful check verifies public discovery only. Complete sign-in and list models in your client to test account access.

Run `npm test` to exercise the CLI and discovery checks offline.

## Support and license

[Contact VidoGrid](https://vidogrid.org/contact) or email [support@vidogrid.org](mailto:support@vidogrid.org). Keep tokens, private files and authorization links out of public reports.

The [MIT license](LICENSE) covers this setup CLI and documentation. Use of the hosted service is subject to the [VidoGrid terms](https://vidogrid.org/terms) and [privacy policy](https://vidogrid.org/privacy).
