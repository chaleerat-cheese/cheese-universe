# ADR 0001: Use a pnpm and Turborepo monorepo

## Decision

Use pnpm workspaces with Turborepo for Cheese's Universe.

## Context

The project contains multiple related applications and a small set of shared packages, but it is maintained by one developer.

## Rationale

This provides local package linking, shared validation commands, and independent application boundaries without requiring separate repositories or premature platform infrastructure. Business-specific code remains in each app while only clear reuse moves into `packages/`.
