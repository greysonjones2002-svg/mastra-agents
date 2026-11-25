# 05: Server, Auth, Studio, Deployment, Integrations

Verified against `node_modules/@mastra/core/dist/docs/references/` shipped with `@mastra/core` 1.85.0. Every statement below comes from those files. Model IDs in examples are copied from the docs.

## Sources

**Slice files read in full: 85**

- Server (10): docs-server-overview, docs-server-custom-api-routes, docs-server-middleware, docs-server-request-context, docs-server-custom-adapters, docs-server-mastra-client, docs-server-mcp, docs-server-pubsub, reference-server-mastra-server, reference-server-register-api-route
- Auth docs (6): docs-auth-simple-auth, docs-auth-jwt, docs-auth-composite-auth, docs-auth-custom-auth-provider, docs-auth-fga, docs-auth-workers
- Auth reference (10): reference-auth-jwt, reference-auth-clerk, reference-auth-supabase, reference-auth-auth0, reference-auth-firebase, reference-auth-workos, reference-auth-google, reference-auth-neon, reference-auth-okta, reference-auth-fga
- Auth integrations (6): integrations-auth-auth0, integrations-auth-clerk, integrations-auth-supabase, integrations-auth-workos, integrations-auth-firebase, integrations-auth-neon
- Studio (6): docs-studio-overview, docs-studio-auth, docs-studio-deployment, docs-studio-editor, docs-studio-knowledge, docs-studio-observability
- Deployment (1): docs-deployment-workers
- Frameworks (11): integrations-frameworks-angular, astro, electron, express, hono, nestjs, next-js, nuxt, sveltekit, tanstack-start, vite-react
- Channels (9): integrations-channels-discord, github, imessage, ring, slack, teams, telegram, whatsapp; reference-channels-channel-provider
- Editor (11): reference-editor-mastra-editor, prompt-blocks, versioning, tools, blob-store-provider, browser-provider, filesystem-provider, processor-provider, sandbox-provider, storage-browser-ref, storage-workspace-ref
- Voice (13): reference-voice-overview, mastra-voice, composite-voice, speech-to-speech, speech-to-text, text-to-speech, voice.addInstructions, voice.addTools, voice.connect, voice.events, voice.listen, voice.on, voice.speak
- Logging (1): reference-logging-pino-logger
- Index (1): integrations.md

**Uncovered files found (not matched by any listed prefix): 4, all read and included below**

- `docs-channels.md` (channels overview, folded into the Channels section)
- `docs-develop.md` (local dev, file based agents, folded into Studio and Gotchas)
- `docs-browser.md` (browser providers, short section)
- `docs-classifier.md` (classifier, short section)

**Also consulted for accuracy (owned by another slice):** the "Server options" section of `reference-configuration.md` (lines 658 to 1121), and one warning line in `docs-guides-authentication-identity.md`.

**Linked but absent from this folder:** `docs/auth/overview`, `docs/server/server-adapters`, `docs/deployment/overview`, `docs/deployment/mastra-server`, `reference/server/create-route`, `reference/server/routes`, the per adapter references (`hono-adapter`, `express-adapter`, `next-adapter`, `nestjs-adapter`, `tanstack-start-adapter`), `reference/cli/mastra`, `reference/workers/overview`, `reference/agents/channels`, voice `voice.send/answer/close/off`. Facts that live only on those pages are not claimed here.

---

## 1. Server configuration

**What:** Mastra runs as an HTTP server built on Hono. `mastra build` generates a Hono server in `.mastra` (output in `.mastra/output/`). The `server` object on the `Mastra` constructor configures it.

**Import:** `import { Mastra } from '@mastra/core'` (also `@mastra/core/mastra` in several docs).

**Key options (from reference-configuration, Server options):**

| Option | Default | Notes |
| --- | --- | --- |
| `port` | `4111`, or `PORT` env | `PORT` wins over default |
| `host` | `localhost`, or `MASTRA_HOST` env | set `'0.0.0.0'` in containers |
| `apiRoutes` | | custom routes (section 2) |
| `middleware` | | Hono style (section 3) |
| `auth` | | `MastraAuthConfig` or a `MastraAuthProvider` (section 7) |
| `rbac`, `fga` | | EE in production (section 8) |
| `cors` | origin `'*'`, credentials `false`, maxAge `3600` | `CorsOptions` or `false` |
| `bodySizeLimit` | `4_718_592` (4.5 MB) | bytes |
| `timeout` | `180000` (3 min) | independent of serverless platform timeouts |
| `drainTimeout` | `5000` | ms to drain on SIGINT/SIGTERM |
| `handleShutdownSignals` | `true` | generated server installs its own handlers |
| `build.openAPIDocs` / `build.swaggerUI` / `build.apiReqLogs` | all `false` | production defaults |
| `https` | | `{ key: Buffer; cert: Buffer }` for dev TLS; `mastra dev --https` auto certs |
| `studioBase` | `/` | serve Studio under a sub path |
| `onError` | | `(err, c) => Response`, all adapters |
| `onValidationError` | | `(error, 'query'\|'body'\|'path') => { status, body } \| undefined` |
| `mcp`, `mcpOptions` | | built-in MCP server (section 5) |
| `apiPrefix` | `/api` | referenced in register-api-route, middleware, MCP docs |
| `storedResources.scope` | | tenant scoping of stored resources (section 8) |

```typescript
import { Mastra } from '@mastra/core'

export const mastra = new Mastra({
  server: {
    port: 3000, // Defaults to PORT env var or 4111
    host: '0.0.0.0', // Defaults to MASTRA_HOST env var or 'localhost'
    cors: {
      origin: ['https://example.com'],
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
    },
    timeout: 30000,
    bodySizeLimit: 10 * 1024 * 1024,
    drainTimeout: 600000,
  },
})
```

**REST surface and docs:** OpenAPI at `/api/openapi.json`, Swagger UI at `/swagger-ui`. Both are disabled in production unless `server.build.openAPIDocs` and `server.build.swaggerUI` are `true` (`swaggerUI` requires `openAPIDocs`).

**OpenAI Responses API (experimental):** Responses and Conversations routes adapt Mastra agents to an OpenAI compatible contract. Select the agent with `agent_id`; continue with `previous_response_id` or `conversation_id`; override `model` per request; supports streaming, tools, `providerOptions`, `text.format`.

**Stream redaction:** the HTTP layer strips system prompts, tool definitions, API keys and similar data from streamed chunks by default. Only configurable via server adapters (`streamOptions: { redact }`).

**Shutdown:** on a signal the generated server stops accepting connections, drains for `drainTimeout`, runs `mastra.shutdown({ drainTimeout })` (workflow and durable agent drain), then allows up to 5 s for workspace and storage cleanup. Worst case is about `2 x drainTimeout + 5s`; keep under your platform grace period (for example Kubernetes `terminationGracePeriodSeconds`). A second signal during drain terminates immediately. With `handleShutdownSignals: false` you must call `mastra.shutdown()` yourself and cannot drain HTTP connections.

**TypeScript config:** `module`/`moduleResolution` must be modern (for example `"module": "ES2022"`, `"moduleResolution": "bundler"`, `"types": ["node"]`). Legacy `CommonJS` or `node` resolution is not supported. Requires `@types/node`.

---

## 2. Custom API routes

**What:** your own HTTP endpoints with access to the `Mastra` instance. Handlers receive a Hono `Context`.

**Imports:**
- `import { registerApiRoute } from '@mastra/core/server'`
- `import { createRoute } from '@mastra/server/server-adapter'` (Zod validated, typed, OpenAPI)

**`registerApiRoute(path, options)` options:** `method` (`GET|POST|PUT|DELETE|PATCH|ALL`), `handler` or `createHandler` (not both; `createHandler({ mastra })` runs once at startup), `middleware`, `cors` (per route policy), `openapi` (hono-openapi fields; routes without it are not listed in Swagger; default tag `['custom']`), `requiresAuth`.

**Handler context:** `c.get('mastra')`, `c.get('requestContext')`, `c.req.param()`, `c.req.query()`, `await c.req.json()`, `c.json()`. Throw `HTTPException` from `hono/http-exception` for status errors.

```typescript
import { Mastra } from '@mastra/core'
import { registerApiRoute } from '@mastra/core/server'
import { MastraJwtAuth } from '@mastra/auth'

export const mastra = new Mastra({
  server: {
    auth: new MastraJwtAuth({ secret: process.env.MASTRA_JWT_SECRET }),
    apiRoutes: [
      registerApiRoute('/health-check', {
        method: 'GET',
        requiresAuth: false,
        handler: async c => c.json({ status: 'ok' }),
      }),
      registerApiRoute('/protected-data', {
        method: 'GET',
        handler: async c => {
          const user = c.get('requestContext').get('user')
          return c.json({ user })
        },
      }),
      registerApiRoute('/customer-webhook', {
        method: 'POST',
        requiresAuth: false,
        cors: { origin: ['https://customer-saas.example'], credentials: true },
        handler: async c => c.json({ received: true }),
      }),
    ],
  },
})
```

**Schema validated route:**

```typescript
import { createRoute } from '@mastra/server/server-adapter'
import { z } from 'zod'

const createItemRoute = createRoute({
  method: 'POST',
  path: '/items',
  responseType: 'json',
  bodySchema: z.object({ name: z.string().min(1) }),
  responseSchema: z.object({ id: z.string(), name: z.string() }),
  handler: async ({ name }) => ({ id: crypto.randomUUID(), name }),
})
// server: { apiRoutes: [createItemRoute] }
```

Validation failure returns `400` unless `onValidationError` overrides it (route level beats server level). `createRoute` also accepts `requiresAuth` and an `fga` block (section 8).

**Auth behavior:**
- No auth configured: every route, built-in and custom, is public.
- Auth configured: built-in routes (`/api/agents/*`, `/api/workflows/*`, ...) and custom routes require auth by default; opt out with `requiresAuth: false`.

**Route paths:** custom paths cannot start with the configured `apiPrefix` (default `/api`). Custom routes are served from the server root (`curl http://localhost:4111/my-custom-route`).

**Client disconnect:** to cancel on disconnect, pass `abortSignal: c.req.raw.signal` to `agent.stream()`. To keep generating after disconnect, do not forward the signal and call `void stream.consumeStream()` in the background (example in docs-server-custom-api-routes using `toAISdkStream` from `@mastra/ai-sdk` and `createUIMessageStreamResponse` from `ai`). `chatRoute()` forwards the request signal by default.

