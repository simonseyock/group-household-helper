import { defineConfig } from '@hey-api/openapi-ts';

// Generates the typed API client from the committed spec snapshot (see scripts/fetch-openapi.mjs).
export default defineConfig({
  input: './openapi.json',
  output: 'src/api/generated',
  plugins: ['@hey-api/client-fetch'],
});
