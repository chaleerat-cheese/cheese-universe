# Cheese's Universe

Personal creative monorepo for Cheese's professional portfolio, illustration business, experiments, and future products.

## Requirements

- Node.js 22 LTS (Node.js 20.18+ is also supported)
- pnpm 10.12.4

## Local development

```bash
pnpm install
pnpm dev
```

- Portfolio: http://localhost:3000
- PolarCaptain Village: http://localhost:3001
- Playground reserved for the future: `3002`

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Run an app independently with `pnpm --filter @universe/portfolio dev` or `pnpm --filter @universe/polarcaptain dev`.

Each app is independently deployable as a Next.js application. Phase 1 requires no production secrets or external services.

## PolarCaptain Photobooth

Run the MVP locally with `pnpm --filter @universe/polarcaptain dev` or `pnpm dev`, then open http://localhost:3001. Camera access requires `localhost` or HTTPS on a deployed domain.

The frame artwork lives at `apps/polarcaptain/public/frames/christmas-2026.png`. Replace that file with another transparent PNG at `600x1800` pixels; the photo slots and composition logic are configured in `apps/polarcaptain/lib/photobooth-config.ts`.

See [the architecture guide](docs/architecture.md) and [the roadmap](docs/roadmap.md).
