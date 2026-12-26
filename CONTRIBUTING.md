# Contributing to QuantAI

Thank you for your interest in contributing to QuantAI. Contributions should preserve the project's focus on research and analytics, data integrity, and the existing service boundaries.

## Code of Conduct

Keep all project interactions professional, respectful, and inclusive.

## Development Setup

Prerequisites:

- Node.js `>=24.16.0`
- `pnpm@12.5.1`
- Python 3.12+
- PostgreSQL, with a local database named `quant-ai`
- Infisical CLI for the shared development secrets workflow

```bash
git clone https://github.com/yuvadevlab/quant-ai.git
cd quant-ai
pnpm install
python3 -m venv services/quant-engine/.venv
services/quant-engine/.venv/bin/pip install -e services/quant-engine
infisical login
```

Start services with development secrets:

```bash
pnpm dev:api:infisical
pnpm dev:web:infisical
pnpm dev:engine:infisical
```

For local `.env` configuration, use `.env.example` as a reference and never commit populated environment files or credentials.

## Branches and Changes

Use a descriptive branch name such as `feat/<topic>`, `fix/<topic>`, `chore/<topic>`, or `docs/<topic>`. Keep changes focused and use Conventional Commit messages, for example `fix(pricing): handle zero-day expiry`.

Before submitting a pull request:

1. Describe the user-visible or operational impact and any relevant data or migration changes.
2. Run the checks relevant to the files you changed:

   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```

3. Include or update focused tests for behavior changes.

## Project Invariants

- QuantAI is a research platform; do not add broker-account linking, order execution, deposits, withdrawals, or custody features.
- Keep predictions immutable and preserve their append-only lifecycle history.
- Do not fabricate market prices, Greeks, backtest results, or AI-generated calculations. Preserve explicit market-data freshness states.
- Route AI inference through the DevLab AI Studio Gateway; do not add independent provider-key management.
- Follow the repository rules in [AGENTS.md](AGENTS.md), including centralized UI copy, shared contracts, and modular source files.
- Never commit secrets, private keys, or populated environment files.

## Questions

For contribution questions, contact [yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com).