---

## 3. Middleware

**What:** functions run before or after route handlers. Signature is Hono `(c, next)`. Returning a `Response` short circuits.

**Config:** `server.middleware: Middleware | Middleware[]`, each either a function or `{ handler, path }`.

```typescript
import { Mastra } from '@mastra/core'

const notFound = async () => new Response('Not Found', { status: 404 })

export const mastra = new Mastra({
  server: {
    middleware: [
      {
        path: '/api/*',
        handler: async (c, next) => {
          const authHeader = c.req.header('Authorization')
          if (!authHeader) return new Response('Unauthorized', { status: 401 })
          await next()
        },
      },
      { path: '/api/memory/*', handler: notFound }, // block a built-in route group
      async (c, next) => {
        const start = Date.now()
        await next()
        console.log(`${c.req.method} ${c.req.url} ${Date.now() - start}ms`)
      },
    ],
  },
})
```

Rules from the docs:
- Runs only on Hono serving paths: `mastra dev`, `mastra build`, the Hono adapter, and adapters built on it (`@mastra/next`, `@mastra/tanstack-start`). Express, Fastify, Koa, NestJS, Elysia adapters log a warning and do not run it; use the framework's own middleware there.
- Never runs on routes declared `requiresAuth: false` (so it cannot block Studio sign in routes, and cannot block public routes).
- There is no config option to remove built-in routes; block groups with middleware. `/api/logs/*` blocks `/api/logs` and nested paths.
- Middleware paths are not auto prefixed. With `apiPrefix: '/api/v2'` write `/api/v2/memory/*`.
- `server.middleware` runs before per route auth. To get the user inside middleware use `getAuthenticatedUser()` from `@mastra/server/auth`.
- If you rely on middleware for auth without `server.auth`, make it default deny and cover the full API prefix including MCP transports.

**User isolation (critical for multi-tenant):** without resource scoping, any authenticated caller can list threads across resources and read messages and working memory. Fix with `mapUserToResourceId`:

```typescript
export const mastra = new Mastra({
  server: {
    auth: {
      authenticateToken: async token => verifyToken(token),
      mapUserToResourceId: user => `${user.orgId}:${user.id}`,
    },
  },
})
```

Effects: thread listing filtered to the resource, cross resource thread access returns 403, thread creation forced to the resource, message operations validated. Server value beats client `?resourceId=`. The mapper must return a non-empty string; throwing or returning null, undefined, empty or non-string makes auth reject with 500 for every authenticated request. Without a mapper, built-in routes trust the client supplied resource ID and Mastra logs a startup warning.

Advanced alternative in middleware:

```typescript
import { MASTRA_RESOURCE_ID_KEY } from '@mastra/core/request-context'
import { getAuthenticatedUser } from '@mastra/server/auth'

// inside { path: '/api/*', handler: async (c, next) => { ... } }
const user = await getAuthenticatedUser<{ id: string }>({
  mastra: c.get('mastra'),
  token: c.req.header('Authorization'),
  request: c.req.raw,
})
if (!user) return c.json({ error: 'Unauthorized' }, 401)
c.get('requestContext').set(MASTRA_RESOURCE_ID_KEY, user.id)
return next()
```

---

## 4. Request context

**What:** a typed, request scoped key/value map passed into agents, networks, workflows, steps and tools. Distinct from memory.

**Import:** `import { RequestContext, MASTRA_RESOURCE_ID_KEY, MASTRA_THREAD_ID_KEY, MASTRA_SCOPES_KEY } from '@mastra/core/request-context'`. User helper: `import { getRequestUser } from '@mastra/core/utils'`.

```typescript
import { RequestContext } from '@mastra/core/request-context'

const requestContext = new RequestContext<{ 'user-tier': 'enterprise' | 'pro' }>()
requestContext.set('user-tier', 'enterprise')

await mastra.getAgent('weatherAgent').generate("What's the weather in London?", { requestContext })
const run = await mastra.getWorkflow('weatherWorkflow').createRun()
await run.start({ inputData: { location: 'London' }, requestContext })
await weatherTool.execute({ location: 'London' }, { requestContext })
```

**Reading:** agent config callbacks (`instructions`, `model`, `tools`, `memory`, `agents`, `workflows`, `scorers`, processors) receive `({ requestContext, user })`; steps receive `requestContext` in `execute`; tools read `context?.requestContext`. `requestContext.all` returns the typed object.

**Typed vs raw keys:** with a type or schema, `get/set/has/delete` accept only declared keys. Use `getRaw/setRaw/hasRaw/deleteRaw` for infrastructure keys (values typed `unknown`).

**Authenticated user:** callbacks get optional `user` normalized to `MastraUser` `{ id, name?, email?, avatarUrl?, role? }` via the provider's `toMastraUser()`. Raw provider user: `requestContext.get('mastra__user')`. Not populated for requests served through an `MCPServer`.

**Schema validation (`requestContextSchema`, any Standard JSON Schema such as Zod):**

| Component | Validated | On failure |
| --- | --- | --- |
| Agent | start of `generate()`/`stream()` | throws `MastraError` before any LLM call |
| Tool | before `execute()` | returns `{ error: true, message }` (does not throw) |
| Workflow | start of `run.start()` | throws `Error` |
| Step | before step `execute()` | step fails |

**Reserved keys:**

| Key | Purpose |
| --- | --- |
| `MASTRA_RESOURCE_ID_KEY` | forces memory ops to this resource; server returns 403 on mismatch |
| `MASTRA_THREAD_ID_KEY` | forces thread ID; passing `memory.thread` does not set it |
| `MASTRA_SCOPES_KEY` | run scopes as `<type>:<value>` strings; does not drive ownership checks |
| `MASTRA_MESSAGE_AUTHOR_KEY` | `{ id, name?, avatarUrl? }` author of a user message |

Ownership checks read only the resource and thread keys, so set them alongside scopes. When the resource ID is server derived, clients may omit `memory.resource`; if memory is used and no resource ID exists anywhere, the server returns 400. Older `@mastra/server` releases cause `AGENT_SCOPES_SERVER_OUTDATED` when scopes come from request context.

**Studio presets:** `mastra dev --request-context-presets ./presets.json` adds a preset dropdown.

---

## 5. Built-in MCP server (`/api/mcp`)

**What:** exposes every registered agent, workflow and tool to MCP clients (Claude Code, Cursor, VS Code). Each MCP tool wraps an existing HTTP route and runs the same validation, auth, RBAC, FGA and ownership checks with the same `RequestContext`. For a hand picked set with your own prompts and resources, build an `MCPServer` instead (other slice).

**Install:** `npm install @mastra/mcp@latest` (optional peer of `@mastra/server`). Without it `/api/mcp` returns 501. `mastra build` bundles it only if installed.

**When served:**

| Environment | Served |
| --- | --- |
| `mastra dev` | yes, even without auth; foreign `Origin`/`Host` rejected (DNS rebinding); LAN IPs and tunnels blocked unless `server.host` is the hostname clients use (binding `0.0.0.0` is not enough) |
| production with `server.auth` | yes, bearer token required |
| production without `server.auth` | no, returns 404 |

`server.mcp.enabled`: `'dev'` (default), `true` (always, logs warning without auth), `false`.

**`server.mcp` options:** `enabled`, `path` (default `'/mcp'` under the API prefix), `toolsets` (`agents`, `workflows`, `tools`, `memory`, `observability`, `observability_analytics`, `stored_agents`), `enumLimit` (25), `featured { agents, workflows }`, `readOnly`, `apps` (true; needs `@mastra/mcp-apps-components`), `studioUrl`, `include`, `exclude` (wins), `serverInfo`, `oauth { resource, requireAudience, authorizationServers, scopesSupported }`.

**`server.mcpOptions`:** `setRequestAuth(req, requestContext)` sets `req.auth` (surfaces as `context.mcp.extra.authInfo`); `serverless` and `sessionIdGenerator` are accepted but have no effect (every request is stateless).

```typescript
import { Mastra } from '@mastra/core'
import { MastraAuthWorkos } from '@mastra/auth-workos'

export const mastra = new Mastra({
  server: {
    auth: new MastraAuthWorkos(),
    mcp: {
      toolsets: ['agents', 'workflows', 'tools', 'memory', 'stored_agents'], // drops observability
      featured: { agents: ['support-agent'], workflows: ['refund'] },
      exclude: { tools: ['delete-account'] },
      oauth: {
        resource: 'https://my-app.example.com/api/mcp',
        authorizationServers: ['https://my-app.authkit.app'],
      },
    },
  },
})
```

```bash
claude mcp add --transport http mastra https://my-app.example.com/api/mcp \
  --header "Authorization: Bearer $MASTRA_TOKEN"
```

**Tools:** `agents` (`list_agents`, `get_agent`, `call_agent`), `workflows` (`list_workflows`, `get_workflow`, `start_workflow`, `get_workflow_run`, `resume_workflow_run`, `cancel_workflow_run`), `tools` (`tool_<id>`, replaced by `list_tools/get_tool/call_tool` above `enumLimit`), plus memory, observability, observability_analytics and stored_agents toolsets served only when backing storage exists. `call_agent` returns a `threadId`; omit it and each call creates a new thread. `start_workflow` blocks until finish or suspend. Clients may narrow with `?toolsets=`, `X-MCP-Toolsets`, `?readonly=1`, `X-MCP-Readonly` (only removes tools).

**Auth:** only `Authorization: Bearer`. Cookies, `apiKey` query param and Studio auth do not apply. RBAC needs `mcp:read` (connect/list) and `mcp:execute` (see/call), plus the backing route permission (for example `agents:execute`). Default `viewer` has `mcp:read` only, so it sees an empty tool list.

**OAuth discovery:** unauthenticated requests get `401` with `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource/api/mcp"`. Metadata is public at `/.well-known/oauth-protected-resource/api/mcp` and `/.well-known/oauth-protected-resource`. Mastra is not an authorization server. Setting `oauth.resource` enables audience checks (token `aud` must include it, exact match, trailing slash matters). Audience check support: `MastraJwtAuth` yes, Auth0 yes, Okta no (set its `audience`), Clerk no (JWT access tokens only), Supabase no, WorkOS/Google/Neon/Firebase/Better Auth/custom no (set `authorizationServers`). `requireAudience: true` rejects tokens from providers that cannot check audience (for example `SimpleAuth`) on `/api/mcp` only.

