# Architecture

Cheese's Universe is a pnpm workspace orchestrated by Turborepo. Each application is a standalone Next.js App Router project with its own branding, assets, configuration, and deployment boundary.

## Boundaries

- `apps/portfolio` owns the professional identity and portfolio content.
- `apps/polarcaptain` owns the illustration business and character world.
- `packages/ui` contains minimal reusable visual primitives.
- `packages/utils` contains framework-agnostic helpers.
- Configuration packages centralize shared TypeScript and ESLint defaults.

Applications may consume shared packages, but must not consume another application. This keeps future deployments and ownership boundaries simple.

## Technology choices

- Next.js App Router provides server-first rendering and a path to future full-stack features.
- TypeScript strict mode catches errors early and documents contracts.
- Tailwind CSS keeps app-specific visual themes close to each application's UI.
- pnpm workspaces provide efficient local package linking.
- Turborepo coordinates validation and builds.
- GitHub Actions provides reproducible, secret-free CI validation.

## Development ports

Portfolio uses `3000`, PolarCaptain uses `3001`, and the future Playground port is `3002`.
