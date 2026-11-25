# Mastra Reference 02: Tools, Workspace, Knowledge, Signals, Browser, Coding Agents, ACP

Verified against the bundled docs for `@mastra/core` 1.85.0 at
`node_modules/@mastra/core/dist/docs/references/`. Every claim below comes from those files. Model IDs in examples are copied from the docs.

## Source files read (52)

- Tools (8): `reference-tools-create-tool.md`, `-ask-user-tool.md`, `-bedrock-kb-tool.md`, `-create-code-mode.md`, `-graph-rag-tool.md`, `-submit-plan-tool.md`, `-task-tools.md`, `-vector-query-tool.md`
- Signals (6): `reference-signals-signal-provider.md`, `-notifications.md`, `-create-notification-inbox-tool.md`, `-task-signal-provider.md`, `-thread-events.md`, `-webhook-signal-provider.md`
- Knowledge (6): `reference-knowledge-knowledge-class.md`, `-knowledge-memory-scopes.md`, `-knowledge-tools.md`, `-limits.md`, `-scope-declarations.md`, `-tool-instructions.md`
- Workspace (7): `reference-workspace-workspace-class.md`, `-filesystem.md`, `-local-filesystem.md`, `-local-sandbox.md`, `-sandbox.md`, `-process-manager.md`, `-factory-sandbox.md`
- File-based agents (16): `reference-file-based-agents-config.md`, `-instructions.md`, `-logger.md`, `-memory.md`, `-observability.md`, `-processors.md`, `-schedules.md`, `-scorers.md`, `-server.md`, `-skills.md`, `-storage.md`, `-studio.md`, `-subagents.md`, `-tools.md`, `-workflows.md`, `-workspace.md`
- Browser (1): `reference-browser-mastra-browser.md`. Coding agent (2): `reference-coding-agent-create-coding-agent.md`, `-build-base-prompt.md`. ACP (2): `reference-acp-acp-agent.md`, `-create-acp-tool.md`
- Integrations (4): `integrations-tools-firecrawl.md`, `integrations-agentic-ui-assistant-ui.md`, `-copilotkit.md`, `-openui.md`

Not in this slice: MCPClient/MCPServer reference. MCP appears here only as tool annotations (`createTool({ mcp })`) and CopilotKit `mcpApps`.

## Import path cheat sheet

| Symbol | Import from |
| --- | --- |
| `createTool`, `askUserTool`, `submitPlanTool`, `taskWriteTool`, `taskUpdateTool`, `taskCompleteTool`, `taskCheckTool`, `createCodeMode`, `createCodeModeTool`, `createCodeModeInstructions` | `@mastra/core/tools` |
| `createVectorQueryTool`, `createGraphRAGTool`, `createBedrockKBTool`, `VectorStoreResolver` | `@mastra/rag` |
| `ModelRouterEmbeddingModel` | `@mastra/core/llm` |
| `RequestContext` | `@mastra/core/request-context` |
| `Workspace`, `LocalFilesystem`, `LocalSandbox`, `WORKSPACE_TOOLS`, `getMimeType`, `supportsComputer`, `SandboxProcessManager`, `ProcessHandle`, `FactorySandbox` | `@mastra/core/workspace` |
| `Knowledge`, `knowledgeMemoryScopes`, `knowledgeScopeAddress`, `encodeKnowledgeScopeId`, `decodeKnowledgeScopeId` | `@mastra/core/knowledge` |
| `SignalProvider`, `WebhookSignalProvider`, `TaskSignalProvider`, `isSignalProvider`, `SignalSubscription` (type) | `@mastra/core/signals` |
| `createNotificationInboxTool` | `@mastra/core/notifications` |
| `BrowserCookie` (type) | `@mastra/core/browser` |
| `AgentBrowser` | `@mastra/agent-browser` |
| `createCodingAgent`, `buildBasePrompt` | `@mastra/core/coding-agent` |
| `AcpAgent`, `createACPTool`, `Client` (type) | `@mastra/acp` |
| `agentConfig`, `agentInstructions`, `defineSchedule`, `Agent` | `@mastra/core/agent` |
| `defineSchedule` (also) | `@mastra/core/schedules` |
| `ServerConfig`, `StudioConfig` (types) | `@mastra/core/server` |
| `PublicSchema` (type) | `@mastra/core/schema` |
| `chatRoute` | `@mastra/ai-sdk` |
| `registerCopilotKit` | `@ag-ui/mastra/copilotkit` |
| `MastraAgent` | `@ag-ui/mastra` |
| `PlatformFactorySandbox` | `@mastra/platform-workspace` |
| `E2BFactorySandbox` | `@mastra/e2b` |
| `DockerFactorySandbox` | `@mastra/docker` |
| `MastraFactory`, `LocalFactorySandbox` | `@mastra/factory` |

---

# 1. createTool()

**What:** Defines a custom tool an agent can call. Returns a `Tool` object.
**When:** Any time an agent must call code, an API, or compute something.
**Import:** `import { createTool } from '@mastra/core/tools'`

## Minimal example

```typescript
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'

export const weatherTool = createTool({
  id: 'weather-tool',
  description: 'Get the current weather for a location',
  inputSchema: z.object({ location: z.string() }),
  outputSchema: z.object({
    location: z.string(),
    temperatureCelsius: z.number(),
    conditions: z.string(),
  }),
  execute: async ({ location }) => {
    return { location, temperatureCelsius: 21, conditions: 'sunny' }
  },
})
```

`execute(input, context)`: the first parameter is the **validated input** (destructure schema fields directly). The second, optional, is the execution context.

## Options

| Option | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Unique id. |
| `title` | `string` | Display name. NOT sent to the model. Travels on `tool-call` and `tool-call-input-streaming-start` chunks and stored tool-invocation part; MCP clients get it as tool title. |
| `description` | `string` | Used by the model to decide when to call. |
| `inputSchema` / `outputSchema` | `StandardJSONSchemaV1` | Any Standard JSON Schema library: Zod, Valibot (wrap with `toStandardJsonSchema` from `@valibot/to-json-schema`), ArkType. |
| `renderOnly` | `boolean` | Display-only tool; no `execute`. Auto returns `{ acknowledged: true }`. |
| `strict` | `boolean` | Strict tool input generation on adapters that support it; ignored elsewhere. |
| `outputValidation` | `'strict' \| 'warn'` | Default `'strict'`: failing output replaced by validation error object. `'warn'` returns real result unchanged (use when side effects already happened). Both log a warning. |
| `toModelOutput` | `(output) => unknown` | Transform result before the model sees it; app still gets raw output. |
| `transform` | `ToolPayloadTransform` | Per target (`display`, `transcript`) and phase (`input`, `inputDelta`, `output`, `error`, `approval`, `suspend`, `resume`) shaping of payloads for UI streams and transcripts. |
| `suspendSchema` / `resumeSchema` | `StandardJSONSchemaV1` | Shape of `suspend()` payload and `resumeData`. `resumeSchema` is used when `autoResumeSuspendedTools` is enabled. |
| `requireApproval` | `boolean` | Emits `tool-call-approval` chunk and pauses. Input validated first; invalid input returns error to model without asking. |
| `beforeApproval` | `(input, ctx) => void \| { proceed: false; output }` | Runs before the approval gate. Return `{ proceed: false, output }` to reject without pausing. |
| `mcp` | `{ annotations, _meta }` | MCP behavior hints and metadata. |
| `requestContextSchema` | `StandardJSONSchemaV1` | Validates request context before `execute`; returns error object on failure. |
| `providerOptions` | `Record<string, Record<string, unknown>>` | Per provider (e.g. `anthropic`, `openai`). |
| `inputExamples` | `Array<{ input }>` | Examples for providers that support them. |
| `background` | `ToolBackgroundConfig` | Run in background while conversation continues. |
| `execute` | `function` | Optional in the type (for client or externally executed tools). |
| `onInputStart`, `onInputDelta`, `onInputAvailable`, `onOutput` | hooks | See lifecycle hooks below. |

`execute` context fields: `requestContext`, `abortSignal`, `agent` (agent context), `workflow` (`state`, `getState`, `setState`, `suspend`, ...), `mcp` (elicitation), `observe` (always provided; `span` runs fn directly and `log` no-ops when no tracing is active). `mastra` and `mcpMetadata` are runtime populated; do not configure them.

## Render-only tools

```typescript
const showCard = createTool({
  id: 'show-card',
  description: 'Display a product card',
  inputSchema: z.object({ productId: z.string() }),
  renderOnly: true,
})
```

Works for sub-agent tools too (nested `tool-output` events). The acknowledgement means the call was emitted, **not** that the browser rendered it.

## toModelOutput

```typescript
toModelOutput: output => ({
  type: 'content',
  value: [
    { type: 'text', text: `${output.location}: ${output.temperatureCelsius}°C` },
    { type: 'image-url', url: output.radarImageUrl },
  ],
}),
```

Return kinds: `type: 'text'`, `type: 'json'`, or `type: 'content'` with parts `text`, `image-url`, `image-data`, `file-url`, `file-data`, `file-id`, `image-file-id`, `custom`. Also applied to client-executed tool results on the next request. Not called on input, request context, or output validation failure (model gets a field-level error without messages or values); with `outputValidation: 'warn'` it still runs on the real result.

## transform (hide secrets from UI and transcript)

```typescript
transform: {
  display: {
    input: ({ input }) => ({ customerId: input?.customerId }),
    output: ({ output }) => ({ displayName: output?.displayName }),
    error: () => ({ message: 'Customer lookup failed' }),
  },
  transcript: {
    input: ({ input }) => ({ customerId: input?.customerId }),
    output: ({ output }) => ({ displayName: output?.displayName }),
    error: () => ({ message: 'Customer lookup failed' }),
  },
},
```

Tool still receives raw input and returns raw output. `display` applies to streamed UI payloads, `transcript` to user-visible transcript messages.

## MCP annotations

```typescript
mcp: {
  annotations: {
    title: 'Weather Lookup',
    readOnlyHint: true,     // default false
    destructiveHint: false, // default true
    idempotentHint: true,   // default false
    openWorldHint: true,    // default true
  },
  _meta: { version: '1.0.0', category: 'weather' },
},
```

Passed through when tools are listed via MCP (follows the 2025-03-26 MCP spec).

## Lifecycle hooks