**Limitations:** workflows run synchronously within the request (bounded by request timeout); no per primitive opt out on constructors; working memory, deletes, scorer and workspace management not exposed. Observability data is not scoped per caller.

---

## 6. Client SDK (`@mastra/client-js`)

**What:** type safe fetch based client for agents, workflows, tools, memory, vectors, logs, observability, A2A, Responses and Conversations (experimental). Works in browser and server code.

**Install / import:** `npm install @mastra/client-js@latest`; `import { MastraClient, createTool } from '@mastra/client-js'`. Node `v22.13.0`+.

**Options:** `baseUrl`, `apiPrefix`, `headers`, `retries`, `backoffMs`, `maxBackoffMs`, `credentials`, `abortSignal`.

```typescript
import { MastraClient } from '@mastra/client-js'

export const mastraClient = new MastraClient({
  baseUrl: process.env.MASTRA_API_URL || 'http://localhost:4111',
  headers: { Authorization: `Bearer ${process.env.MASTRA_JWT_TOKEN}` },
  retries: 3,
  backoffMs: 300,
  maxBackoffMs: 5000,
})

const agent = mastraClient.getAgent('testAgent')
const res = await agent.generate('Hello')
const stream = await agent.stream('Hello')
stream.processDataStream({ onTextPart: text => console.log(text) })
```

Notes:
- Retries apply to `GET`, `HEAD`, `OPTIONS` only by default; writes are sent once unless `retries` is set explicitly. Observability POST queries keep the read default.
- Cross origin cookie sessions: set `credentials: 'include'`; server must send a concrete `Access-Control-Allow-Origin` (not `*`) and `Access-Control-Allow-Credentials: true`. `@mastra/react` `MastraReactProvider` defaults to `credentials: 'include'`.
- Client tools: `createTool` from `@mastra/client-js`, passed via `clientTools` on `generate`/`stream`, execute in the browser.
- Dynamic workflows: `upsertDynamicWorkflow()`, `getDynamicWorkflow(id)`, `listDynamicWorkflows()`. Durable only with a storage adapter that supports the `workflowDefinitions` domain. Requires `stored-workflows:read|write` and `workflows:execute` on authenticated servers.

---

## 7. Authentication providers

All providers plug into `server.auth`. One config secures API routes and Studio. Every provider accepts (via `MastraAuthProviderOptions`) `name`, `authorizeUser`, `protected`, `public`. The default user `id` for JWT style providers is the token `id` claim, falling back to `sub`; RBAC roles and record ownership key off it unless `mapUserToResourceId` is set.

| Provider | Package / import | Required config (env fallback) | Default authorization |
| --- | --- | --- | --- |
| `SimpleAuth` | `@mastra/core/server` | `tokens: Record<token, user>` | any known token |
| `CompositeAuth` | `@mastra/core/server` | array of providers | first provider to authenticate wins |
| `MastraJwtAuth` | `@mastra/auth` | `secret` (`JWT_AUTH_SECRET`) or `jwksUri` (`JWT_AUTH_JWKS_URI`), `issuer` (`JWT_AUTH_ISSUER`), `mapUser` | valid token |
| `MastraAuthClerk` | `@mastra/auth-clerk` | `publishableKey`, `secretKey`, `jwksUri` (`CLERK_*`), optional `organizationId` or `organizationSlug` | all authenticated, or org members |
| `MastraAuthSupabase` | `@mastra/auth-supabase` | `url`, `anonKey` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) | `isAdmin` column in `public.users` |
| `MastraAuthAuth0` | `@mastra/auth-auth0` | `domain`, `audience` (`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`) | all valid tokens |
| `MastraAuthFirebase` | `@mastra/auth-firebase` | `serviceAccount`, `databaseId` (`FIREBASE_SERVICE_ACCOUNT`, `FIRESTORE_DATABASE_ID` or `FIREBASE_DATABASE_ID`) | doc exists in `user_access/{uid}` |
| `MastraAuthWorkos` | `@mastra/auth-workos` | `apiKey`, `clientId`, `redirectUri` (`WORKOS_*`), `fetchMemberships`, `trustJwtClaims`, `jwtClaims` | user has `id` and `workosId` |
| `MastraAuthGoogle` | `@mastra/auth-google` | `clientId`, `clientSecret`, `redirectUri`, `allowedDomains`, `session.cookiePassword` (`GOOGLE_*`) | valid id, not expired, `hd` in allowed domains |
| `MastraAuthOkta` | `@mastra/auth-okta` | `domain`, `clientId`, `clientSecret`, `redirectUri`, `audience`, `issuer`, `apiToken` (`OKTA_*`) | has `oktaId` |
| `MastraAuthNeon` | `@mastra/auth-neon` | `baseUrl` (`NEON_AUTH_BASE_URL`), `jwksUrl`, `signUpEnabled` | has id, JWT not expired |
| `MastraAuthBetterAuth` | `@mastra/auth-better-auth` | (listed only, no page in this folder) | |

### SimpleAuth (dev, CI, internal API keys, worker tokens)

```typescript
import { Mastra } from '@mastra/core'
import { SimpleAuth, getWebRequest } from '@mastra/core/server'

type User = { id: string; name: string; role: 'admin' | 'user' }
const tokens: Record<string, User> = {}
if (process.env.ADMIN_API_KEY) tokens[process.env.ADMIN_API_KEY] = { id: 'admin', name: 'Admin', role: 'admin' }

export const mastra = new Mastra({
  server: {
    auth: new SimpleAuth<User>({
      tokens,
      headers: ['X-API-Key'], // in addition to Authorization and X-Playground-Access
      authorizeUser: (user, request) => {
        const path = getWebRequest(request) ? new URL(getWebRequest(request)!.url).pathname : ''
        return path.includes('/admin') ? user.role === 'admin' : true
      },
    }),
  },
})
```

Accepts `Authorization: Bearer <t>` or bare `Authorization: <t>`. Limits: in memory, no expiry, no crypto verification, all tokens known at startup.

### MastraJwtAuth

```typescript
import { MastraJwtAuth } from '@mastra/auth'

// shared secret (HMAC)
new MastraJwtAuth({ secret: process.env.MASTRA_JWT_SECRET })
// identity provider JWKS
new MastraJwtAuth({
  jwksUri: 'https://auth.example.com/.well-known/jwks.json',
  issuer: 'https://auth.example.com/',
})
```

Rules: exactly one of `secret` or `jwksUri`; constructor throws if neither, if both (including both env vars), or if `secret` is an empty string (empty does not fall back to env). JWKS keys are cached; unknown `kid` fetches limited to 10/min. Helpers in `@mastra/auth`: `verifyHmac`, `verifyJwks`, `decodeToken`, `getTokenIssuer`, type `JwtPayload`.

### CompositeAuth

```typescript
import { CompositeAuth, SimpleAuth } from '@mastra/core/server'
import { MastraAuthClerk } from '@mastra/auth-clerk'

const apiKeyAuth = new SimpleAuth({ tokens: { 'sk-integration-key-123': { id: 'ci', name: 'CI', type: 'api-key' } } })
const clerkAuth = new MastraAuthClerk({
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
  jwksUri: process.env.CLERK_JWKS_URI,
})

export const mastra = new Mastra({ server: { auth: new CompositeAuth([clerkAuth, apiKeyAuth]) } })
```

Behavior: authentication errors are swallowed and the next provider tried; authorization calls `authorizeUser()` in order until one returns `true`, and a throw stops evaluation with 500 (return `false` instead). All providers share one token from `Authorization` or, if missing, the `apiKey` query param. No built-in way to know which provider authenticated; use discriminated user types. Put the most common provider first.

### Clerk, Supabase, Auth0, Firebase, WorkOS, Neon (client side pattern)

Each integration page uses the same client pattern: obtain the provider token in the frontend and send it as `Authorization: Bearer <token>` via `MastraClient({ headers })`. Examples:

```typescript
// Clerk (React):  const token = await useAuth().getToken()
// Supabase:       (await supabase.auth.signInWithPassword({...})).data?.session?.access_token
// Auth0:          await useAuth0().getAccessTokenSilently()
// Firebase:       await user.getIdToken()
// WorkOS:         (await workos.userManagement.authenticateWithCode({ code, clientId })).accessToken
// Neon:           (await authClient.getSession()).data.session.token  // expires after 15 min
```

WorkOS specifics: set `fetchMemberships: true` when using `MastraFGAWorkos` (otherwise skipped to save a `listOrganizationMemberships()` call per request). For machine to machine tokens set `trustJwtClaims: true` and map `jwtClaims` (for example `organizationMembershipId`). Stricter policy: subclass and override `authorizeUser()`.

Neon specifics: accepts a Neon JWT bearer or the `__Secure-neon-auth.session_token` cookie (Secure flag, so Studio must be HTTPS or localhost). Add your production domain to Neon Auth trusted domains or Studio sign in fails with `Invalid origin`. `signUpEnabled: false` hides sign up. Session revocation does not invalidate issued JWTs. API clients can sign in with `POST /api/auth/credentials/sign-in`.

Google/Okta specifics: OIDC login with encrypted session cookies; cookie password at least 32 chars (`GOOGLE_COOKIE_PASSWORD`, `OKTA_COOKIE_PASSWORD`). If unset, an auto generated value is used that does not survive restarts. Session cookie checked first, then bearer token.

### Custom provider

```typescript
import { MastraAuthProvider } from '@mastra/core/server'
import type { MastraAuthProviderOptions, MastraAuthRequest } from '@mastra/core/server'
import type { MastraUser } from '@mastra/core/auth'
import { verifyJwks } from '@mastra/auth'

type MyUser = { id: string; email: string; roles: string[] }

export class MyAuth extends MastraAuthProvider<MyUser> {
  constructor(options?: MastraAuthProviderOptions<MyUser>) {
    super({ name: options?.name ?? 'my-auth' })
    this.registerOptions(options) // authorizeUser override, public/protected paths
  }
  async authenticateToken(token: string, request: MastraAuthRequest): Promise<MyUser | null> {
    try { return (await verifyJwks(token, process.env.MY_JWKS_URI!)) as any } catch { return null }
  }
  async authorizeUser(user: MyUser) { return !!user?.id } // false => 403
  toMastraUser(user: MyUser): MastraUser { return { id: user.id, email: user.email } }
  // Optional, for MCP OAuth: getOAuthMetadata(), verifyAudience(user, audience)
}
```

