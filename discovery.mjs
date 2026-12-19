const issuer = 'https://mcp.vidogrid.org';
export const endpoint = issuer + '/mcp';
const resourceUrl = issuer + '/.well-known/oauth-protected-resource/mcp';
const authUrl = issuer + '/.well-known/oauth-authorization-server';

function includes(list, value) {
  return Array.isArray(list) && list.includes(value);
}

export async function checkDiscovery(request = fetch) {
  // Only contact these fixed, public endpoints. Never follow URLs from a response.
  async function read(url, expected = 200) {
    const response = await request(url, {
      method: 'GET',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    if (response.status !== expected) {
      throw new Error(`${url} returned HTTP ${response.status}, expected ${expected}`);
    }
    return response;
  }

  const challenge = await read(endpoint, 401);
  await challenge.body?.cancel();
  const header = challenge.headers.get('www-authenticate') ?? '';
  if (!/^Bearer\s/i.test(header) || !header.includes(`resource_metadata="${resourceUrl}"`)) {
    throw new Error('Unexpected authentication challenge at ' + endpoint);
  }

  const resource = await (await read(resourceUrl)).json();
  if (resource?.resource !== endpoint ||
      !includes(resource.authorization_servers, issuer) ||
      !includes(resource.scopes_supported, 'studio')) {
    throw new Error('Unexpected protected resource metadata at ' + resourceUrl);
  }

  const auth = await (await read(authUrl)).json();
  if (auth?.issuer !== issuer ||
      auth.authorization_endpoint !== 'https://vidogrid.org/connect/authorize' ||
      auth.token_endpoint !== issuer + '/oauth/token' ||
      !includes(auth.code_challenge_methods_supported, 'S256') ||
      !includes(auth.grant_types_supported, 'authorization_code')) {
    throw new Error('Unexpected authorization server metadata at ' + authUrl);
  }
}