Order for a server-executed streaming call: `onInputStart` then `onInputDelta` (many) then `onInputAvailable` (parsed and validated) then `execute` then `onOutput`.

| Hook | Receives |
| --- | --- |
| `onInputStart` | `ToolCallOptions` (`toolCallId`, `messages`, `abortSignal`) |
| `onInputDelta` | `{ inputTextDelta } & ToolCallOptions` |
| `onInputAvailable` | `{ input } & ToolCallOptions` (typed from `inputSchema`) |
| `onOutput` | `{ output, toolName } & Omit<ToolCallOptions, 'messages'>` (no `messages`) |

Hook errors are caught and logged; they never fail the tool call.

Client-executed tools (no `execute`): steps 1 to 3 run while the model streams; `onOutput` runs on the server on the follow-up request carrying a successful result. Error results (`error-text`, `error-json`) don't fire it. The follow-up must include both the assistant tool call and the result (`@mastra/client-js` does this automatically). In that case the callback gets only `{ toolCallId, toolName, output, abortSignal }`.

---

# 2. Built-in agent tools

## askUserTool

**What:** Asks the user a question (free text, single select, multi select) and suspends the run.
**Import:** `import { askUserTool } from '@mastra/core/tools'`

```typescript
const agent = new Agent({ id: 'assistant', name: 'Assistant', instructions: '...', model, tools: { askUserTool } })

const stream = await agent.stream('Summarize my project')
for await (const chunk of stream.fullStream) {
  if (chunk.type === 'tool-call-suspended') {
    const { question, options, selectionMode } = chunk.payload.suspendPayload
    const resumed = await agent.resumeStream('The main repo', { runId: stream.runId })
    for await (const c of resumed.textStream) process.stdout.write(c)
  }
}
```

- Input: `question` (non-empty), `options?: { label, description? }[]`, `selectionMode?: 'single_select' | 'multi_select'` (default `single_select` when options exist; requires options).
- Resume data: `string` for free text and single select; `string[]` for multi select.
- Outside an agent run (no `suspend`), returns a readable fallback string.
- Factory and Studio show an "Other..." option; its label is never in resume data.

## submitPlanTool

**What:** Agent writes a plan markdown file, passes its path; run suspends until approved or rejected.
**Import:** `import { submitPlanTool } from '@mastra/core/tools'`. Tool id seen in chunks: `submit_plan`.

```typescript
if (chunk.type === 'tool-call-suspended' && chunk.payload.toolName === 'submit_plan') {
  const { path } = chunk.payload.suspendPayload
  await agent.resumeStream({ action: 'approved' }, { runId: stream.runId })
}
// reject:
await agent.resumeStream({ action: 'rejected', feedback: 'Add error handling steps' }, { runId: stream.runId })
```

- Input: `path`. Suspend payload: `toolId`, `path`, `title`, `plan` (title and plan filled by the host).
- Resume: `action: 'approved' | 'rejected'`, `feedback?`, plus echoed `path`, `title`, `plan` for history replay.
- Approved returns "Plan approved. Proceed with implementation following the approved plan." Rejected with feedback asks the model to revise and resubmit; without feedback tells it to wait for the user.
- In an `AgentController`, approval switches to the mode in `transitionsTo`, else the resolved default mode.

## Task tools

**What:** Structured task list for a run, persisted in thread-scoped `threadState` storage and projected onto the `tasks` state-signal lane (survives observational-memory truncation).
**Import:** `import { taskWriteTool, taskUpdateTool, taskCompleteTool, taskCheckTool } from '@mastra/core/tools'`. Model-facing ids: `task_write`, `task_update`, `task_complete`, `task_check`.
**Recommended:** use `TaskSignalProvider` instead of wiring tools manually (see Signals).

| Tool | Input | Behavior |
| --- | --- | --- |
| `task_write` | `tasks: { id?, content, status, activeForm }[]` | Replaces the whole list. Only one `in_progress` allowed (else error). Omitted IDs reuse a matching previous ID when unambiguous. Duplicate explicit IDs get a generated fallback. |
| `task_update` | `id`, plus at least one of `content`, `status`, `activeForm` | Setting `in_progress` demotes any other `in_progress` to `pending`. Unknown ID returns error listing IDs. |
| `task_complete` | `id` | Marks completed. |
| `task_check` | none | Returns `content`, `tasks`, `summary { total, completed, inProgress, pending, incomplete, hasTasks, allCompleted }`, `incompleteTasks`, `isError`. |

`status`: `'pending' | 'in_progress' | 'completed'`. Requires a memory-backed thread (`threadId` + `resourceId`); otherwise returns an error explaining memory is needed.

## createCodeMode() (added 1.38.0)

**What:** One tool that lets the model write a TypeScript function that calls several tools (`external_<id>()`), executed in a sandbox. Each `external_*` call runs the real tool on the host with validation, request context, and tracing.
**When:** Multi-tool computations where many round trips would be wasteful.
**Import:** `import { createCodeMode, createCodeModeTool, createCodeModeInstructions } from '@mastra/core/tools'`

```typescript
import { Agent } from '@mastra/core/agent'
import { createCodeMode } from '@mastra/core/tools'
import { LocalSandbox } from '@mastra/core/workspace'

const { tool, instructions } = createCodeMode({
  tools: { getTopProducts, getProductRatings },
  sandbox: new LocalSandbox(),
})

export const shopAgent = new Agent({
  id: 'shop-assistant',
  name: 'shop-assistant',
  instructions: ['You are a helpful shopping assistant.', instructions],
  model: 'openai/gpt-6.1-sol',
  tools: { execute_typescript: tool },
})
```