Path patterns: `protected`/`public` accept strings with `*`, RegExp, or `[path, method | methods]` tuples. `public` paths bypass auth unless a route sets `requiresAuth: true`. Request helpers: `getRequestHeader()`, `getWebRequest()` from `@mastra/core/server`.

### Auth config object form

`server.auth` may also be a plain object (`MastraAuthConfig`) with `authenticateToken`, `authorize(path, method, user, context)`, `mapUserToResourceId`, `protected`, `public`. An `authorize` function replaces the server's rules and role checks for every route. The server never calls `authorize` when the provider defines `authorizeUser` (any `MastraAuthProvider` subclass implementing it, and every `CompositeAuth`).

**Default protected patterns:** `/api/*` protected; `/api` and `/api/auth/*` public. Changing `apiPrefix` breaks these defaults; update `server.auth.protected` and `server.auth.public` and client `apiPrefix`.

### Worker auth

Split workers call `POST /api/workflows/:workflowId/runs/:runId/steps/execute` (orchestration via `HttpRemoteStrategy`) and push brokers call `POST /api/workflows/events`. Both `requiresAuth: true`, but public when no auth provider exists.

```typescript
import { Mastra } from '@mastra/core/mastra'
import { SimpleAuth } from '@mastra/core/server'

export const mastra = new Mastra({
  server: {
    auth: new SimpleAuth({
      tokens: { [process.env.WORKER_TOKEN!]: { id: 'worker', name: 'Orchestration Worker', role: 'worker' } },
    }),
  },
})
// worker env: MASTRA_WORKER_AUTH_TOKEN=${WORKER_TOKEN}, MASTRA_STEP_EXECUTION_URL=http://api:4111/api
```

Other credential formats: `new HttpRemoteStrategy({ serverUrl, auth: { type: 'api-key', key } })` (sends `x-worker-api-key`) or `{ type: 'header', name, value }`; import from `@mastra/core/worker`. Push brokers (GCP Pub/Sub) send their own credential, such as a Google signed OIDC token; your `authenticateToken` must accept it.

---

## 8. RBAC and FGA (Enterprise Edition in production)

RBAC, FGA, and Studio sign in with a third party provider need an EE license in production; all work without a license in development. SimpleAuth, JWT, and API route auth do not need a license.

### RBAC

**Import:** `import { StaticRBACProvider, DEFAULT_ROLES } from '@mastra/core/auth/ee'`. Provider specific: `MastraRBACGoogle` (`@mastra/auth-google`), `MastraRBACOkta` (`@mastra/auth-okta`), `MastraRBACNeon` (`@mastra/auth-neon`).

Default roles: `owner` (`*`), `admin` (read, write, execute, publish, share; no delete), `member` (read, execute), `viewer` (read only). Permission format `{resource}:{action}[:{id}]` with wildcards (`*`, `*:read`, `agents:*`, `agents:read:my-id`). Resources include `agents`, `workflows`, `tools`, `datasets`, `memory`, `scores`, `observability`, `stored-agents`, `mcp`. Actions: `read`, `write`, `create`, `delete`, `execute`, `publish`, `share`.

```typescript
import { SimpleAuth } from '@mastra/core/server'
import { StaticRBACProvider, DEFAULT_ROLES } from '@mastra/core/auth/ee'

export const mastra = new Mastra({
  server: {
    auth: new SimpleAuth({ tokens: { 'admin-key': { id: 'u1', name: 'Alice', role: 'admin' } } }),
    rbac: new StaticRBACProvider({ roles: DEFAULT_ROLES, getUserRoles: user => [user.role] }),
    // or: new StaticRBACProvider({ roleMapping: { 'org:admin': ['*'], 'org:viewer': ['*:read'] }, getUserRoles: u => u.providerRoles })
  },
})
```

`MastraRBACGoogle` reads groups from the Admin Directory API (service account with domain wide delegation, or `accessToken`/`getAccessToken`); it does not read service account env vars automatically. `MastraRBACOkta` needs `apiToken` (`OKTA_API_TOKEN`). `MastraRBACNeon`: bearer JWT requests carry no org roles (their `role` claim is always `authenticated` and ignored), so supply `getUserRoles`. All use `roleMapping` with `_default`.

### FGA

**What:** resource level checks ("can this user do X on this specific resource"). For multi-tenant B2B.

**Imports:** `MastraFGAPermissions`, `FGADeniedError`, types `IFGAProvider`, `FGACheckParams`, `ActorSignal`, `FGARouteConfig`, `FGARouteResolver` from `@mastra/core/auth/ee`; `MastraFGAWorkos` from `@mastra/auth-workos`.

```typescript
import { MastraFGAPermissions } from '@mastra/core/auth/ee'
import { MastraAuthWorkos, MastraFGAWorkos } from '@mastra/auth-workos'

const mastra = new Mastra({
  server: {
    auth: new MastraAuthWorkos({ fetchMemberships: true, mapUserToResourceId: user => user.teamId }),
    fga: new MastraFGAWorkos({
      resourceMapping: {
        agent: { fgaResourceType: 'team', deriveId: ctx => ctx.user.teamId },
        thread: { fgaResourceType: 'workspace-thread', deriveId: ({ resourceId }) => resourceId },
      },
      permissionMapping: {
        [MastraFGAPermissions.AGENTS_EXECUTE]: 'manage-workflows',
        [MastraFGAPermissions.MEMORY_READ]: 'read',
      },
      requireForProtectedRoutes: true,
      auditProtectedRoutes: 'warn', // or 'error' to fail startup
    }),
    storedResources: { scope: true }, // or { metadataKey, resolve, requireScope }
  },
})
```

Enforcement points: agent `generate`/`stream` (`agents:execute`), built-in workflow routes and `Workflow.execute()` (`workflows:execute`), tool execution (`tools:execute`), MCP tool execution, thread/memory (`memory:read|write|delete`), resource working memory, stored resource routes, and custom routes with `fga` metadata on `createRoute({ fga: { resourceType, resourceIdParam, permission } })` or via `resolveRouteFGA`. With `server.fga` configured, a protected action without an authenticated user is denied.

Not checked by core FGA: direct SDK calls to `createRun().start()`, `resume()`, `restart()`. Guard them in app code.

FGA authorizes but does not filter shared storage: enable `storedResources.scope` for multi-tenant stored agents, prompt blocks, MCP clients, scorers, skills, workspaces.

Use `thread` (not legacy `memory`) as the resource mapping key. For `MCPServer` instances on FGA enabled Mastra, configure `mapAuthInfoToUser`.

System actors (scheduled/autonomous runs): pass `actor: true` or `{ actorKind: 'system', agentId, permissions, scope, sourceWorkflow, propagate }`. Implement `requireActor` to enforce least privilege; otherwise trusted actors bypass `require()` after a tenant scope check (requires a trusted `organizationId`). `actor.permissions` is an untrusted claim. Built-in agent HTTP routes strip `actor` and ignore client `organizationId`. Durable workflows do not restore the actor on resume; pass it every time. `propagate: true` forwards into declarative `.then(agent)`/`.then(tool)` steps only; the `true` shorthand never propagates.

---

## 9. Studio and Studio auth

**What:** React SPA for chatting with agents, running workflows and tools, editing request context, MCP servers page, workspaces browser, scorers, datasets, experiments, observability (metrics, traces, logs), processors, Knowledge (alpha).

**Run locally:** `mastra dev` (or the project `dev` script) serves Studio at `http://localhost:4111` and REST under `/api`; edits under `src/mastra/` hot restart. `mastra dev --https` generates local certs.

**Studio settings UI:** Mastra instance URL, API prefix (default `/api`), custom headers (for example `Authorization: Bearer <jwt>`), theme.

**Env knobs in docs:** `AUTO_BLOCK_EXTERNAL_PROVIDERS=true` limits model picker to custom gateways; `MASTRA_STUDIO_BASE_PATH=/agents` for subpath hosting of standalone Studio; `server.studioBase` for subpath when served by the API.

**Model editing:** agents with `editor: { model: true }` persist Models panel edits through Editor (needs `MastraEditor` plus agent storage, else HTTP 500); otherwise edits change only the in memory agent and vanish on restart. Function valued model lists are read only.

### Studio auth

Setting `server.auth` gives Studio a login screen and protects all routes. Studio discovers login methods via `GET /api/auth/capabilities`. Login UI adapts: SSO button, email/password form, or both; sign up can be disabled per provider. RBAC hides actions the user lacks.

```typescript
import { SimpleAuth } from '@mastra/core/server'
export const mastra = new Mastra({
  server: { auth: new SimpleAuth({ tokens: { 'my-api-key': { id: 'user-1', name: 'Alice', role: 'admin' } } }) },
})
```

Token handoff: open `https://your-studio-host/?auth_header=Bearer%20your-token`. Studio reads it once, sends it as `Authorization` on every request, strips it from the URL, keeps it in memory only (lost on reload). URL tokens can leak through history, referrers and access logs.

A separate `studio.auth` may be configured; Studio requests then use it instead of `server.auth` (docs-studio-knowledge).

On the Mastra platform, Studio uses platform injected org auth and your `server.auth` covers API routes only; `MASTRA_PLATFORM_STUDIO_AUTH=disabled` opts out.

### Studio deployment (self-hosted)

Three options:

1. **Standalone:** `npm install -g mastra` then `mastra studio` serves static UI on `http://localhost:3000`, connecting to `http://localhost:4111` by default (form prompts for URL and prefix if unreachable). Uses Node `http` plus `serve-handler`. Run under PM2 or Docker.
2. **Alongside the API:** `mastra build --studio` writes `.mastra/output/studio`; start with `MASTRA_STUDIO_PATH=.mastra/output/studio node .mastra/output/index.mjs`.
3. **CDN/static host:** cannot upload built assets directly (runtime config). Build a Vite wrapper that copies `node_modules/mastra/dist/studio` and replaces `%%PLACEHOLDER%%` values from env: `MASTRA_SERVER_HOST`, `MASTRA_SERVER_PORT`, `MASTRA_SERVER_PROTOCOL`, `MASTRA_API_PREFIX`, `MASTRA_HIDE_CLOUD_CTA`, `MASTRA_CLOUD_API_ENDPOINT`, `MASTRA_EXPERIMENTAL_FEATURES`, `MASTRA_TEMPLATES`, `MASTRA_TELEMETRY_DISABLED`, `MASTRA_REQUEST_CONTEXT_PRESETS`, `MASTRA_EXPERIMENTAL_UI`, `MASTRA_STUDIO_BASE_PATH`. `VercelDeployer` can deploy Studio automatically.

