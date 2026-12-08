## Architecture

- Kohler query copy, customer examples, and historical customer metrics live in `src/config/accounts/kohler.ts`.
- The root route owns the selection shared by the hero and both query sections.
- Preserve the six supplied comparison screenshots byte-for-byte. Label the retailer and search engine for each capture.

## Development

- Use Node 24 and npm 11. Install with `npm ci`.
- Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm run test:deployment`.
