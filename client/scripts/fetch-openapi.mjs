// Downloads the server's OpenAPI spec into openapi.json (committed, so the API contract is diffable
// and the client can be generated without a running server).
// Usage: npm run api:fetch            (defaults to the local stack on port 8080)
//        OPENAPI_URL=http://localhost:18080/api/v3/api-docs npm run api:fetch
import { writeFile } from 'node:fs/promises';

const url = process.env.OPENAPI_URL ?? 'http://localhost:8080/api/v3/api-docs';

const response = await fetch(url);
if (!response.ok) {
  console.error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  process.exit(1);
}
const spec = await response.json();

// The generated server URL depends on how the spec was fetched (host and port); the client sets
// its base URL at runtime instead, so drop it to keep the snapshot environment-independent.
delete spec.servers;

await writeFile(new URL('../openapi.json', import.meta.url), JSON.stringify(spec, null, 2) + '\n');
console.log(`Wrote openapi.json from ${url}`);