A connected Studio has full access to agents, workflows and tools: put it behind auth or VPN, configure CORS.

### Studio observability

Needs an observability storage backend. Local quickstart: `@mastra/observability`, `@mastra/libsql`, `@mastra/duckdb`:

```ts
import { Mastra } from '@mastra/core/mastra'
import { LibSQLStore } from '@mastra/libsql'
import { DuckDBStore } from '@mastra/duckdb'
import { MastraCompositeStore } from '@mastra/core/storage'
import { Observability, MastraStorageExporter, MastraPlatformExporter, SensitiveDataFilter } from '@mastra/observability'

export const mastra = new Mastra({
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({ id: 'mastra-storage', url: 'file:./mastra.db' }),
    domains: { observability: await new DuckDBStore().getStore('observability') },
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [new MastraStorageExporter(), new MastraPlatformExporter()],
        spanOutputProcessors: [new SensitiveDataFilter()],
      },
    },
  }),
})
```

Metrics need DuckDB, ClickHouse, or `PostgresStoreVNext` with observability domain; LibSQL, MSSQL, MongoDB do not support metrics. Custom metadata columns and advanced filters need a store with `queryTraces` (for example DuckDB). `MastraPlatformExporter` only sends when `MASTRA_PLATFORM_ACCESS_TOKEN` is set.

### Studio Knowledge (alpha)

Routes are off by default: `server: { apiRoutes: [...KNOWLEDGE_ROUTES] }` with `knowledge: { company: knowledge }` (import `KNOWLEDGE_ROUTES`, `MASTRA_KNOWLEDGE_PRINCIPALS_KEY` from `@mastra/server/server-adapter`; needs core 1.81.0+). Without auth, anyone reachable reads everything. With auth, set `MASTRA_KNOWLEDGE_PRINCIPALS_KEY` (array of scopes or `'all'`) in `authorize`, or in middleware when the provider defines `authorizeUser`. Not an isolation boundary in alpha. NestJS adapter does not serve these routes.

---

## 10. Editor (`@mastra/editor`)

**What:** a CMS for agents. Collaborators edit instructions, tools and tool descriptions (and optionally static model lists) in Studio, with drafts, publishing, versions and prompt blocks.

**Install / import:** `npm install @mastra/editor @mastra/libsql`; `import { MastraEditor } from '@mastra/editor'`; tool providers `ComposioToolProvider` (`@mastra/editor/composio`), `ArcadeToolProvider` (`@mastra/editor/arcade`); `createBuilderAgent` (`@mastra/editor/ee`, EE gated). Stored MCP clients need `@mastra/mcp`.

**Constructor options:** `logger`, `toolProviders`, `processorProviders` (for example `moderationProvider` from `@mastra/core/processor-provider`), `filesystems` (built-in `local`), `sandboxes` (built-in `local`), `blobStores` (fallback storage `blobs` domain), `browsers` (no built-ins), `workspaces`, `builder`, `source: 'db' | 'code'` (default `'db'`), `codePath` (default `'./mastra/editor'`).

```typescript
import { Mastra } from '@mastra/core'
import { MastraEditor } from '@mastra/editor'
import { ComposioToolProvider } from '@mastra/editor/composio'
import { LibSQLStore } from '@mastra/libsql'

export const mastra = new Mastra({
  agents: { supportAgent },
  storage: new LibSQLStore({ id: 'mastra-storage', url: 'file:./mastra.db' }),
  editor: new MastraEditor({
    toolProviders: { composio: new ComposioToolProvider({ apiKey: process.env.COMPOSIO_API_KEY! }) },
  }),
})
```

**Agent `editor` field:**

| Value | Collaborators can change | Code must provide |
| --- | --- | --- |
| omitted | instructions, tools, tool descriptions | `instructions` |
| `false` | nothing | `instructions` |
| `{ instructions: true }` | instructions (Studio owned, fails closed until published) | no `instructions` |
| `{ tools: true }` | tools and descriptions | no `tools` |
| `{ tools: { description: true } }` | descriptions only | the tools |
| `{ model: true }` | static fallback list | static array with stable entry `id`s |

**Storage:** database (default, or a separate `editor` store inside `MastraCompositeStore`), or `source: 'code'` writing `<codePath>/agents/<agentId>.json` reviewable in Git. Source control provider via env requires `MASTRA_SOURCE_PROVIDER=github`, an endpoint var and a platform token.

**Versioning:** saving creates an inactive draft; `activeVersionId` is published. `editor.agent.update()` does not publish; publish with `editor.agent.update({ id, status: 'published', activeVersionId })`. REST `PATCH /api/stored/agents/:id` creates a draft unless `autoPublish: true`; `POST /api/stored/agents/:id/versions/:versionId/activate` publishes. Select versions with `mastra.getAgentById(id, { status: 'draft' | 'published' })` or `{ versionId }`, or `?status=draft` / `?versionId=` on `/api/agents/:id`. Sub-agent version precedence: direct call `versions` > request body/context > `Mastra({ versions })` default.

**Prompt blocks:** types `text`, `prompt_block`, `prompt_block_ref`. Templates `{{userName}}`, `{{user.name}}`, `{{task || 'request'}}` from request context; unresolved placeholders stay literal. Display conditions with operators `equals`, `not_equals`, `contains`, `not_contains`, `greater_than`, `less_than`, `*_or_equal`, `in`, `not_in`, `exists`, `not_exists`; `AND`/`OR` groups up to three levels. REST under `/api/stored/prompt-blocks`.

**Tools resolution order (later replaces earlier on ID collision):** code tools, registered stored tools, MCP tools, legacy integration tools, V1 tool provider tools. MCP tool IDs are `serverName_toolName`. Agent level MCP filter: `{ tools: {} }` means all, omitted means none. Stored HTTP MCP definitions accept no arbitrary headers; `mastra__authToken` in request context is forwarded as bearer.

**Visibility (with `server.auth`):** stored agents are owned and `private` by default; other users see them as nonexistent (404). Owners, `*`, `stored-agents:*`, `stored-agents:admin`, and per id grants can access. Without `server.auth`, stored agents have no owner and are public.

**Namespaces:** `mastra.getEditor()` exposes `agent`, `prompt`, `mcp`, `mcpServer`, `scorer`, each with `create`, `getById`, `update`, `delete`, `list`, `listResolved`, `clearCache` (plus `agent.applyStoredOverrides`, `agent.clone`, `prompt.preview`, `scorer.resolve`). Provider interfaces (`BlobStoreProvider`, `BrowserProvider`, `FilesystemProvider`, `SandboxProvider` from `@mastra/core/editor`; `ProcessorProvider` from `@mastra/core/processor-provider`) each define `id`/`info`, `configSchema`, and a `create*` factory. Missing browser/filesystem/sandbox providers log a warning and omit the resource; an unregistered workspace provider throws.

---

## 11. Deployment (self-hosted)

### Build artifacts

- `mastra build` produces `.mastra/output/` (run `node .mastra/output/index.mjs`; `index.mjs` and `package.json` live there). Note: this repo's `AGENTS.md` says to use the `dev` and `build` package scripts rather than invoking `mastra` directly.
- `mastra build --studio` adds `.mastra/output/studio`.
- `mastra worker build --output-dir .mastra/worker` produces a worker artifact.
- File based agent discovery runs only through `mastra dev`/`mastra build`; apps that import `mastra` directly through a framework or adapter must register agents in code.

### Docker (from docs-deployment-workers)

```dockerfile
FROM node:22-alpine
ARG MASTRA_OUTPUT=.mastra/output
WORKDIR /app
COPY ${MASTRA_OUTPUT}/package.json ${MASTRA_OUTPUT}/.npmrc* ./
RUN npm install --omit=dev
COPY ${MASTRA_OUTPUT}/ .
EXPOSE 4111
CMD ["node", "index.mjs"]
```

### PubSub backend (event bus for workflows, schedules, background tasks, signals, resumable streams)

| Backend | Scope | Mode | Import |
| --- | --- | --- | --- |
| `EventEmitterPubSub` (default) | single process | pull and push | `@mastra/core/events` |
| `UnixSocketPubSub` | multiple processes, one host | push | `@mastra/core/events` |
| `RedisStreamsPubSub` | distributed | pull, leases across hosts | `@mastra/redis-streams` |
| `ValkeyStreamsPubSub` | distributed | pull | (named in workers doc) |
| `GoogleCloudPubSub` | distributed | pull, no cross host leases | `@mastra/google-cloud-pubsub` |
| `CachingPubSub` wrapper | adds replay for in process | | `@mastra/core/events` + `InMemoryServerCache` from `@mastra/core/cache` |

```typescript
import { RedisStreamsPubSub } from '@mastra/redis-streams'
export const mastra = new Mastra({ pubsub: new RedisStreamsPubSub({ url: process.env.REDIS_URL, keyPrefix: 'mastra:my-app' }) })
```

Any multi-instance deployment needs a distributed PubSub: signals must reach the instance owning a run, and with the in memory default each booting instance restarts others' active evented workflow runs.

### Workers (beta)

Types: orchestration (consumes workflow events; needs a pull mode backend), scheduler (polls storage for cron; producer only), background tasks (tool calls with `background: { enabled: true }`).

In process by default. The generated server starts workers; with a server adapter call `mastra.startWorkers()` after listening.

`MASTRA_WORKERS` values: `false` (API process in split deploy), `orchestration`, `scheduler`, `backgroundTasks`, or a comma list. Set it on every process; any value switches workflows that declare `schedule` to the evented engine, and every process must use the same engine. `mastra worker start orchestration` sets it; bare `mastra worker start` does not.

Split deployment needs: distributed PubSub, shared storage, `MASTRA_STEP_EXECUTION_URL=http://api:4111/api` (include `/api`) on the orchestration worker, `MASTRA_WORKER_AUTH_TOKEN` matching an API auth token. Workers are private: no public URL; each listens on `PORT` (default 4111) for `/health` (503 while initializing, 200 ready) and `/config` (authorized callers). Use `/health` for readiness; add a startup probe or delay before using it for liveness.