- Config: `tools` (only these callable), `sandbox` (required unless the agent's workspace provides one or the transport has its own boundary), `timeout` (ms), `id` (default tool id `execute_typescript`), `transport`.
- Default transport: stdio JSON-RPC over the sandbox process API. `IsolatedVmCodeModeTransport` and `QuickJsCodeModeTransport` declare `requiresSandbox: false`.
- Result: `{ success, result, logs: string[], error?: { message, name?, line? } }`.
- Register the tool with the same id as configured. Tool ids are sanitized to TS names; conflicting sanitized names throw.
- Prefer `createCodeMode()` over `createCodeModeTool()` so tool and instructions stay in sync.

## RAG tools (`@mastra/rag`)

### createVectorQueryTool()

```typescript
import { createVectorQueryTool } from '@mastra/rag'
import { ModelRouterEmbeddingModel } from '@mastra/core/llm'

const queryTool = createVectorQueryTool({
  vectorStoreName: 'pinecone',
  indexName: 'docs',
  model: new ModelRouterEmbeddingModel('openai/text-embedding-3-small'),
})
```

| Option | Set when | Notes |
| --- | --- | --- |
| `id`, `description` | creation only | Default id `VectorQuery {vectorStoreName} {indexName} Tool` (`DirectVectorStore` when only an instance is passed). |
| `model` | creation or request context | Embedding model. |
| `vectorStoreName`, `indexName` | creation or runtime | |
| `vectorStore` | creation | `MastraVector` or `VectorStoreResolver` (`async ({ requestContext }) => store`); makes `vectorStoreName` optional. |
| `enableFilter` | creation | Default `false`; auto enabled if `filter` is in request context. Agent builds metadata filters from natural language. |
| `includeVectors` | both | Default `false`. |
| `includeSources` | both | Default `true`. |
| `reranker` | both | `{ model, options: { weights: { semantic, vector, position }, topK } }`. Default weights 0.4/0.4/0.2. |
| `databaseConfig` | both | `pinecone { namespace, sparseVector }`, `pgvector { minScore, ef, probes }`, `chroma { where, whereDocument }`, `turbopuffer { consistency: 'strong' \| 'eventual' }`. |
| `providerOptions` | creation | Only AI SDK EmbeddingModelV2. |

Returns `relevantContext` (metadata objects; text at `relevantContext[i].text` if stored) and `sources: QueryResult[]` (`id`, `metadata?`, `vector` or `[]`, `score`, `document`). Default topK 10.

Request context keys: `vectorStoreName`, `indexName`, `topK`, `filter`, `databaseConfig`, `model`.

Standalone use: `await vectorQueryTool.execute({ queryText: 'foo', topK: 1 }, { requestContext })`.

### createGraphRAGTool()

Same base options plus `graphOptions { dimension, threshold, randomWalkSteps, restartProb }`. `model`, `id`, `description` are creation only. Default id `GraphRAG {vectorStoreName} {indexName} Tool`. Returns `relevantContext: string[]` (text from `metadata.text`) and `sources`. Runtime keys add `randomWalkSteps`, `restartProb`. Store chunk text under `metadata.text` when upserting, since the graph is built from it.

### createBedrockKBTool()

```typescript
import { createBedrockKBTool } from '@mastra/rag'

const kbTool = createBedrockKBTool({ knowledgeBaseId: 'YOUR_KB_ID', region: 'us-west-2', numberOfResults: 5, useAgenticRetrieval: true })
```

- Options: `knowledgeBaseId`, `region` (default `AWS_REGION` or `us-east-1`), `numberOfResults` (default 5), `useAgenticRetrieval` (default true; env `USE_AGENTIC_RETRIEVAL=false` disables), `userId`.
- Input `queryText`; output `results: { content, source?, score?, metadata }[]`.
- Agentic mode (`AgenticRetrieveStreamCommand`) decomposes and reranks, falls back to `RetrieveCommand` on failure.
- `requestContext.set('userId', ...)` overrides tool `userId`, forwarded as Bedrock `userContext.userId` (document-level ACL).
- IAM: `bedrock:Retrieve`, `bedrock:AgenticRetrieveStream`. SDK `@aws-sdk/client-bedrock-agent-runtime` >= 3.1000.

## Firecrawl integration (pattern for third-party tools)

No Mastra package: wrap the `firecrawl` SDK (`new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY! })`) in plain `createTool()` calls, e.g. `firecrawl-search` calling `firecrawl.search(query, { limit: 3 })` and `firecrawl-scrape` calling `firecrawl.scrape(url, { formats: ['markdown'], onlyMainContent: true })` returning `{ markdown: result.markdown ?? '' }`. Node `v22.13.0`+. Self-hosted: `FIRECRAWL_API_URL` or `apiUrl` in the client. Register the agent in `src/mastra/index.ts`.

---

# 3. Workspace

**What:** Combines a filesystem and a sandbox to give agents file tools and command execution, plus BM25/vector search and skills. Added in 1.1.0.
**When:** Agents that read and write files, run shell commands, search indexed content, or load SKILL.md skills.
**Import:** `import { Workspace, LocalFilesystem, LocalSandbox, WORKSPACE_TOOLS } from '@mastra/core/workspace'`

```typescript
import { Agent } from '@mastra/core/agent'
import { Workspace, LocalFilesystem, LocalSandbox } from '@mastra/core/workspace'

const workspace = new Workspace({
  id: 'my-workspace',
  name: 'My Workspace',
  filesystem: new LocalFilesystem({ basePath: process.env.WORKSPACE_PATH! }),
  sandbox: new LocalSandbox({ workingDirectory: process.env.WORKSPACE_PATH! }),
  bm25: true,
  autoIndexPaths: ['docs'],
})

const agent = new Agent({ id: 'dev-agent', model: 'openai/gpt-6.1-sol', workspace })
```

## Constructor options

| Option | Notes |
| --- | --- |
| `id`, `name` | Auto generated; name defaults to `workspace-{first 8 of id}`. |
| `filesystem` | Instance or resolver `({ requestContext }) => fs` (per user or thread). |
| `sandbox` | Instance or resolver `({ requestContext }) => sandbox`. |
| `instructions.dynamicSandbox` | `'placeholder'` (default, no resolver call), `'resolve'` (calls resolver), or a function returning text. No effect on static sandbox. |
| `sandboxCacheKey` | `({ requestContext }) => string \| undefined`. Memoizes resolved sandboxes per key so background-process tools reach the same sandbox across requests. |
| `bm25` | `true` or `BM25Config`. |
| `vectorStore` + `embedder` | Semantic search. `embedder` is `(text) => Promise<number[]>` or a batch fn with `batch: true` and optional `maxBatchSize`. Required with `vectorStore` unless the store embeds server-side. |
| `autoIndexPaths` | Paths or globs indexed on `init()`. |
| `skills` | Paths (globs ok) or async fn. Read from `skillSource` if set, else the workspace filesystem, else local disk only when no filesystem. |
| `skillSource` | Custom source, e.g. `VersionedSkillSource`. |
| `onMount` | Pre-mount hook per filesystem. Return `false` to skip, `{ success: true }` if handled, `undefined` for default. |
| `searchIndexName` | Valid SQL identifier, max 63 chars. Default sanitized `{id}_search`. |
| `tools` | `WorkspaceToolsConfig` (below). |
| `operationTimeout` | ms. |

## Tool configuration

```typescript
const workspace = new Workspace({
  id: 'my-workspace',
  tools: {
    enabled: ({ requestContext }) => requestContext.get('workspace-tools') === true,
    requireApproval: false,
    writeLockTimeoutMs: 30_000,
    [WORKSPACE_TOOLS.FILESYSTEM.WRITE_FILE]: {
      requireApproval: ({ args }) => (args.path as string).startsWith('/protected'),
      requireReadBeforeWrite: true,
    },
    [WORKSPACE_TOOLS.SANDBOX.EXECUTE_COMMAND]: { maxOutputTokens: 5000, requireDescription: true },
    [WORKSPACE_TOOLS.FILESYSTEM.READ_FILE]: { name: 'view', mediaTypes: ['image/*'], maxMediaBytes: 25 * 1024 * 1024 },
  },
})
```

- Global only: `hooks`, `writeLockTimeoutMs`. Global defaults: `enabled`, `requireApproval` (per tool wins).
- Per tool: `enabled` (evaluated at tool listing), `requireApproval` (evaluated at execution, gets `args`), `name` (rename; must be unique or throws), `requireReadBeforeWrite`, `maxOutputTokens`.
- `read_file` extras: `mediaTypes` (default `['image/png','image/jpeg','image/webp','application/pdf']`, or predicate, or `false`), `maxMediaBytes` (default 10 MiB).
- `execute_command` extras: `backgroundProcesses { onStdout, onStderr, onExit, abortSignal }`, `requireDescription` (default false).
- `setToolsConfig(config)` is a **full replacement**, not a merge; `undefined` resets. Takes effect next agent interaction.

## Tool hooks

```typescript
tools: {
  hooks: {
    beforeToolCall: ({ toolName, workspaceToolName, input }) => { /* return { proceed: false, output } to skip */ },
    afterToolCall: ({ toolName, output, error }) => {},
  },
},
```

Order with agent hooks: agent before, workspace before, tool, workspace after, agent after.

## Read-before-write

With `requireReadBeforeWrite`, write tools reject files the agent hasn't read. With a memory thread inside a Mastra instance, read records persist per thread in `threadState` (survive suspend/resume, later turns, restarts if storage persists). Without thread or storage, tracked per run. A file changed on disk after read must be re-read. A successful write clears the record. Records are scoped by filesystem provider plus base path.

## Agent tools exposed

Filesystem (when a filesystem is configured): `mastra_workspace_read_file`, `_write_file`, `_edit_file`, `_list_files`, `_delete`, `_file_stat`, `_mkdir`, `_grep`, `_apply_patch` (opt in only via `tools[WORKSPACE_TOOLS.FILESYSTEM.APPLY_PATCH].enabled`; top-level `enabled` does not enable it; atomic across hunks).
- `list_files` and `grep` respect `.gitignore` per directory and skip `node_modules` unless inside it. `grep` truncates matched lines at 500 chars.
- Static read-only filesystem: write tools excluded. Resolver filesystem: write tools always included, read-only enforced at runtime.

Sandbox (when a sandbox is configured): `mastra_workspace_execute_command` (`background: true` with a process manager returns a PID), `mastra_workspace_get_process_output` (`tail`, `wait: true`), `mastra_workspace_kill_process` (returns last 50 lines). Resolver sandbox: all registered; runtime throws if capability missing.

Computer use: `mastra_workspace_computer_*` registered automatically when a static sandbox has `computer`.

Search (BM25 or vector configured): `mastra_workspace_search`, `mastra_workspace_index` (index excluded when read-only).

Skills: `skill`, `skill_search`, `skill_read`. Same-name skills: `get()` tie-breaks local > managed > external; same name and source type throws; pass full path to bypass.

## Lifecycle and utility methods

- `init()`: optional. Sandbox auto-starts on first command; needed for `autoIndexPaths`.
- `stop()`: stops LSPs, browser, then sandbox. Remote providers pause or suspend; `LocalSandbox` kills background processes and unmounts. Not a teardown. `mastra.shutdown()` calls `stop()`.
- `destroy()`: closes LSPs, browsers, sandbox, filesystem. Or `mastra.removeWorkspace(id, { destroy: true })`. `LocalFilesystem.destroy()` doesn't delete files. Resolver-provided providers are yours to clean up.
- `index(path, content)`, `search(query, { topK, mode: 'hybrid' })`.
- `getInfo({ includeFileCount, requestContext, resolveDynamicProviders })`: never invokes a sandbox resolver (reports `{ provider: 'dynamic', status: 'pending' }`).
- `getInstructions({ requestContext })` sync; `getInstructionsAsync({ requestContext })` for resolver-backed providers.
- `hasFilesystemConfig()` / `hasSandboxConfig()`: use instead of checking `.filesystem` / `.sandbox` (undefined with resolvers).
- `resolveFilesystem({ requestContext })`, `resolveSandbox({ requestContext })`, `clearSandboxCache(key?)` (drops references only; doesn't destroy).
- Properties: `status` (`pending|initializing|ready|paused|error|destroying|destroyed`), `canBM25`, `canVector`, `canHybrid`, `skills`.

## WorkspaceFilesystem interface

Methods: `readFile(path, { encoding? })` (Buffer without encoding), `writeFile(path, content, { recursive, overwrite, expectedMtime })`, `deleteFile(path, { force })`, `appendFile`, `copyFile(src, dest, { overwrite })`, `moveFile`, `readdir` (returns `FileEntry { name, type, size?, isSymlink?, symlinkTarget? }`), `mkdir(path, { recursive })`, `rmdir(path, { recursive, force })`, `exists`, `stat` (`FileStat { name, path, type, size, createdAt, modifiedAt, mimeType? }`).

Optional: `init`, `destroy`, `getInfo`, `getInstructions`, `walk(path, { maxDepth, includeHidden, includeGitignoreFiles, skipDirectoryNames })`, `grep({ pattern, path, caseSensitive, includeHidden, maxCountPerFile, maxTotalMatches, contextLines })`.

- `expectedMtime` gives optimistic concurrency: throws `StaleFileError` on mismatch.
- Implement `walk` and `grep` in remote providers to avoid one round trip per directory and downloading every file. Throw `UnsupportedGrepPatternError` to fall back to host-side grep.
- Custom filesystems must set `mimeType` on files (use `getMimeType(path)`), or images and PDFs are returned as text.

## LocalFilesystem

Options: `basePath` (required), `id`, `contained` (default `true`; blocks traversal and symlink escape), `allowedPaths` (default `[]`), `instructions` (string or `({ defaultInstructions, requestContext }) => string`), `readOnly` (default false).

- Relative paths resolve against `basePath`; `.` is the root.
- **Absolute paths are host paths**, not basePath-relative. `readFile('/docs/guide.md')` throws `PermissionError` with `contained: true`. `~` also expands to host home.
- Widen access with `allowedPaths` (preferred) or `contained: false`. `setAllowedPaths(paths | prev => next)` at runtime.
- Lazy init creates basePath on first op.
- Mounted via `CompositeFilesystem`, workspace paths include the mount prefix (`/workspace/report.md` becomes `report.md`).

## LocalSandbox

```typescript
const sandbox = new LocalSandbox({
  workingDirectory: process.env.WORKSPACE_PATH!,
  env: { NODE_ENV: 'development' },
  isolation: 'bwrap', // 'seatbelt' on macOS, 'none' default
  nativeSandbox: { allowNetwork: false, readWritePaths: ['/tmp/extra'] },
})
```

| Option | Default |
| --- | --- |
| `workingDirectory` | `process.cwd()/.sandbox/` |
| `env` | Only `PATH` (secrets not leaked). `env: process.env` gives full access. |
| `outputEncoding` | `'utf-8'` (any WHATWG label, e.g. `'gbk'`) |
| `timeout` | `30000` ms |
| `isolation` | `'none'`; `'seatbelt'` (macOS), `'bwrap'` (Linux) |
| `nativeSandbox` | `allowNetwork` (false), `readOnlyPaths`, `readWritePaths`, `seatbeltProfilePath`, `bwrapArgs` (replaces generated args), `allowSystemBinaries` (true) |
| `instructions` | string or function |

- `LocalSandbox.detectIsolation()` returns `{ backend, available, message }`.
- Auto-starts on first command; `start()` returns `{ outcome: 'created' | 'connected' }`.
- `processes` is a `LocalProcessManager`; spawned processes get the same isolation.
- Seatbelt profiles live in `.sandbox-profiles/` in cwd (outside the working dir so the sandbox can't edit its own policy).
- Isolation effects: writes limited to workspace, `readWritePaths`, temp dirs. macOS reads allowed everywhere; Linux bwrap exposes only selected system paths. Network blocked by default.
- Windows: argv commands run through Git Bash (`MASTRA_WINDOWS_SHELL`, then bash next to `git.exe`, then `%ProgramFiles%\Git\bin\bash.exe`); string commands without args use `cmd.exe`. Set `git config --global core.longpaths true`.

## WorkspaceSandbox interface (remote providers too)

Properties: `processes?` (`SandboxProcessManager`), `computer?` (`SandboxComputer`), `filesystem?` (native file API, absolute paths, provider owns containment).

- `start()`: get-or-create by `id`; returns `{ outcome }` or `void`. Concurrent calls coalesce. Running sandbox returns `connected` without calling provider.
- `onStart({ sandbox, outcome })` constructor hook: runs after `running`, before mounts. **Throwing is fatal** (start rejects, status `error`), retried on next start. Keep idempotent. Can't rely on mounted paths. `onStop` and `onDestroy` are non-fatal.
- `setOnStart(prev => async args => { await prev?.(args); await mySetup(args) })`: compose hooks; attach once per instance.
- `workingDirectory` option: default cwd for commands; per-command `cwd` wins; not created by sandbox. Deprecated aliases: `workingDir` (Docker, Apple container), `workdir` (Modal).
- `executeCommand(cmd, args?, { timeout, cwd, env, onStdout, onStderr })`.
- `setEnv(env => ({ ...env, GH_TOKEN: token }))`: runtime env merged into every command and spawn; never written into the VM; survives pause/resume. Precedence: provider defaults < runtime env < per-call `env`. `getEnv()` exists on `MastraSandbox` only.
- `snapshot()`, `stop()`, `destroy()`, `getInfo()`, `getInstructions()`.
- Computer: `screenshot`, `leftClick`, `rightClick`, `doubleClick`, `moveMouse`, `drag`, `scroll`, `type`, `press`, `getScreenSize`, `getCursorPosition`, `streamUrl?`. Guard with `supportsComputer(sandbox)`. Implemented by `DaytonaSandbox`, `E2BDesktopSandbox`.
- `E2BSandbox` always exposes `filesystem`; `PlatformSandbox` only when provider is `e2b`.
- Custom provider start approaches, in preference order: implement `find()` / `connect()` / `create()`; or override `start()` returning a result; or legacy `void`.

## SandboxProcessManager (added 1.7.0)

Built into `LocalSandbox`, `E2BSandbox`, `DaytonaSandbox`, `ModalSandbox`, `BlaxelSandbox`.

```typescript
const handle = await sandbox.processes.spawn('node server.js', { env: { PORT: '3000' }, onStdout: d => console.log(d) })
const procs = await sandbox.processes.list()
const proc = await sandbox.processes.get(handle.pid)           // dismisses an exited process
const peek = await sandbox.processes.get(handle.pid, { release: false }) // does not dismiss
await sandbox.processes.kill(handle.pid)
```

- `spawn(cmd, { timeout, env, cwd, onStdout, onStderr, abortSignal, stdinMode: 'pipe' | 'ignore' })`.
- `ProcessHandle`: `pid`, `stdout`, `stderr`, `exitCode`, `command`, `reader`, `writer`, `wait({ onStdout, onStderr })` returning `CommandResult { success, exitCode, stdout, stderr, executionTimeMs, timedOut, killed }`, `kill()`, `sendStdin()`, `closeStdin()` (throws `UnsupportedStdinCloseError` where unsupported).
- `reader`/`writer` streams work with LSP/JSON-RPC (`vscode-jsonrpc`).
- Custom manager: extend `SandboxProcessManager`, implement `spawn()` and `list()`, track in `this._tracked`. `MastraSandbox` derives `executeCommand` from `spawn()` + `wait()`.

## FactorySandbox (MastraFactory hosts)

Describes where `MastraFactory` sessions run: session sandbox constructor, repo template, per-project settings schema, optional ahead-of-time builds.

```typescript
import { MastraFactory } from '@mastra/factory'
import { PlatformFactorySandbox } from '@mastra/platform-workspace'

export const factory = new MastraFactory({
  sandbox: new PlatformFactorySandbox({ defaults: { cpuCount: 4, memoryMb: 8192 } }),
})
```

| Class | Package | Settings | Builds |
| --- | --- | --- | --- |
| `PlatformFactorySandbox` | `@mastra/platform-workspace` | `cpuCount`, `memoryMb`, `idleTimeoutMinutes`, `publicPorts` | start, get |
| `E2BFactorySandbox` | `@mastra/e2b` | `cpuCount`, `memoryMb`, `idleTimeoutMinutes` | start, get, list |
| `DockerFactorySandbox` | `@mastra/docker` | `baseImage`, `owner` | start, get |
| `LocalFactorySandbox` | `@mastra/factory` | none | no |

- Env: Platform reads `MASTRA_PLATFORM_ACCESS_TOKEN`, `MASTRA_ENVIRONMENT_ID`; E2B reads `E2B_API_KEY`; Local reads `MASTRACODE_LOCAL_SANDBOX_ROOT` (default `~/.mastracode/web/sandboxes`). Unset defaults: 2 CPUs, 1024 MB, 5 min idle (Platform, E2B).
- No `sandbox` option plus Platform credentials: `LocalFactorySandbox` under `mastra dev` or `NODE_ENV=development`; `PlatformFactorySandbox` in builds (needs `MASTRA_PROJECT_ID`, `MASTRA_ENVIRONMENT_ID`, else warning and sandboxes off). Callback form `sandbox: ctx => new E2BSandbox({ id: ctx.sessionId })` becomes `provider: 'custom'`.
- Scope env per factory: `env: ctx => (ctx.factoryId === ID ? { TOKEN } : {})`. Compare `factoryId`, not `factoryName`.
- Custom provider: extend `FactorySandbox` (brand check; plain objects rejected). `create(ctx, settings)` must be synchronous and side-effect free. `destroy()` must find the VM from `sandboxId` or session id alone for recreate. Keep settings schema changes additive. Build status `pending | building | ready | failed | unknown`.
- Factory env vars: Runtime, Build, or Both. Build vars go only to builds (`buildEnv`, `buildEnvRevision`). Encrypted at rest but readable inside the sandbox. `GH_TOKEN` reserved.

---

# 4. Knowledge (ALPHA)

**What:** Scoped, access-controlled store of pages and notes with agent tools, optional semantic search and pinned context.
**When:** Durable, shared, curated knowledge across users, teams, orgs (beyond per-thread memory).
**Import:** `import { Knowledge, knowledgeMemoryScopes } from '@mastra/core/knowledge'`
**Status:** Alpha; API may change between releases.

```typescript
import { Knowledge, knowledgeMemoryScopes } from '@mastra/core/knowledge'
import { LibSQLStore } from '@mastra/libsql'

export const knowledge = new Knowledge({
  id: 'company',
  storage: new LibSQLStore({ id: 'knowledge', url: 'file:./knowledge.db' }),
  tools: true,
  scopes: {
    ...knowledgeMemoryScopes(),
    'team:$orgId:$teamId': {
      access: [
        { principal: 'self', role: 'editor' },
        { principal: 'org:$orgId', role: 'viewer' },
      ],
    },
  },
})
```

## Constructor options

| Option | Notes |
| --- | --- |
| `scopes` | **Required.** Pass `{}` for none. Every run scope must match a declaration. Missing or invalid throws `KnowledgeDeclarationError`. |
| `id`, `name`, `description` | `description` stored but unused yet. |
| `storage` | `MastraCompositeStore`; defaults to Mastra instance storage. |
| `tools` | `true` = all five; `{ read: true }` = list/search/read; `{ write: true }` = page/note; `{ read: { maxTokens } }` caps reads (default 1,000, min 100). Default `false`. |
| `pinnedContext` | `true` or `{ maxPins (20), maxTokens (500) }`. Needs Memory. Adds `knowledge_pin`. |
| `vector` + `embedder` | Both or neither (one alone throws). Without, search is keyword only. |
| `embedderOptions` | `maxRetries`, `headers`, `providerOptions`, `telemetry`. |
| `instructions` | `false`, string, or `({ read, write, pins }) => string` (must be deterministic for prompt caching). |

## Scopes

- Key is a pattern (`team:$orgId:$teamId`) or concrete address (`org:acme`). Type is text before first `:`. Each `$param` matches exactly one segment.
- IDs containing `:`, `/`, `#`, `%` must be encoded: `knowledgeScopeAddress('resource:$resourceId', { resourceId: 'acme/dana' })` gives `resource:acme%2Fdana`; `encodeKnowledgeScopeId()`, `decodeKnowledgeScopeId()` (returns `null` for non-canonical). Memory `resource:` and `thread:` IDs are encoded for you.
- Declaration fields: `access: { principal: 'self' | pattern, role }[]`, `description` (model reads it), `displayLabel` (UI only), `belongsTo` (pattern only), `children` (pattern only), `pages` (template pages, pattern only), `pinnedContext`, `pinnedContextPriority` (default 0).
- Roles, each including the previous: `viewer` (search, read), `contributor` (create pages, add notes), `editor` (edit, move within scope, restamp/remove notes, pin), `owner` (move across scope, merge away, delete).
- Principal params must bind from the target's address prefix or through `belongsTo`; otherwise startup error.
- No inheritance: a role on `org:acme` gives nothing on child scopes unless a rule says so. Children get no parent rules.
- Overlapping patterns of one type fail at startup (no precedence).
- `belongsTo` placement happens on the first **writing** run holding exactly one matching parent scope, and sticks.
- Run scopes come from `MASTRA_SCOPES_KEY` request context key, call `scopes` option, agent `scopes` option (list adds; function returns final set). With Memory a run also holds `resource:<id>` and `thread:<id>`. Every held scope must match a declaration (even `'role:$orgId:support': {}`).
- One resource per run: give a user in several orgs a resource ID per org (e.g. `acme-dana`, `globex-dana`).

### knowledgeMemoryScopes({ org?, orgRole? })

Returns `thread:$threadId` (self owner, belongsTo resource, priority 2), `resource:$resourceId` (self owner, belongsTo org, priority 1), `org:$orgId` (self editor, priority 0). `org: false` drops tenant; `orgRole: 'contributor'` makes tenant append-only.

## Tools (model facing)

| Group | Tools | Enabled by |
| --- | --- | --- |
| Read | `knowledge_list`, `knowledge_search`, `knowledge_read` | `tools: true` or `{ read: true }` |
| Write | `knowledge_page` (op `write`/`move`/`merge`/`delete`), `knowledge_note` (op `add`/`restamp`/`remove`) | `tools: true` or `{ write: true }` |
| Pins | `knowledge_pin` (op `pin`/`unpin`, `kind: 'page' \| 'list'`) | `pinnedContext` |

- Page refs: page ID, scope address, path `<scope>#<key>/<key>`, or exact name (ambiguous names refused with candidates).
- Tool errors return as tool results; unreadable items look **absent** (never "access denied").
- `knowledge_search`: `query`, `scope?: string[]` (addresses only), `limit` 1 to 50 (default 10).
- `knowledge_read`: `page`, `outline`, `section`, `match` (up to 10 terms), `context` (0 to 20, default 2), `from { line, col? }`, `notes`, `mentionedIn`, cursors, `limit`. Long bodies come back as numbered `page.lines` with `range`; follow `more`.
- `knowledge_page` edits with `range` need `expectedVersion`; body writes without range are refused when the stored body exceeds one read; bodies still containing `12│` line prefixes are refused.
- Template pages and scope pages can't be moved, merged away, or deleted.

Manual wiring: `knowledge.createTools({ write: false })` and `knowledge.getInstructions({ read: true, write: true, pinnedContext: false })`.

## Host API (no access checks on writes)

- `upsertPage({ scope, path, name, description?, body?, author? })` returns status `created | updated | unchanged`.
- `removePage`, `movePage({ scope, path, parent?, toScope?, expectedVersion? })` (keeps ID, notes, pins, embeddings), `addNote({ scope, path, text, when?, stamps? })`, `updateNote` (new ID), `removeNote`.
- `explainAccess(runScopes, { scope } | { page })` returns `{ role, reasons, page?, reason?: 'missing' | 'hidden' | 'no-rule' }`.
- `readScopeFor(principals)` pass result as `read` to store reads; `'all'` skips role checks.
- `scopeGrants`, `scopeDeclaration`, `scopeLabel`, `getStorage()`, `reembed({ scope?, limit (50, max 500), cursor })` (loop on `nextCursor`, back off on `rateLimited`), `reindexLinks()`, `renameScopeDeclaration(from, to)`, `onChange(listener)` (events carry IDs only; re-read under each user's read scope), `pinnedContextEnabled`.

## Limits

Note 250 tokens; description 100 tokens; nesting 10 levels; 500 pages per move; search 10 default up to 50; read cap 1,000 tokens default (min 100); list 50 default up to 100, depth up to 3; 100 embedding chunks per page (about 2,000 tokens each; rest keyword only); pinned context 500 tokens and 20 pins per turn by default. Token limits are not visible in tool schemas; over-limit writes fail as tool results.

---

# 5. Signals and notifications

## SignalProvider (added 1.42.0)

**What:** Abstract base for pushing notification signals from external sources (polling, webhooks) into agent threads via a subscription registry.
**Import:** `import { SignalProvider } from '@mastra/core/signals'`

```typescript
import { SignalProvider } from '@mastra/core/signals'
import type { SignalSubscription } from '@mastra/core/signals'

class SlackSignals extends SignalProvider<'slack-signals'> {
  readonly id = 'slack-signals'
  readonly pollInterval = 30_000

  async poll(subscriptions: SignalSubscription[]) {
    for (const sub of subscriptions) {
      const messages = await fetchSlackMessages(sub.externalResourceId)
      if (messages.length > 0) {
        await this.notify(
          { source: 'slack', kind: 'new-messages', summary: `${messages.length} new messages` },
          { threadId: sub.threadId, resourceId: sub.resourceId },
        )
      }
    }
  }
}

const agent = new Agent({ id: 'agent', signals: [new SlackSignals()] })
```

- Agent calls `connect(this)`, registers returned processors and tools, starts polling.
- Override points (always call `super`): `connect(agent)`, `__registerMastra(mastra)`, `start()`, `stop()` (default stops polling and clears subscriptions).
- `getInputProcessors()`, `getOutputProcessors()`, `getTools()`, `getRoutes()` (`ApiRoute[]`).
- Protected subscription API: `subscribe(target, externalResourceId, metadata?)`, `unsubscribe`, `getSubscriptions`, `getSubscriptionsForResource`, `getSubscriptionsForThread`, `hasSubscription`, `unsubscribeAll`, `subscriptionCount`.
- `poll()` cycles never overlap; a slow cycle skips the next. `startPolling()` idempotent.
- `notify({ source, kind, summary, priority?: 'low'|'medium'|'high'|'urgent', payload? }, { threadId, resourceId, agentId?, ifIdle? })` wraps `agent.sendNotificationSignal()`.
- Provider routes from `getRoutes()` are mounted into `server.apiRoutes` at agent registration. Agents added with `addAgent()` after server start need a restart. Existing routes with same method and path win (warning). Paths must not start with `apiPrefix` (`/api`).
- `isSignalProvider(obj)` type guard.

## WebhookSignalProvider

```typescript
import { WebhookSignalProvider } from '@mastra/core/signals'

const webhookProvider = new WebhookSignalProvider({
  extractResourceId: payload => `${payload.repository?.full_name}`,
  buildNotification: (payload, subscription) => ({
    source: 'github-webhook',
    kind: payload.action ?? 'event',
    summary: `${payload.action} on ${subscription.externalResourceId}`,
    payload,
  }),
})

webhookProvider.subscribeThread({ threadId: 'thread-1', resourceId: 'user-1' }, 'mastra-ai/mastra')
const result = await webhookProvider.handleWebhook({ body, headers }) // { status: 200, body: { matched } }
```

- Options: `id` (default `'webhook-signals'`), `name`, `extractResourceId` (may return array or `undefined` to skip; default reads `payload.resource` or `payload.externalResourceId`), `buildNotification`.
- Public `subscribeThread`, `unsubscribeThread`. Static `WebhookSignalProvider.signals.subscribe(id)` / `.unsubscribe(id)` build reactive signal inputs.
- `handleWebhook` does no signature verification itself; you must verify before calling it.

## TaskSignalProvider

```typescript
import { TaskSignalProvider } from '@mastra/core/signals'

const agent = new Agent({ id: 'coder', name: 'coder', instructions: '...', model, memory, signals: [new TaskSignalProvider()] })
```

No constructor args; id `'task-signals'`. Merges the four task tools and registers `TaskStateProcessor`. Stored under `task` state type in `threadState` (in-memory by default, so works without a storage backend). Without memory, tools no-op with an explanatory result.

## Notifications (durable inbox)

`agent.sendNotificationSignal()` stores a `NotificationRecord` and delivers a signal. Records need a storage domain supporting `notifications` (libSQL, PostgreSQL, MongoDB). `sendSignal({ type: 'notification' })` bypasses inbox storage.

- Record fields include `id`, `threadId`, `source`, `kind`, `priority` (default `medium`), `status`, `summary` (model-facing), `payload` (never sent to the model), `dedupeKey`, `coalesceKey`, `coalescedCount`, `attributes`, delivery timestamps, `deliveryAttempts`, `lastDeliveryError`.
- `dedupeKey` = same event (retries, duplicate webhooks); `coalesceKey` = group related events. Merge only within same thread, source, kind, agent, resource. Latest summary/payload win; attributes/metadata merge.
- Status: `pending | delivered | seen | dismissed | archived | discarded | failed`. Five failed attempts marks `failed` (`MAX_NOTIFICATION_DELIVERY_ATTEMPTS`).
- Delivery actions: `deliver | queue | defer | summarize | persist | discard`, with optional `deliverAt`, `summaryAt`, `reason`, `streamOptions`, `hold`.
- Policy via Agent `notifications.deliveryPolicy`: `{ default?, priorities?, sources?, decide? }`. Evaluation order: `decide`, `sources`, `priorities`, `default`, built-in.
- Built-in: `urgent` always deliver; `high` deliver when idle, summary then later delivery when active; `medium` deliver when idle, batch when active; `low` always batch.
- Dispatch config: `enabled` (true), `cron` (`*/1 * * * *`), `batchSize` (100). Schedule created lazily on first deferred or summarized notification.

### createNotificationInboxTool() (added 1.39.0)

```typescript
import { createNotificationInboxTool } from '@mastra/core/notifications'

const notificationsStorage = await storage.getStore('notifications')
tools: { notificationInbox: createNotificationInboxTool({ storage: notificationsStorage }) }
```

Tool id `notification-inbox`. Actions: `list` (default returns pending, delivered, failed and marks them seen), `read` (delivers contents as signals, use after `<notification-summary>`), `markSeen`, `dismiss`, `archive`, `search` (needs `query`). Filters: `threadId`, `id`, `status`, `priority`, `source`, `limit`.

## Thread events

```typescript
const unsubscribe = agent.subscribeThreadEvents({ resourceId: 'user-123', threadId: 'thread-abc' }, event => {
  if (event.type === 'queue-count-changed') console.log(event.count)
})
```

Only event type today: `queue-count-changed`. Baseline event fires synchronously on subscribe. Counts are local to the runtime (same PubSub). Option `queueOwnerId` scopes to one owner. Counts cover the `queueMessage()`/`queueSignal()` queue only. Unsubscribe doesn't cancel queued messages; use `cancelQueuedMessages()`.

---

# 6. Browser (MastraBrowser)

**What:** Abstract base for browser automation providers. Use a provider: `AgentBrowser` (deterministic, refs), `StagehandBrowser` (natural language), `BrowserViewer` (CLI with CDP URL injection).
**Import:** `import { AgentBrowser } from '@mastra/agent-browser'`

```typescript
import { Agent } from '@mastra/core/agent'
import { AgentBrowser } from '@mastra/agent-browser'

const browser = new AgentBrowser({ headless: true, viewport: { width: 1280, height: 720 }, scope: 'thread' })

export const browserAgent = new Agent({
  id: 'browser-agent',
  name: 'Browser Agent',
  instructions: 'You can browse the web to find information.',
  model: 'openai/gpt-6.1-sol',
  browser,
})
```

| Option | Default / notes |
| --- | --- |
| `headless` | `true` |
| `viewport` | `{ width: 1280, height: 720 }` or `'window'` (agent-browser, and Stagehand over CDP) |
| `timeout` | Provider-defined |
| `cdpUrl` | WS URL, HTTP endpoint, or sync/async fn. Connects to an existing browser; forces `'shared'` scope |
| `scope` | `'thread'` (isolated per thread) or `'shared'` |
| `onLaunch`, `onClose` | Callbacks |
| `screencast` | `format`, `quality`, `maxWidth`, `maxHeight`, `everyNthFrame` |

Methods: `ensureReady()`, `close()`, `isBrowserRunning()`, `setCurrentThread`, `getCurrentThread`, `hasThreadSession`, `closeThreadSession`, `getTools()`, `startScreencast()`, `injectMouseEvent`, `injectKeyboardEvent`, `getBrowserState(threadId?)`, `getCurrentUrl()`. Status: `pending | launching | ready | error | closing | closed`.

### setCookies (auth without exposing secrets to the model)

```typescript
await browser.setCookies(
  [{ name: 'my_app_session', value: sessionToken, domain: 'app.example.com', path: '/', httpOnly: true, secure: true }],
  threadId,
)
```

- Cookie needs `url` or both `domain` and `path` (else throws). Leading-dot domain covers subdomains. `expires` in Unix seconds.
- With `'shared'` scope cookies reach every thread. Pending cookies are dropped on `close()` (and `closeThreadSession()` in thread scope).
- Supported by `AgentBrowser`, `BrowserViewer`, `FirecrawlBrowser`, `StagehandBrowser`; others throw.

---

# 7. Coding agents

## createCodingAgent() (added 1.48.0)

**What:** Returns a standard `Agent` with coding defaults: local workspace, task signal provider (when memory set), network-retry error processors, cyber refusal handling, goal judge prompt.
**Import:** `import { createCodingAgent } from '@mastra/core/coding-agent'`

```typescript
import { createCodingAgent } from '@mastra/core/coding-agent'
import { Memory } from '@mastra/memory'

const agent = createCodingAgent({
  id: 'my-coding-agent',
  name: 'My Coding Agent',
  model: 'openai/gpt-5.6',
  instructions: 'Plan multi-step work with the task tools, then carry it out.',
  memory: new Memory(),
  basePath: '/srv/checkouts/my-app',
})
```

Accepts every `AgentConfig` field plus:

| Field | Default when omitted | Opt out |
| --- | --- | --- |
| `workspace` | `Workspace` with `LocalFilesystem` + `LocalSandbox` rooted at `basePath` (`process.cwd()`) | `workspace: undefined` (explicit key) |
| `signals` | `TaskSignalProvider` appended only when `memory` set (merged, never replaced; `signals: []` with memory still gets it) | Don't configure memory, or use `new Agent()` |
| `errorProcessors` | `StreamErrorRetryProcessor` + `PrefillErrorHandler` + `ProviderHistoryCompat` + `CyberRefusalHandler` (+ `UnsupportedFileHandler` per params table) | `errorProcessorDefaults: false` |
| `outputProcessors` | `CyberRefusalHandler` | `outputProcessors: []` |
| `maxProcessorRetries` | `DEFAULT_MAX_PROCESSOR_RETRIES` (3) | `0` |
| `goal.prompt` | `DEFAULT_GOAL_JUDGE_PROMPT` (only if `goal` set) | Omit `goal` or pass a prompt |

- No default model, instructions, tools, memory, storage, or input processors.
- Retry policies: unknown errors retry twice at 3000 ms (auth failures surface immediately); ECONNRESET/socket hang up retry twice with backoff `1000ms * 2^n` capped at 30000 ms; bad request retries once after 2000 ms.
- Passing `errorProcessors` sets the base list; shared defaults not named by `id` are still added. With `errorProcessorDefaults: false`, a `StreamErrorRetryProcessor` you add uses shared defaults and retries neither unknown errors nor 400s unless you configure it.
- Retries are invisible; exhausted retries reject `generate()` or emit an `error` chunk in `stream()`. Per-call `errorProcessors` replace the agent stack.
- Goals: `goal: { judge: 'openai/gpt-6-luna', maxRuns: 50 }` then `await agent.setObjective('Get the test suite passing', { threadId, resourceId })`. Requires storage and memory thread; without a resolved judge the goal step is a no-op.
- Before `@mastra/core@1.49.0` the task provider was always added and failed without memory.

## buildBasePrompt()

**What:** Mastra Code's behavioral system prompt as a string, parameterized by environment.
**Import:** `import { buildBasePrompt } from '@mastra/core/coding-agent'`

```typescript
const prompt = buildBasePrompt({
  projectPath: process.cwd(),
  projectName: 'my-app',
  gitBranch: 'main',
  platform: process.platform,
  date: new Date().toDateString(),
  mode: 'build',
  modelId: 'openai/gpt-5.6',
  toolGuidance: '',
  productName: 'Acme Coder',
  coAuthorName: 'Acme Bot',
  coAuthorEmail: 'bot@acme.dev',
})
```

Other fields: `commonBinaries: { name, path | null }[]`, `activePlan: { title, plan, approvedAt } | null`. Defaults: `productName` `Mastra Code`, `coAuthorName` `mastra-platform[bot]`, `coAuthorEmail` `284800079+mastra-platform[bot]@users.noreply.github.com`. `modelId` is not put in the Co-Authored-By line. Rebrand to avoid shipping Mastra's commit trailer.

---

# 8. ACP (Agent Client Protocol)

Package `@mastra/acp`. Wraps ACP-compatible coding agents (e.g. Claude Code via `@agentclientprotocol/claude-agent-acp`).

## AcpAgent (subagent)

```typescript
import { AcpAgent } from '@mastra/acp'
import { Agent } from '@mastra/core/agent'

const codeAgent = new AcpAgent({
  id: 'code-agent',
  name: 'Code Agent',
  description: 'An ACP-compatible coding agent that can inspect and edit files',
  command: 'acp-agent',
  args: ['--stdio'],
  cwd: process.cwd(),
})

export const codeSupervisor = new Agent({
  id: 'code-supervisor',
  name: 'Code Supervisor',
  instructions: 'Delegate code editing tasks to the code-agent subagent.',
  model: 'openai/gpt-6.1-sol',
  agents: { codeAgent },
})
```

Claude Code: `command: 'npx', args: ['@agentclientprotocol/claude-agent-acp'], model: 'claude-sonnet-5-5'`.

| Option | Notes |
| --- | --- |
| `id`, `name`, `description` | `name` defaults to `id` |
| `command`, `args` (`[]`), `env` | `env` **merged with the current process environment** |
| `cwd` | Process and session dir; default local filesystem base |
| `session`, `initialize` | Partial ACP requests (defaults: empty MCP server list; read/write fs capabilities) |
| `authMethodId` | Auth after initialize, before session |
| `persistSession` | Default `true` (process stays alive); `false` stops after each prompt |
| `onPermissionRequest` | Default selects the **first** option, else cancels |
| `createClient` | Wrap default client, e.g. add `extMethod` / `extNotification` |
| `workspace` | Default `Workspace` with `LocalFilesystem` at cwd |
| `model` | Selected via `session/set_model` |

Methods: `generate()`, `stream()` (ACP `agent_message_chunk` becomes `text-delta`), `getAvailableModels()`, `setModel(id)` (must match advertised models). `resumeGenerate()` / `resumeStream()` throw.

## createACPTool() (tool form)

```typescript
import { createACPTool } from '@mastra/acp'

const codeAgentTool = createACPTool({
  id: 'code-agent',
  description: 'Use an ACP-compatible coding agent to inspect and edit code',
  command: 'acp-agent',
  args: ['--stdio'],
  cwd: process.cwd(),
})
// tools: { codeAgentTool }
```

- Input `{ task }`, output `{ output }`. Same options as `AcpAgent`.
- Each execution creates a new connection, starts the process, initializes, creates a session.
- Uses the current Mastra workspace from execution context when available; use `AcpAgent` for an explicit workspace.
- Suspend payload `permissionRequest { title, options }`; resume `{ optionId, outcome: 'selected' | 'cancelled' }`. Decisions still flow through `onPermissionRequest`.

Strict permission handler (recommended): find `request.options` entry named `'Allow'`; return `{ outcome: { outcome: 'selected', optionId } }`, else `{ outcome: { outcome: 'cancelled' } }`.

Default client rejects unknown extension methods with "Method not found", which can abort the turn; add `extMethod` via `createClient`.

---

# 9. File-based agents

Discovered by the bundler under `mastra dev` / `mastra build` from `src/mastra/`. Importing the `mastra` instance directly as a library does **not** discover them; register in code instead. Discovery skips symlinks, test files, non-agent dirs. (Project AGENTS.md: use the `dev` and `build` package.json scripts, not `mastra dev`/`mastra build` directly.)

## Layout

```text
src/mastra/
├── storage.ts  logger.ts  observability.ts  server.ts  studio.ts
├── workflows/daily-report.ts
└── agents/support/
    ├── config.ts            # required: agentConfig({ model })
    ├── instructions.md      # or instructions.ts (one required somewhere)
    ├── memory.ts            # default export new Memory()
    ├── workspace.ts         # optional custom Workspace
    ├── workspace/           # seed files copied at build
    ├── tools/get_weather.ts # one tool per file; filename = key
    ├── skills/              # .md, SKILL.md dirs, or createSkill() modules
    ├── processors/input/*.ts  processors/output/*.ts
    ├── scorers/relevance.ts
    ├── schedules/heartbeat.ts  schedules/cleanup.md
    └── subagents/researcher/{config.ts, instructions.md, tools/}
```

## config.ts

```typescript
import { agentConfig } from '@mastra/core/agent'

export default agentConfig({ id: 'weather-assistant', name: 'Weather Assistant', model: 'openai/gpt-6.1-sol' })
```

- `model` is the only required field. `id`/`name` default to directory name.
- Accepts Agent constructor options. Subagents need a non-empty `description`.
- If `config.ts` exports `new Agent()`, it is used verbatim: `processors/`, `subagents/`, `schedules/` are ignored with warnings.

Precedence:

| Domain | Winner |
| --- | --- |
| Instructions | function `config.instructions` > `instructions.ts` > `instructions.md` > static `config.instructions`. None fails build. |
| Tools | merge; `config.tools` wins collisions; function `config.tools` ignores `tools/` |
| Skills | merge; `config.skills` wins; function ignores discovered |
| Scorers | merge; `config.scorers` wins; function ignores discovered |
| Processors | config first then discovered; function-valued config ignores discovered |
| Memory | `config.memory` > `memory.ts`; neither means no memory |
| Workspace | `config.workspace` (even `undefined`) > `workspace.ts` > default |
| Subagents | `config.agents` entry wins; function ignores discovered |
| Project files (storage, logger, observability, server, studio) | code registration in `new Mastra()` wins |
| Workflows | code-registered wins on key collision |

## instructions.ts

```typescript
import { agentInstructions } from '@mastra/core/agent'

export default agentInstructions(({ requestContext }) => {
  const tier = requestContext.get('tier') ?? 'standard'
  return `You are a support agent. Treat this as a ${tier}-tier customer.`
})
```

Function may be async and receives optional `mastra` (guard with `mastra?.`). `.md` is inlined at build time; neither file is read at runtime.

## tools/

One `.ts`/`.js` file per tool, default export a `createTool()` result or AI SDK `tool()`. Nested dirs not discovered (use filename prefixes). `*.test.ts`/`*.spec.ts` ignored. Tool code runs in your server process, not the sandbox.

## Default workspace

File-based agents automatically get `LocalFilesystem` + `LocalSandbox` rooted at the bundled per-agent workspace dir (subagents nested under parent). This grants **file and shell tools by default**. Disable: `agentConfig({ model, workspace: undefined })`. Symlinked seed files skipped.

## Subagents

Directory per subagent; parent sees a delegation tool named after the directory. Fully isolated (no inherited tools, skills, workspace, memory, processors). Nesting up to 3 levels below top level. Subagent id colliding with a parent tool key or another subagent is a build error. Subagents cannot have `schedules/`.

## Schedules

```typescript
import { defineSchedule } from '@mastra/core/agent'

export default defineSchedule({
  cron: '0 3 * * *',
  timezone: 'America/New_York',
  handler: async () => {
    const overdue = await findOverdueInvoices()
    if (overdue.length === 0) return null // skip
    return { prompt: `Draft reminders for ${overdue.length} overdue invoices.` }
  },
})
```

- Exactly one of `prompt` or `handler`. Returning `undefined` from a handler fails the fire (no stored prompt); return `null` to skip.
- Options: `cron` (5, 6, or 7 parts), `timezone` (defaults to host TZ; set explicitly), `name`, `threadId` (requires `resourceId`), `signalType` (default `'notification'`), `tagName` (default `'schedule'`), `attributes`, `providerOptions`, `ifActive`, `ifIdle`, `status` (applies on first create only), `metadata`.
- `.md` schedules: frontmatter plus body as prompt. Quote the cron (`cron: '*/5 * * * *'`). Unknown frontmatter fails build.
- Id is path relative to `schedules/` minus extension; renaming = delete + create. `x.ts` and `x.md` together is a build error.
- Requires storage; needs a long-lived process (serverless misses fires; call `POST /api/schedules/<id>/run` from platform cron). Standalone workers must boot the same entry so handlers resolve.
- Manual fire: `curl -X POST http://localhost:4111/api/schedules/<scheduleId>/run` (ids are namespaced, e.g. `fsa_support__billing%2Fsweep`).

## Other conventions (one-liners)

- `memory.ts`: `export default new Memory({ options: { lastMessages: 20, workingMemory: { enabled: true, scope: 'resource' } } })`.
- `processors/input/pii.ts`: `export default new PIIDetector({ strategy: 'block' })` (from `@mastra/core/processors`).
- `scorers/x.ts`: default export a `createScorer()` result or `{ scorer, sampling: { type: 'ratio', rate: 0.5 } }`.
- `skills/`: flat `.md` and `SKILL.md` require frontmatter `description`; `references/` files keyed by filename; bundled at build.
- `storage.ts`: `export default new LibSQLStore({ id: 'mastra-storage', url: 'file:./mastra.db' })` (replaces in-memory default).
- `logger.ts`: `export default new PinoLogger({ name: 'Mastra', level: 'info' })` from `@mastra/loggers`.
- `observability.ts`: `new Observability({ configs: { default: { serviceName: 'mastra', exporters: [new MastraStorageExporter()] } } })` from `@mastra/observability`.
- `server.ts`: `export default { port: 4111, host: '0.0.0.0' } satisfies ServerConfig`.
- `studio.ts`: `export default { auth: new MastraAuthWorkos() } satisfies StudioConfig` (Studio is unauthenticated in local dev).
- `workflows/*.ts`: default export a committed `createWorkflow()`; filename is the key.

---

# 10. Agentic UI integrations

## Assistant UI (AI SDK route)

```typescript
import { Mastra } from '@mastra/core/mastra'
import { chatRoute } from '@mastra/ai-sdk'

export const mastra = new Mastra({
  server: { apiRoutes: [chatRoute({ path: '/chat/:agentId' })] },
})
```

Frontend: `useChatRuntime({ transport: new AssistantChatTransport({ api: 'http://localhost:4111/chat/weatherAgent' }) })`. Default server port 4111.

## CopilotKit (AG-UI)

```typescript
import { Mastra } from '@mastra/core/mastra'
import { registerCopilotKit } from '@ag-ui/mastra/copilotkit'

export const mastra = new Mastra({
  server: {
    cors: { origin: 'https://app.example.com', allowMethods: ['*'], allowHeaders: ['*'] },
    apiRoutes: [registerCopilotKit({ path: '/copilotkit', resourceId: 'weatherAgent' })],
  },
  bundler: { externals: ['@copilotkit/runtime'] },
})
```

- Install `@ag-ui/mastra @mastra/client-js @mastra/core @ag-ui/core @ag-ui/client @copilotkit/runtime`.
- Frontend `<CopilotKit runtimeUrl=".../copilotkit" agent="weatherAgent">`; `agent` must match a key in the Mastra `agents` map. Surfaces: `CopilotChat`, `CopilotSidebar`, `CopilotPopup`.
- Options: `path`, `resourceId` (memory scope), `cors`, `setContext` (auth, per-user resource IDs), `agents`, `tracingOptions`, plus runtime options like `mcpApps`.
- Generative UI tiers: Controlled (`useRenderTool`, `useComponent`, `useAgent` state from working memory; v2 API `@copilotkit/react-core/v2`), Declarative (A2UI via `a2ui={{ catalog }}`), Open-ended (MCP Apps via `mcpApps.servers`).
- `useFrontendTool` (handler runs in browser), `useHumanInTheLoop` (`respond` resumes). Server-side approval: Mastra agent approval.
- Channels: `@copilotkit/channels` with `slack({ botToken, appToken })` adapters; Socket Mode needs no public URL.

## OpenUI (AG-UI in Next.js route)

Server: `new MastraAgent({ agent: new Agent({ id, name, instructions: \`...${systemPrompt}\`, model: { id: 'openai/gpt-6.1-sol', apiKey: process.env.OPENAI_API_KEY }, tools }), resourceId: 'chat-user' })` from `@ag-ui/mastra`. The Next.js `POST` handler calls `agent.run({ messages, threadId, runId: crypto.randomUUID(), tools: [], context: [] }).subscribe(...)` and writes each event as SSE `data:` lines, ending with `data: [DONE]`.

Client: `fetchLLM({ url: '/api/chat', streamAdapter: agUIAdapter() })` into `<AgentInterface llm={llm} componentLibrary={openuiChatLibrary} />`. Fresh `runId` per request, persist `threadId`. Regenerate system prompt with `npx @openuidev/cli generate src/library.ts --out src/generated/system-prompt.txt` whenever the library changes. Unsubscribe on `req.signal` abort.

---

# Gotchas and deprecations

## Deprecations and version notes
- Sandbox option aliases deprecated: `workingDir` (Docker, Apple container) and `workdir` (Modal). Use `workingDirectory` (wins when both set).
- `createCodingAgent()` before `@mastra/core@1.49.0` always added `TaskSignalProvider` and failed without memory.
- Knowledge scopes stored by earlier alpha releases with raw `:` in the last segment (e.g. `resource:slack:U123`) are not migrated; runs now reach a new empty scope at the encoded address.
- Legacy sandbox providers return `void` from `start()` (unknown outcome).
- Version floors: Workspace, filesystem, sandbox 1.1.0; process manager 1.7.0; code mode 1.38.0; notification inbox 1.39.0; signal providers 1.42.0; `createCodingAgent` 1.48.0. `MASTRA_SCOPES_KEY` needs a `@mastra/server` that reserves it (else `AGENT_SCOPES_SERVER_OUTDATED`).
- Knowledge is alpha: API may change.

## Tools
- `renderOnly` acknowledgement does not mean the browser rendered anything. Don't use it when the outcome matters; don't pair with an incompatible `outputSchema`.
- `outputValidation` defaults to `'strict'`: a failing output is replaced by a validation error even if side effects already ran. Use `'warn'` for side-effecting tools.
- `beforeApproval` that throws is logged and the call proceeds to the approval gate. Keep validating inside `execute`. It doesn't run on invalid input or on resume.
- `onOutput` for client-executed tools: output is unvalidated (static type only), at-least-once (retries re-run it), and needs both tool call and result in the follow-up.
- Hook errors are swallowed (logged).
- `title` is not sent to the model; use `description` for routing.
- Code mode: sanitized tool id collisions throw; `sandbox` required unless workspace or transport provides one.
- RAG: `id`/`description` creation only; GraphRAG `model` creation only. `providerOptions` only for EmbeddingModelV2. PgVector returns empty `document`; read `metadata.text`. Store text under `metadata.text` for GraphRAG.
- Docs example `model: 'openai/text-embedding-3-small	'` contains a trailing tab; don't copy it.
- Bedrock agentic retrieval may omit `source` and `score`.
- Task tools: only one `in_progress` per `task_write`; need memory thread.

## Workspace
- Relative `basePath`/`workingDirectory` resolve from `process.cwd()`, which differs: `mastra dev` is `./src/mastra/public/`, `mastra start` is `./.mastra/output/`. Use an absolute path from env (`WORKSPACE_PATH`).
- Absolute paths in `LocalFilesystem` are host paths, rejected outside `basePath`/`allowedPaths` with `PermissionError`.
- `apply_patch` is opt in per tool; top-level `tools.enabled` does not enable it.
- `setToolsConfig()` replaces the whole config (no merge).
- Resolver filesystem: write tools always listed; read-only enforced at runtime. Resolver sandbox: all sandbox tools listed; missing capability throws at runtime.
- `workspace.filesystem` / `.sandbox` are `undefined` with resolvers; use `hasFilesystemConfig()` / `hasSandboxConfig()`.
- Skills with a resolver filesystem: use `workspace.skills.getScoped({ requestContext })`; `list()` uses an empty RequestContext.
- `clearSandboxCache()` doesn't destroy sandboxes; resolver-returned providers are your responsibility.
- `stop()` is not teardown; `mastra.shutdown()` only stops. Call `destroy()` to delete remote sandboxes.
- `onStart` errors are fatal; hook runs before mounts; `setOnStart` stacks if attached per request.
- `processes.get(pid)` dismisses an exited process by default; pass `{ release: false }` to peek.
- Custom filesystem without `mimeType` returns images/PDFs as text. `walk`/`grep` fallbacks are slow (warning logged).
- `grep` tool truncates lines over 500 chars.
- Seatbelt custom profile you authored isn't augmented with mounted paths; deleting the marker comment from a generated one makes it "yours". `bwrapArgs` replaces, not extends.
- Windows: without Git Bash, POSIX-quoted args break in `cmd.exe`.
- Read-before-write records keyed by provider plus basePath; switching filesystem per request requires re-reads.
- `searchIndexName` must be a valid SQL identifier, max 63 chars.

## Knowledge
- `scopes` is required (`{}` for none). Undeclared run scopes throw at run start.
- Raw IDs containing `:`, `/`, `#`, `%` must be encoded (except Memory resource/thread).
- Renaming a scope declaration key bricks the instance until `renameScopeDeclaration()` runs; during rolling deploys, deploy the new config then rename immediately. MongoDB standalone rename isn't atomic.
- `belongsTo` placement only happens on writing runs; reads place nothing. A resource is placed under the first org that writes and never moves.
- `instructions` function must be deterministic or prompt caching breaks.
- `vector` without `embedder` (or vice versa) throws. `reembed()` cursor isn't a snapshot; rerun after concurrent writes.
- `updateNote` returns a new note ID; may leave both notes if removal fails.
- Pinned context needs Memory. Listing pins need a newer storage adapter.

## Signals and notifications
- Provider routes from `getRoutes()` mount automatically, including public ones; paths can't start with `/api`. Routes from agents added after server start need a restart.
- `poll()` overlapping cycles are skipped.
- Notification records need a storage domain with `notifications`; `decide` runs at receipt and delivery time (keep side-effect free; only `streamOptions` and `hold` honored at delivery).
- Inbox `list` marks returned items seen; a `failed` filter finds a record only until first returned.
- Thread event counts are runtime-local.

## Browser
- `cdpUrl` forces `'shared'` scope (no per-thread isolation). Shared scope spreads cookies to every thread.
- `setCookies` throws on providers other than AgentBrowser, BrowserViewer, FirecrawlBrowser, StagehandBrowser.

## Coding agent and ACP
- `createCodingAgent()` default workspace runs commands **on the host** with your process's permissions.
- Omitted `workspace` key builds a default; explicit `undefined` builds none.
- ACP `onPermissionRequest` default auto-selects the first option (often "allow"). ACP `env` merges with the full parent `process.env`.
- `AcpAgent.resumeGenerate()` / `resumeStream()` throw.
- `createACPTool()` spawns a fresh process per execution (cost and latency).
- Default ACP client rejects extension methods; can abort turns.
- `buildBasePrompt()` defaults to Mastra's co-author trailer; override for your product.

## File-based agents
- Discovery requires the Mastra CLI build; library imports don't discover.
- Exporting `new Agent()` from `config.ts` silently drops `processors/`, `subagents/`, `schedules/` (warning only).
- Function-valued `config.tools`/`skills`/`scorers`/`agents`/processors disable discovery for that domain.
- Default workspace gives shell access; set `workspace: undefined` if not wanted.
- Schedules: quote cron in YAML; handler returning `undefined` fails the fire; `status` only applies on first create; timezone defaults to host; subagents can't have schedules; serverless misses fires.
- Subagent `description` mandatory; nesting deeper than 3 ignored.

## UI integrations
- CopilotKit: exclude `@copilotkit/runtime` from the bundle (`bundler.externals`) or `mastra build` deployments return 500s. Restrict CORS in production (docs example uses `'*'`). Channel interactive actions are in memory by default; back with Redis or Postgres.
- OpenUI: regenerate system prompt after changing the component library.

---

# Security and production notes

## Sandbox isolation
- `LocalSandbox` runs on the host. Default `isolation: 'none'`. In production enable `isolation: 'bwrap'` (Linux) or `'seatbelt'` (macOS), verify with `LocalSandbox.detectIsolation()`, keep `allowNetwork: false` unless required.
- Environment: `LocalSandbox` passes only `PATH` by default. Never pass `env: process.env` in production. Inject credentials late with `sandbox.setEnv()` (not written into the VM) and per-call `env`.
- `LocalFactorySandbox` passes only an allow-list (`HOME`, `USER`, `SHELL`, `SSL_CERT_FILE`, `PATH`) so app secrets stay out of repo checkouts.
- Prefer remote sandboxes (E2B, Daytona, Modal, Blaxel, Docker, Platform) for untrusted code; they slot into the same `sandbox` field. Remote `filesystem` property paths are not contained by Mastra; the provider owns containment.
- Use a sandbox resolver plus `sandboxCacheKey` for per-user or per-thread isolation; destroy resolver sandboxes yourself.
- Code mode generated code runs in the sandbox; `LocalSandbox()` means host execution. Consider `IsolatedVmCodeModeTransport` or `QuickJsCodeModeTransport`.
- Factory Platform `publicPorts` exposes ports to anyone with the URL without sign-in. Platform and Docker apply `env` only at provision; recreate sandboxes after removing a credential. Factory sandbox env values are readable by anything inside the sandbox.

## Filesystem containment
- Keep `LocalFilesystem({ contained: true })` (default). Grant extra dirs via `allowedPaths`, not `contained: false`.
- Use `readOnly: true` for agents that should only read; static read-only filesystems drop write tools entirely.
- Enable `requireReadBeforeWrite` on write and edit tools to prevent blind overwrites; `expectedMtime` for optimistic concurrency in host code.
- Cap inline media with `maxMediaBytes` so large files aren't base64'd into context and storage.

## Approvals and human in the loop
- Tool level: `requireApproval: true` plus `beforeApproval` for cheap pre-rejects. Workspace level: `tools.requireApproval` globally or per tool with arg-aware functions (e.g. protected paths). Workspace `beforeToolCall` hook can block calls with `{ proceed: false, output }`.
- Gate destructive tools with `mcp.annotations.destructiveHint` so MCP clients can confirm.
- `askUserTool` and `submitPlanTool` suspend via native tool suspension; resume with `agent.resumeStream(data, { runId })`. Plan-first workflows: require `submit_plan` approval before edits.
- ACP: always supply `onPermissionRequest` in production; the default auto-picks the first option. Route to your own approval flow.
- Limit `execute_command` output with `maxOutputTokens`; use `requireDescription` to show readable labels for approval UIs.

## Data exposure
- Use `transform` on tools to strip secrets (API keys, internal paths) from display streams and transcripts; use `toModelOutput` to minimize what the model sees.
- Notification `payload` is never sent to the model; keep sensitive structured data there and the `summary` safe.
- Browser `setCookies` injects session auth without the value passing through the model. Prefer `'thread'` scope for multi-user isolation.
- Treat client-executed tool output in `onOutput` as untrusted.
- Bedrock KB: set `userId` in request context for document-level access control.
- Multi-tenant RAG: use `VectorStoreResolver` keyed on `tenantId` from request context (throw when missing), e.g. per-tenant PgVector `schemaName`.

## Knowledge access control
- Host write methods (`upsertPage`, `removePage`, `movePage`, `addNote`, `updateNote`, `removeNote`) and `explainAccess()` bypass or reveal access rules. Never expose them via agent tools or unauthenticated routes; require admin-level auth.
- `getStorage()` reads with `read: 'all'` skip role checks; pass `readScopeFor()` output when reading for a user.
- `onChange` events carry IDs only; re-read under the recipient's read scope before relaying.
- Tools hide unreadable pages as "not found", never leaking existence.
- `MASTRA_SCOPES_KEY` is reserved and ignored in request bodies; set scopes from trusted host code only.

## Webhooks and routes
- `WebhookSignalProvider.handleWebhook()` doesn't verify signatures. Verify (e.g. HMAC over raw body) before calling it.
- Signal provider routes: `requiresAuth: false` makes them public; authenticated routes should set `requiresPermission` or `fga` (FGA audits report routes with neither).
- Studio: add `studio.ts` auth (e.g. WorkOS) plus RBAC/FGA before shared or production deployment.
- CopilotKit: restrict `server.cors.origin` to your frontend; use `setContext` for auth and per-user `resourceId`.

## Reliability
- Schedules and notification dispatch need persistent storage and a long-lived process; serverless needs external cron hitting the run endpoint.
- Coding agents: default retry processors handle ECONNRESET and transient errors; tune with `maxProcessorRetries`.
- Remote sandboxes: implement idempotent `onStart` setup with probe and self-heal on `outcome: 'connected'`; raise `tools.writeLockTimeoutMs` for slow or cold-starting filesystems.
- Lifecycle: `mastra.shutdown()` suspends remote sandboxes (resumable); call `destroy()` or `mastra.removeWorkspace(id, { destroy: true })` to avoid orphaned VMs and cost.
- Notification delivery caps at 5 attempts; monitor `failed` records via the inbox tool.
