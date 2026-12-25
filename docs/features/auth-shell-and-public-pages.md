# Identity, Workspace Shell & Public Pages

Covers Portal identity integration, the shared workstation shell, profile preferences, and the five public SEO pages.

## User perspective

### Portal sign-in and workspace entry

- **Entry:** The public homepage links to the workspace at `/dashboard`. The workspace shell can render before a token is present.
- **Portal handoff:** `AuthProvider.signInWithPortal()` redirects to Portal `/login` with `app=quant-ai` and a return URL. Logout clears the known local token/user entries and requests a fresh Portal login with `prompt=login`.
- **Session display:** The sidebar uses the current token-derived name/email when available and otherwise shows the account fallback. Theme and sidebar-collapse preferences are local browser preferences.
- **Important current behavior:** No `/login` route is defined, and the workspace shell does not itself invoke `signInWithPortal()` or gate every route. This is the current integration surface, not a promise of a forced-login flow.

### Profile and preferences (`/settings`)

1. The user reviews the Portal-derived name and email.
2. The user changes light/dark appearance and market defaults (currency, exchange, horizon, instrument).
3. **Save Preferences** stores the values locally and, when a bearer token exists, sends them to the API.
4. **Sign out** clears local session keys and redirects to Portal.

The current page initializes preferences from local storage. The API provides `GET` and `PATCH /api/v1/profile/preferences`; the web page currently calls `PATCH` on save.

### Public pages

| Route            | Purpose                                                                               |
| ---------------- | ------------------------------------------------------------------------------------- |
| `/`              | Product promise, transparency principles, workflow, features, FAQs, and workspace CTA |
| `/features`      | Route-level feature overview                                                          |
| `/options-guide` | Beginner-to-pro explanation of modeled option pricing and Greeks                      |
| `/architecture`  | Public summary of service boundaries                                                  |
| `/about`         | Project purpose and education-only/legal context                                      |

These routes use the public `MarketingShell`, shared theme control, and the `QuantLegalFooter`. `QuantAppShell` returns the public page directly for canonical public routes, so the workstation live-status polling is not mounted on those pages.

## Technical perspective

- **Web files:** `apps/web/src/app/layout.tsx`, `features/shell/QuantAppShell.tsx`, `providers/auth/AuthProvider.tsx`, `features/profile/components/ProfilePage.tsx`, `features/marketing/components/*`.
- **Shared identity:** `@yuva-devlab/auth-client`, Portal web/API URLs, app id `quant-ai`, and token keys in `apps/web/src/lib/app-constants.ts`.
- **Identity endpoints:** `GET /api/v1/auth/sso-url` describes the Portal endpoints; `GET /api/v1/auth/me` extracts a bearer identity response. These endpoints are exposed by the API; the current web pages do not directly call them.
- **Preferences:** `GET/PATCH /api/v1/profile/preferences`. Profile API requests use the bearer token and resolve a local user before reading/writing preferences.
- **Public metadata:** `apps/web/src/app/page.tsx` reads `SEO_SITE_CONFIG`; FAQ structured data is emitted by `LandingPage`.
- **Legal footer:** `QuantLegalFooter` uses centralized `UI_COPY.footer.disclaimer` and renders the app/copyright line.

The web auth provider reads Portal token values from local storage or cookies, derives a display user from the token payload, and exposes redirect/logout actions. API `AuthService` currently decodes bearer claims for local user resolution; do not describe this as a verified authorization guard without separately validating the shared auth contract.

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant Browser
  participant Web as QuantAI Web (:3003)
  participant Portal as DevLab Portal
  participant API as QuantAI API (:4003)
  participant DB as PostgreSQL

  User->>Web: Open public page
  Web-->>Browser: Static marketing page + legal footer
  User->>Web: Open workspace route
  Web-->>Browser: Workspace shell (token is not a route gate)
  opt User invokes Portal sign-in
    Browser->>Portal: Redirect with app=quant-ai and return URL
    Portal-->>Browser: Return to configured URL with Portal session state
  end
  opt Profile save with bearer token
    Browser->>API: PATCH /api/v1/profile/preferences
    API->>API: Decode bearer claims and resolve local user
    API->>DB: Upsert preference values
    API-->>Browser: Saved preference record
  end
```

## UI states and failure behavior

- **No token:** Workspace routes still render; user-scoped assistant/watchlist/profile actions may be unavailable or receive an API authorization error.
- **No saved preference:** Profile uses its local defaults.
- **API preference save fails:** The page still saves the browser preference and displays its local saved notice; remote persistence may not have succeeded.
- **Public route:** No live API status badge is expected from the workstation shell.
- **Theme:** Theme selection is local; the public and workspace shell use the same provider.

## E2E acceptance path

1. Open `/`; verify public navigation, current SEO copy, legal disclosure, and no market-value API panel.
2. Follow **Features**, **Options & Math**, **Architecture**, and **About** links; verify each route renders without the authenticated shell.
3. Follow **Open Workspace** to `/dashboard`; verify workstation navigation, status notice, market cards, and the footer.
4. With a Portal session present, open `/settings`, change the theme and one market preference, and save. Verify local state survives a reload and inspect the preference request when an API session is configured.
5. Sign out and verify local token keys are cleared and the browser is redirected to the Portal login URL.

The sign-in redirect should be tested as an integration contract. Do not assert automatic route protection unless a route guard is implemented and wired.