Docker Compose example (abridged from docs): `api` with `MASTRA_WORKERS: 'false'`, `WORKER_TOKEN`, port `4111:4111`, healthcheck `wget -qO- http://localhost:4111/api/agents`; `orchestration-worker` with `MASTRA_WORKERS: orchestration`, `MASTRA_STEP_EXECUTION_URL`, `MASTRA_WORKER_AUTH_TOKEN`; `scheduler-worker` (`scheduler`); `background-task-worker` (`backgroundTasks`); shared `DATABASE_URL` (Postgres) and `REDIS_URL`. Scale with `docker compose up -d --scale orchestration-worker=3`. Kubernetes: one Deployment per role, same image and Secret; the `mastra-projects` Helm chart renders these.

Reliability facts: no dead letter queue; scheduler claim then publish is not one transaction (occurrences can be lost or duplicated, overlapping occurrences fire on time); elapsed schedules are not replayed after restart; steps can run more than once (make side effects idempotent); keep `reclaimIdleMs` at 30 s or more (default 60 s); runs can stay `running` after an API crash (use `recovery.durableAgents: 'auto'` for durable agents). Custom storage adapters must implement `updateScheduleNextFire` atomically.

### Serverless notes (channels, MCP)

Vercel and AWS Lambda freeze after responding: pass `waitUntil` (Vercel: `@vercel/functions`) in agent `channels`. Cloudflare Workers and Netlify are auto detected. `server.timeout` still applies alongside platform limits (Vercel `maxDuration`). Browser screencast packages (`ws`, `@hono/node-ws`) are incompatible with serverless.

---

## 12. Framework integrations

Two patterns appear in the docs:

**A. Mount Mastra's full API inside your server (server adapters).** `new MastraServer({ app, mastra })` then `await server.init()`. Routes appear under `/api` (for example `POST /api/agents/weather-agent/generate`).

| Framework | Package | Wiring |
| --- | --- | --- |
| Express | `@mastra/express` | `import { MastraServer } from '@mastra/express'`; `app.use(express.json())` before `new MastraServer({ app, mastra })` |
| Hono | `@mastra/hono` | `new Hono<{ Bindings: HonoBindings; Variables: HonoVariables }>()`; `new MastraServer({ app, mastra })` |
| Next.js | `@mastra/next` + `hono` | catch-all route exporting `createNextRouteHandler({ mastra, prefix })` |
| TanStack Start | `@mastra/tanstack-start` + `hono` | `createFileRoute('/api/$')({ server: { handlers: createStartRouteHandler({ mastra }) } })` |
| NestJS | `@mastra/nestjs` | `MastraModule.register({ mastra })` in `AppModule`; inject `MastraService` or `@Inject(MASTRA)` |
| Fastify, Koa | `@mastra/fastify`, `@mastra/koa` | listed as prebuilt adapters (no page here) |

```typescript
// Express
import express from 'express'
import { MastraServer } from '@mastra/express'
import { mastra } from './mastra'

const app = express()
app.use(express.json())
const server = new MastraServer({ app, mastra })
await server.init()
app.listen(process.env.PORT || 3000)
```

```typescript
// Next.js catch-all (prefix must match mount path; default '/api')
import { mastra } from '@/mastra'
import { createNextRouteHandler } from '@mastra/next'
export const { GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD } = createNextRouteHandler({ mastra })
// mounted at src/app/api/mastra/[...mastra]/route.ts => createNextRouteHandler({ mastra, prefix: '/api/mastra' })
```

Adapter caveats: Hono `server.middleware` does not run on Express/Fastify/Koa/NestJS adapters; call `mastra.startWorkers()` yourself; NestJS registers a catch-all `@All('*')` controller, so import `MastraModule` last or mount under a prefix; NestJS needs `@nestjs/platform-express`; NestJS ESM projects need `.js` on relative imports, CommonJS projects must drop the top level `await` DuckDB store; TanStack Start adapter uses an in memory A2A task store.

Next.js config: `serverExternalPackages: ['@mastra/*']` in `next.config.ts` (native modules like DuckDB). Sharing a LibSQL DB between `next dev` and `mastra dev` needs an absolute `file:` path. TanStack Start: exclude `@mastra/duckdb` and `execa` from `optimizeDeps`, add `/^@duckdb\//` to Nitro `rollupConfig.external`. Angular: exclude `src/mastra/**` in `tsconfig.app.json`.

**B. Call agents from framework routes with AI SDK UI (`@mastra/ai-sdk`).** Next.js, Astro, Nuxt, SvelteKit use `handleChatStream({ mastra, agentId, params })` plus `createUIMessageStreamResponse` from `ai`; history via `memory.recall()` and `toAISdkMessages(..., { version: 'v7' })` (Next.js) or `toAISdkV5Messages` (Astro, Nuxt, SvelteKit) from `@mastra/ai-sdk/ui`. Angular, React+Vite, Electron run the standalone Mastra server and add `chatRoute({ path: '/chat/:agentId' })` from `@mastra/ai-sdk` to `server.apiRoutes`, then point `DefaultChatTransport` at `http://localhost:4111/chat/<agentId>`. Electron also needs `server.cors` and a CSP `connect-src` for the server URL.

```typescript
import { chatRoute } from '@mastra/ai-sdk'
export const mastra = new Mastra({
  server: {
    cors: { origin: ['https://app.example.com'], allowMethods: ['*'], allowHeaders: ['*'] },
    apiRoutes: [chatRoute({ path: '/chat/:agentId' })],
  },
})
```

Custom adapters: extend `MastraServer<TApp, TRequest, TResponse>` from `@mastra/server/server-adapter`; implement `registerContextMiddleware`, `registerAuthMiddleware`, `registerHttpLoggingMiddleware`, `registerRoute`, `getParams`, `sendResponse` (types `json`, `stream`, `datastream-response`, `mcp-http`, `mcp-sse`), `stream`. Use `cancelReaderOnResponseClose` and `writeWithBackpressure` for Node responses. Constructor options: `app`, `mastra`, `prefix` (`'/api'`), `openapiPath`, `bodyLimitOptions`, `streamOptions` (`{ redact: true }`), `customRouteAuthConfig`, `tools`, `taskStore`, `customApiRoutes`, `mcpOptions`. Conformance tests: `@mastra/server-adapters-test-suite` (`createRouteAdapterTestSuite`, `createStreamDisconnectTestSuite`). Use `mastra studio` to get Studio with a custom adapter.

---

## 13. Channels (Slack, Teams, Discord, Telegram, WhatsApp, iMessage, GitHub, Ring)

**What (core 1.22.0+):** agents receive platform messages via Chat SDK adapters, run the normal pipeline, and stream replies back. Two setups: self managed adapters on the agent, or Mastra Connect (`@mastra/connect`, credentials on the Mastra platform) via `channels: await channels({ providers: [...] })` on `Mastra`.

```typescript
import { Agent } from '@mastra/core/agent'
import { createSlackAdapter } from '@chat-adapter/slack'

export const yourAgent = new Agent({
  id: 'your-agent',
  name: 'Your Agent',
  instructions: 'You are a helpful assistant.',
  model: 'openai/gpt-6.1-sol',
  channels: {
    adapters: {
      slack: { adapter: createSlackAdapter(), toolApprovers: 'anyone' },
    },
    threadContext: { maxMessages: 10 },
  },
})
// Register storage on Mastra so subscriptions and approvals survive restarts.
```

Replies post as markdown by default; set `textFormat: 'plain'` on an adapter to post literal text.

**Webhook route (auto registered):** `/api/agents/<AGENT_ID>/channels/<PLATFORM>/webhook`. Platform key is the adapter key. Channel webhooks are public routes verified by platform signatures, not by `server.auth`. A `200` means received; Mastra owns errors after that (default posts `❌ Error: {message}`, customize with `formatError`). Verification failures `401`, bad body `400`, transient state `503`.

**Adapter options:** `toolApprovers` (`'anyone'`), `toolDisplay` (`'text'`, `'hidden'`, or a function returning `{ kind: 'post', message }`), `textFormat: 'plain'`, `textDisplay: 'hidden'`, `gateway` (Photon). Channel level: `threadContext` (`maxMessages`, `addSystemMessage`), `handlers` (`onDirectMessage`, `onMention`, `onSubscribedMessage`, `onAction`, `onSlashCommand`), `inlineMedia` (default `['image/*']`), `inlineLinks`, `waitUntil`, `resolveWaitUntil`, `state` (for example `createRedisState()` from `@chat-adapter/state-redis`), `resolveResourceId`, `resolveThreadId`, `chatOptions` (`concurrency`, `logger`).

**Request context:** `requestContext.get('channel')` returns `ChannelContext` (`import type { ChannelContext } from '@mastra/core/channels'`): `platform`, `userId`, `userName`, `isDM`, `channelId`, `threadId`, `botUserId`, `botUserName`, `botMention`.

**Logging:** `toChatLogger(logger, { component, minLevel })` from `@mastra/core/channels` for adapters; Chat SDK records have `component: 'chat-sdk'`, Mastra channel logs `CHANNEL`. Logger `redact` does not apply to logs exported to observability.

**Provider API:** `ChannelProvider` (`id`, `getRoutes`, `initialize`, `configure`, `getInfo`, `connect`, `disconnect`, `listInstallations`); built-ins `SlackProvider` (`@mastra/slack`), `TelegramProvider`. Register under `new Mastra({ channels: { slack: new SlackProvider({ refreshToken, baseUrl }) } })`; access `mastra.channels.slack`, `mastra.getChannelProvider<T>(id)`, `mastra.resolveChannels()`.

**Per platform env vars (self managed):**

