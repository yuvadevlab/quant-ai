# QuantAI — Repository Engineering Rules

## 1. Strict Commit & Push Policy

- Never run `git commit`, `git push`, or create pull requests without explicit user instruction.
- Do NOT add `@author` tags in source code file headers (git commit metadata carries attribution).

## 2. Canonical Ports

- Web (`apps/web`): `:3003`
- API (`apps/api`): `:4003`
- Quant Engine (`services/quant-engine`): `:8003`

## 3. Ecosystem Reuse

- Authentication: `devlab-portal` RS256 JWKS SSO (`@yuva-devlab/auth-client`, `@yuva-devlab/auth-server`, `devlab-auth` Python).
- AI Inference: `devlab-ai-studio` Gateway (`:8002`) ONLY. Never introduce local `LlmProvider`/`LlmModel` tables or independent provider key management.
- Design System: `@yuva-devlab/tokens` (`quant-ai` theme), `@yuva-devlab/ui`, `@yuva-devlab/agent-ui` with pure platform CSS (`@layer dl-*`).

## 4. Non-Negotiable Code Rules

- Zero hardcoded user-facing strings in components — centralize in `apps/web/src/lib/ui-copy/`.
- Prefer TypeScript `enum`s / `as const` dictionaries over raw string literal unions.
- Centralize route paths, query param keys, HTTP headers, and storage keys in `@quant-ai/shared-types`.
- Keep source files modular (`< 250` lines).
- Personal research platform only — zero broker account linking, order execution, deposits, withdrawals, or custody.
- Every published prediction is immutable with an append-only lifecycle ledger.
- Every market payload reports explicit `DataFreshness` (`LIVE | DELAYED | STALE | UNAVAILABLE`).
- Never fabricate prices, Greeks, backtest results, or AI-generated math.
