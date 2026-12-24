# Research Assistant, Configuration & Read-Only MCP

Covers `/assistant`, `/config`, user-scoped conversation persistence, public-source operations, and the read-only MCP surface.

## User perspective

### Research Assistant (`/assistant`)

1. The assistant page shows whether the QuantAI API can report Gateway configuration.
2. The user chooses a starter prompt or submits a research question in the shared DevLab Agent UI.
3. The assistant can be retried after an upstream failure; status copy names the AI Studio Gateway rather than presenting a generic blank.
4. When a bearer session exists, the sidebar can list/load/create/delete research threads and the adapter saves messages.

The assistant provides explanations; deterministic QuantAI/quant-engine services remain responsible for calculations. The feature is unavailable if the Gateway app key or upstream service is not configured/reachable.

### Configuration Console (`/config`)

1. The user reviews the displayed baseline namespaces and configured public-source health.
2. The user can queue a crawl and watch progress/counts from SSE.
3. The namespace cards are read-only in the current UI. The API draft-version endpoint currently returns a validated draft response without persisting a new version.

### Read-only MCP

The API exposes market overview, source freshness, recent news, prediction history, and performance metrics as read-only MCP tools. It does not expose an order-placement or mutation tool.

## Technical perspective

### Assistant and AI Studio

- **UI:** `AssistantChatPage` uses `@yuva-devlab/agent-ui` through `@quant-ai/ui`, with a configured app/profile slug, starter prompts, a thread adapter, and the API transport.
- **Status:** `GET /api/v1/assistant/status` returns Gateway URL, app/profile slugs, configured state, and stream endpoint.
- **Chat:** `POST /api/v1/assistant/chat` forwards the prompt, thread ID, model ID, app slug, and profile slug to the DevLab AI Studio Gateway. QuantAI does not create local model/provider tables or manage model credentials.
- **Thread persistence:** `GET/POST /api/v1/assistant/threads`, `GET/DELETE /api/v1/assistant/threads/:threadId`, and `POST /api/v1/assistant/threads/:threadId/messages` persist user-scoped conversations in PostgreSQL. Without a bearer token, list/load return empty and save/delete are no-ops; thread creation still calls the API and can be rejected there.
- **Proxy failure states:** Missing app key returns `503`; upstream errors are mapped to gateway/request errors; a network failure returns an explicit gateway-unreachable response.
- **Transport note:** The current controller reads the upstream response body before sending it to the browser. Confirm actual token-by-token delivery before documenting the end-to-end path as true streaming.

### Configuration and source operations

- **UI:** `ConfigConsolePage` renders shared `DEFAULT_CONFIG_BASELINES`; `SourcesPanel` loads configured sources/jobs and triggers crawls.
- **API:** `GET /api/v1/config`, `GET /api/v1/config/:namespace`, `POST /api/v1/config/:namespace/versions`; source endpoints and job endpoints are listed in [System architecture](../architecture.md).
- **Config behavior:** `ConfigConsoleService.draftVersion()` validates the requested shape and returns `DRAFT` metadata/message; it does not write through the repository.
- **Crawler:** Source add/update validates external HTTPS URLs. Jobs check permission, URL safety, robots.txt, redirects, response limits, RSS/Atom extraction, and content-hash deduplication. `SourcesRepository` holds the registry, health, items, and jobs in process memory; a restart clears them.

### MCP

- `GET /api/v1/mcp/tools` describes the read-only tool set.
- `POST /api/v1/mcp` accepts validated JSON-RPC `tools/list` and `tools/call` requests.
- Tool calls delegate to market, freshness, news, prediction, and performance services. Unknown tools/methods return JSON-RPC errors.

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant Web as Agent UI
  participant API as QuantAI API
  participant Gateway as DevLab AI Studio Gateway
  participant DB as PostgreSQL

  User->>Web: Submit research prompt
  Web->>API: POST /api/v1/assistant/chat
  API->>Gateway: Forward app/profile, thread, model, prompt
  Gateway-->>API: Completion response or upstream error
  API-->>Web: Response or explicit gateway error
  opt Authenticated conversation persistence
    Web->>API: POST /api/v1/assistant/threads/:id/messages
    API->>DB: Persist message for resolved user
    API-->>Web: Persisted message
  end
```

```mermaid
sequenceDiagram
  autonumber
  actor Operator
  participant Web as Config Console
  participant API as QuantAI API
  participant Crawl as SourcesService
  participant Repo as In-memory SourcesRepository
  participant SSE as Realtime SSE

  Operator->>Web: Run Crawl Job
  Web->>API: POST /api/v1/sources/crawl
  API->>Crawl: Validate and queue allowed sources
  Crawl-->>Web: Accepted job summary
  loop Per-source progress
    Crawl->>Repo: Record crawl result and indexed items
    Crawl->>SSE: Emit crawl.progress
    SSE-->>Web: Update job counters/status
  end
  Crawl->>SSE: Emit crawl.completed
  Web->>API: Reload sources and latest job
  API->>Repo: Read current source/job state
  Repo-->>API: Current in-process source health and job details
  API-->>Web: Updated source health and job details
```

## UI states

- Gateway configured, not configured, status unavailable, request rejected, upstream unavailable, and retry.
- Thread list empty (including no token), load error, create/save/delete error, and successful persisted history.
- Source list/job loading, crawl queued/running/completed/failed, and source/crawl errors.
- Config baseline displayed separately from any saved version; a draft response is not shown as persisted/active.

## E2E acceptance paths

### Assistant

1. Open `/assistant`; verify Gateway status before submitting a prompt.
2. With Gateway configured, submit a starter prompt; verify the response and create/reopen the persisted thread when authenticated.
3. Reload the page and verify thread history is restored for the same Portal identity.
4. Simulate an unconfigured Gateway and an upstream outage; verify the UI names the relevant service and offers retry.
5. Confirm the response does not present model-generated arithmetic as a verified quote or quant-engine result.

### Configuration and MCP

1. Open `/config`; inspect the visible namespace baselines and source health.
2. Queue a crawl; verify progress and completion updates, then verify the news route reloads its indexed items.
3. In a disposable environment, restart the API and verify the source registry, indexed stories, and crawl jobs reset; authenticated assistant threads remain available from PostgreSQL.
4. Submit a draft-version request in an API test; verify it returns draft metadata without asserting that a database version was persisted.
5. Call `GET /api/v1/mcp/tools`, then call each listed read-only tool; verify the response contains current API data/provenance and that unknown tools return a protocol error.