| Platform | Package | Env |
| --- | --- | --- |
| Slack | `@chat-adapter/slack` | `SLACK_SIGNING_SECRET`, `SLACK_BOT_TOKEN` |
| Discord | `@chat-adapter/discord` | `DISCORD_BOT_TOKEN`, `DISCORD_PUBLIC_KEY`, `DISCORD_APPLICATION_ID` |
| Telegram | `@chat-adapter/telegram` | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET_TOKEN`, `TELEGRAM_BOT_USERNAME` |
| Teams | `@chat-adapter/teams` (`appType: 'SingleTenant'`) | `TEAMS_APP_ID`, `TEAMS_APP_PASSWORD`, `TEAMS_APP_TENANT_ID` |
| WhatsApp | `@chat-adapter/whatsapp` | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN` |
| iMessage (Photon) | `@photon-ai/chat-adapter-imessage` | `IMESSAGE_PROJECT_ID`, `IMESSAGE_PROJECT_SECRET`, `IMESSAGE_WEBHOOK_SECRET` (or self hosted `IMESSAGE_SERVER_URL`, `IMESSAGE_API_KEY`, `IMESSAGE_PHONE`) |
| iMessage (Linq) | `@linqapp/chat-sdk-adapter` | `LINQ_API_KEY`, `LINQ_WEBHOOK_SECRET` |
| Ring (signals) | `@mastra/ring-signals` | `RING_CLIENT_ID`, `RING_CLIENT_SECRET`, `RING_HMAC_KEY`, `RING_BASE_URL`, `MASTRA_ENCRYPTION_KEY` |
| GitHub PR signals | `@mastra/github-signals` | needs `gitcrawl`, `sqlite3`, authenticated `gh` on PATH |

Connect based setups (Slack chat, Discord, Telegram, Teams) need `MASTRA_SERVER_URL` set to your public URL when self hosting and `MASTRA_ENCRYPTION_KEY` for stored secrets (Telegram webhook secret, Teams bot credential; without it secrets are stored unencrypted or a key is derived from the platform token).

**Security:** Slack has no user allowlist; anyone in the workspace (and external Slack Connect members in shared channels) can reach the agent and its tools. Gate on `channel.userId` in processors or tools. iMessage cannot submit approvals (use `toolDisplay: 'text'`, avoid approval gated tools). Ring routes under `/ring` are unauthenticated (signature/nonce verified); rate limit `/ring/token`. Slack expects a 200 within 3 s and retries up to three times; Ring expects a response within 5 s.

---

## 14. Voice

**What:** TTS (`speak`), STT (`listen`), and realtime speech to speech (`connect`, `send`, `answer`, events) on agents via the `voice` property.

**Imports:** `MastraVoice`, `CompositeVoice` from `@mastra/core/voice`. Providers: `@mastra/voice-openai` (`OpenAIVoice`), `@mastra/voice-openai-realtime` (`OpenAIRealtimeVoice`), `@mastra/voice-azure`, `@mastra/voice-elevenlabs`, `@mastra/voice-google`, `@mastra/voice-google-gemini-live` (`GeminiLiveVoice`), `@mastra/voice-cloudflare`, `@mastra/voice-deepgram`, `@mastra/voice-inworld` (`InworldVoice`, `InworldRealtimeVoice`), `@mastra/voice-speechify`, `@mastra/voice-sarvam`, `@mastra/voice-murf`, `@mastra/voice-aws-nova-sonic` (`NovaSonicVoice`), `@mastra/voice-xai-realtime` (`XAIRealtimeVoice`); also `GladiaVoice`, `ModelsLabVoice`. Audio helpers: `@mastra/node-audio` (`playAudio`, `getMicrophoneStream`), `@mastra/node-speaker`. Realtime phone/browser calls: LiveKit integration.

```typescript
import { Agent } from '@mastra/core/agent'
import { CompositeVoice } from '@mastra/core/voice'
import { OpenAIVoice } from '@mastra/voice-openai'
import { ElevenLabsVoice } from '@mastra/voice-elevenlabs'

const voice = new CompositeVoice({
  input: new OpenAIVoice({ listeningModel: { name: 'whisper-1', apiKey: process.env.OPENAI_API_KEY } }),
  output: new ElevenLabsVoice(),
})

export const voiceAgent = new Agent({
  id: 'voice-agent',
  name: 'Voice Agent',
  instructions: 'You are a voice assistant.',
  model: 'openai/gpt-6.1-sol',
  voice,
})

const transcript = await voiceAgent.voice.listen(audioStream, { filetype: 'm4a' })
const audio = await voiceAgent.voice.speak(`You said: ${transcript}`, { speaker: 'default' })
```

`CompositeVoice` accepts `input`, `output`, `realtime`; AI SDK models (`openai.transcription('whisper-1')`, `elevenlabs.speech('eleven_turbo_v2')`) are auto wrapped. If `realtime` is set it handles `speak`/`listen`/`getSpeakers`; throws `MastraError` when no suitable provider exists.

**Realtime per session (production):** a static `voice` instance is shared across requests; realtime providers keep WebSocket, tools, instructions and request context state, so concurrent sessions can clobber each other. Use a resolver:

```typescript
export const agent = new Agent({
  id: 'support-line',
  name: 'Support Line',
  instructions: ({ requestContext }) => `Help user ${requestContext.get('user')}.`,
  model: 'openai/gpt-6.1-sol',
  voice: ({ requestContext }) => new OpenAIRealtimeVoice({ apiKey: requestContext.get('apiKey') }),
})
const v = await agent.getVoice({ requestContext })
await v.connect() // you own lifecycle: call close()/disconnect()
```

With a resolver, `agent.voice` throws (no request context) and Mastra does not add agent tools/instructions to the instance. OpenAI Realtime `connect()` rejects on handshake failure; `connectTimeoutMs` (constructor, default 15000); retry on the same instance; catch the promise (an `error` listener is not enough). Events: `speaker`, `speaking`, `writing`, `error`, `tool-call-start`, `tool-call-result`, `session.*`, `response.*` (vary by provider). `addTools()` and `addInstructions()` should be called before `connect()`.

Custom provider: extend `MastraVoice`, implement abstract `speak()` and `listen()`; optional `getSpeakers`, `connect`, `send`, `answer`, `addTools`, `close`, `on`, `off`.

---

## 15. Logging

**Import:** `import { PinoLogger } from '@mastra/loggers'`; transports `FileTransport` (`@mastra/loggers/file`), `UpstashTransport` (`@mastra/loggers/upstash`); `createCustomTransport` (`@mastra/core/logger`).

