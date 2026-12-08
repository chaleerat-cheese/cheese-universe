# Agent instructions

- Keep applications independently buildable and deployable.
- Do not import directly from one application into another.
- Put reusable code in `packages/` only when there is a clear reuse case.
- Keep business-specific logic and branding inside the owning application.
- Prefer Server Components unless client interactivity is necessary.
- Never commit secrets.

Before submitting changes, run `pnpm lint`, `pnpm typecheck`, and `pnpm build`.
