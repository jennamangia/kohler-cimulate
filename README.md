# Kohler × Cimulate

An executive microsite comparing Kohler’s captured search results with actual Agentic Commerce Search results from SharkNinja and Cuisinart. It also retains customer examples from West Marine, PacSun, and Ann Taylor.

## Develop locally

Use Node 24 and npm 11.

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:deployment
```

The last check exercises the built server and static assets locally.

The microsite is based on the American Girl template at commit `59a3121915e94a05b973d21532e49d2ab51f1c79`. See [screenshot provenance](docs/screenshots.md) for asset sources.