**Options:** `name`, `level` (`debug|info|warn|error|silent`), `transports`, `overrideDefaultTransports`, `formatters`, `redact`, `prettyPrint` (default `true`; set `false` for raw JSON lines to aggregators), `mixin`, `customLevels`, `serializers` (default `error` key uses Pino's error serializer).

```typescript
import { Mastra } from '@mastra/core'
import { PinoLogger } from '@mastra/loggers'

export const logger = new PinoLogger({
  name: 'Mastra',
  level: 'info',
  prettyPrint: false,
  redact: ['req.headers.authorization'],
  mixin() { return { service: 'agents-api' } },
})
export const mastra = new Mastra({ logger })
```

Export the logger from its own module (for example `src/mastra/logger.ts`) so channel adapters can reuse it via `toChatLogger`. Studio log views read logs forwarded to observability storage; forwarding is on by default when observability is configured.

---

## 16. Other uncovered topics (brief)

**Browser (`docs-browser.md`):** providers `AgentBrowser` (`@mastra/agent-browser`, Playwright), `StagehandBrowser` (`@mastra/stagehand`, Browserbase native), `FirecrawlBrowser` (`@mastra/browser-firecrawl`), `BrowserViewer` (CLI). Assign with `browser` on `Agent`. `cdpUrl` connects to any CDP service. Screencast needs `ws` and `@hono/node-ws`. Recording via `recording.outputDir` (Motion-JPEG AVI, 30 s default, 120 s cap, one active per process).

**Classifier (`docs-classifier.md`, core 1.69.0+):** `import { Classifier } from '@mastra/core/classifier'`; needs a provider `decisionModel()` (not a `'provider/model'` string). Questions `choice`, `score`, `boolean`; `decide({ state })` returns answers keyed by name; check `type === 'refusal'`. Used by workflow `.classifier()`, `ClassifierProcessor`, `ModelSelectionProcessor`, `createClassifierScorer()`. State is forwarded to the provider, so redact sensitive fields.

**Develop (`docs-develop.md`):** `npx mastra dev`; `npx mastra api --url http://localhost:4111 agent run agent '{"messages":"Hello"}'`; `npx skills add mastra-ai/skills`. File based agents: `src/mastra/agents/<id>/config.ts` with `agentConfig({ model })` from `@mastra/core/agent` plus `instructions.md`; extensions `tools/`, `skills/`, `memory.ts`, `workspace.ts`, `subagents/`.

---

## Self-hosting checklist

Network and process
- [ ] Bind correctly: `server.host`/`MASTRA_HOST` defaults to `localhost`; set `0.0.0.0` in containers. Port from `PORT` (default `4111`).
- [ ] Build with the project `build` script (wraps `mastra build`); run `node .mastra/output/index.mjs` with `npm install --omit=dev` in the output dir. Use Node 22 (Dockerfile uses `node:22-alpine`; client SDK and guides need `v22.13.0`+).
- [ ] Set `server.timeout` (default 3 min) above your longest agent turn; on serverless raise the platform limit too.
- [ ] Set `server.drainTimeout` for rolling deploys; keep `2 x drainTimeout + 5s` under the orchestrator grace period. Do not disable `handleShutdownSignals` unless you call `mastra.shutdown()`.
- [ ] Raise `server.bodySizeLimit` (4.5 MB default) if you accept attachments.
- [ ] TLS: terminate at ingress or service mesh, including internal worker to API traffic. `server.https` is for the dev server.

Auth and isolation
- [ ] Configure `server.auth`. Without it every route, Studio, worker endpoints (`/api/workflows/events`, `/steps/execute`) and Knowledge routes are public.
- [ ] Do not use `SimpleAuth` for end users; fine for API keys, CI, worker tokens (load from env).
- [ ] Set `mapUserToResourceId` (non-empty string) or set `MASTRA_RESOURCE_ID_KEY` in middleware; otherwise authenticated users can read each other's threads and the server trusts client `resourceId`.
- [ ] Review every `requiresAuth: false` route; middleware never runs on them. Channel and Ring webhooks are public and rely on platform signatures; keep `SLACK_SIGNING_SECRET` and peers set.
- [ ] If you change `apiPrefix`, update `server.auth.protected`/`public`, middleware paths, `MastraClient` `apiPrefix`, Studio API prefix, and `MASTRA_STEP_EXECUTION_URL`.
- [ ] Cookie based sessions from another origin: `credentials: 'include'` on the client and a concrete CORS origin with `credentials: true` on the server.
- [ ] Remove `observability:read` from roles that should not see other users' traces (default `viewer` has it via `*:read`).
- [ ] Multi-tenant stored resources: enable `server.storedResources.scope`. With FGA, consider `requireForProtectedRoutes: true` and `auditProtectedRoutes: 'error'`.
- [ ] EE license needed in production for RBAC, FGA, and third party Studio sign in.
- [ ] Set cookie passwords (32+ chars) for Google/Okta session cookies so sessions survive restarts; set `MASTRA_ENCRYPTION_KEY` for channel and Ring token storage.

CORS
- [ ] `server.cors` defaults to `origin: '*'`, `credentials: false`. Restrict `origin` to your frontends. Use per route `cors` on `registerApiRoute` for exceptions. Electron and browser SPAs calling the API need it.

Studio exposure
- [ ] Decide: no Studio in prod, standalone `mastra studio` (port 3000) behind VPN/auth, or `mastra build --studio` plus `MASTRA_STUDIO_PATH`. Studio has full access to agents, workflows and tools.
- [ ] Use `server.studioBase` or `MASTRA_STUDIO_BASE_PATH` for subpath hosting behind a proxy.
- [ ] Avoid `?auth_header=` links where URLs are logged.
- [ ] OpenAPI and Swagger are off in prod; enable `server.build.openAPIDocs`/`swaggerUI` only if needed.

MCP endpoint
- [ ] `/api/mcp` is served in prod only with `server.auth`. Install `@mastra/mcp` or it returns 501. Set `server.mcp.oauth.resource` to the public URL behind a proxy (also enables audience checks) and forward `/.well-known/oauth-protected-resource*` to Mastra. Consider `requireAudience: true`, `readOnly`, and dropping observability toolsets.

Scale out and workers
- [ ] More than one instance: configure a distributed PubSub (`RedisStreamsPubSub` recommended for leases) and shared storage (Postgres, LibSQL, MySQL, MongoDB, Spanner, Convex for schedules).
- [ ] Split workers: `MASTRA_WORKERS` on every process (`false` on API), `MASTRA_STEP_EXECUTION_URL` with `/api`, `MASTRA_WORKER_AUTH_TOKEN` accepted by API auth, workers on a private network.
- [ ] Server adapters: call `mastra.startWorkers()` after listening.
- [ ] Make workflow steps and channel handlers idempotent (redelivery, duplicate webhooks). Use `createRedisState()` for channel dedup across instances.

Health checks
- [ ] Workers: `GET /health` on `PORT` (503 initializing, 200 ready); `/config` is authorized only. Use a startup probe.
- [ ] API: the docs' Compose healthcheck hits `GET /api/agents` (requires auth once auth is on); for an unauthenticated probe add a custom route such as `registerApiRoute('/health-check', { method: 'GET', requiresAuth: false, ... })`.

Observability and logs
- [ ] Use DuckDB, ClickHouse or `PostgresStoreVNext` for metrics; add `SensitiveDataFilter`. Set `PinoLogger` `prettyPrint: false` for aggregators and configure `redact`. Remember logger `redact` does not apply to exported observability logs.

Env var quick list
`PORT`, `MASTRA_HOST`, `MASTRA_JWT_SECRET` (example name), `JWT_AUTH_SECRET`, `JWT_AUTH_JWKS_URI`, `JWT_AUTH_ISSUER`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_JWKS_URI`, `CLERK_ORGANIZATION_ID`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `FIREBASE_SERVICE_ACCOUNT`, `FIRESTORE_DATABASE_ID`, `WORKOS_API_KEY`, `WORKOS_CLIENT_ID`, `WORKOS_REDIRECT_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_COOKIE_PASSWORD`, `GOOGLE_ALLOWED_DOMAINS`, `OKTA_DOMAIN`, `OKTA_CLIENT_ID`, `OKTA_CLIENT_SECRET`, `OKTA_ISSUER`, `OKTA_AUDIENCE`, `OKTA_REDIRECT_URI`, `OKTA_COOKIE_PASSWORD`, `OKTA_API_TOKEN`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `MASTRA_WORKERS`, `MASTRA_STEP_EXECUTION_URL`, `MASTRA_WORKER_AUTH_TOKEN`, `MASTRA_STUDIO_PATH`, `MASTRA_STUDIO_BASE_PATH`, `MASTRA_SERVER_URL`, `MASTRA_ENCRYPTION_KEY`, `MASTRA_PLATFORM_ACCESS_TOKEN`, `MASTRA_PLATFORM_STUDIO_AUTH`, `AUTO_BLOCK_EXTERNAL_PROVIDERS`, `REDIS_URL`, `DATABASE_URL`.

---

## Gotchas and deprecations

Server and routes
- Custom route paths may not start with `apiPrefix` (default `/api`); they are served from root, not under `/api`.
- Middleware paths are not prefixed automatically; with a custom `apiPrefix` you must include it.
- Hono style `server.middleware` silently does nothing on Express, Fastify, Koa, NestJS, Elysia adapters (startup warning only).
- Middleware never runs on `requiresAuth: false` routes, so it cannot protect or block them.
- There is no allowlist for built-in routes; block groups with middleware returning 404.
- `server.mcpOptions.serverless` and `sessionIdGenerator` are accepted for compatibility but have no effect; `reference-server-mastra-server` still describes `serverless` as switching to stateless mode. Treat MCP as always stateless.
- `docs-server-custom-adapters` says "seven abstract methods" (including `registerHttpLoggingMiddleware`) while `reference-server-mastra-server` lists six. Implement all seven.
- OpenAPI and Swagger are dev only unless enabled in `server.build`; Swagger needs `openAPIDocs: true`.
- Stream redaction is on by default and only adjustable through server adapters.
- Requests time out at 3 minutes by default, which is shorter than many long agent runs; MCP workflows also run synchronously within this bound.

Auth
- `mapUserToResourceId` returning empty or throwing turns every authenticated request into a 500.
- `MastraJwtAuth` throws if both `secret` and `jwksUri` (or both env vars) are set, or if `secret` is `''`.
- `CompositeAuth` swallows authentication errors but a throwing `authorizeUser` aborts with 500.
- Providers with `authorizeUser` (and every `CompositeAuth`) bypass a config level `authorize` function entirely.
- An `authorize` function replaces all default rules and role checks; returning `true` everywhere opens every route to any signed in user.
- Supabase default authorization requires an `isAdmin` column in `public.users`; Firebase requires a `user_access/{uid}` document. Override `authorizeUser` if you do not use these.
- Neon bearer JWTs carry no org roles and expire after 15 minutes; revoking a session does not revoke issued JWTs.
- Clerk `organizationId` and `organizationSlug` are mutually exclusive (startup throw). Clerk OAuth must issue JWT access tokens for MCP.
- Google and Okta generated cookie passwords do not survive restarts.
- `MastraRBACGoogle` does not read service account env vars automatically.
- FGA: direct SDK `createRun().start()/resume()/restart()` are not checked. Use `thread`, not the legacy `memory` mapping key. Durable resume does not restore `actor`.
- The built-in MCP endpoint ignores cookies and `apiKey` query params; only bearer headers work. Default `viewer` gets an empty tool list.
- Observability data is not tenant scoped over HTTP or MCP.

Studio and Editor
- Studio Models panel edits are in memory only unless the agent sets `editor: { model: true }` with Editor and agent storage configured.
- `editor.agent.update()` and REST `PATCH` create inactive drafts; nothing goes live until you set `activeVersionId` (or `autoPublish: true`).
- With `editor.instructions: true` the agent fails closed until a published version with instructions exists.
- Tool ID collisions across Editor sources replace the whole earlier tool, not merge.
- Agent level MCP client reference without `tools` selects no tools; `{ tools: {} }` selects all.
- Neon/Google/Okta session cookies are `Secure`; Studio over plain HTTP on a non localhost host cannot stay signed in.
- Built Studio assets cannot be uploaded to a CDN as is (runtime placeholders).
- Knowledge routes are alpha, off by default, and public without auth.

Deployment and scale
- Default in memory PubSub plus multiple instances breaks evented workflows (instances restart each other's runs) and channel signals (double processing).
- `GoogleCloudPubSub` does not provide cross host leases for durable agent crash recovery; `RedisStreamsPubSub` does.
- Setting `MASTRA_WORKERS` to any value moves scheduled workflows to the evented engine; all processes must agree.
- `mastra worker start` without a name does not set `MASTRA_WORKERS`.
- Missing `MASTRA_STEP_EXECUTION_URL` makes the orchestration worker try to run steps locally without the full runtime.
- Schedules can be lost or duplicated; elapsed schedules are not replayed; no DLQ.
- File based agents are not discovered when you import `mastra` into a framework or server adapter.
- Workers beta: breaking changes may land without a major bump.

Channels
- Slack has no allowlist; Slack Connect shared channels expose tools to external users.
- iMessage cannot approve tools; approval gated tools stay suspended.
- Memory `lastMessages` (default 10) trims fetched thread history; set it to at least `threadContext.maxMessages + 1`.
- Custom channel handlers that throw are only logged; nothing is posted or retried.
- `onAction: false` disables built-in tool approval buttons too.
- Serverless needs `waitUntil` on Vercel and Lambda.
- Ring: two `RingSignals` instances with the same `routePrefix` means the second gets no events.

Voice
- A shared static realtime voice instance leaks state across concurrent sessions; use a resolver and `agent.getVoice({ requestContext })`.
- `agent.voice` throws when `voice` is a resolver.
- Realtime `speak()`/`listen()` emit events instead of returning streams or text.
- Several voice reference pages still show `@mastra/voice-playai` (`PlayAIVoice`), which is absent from the current integrations index voice list; prefer providers listed in `integrations.md`.
- Examples mix `realtimeConfig: { model, apiKey }` (addInstructions, addTools, on) and top level `apiKey`/`model` (connect, speech-to-speech) for `OpenAIRealtimeVoice`; the speech-to-speech and connect pages use top level fields.

Frameworks
- Next.js uses `toAISdkMessages(..., { version: 'v7' })` and `handleChatStream({ version: 'v7' })` while Astro, Nuxt, SvelteKit use `toAISdkV5Messages`; pick one consistently with your AI SDK version.
- NestJS `MastraModule` catch-all controller can swallow your routes if imported first.
- Next.js requires `serverExternalPackages: ['@mastra/*']`; relative LibSQL `file:` URLs differ between `next dev` and `mastra dev`.
- Angular needs `src/mastra/**` excluded from the browser build.
