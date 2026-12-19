import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { checkDiscovery, endpoint } from './discovery.mjs';

function run(...args) {
  return spawnSync(process.execPath, ['cli.mjs', ...args], {
    cwd: import.meta.dirname, encoding: 'utf8',
  });
}

test('prints the hosted URL and client-specific settings', () => {
  assert.equal(endpoint, 'https://mcp.vidogrid.org/mcp');
  assert.equal(run('url').stdout.trim(), endpoint);
  assert.deepEqual(JSON.parse(run('config', 'cursor').stdout), {
    mcpServers: { vidogrid: { url: endpoint } },
  });
  assert.deepEqual(JSON.parse(run('config', 'vscode').stdout), {
    servers: { vidogrid: { type: 'http', url: endpoint } },
  });
  assert.equal(run('config', 'codex').stdout, `[mcp_servers.vidogrid]\nurl = "${endpoint}"\n`);
});

test('unexpected input produces help without echoing arguments', () => {
  const result = run('check', 'sample-argument');
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.doesNotMatch(result.stderr, /sample-argument/);
  assert.match(result.stderr, /vidogrid check/);
});

const issuer = 'https://mcp.vidogrid.org';
const resourceUrl = issuer + '/.well-known/oauth-protected-resource/mcp';
const authUrl = issuer + '/.well-known/oauth-authorization-server';

function fixture() {
  return new Map([
    [endpoint, new Response('unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': `Bearer resource_metadata="${resourceUrl}", scope="studio"` },
    })],
    [resourceUrl, Response.json({
      resource: endpoint, authorization_servers: [issuer], scopes_supported: ['studio'],
    })],
    [authUrl, Response.json({
      issuer, authorization_endpoint: 'https://vidogrid.org/connect/authorize',
      token_endpoint: issuer + '/oauth/token', grant_types_supported: ['authorization_code'],
      code_challenge_methods_supported: ['S256'],
    })],
  ]);
}

test('only reads the three public endpoints without credentials or redirects', async () => {
  const replies = fixture();
  const calls = [];
  await checkDiscovery(async (url, options) => {
    assert.equal(options.method, 'GET');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers, undefined);
    assert.equal(options.body, undefined);
    assert.ok(options.signal instanceof AbortSignal);
    calls.push(url);
    return replies.get(url);
  });
  assert.deepEqual(calls, [...replies.keys()]);
});

for (const [url, response, expected] of [
  [endpoint, new Response(null, { status: 503 }), /HTTP 503/],
  [endpoint, new Response(null, { status: 401 }), /challenge/],
  [resourceUrl, Response.json({ resource: 'https://example.invalid' }), /protected resource/],
  [authUrl, Response.json({ issuer: 'https://example.invalid' }), /authorization server/],
]) {
  test('rejects invalid discovery responses: ' + expected.source, async () => {
    const replies = fixture().set(url, response);
    await assert.rejects(checkDiscovery(async (address) => replies.get(address)), expected);
  });
}
