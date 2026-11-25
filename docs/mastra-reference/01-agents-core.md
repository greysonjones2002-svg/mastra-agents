# Mastra reference 01: Agents core

Verified against the docs bundled with `@mastra/core` 1.85.0 at `node_modules/@mastra/core/dist/docs/references/`. Every claim below comes from those files. Model IDs in examples (`openai/gpt-6.1-sol`, `openai/gpt-6-luna`, `anthropic/claude-sonnet-5-5`, etc.) are copied from the docs.

## Files read (75)

- docs-agents (9): code-mode, guardrails, human-in-the-loop, networks, overview, processors, resumable-streams, structured-output, tools
- docs-subagents (1), docs-skills (1)
- docs-signals (7): notifications, overview, running-across-processes, sending-signals, signal-providers, state-signals, thread-streams
- docs-harness (6): agent-controller, background-tasks, durable-agents, goals, overview, schedules
- docs-sandbox (6): computer, filesystem, lsp, overview, search, skills
- docs-knowledge (7): agents-and-tools, load-your-content, overview, patterns, pinned-context, scopes-and-access, search
- docs-connections (4): a2a, acp, overview, sdk-agents
- docs-guides (8): agent-lifecycle, authentication-identity, build-an-eval-loop, context-engineering, mcp-authentication-authorization, multi-agent-systems, overview, streaming
- reference-agent-controller (2): agent-controller-class, session
- reference-agents (24): agent, channels, createSkill, durable-agent, generate, generateLegacy, getDefaultGenerateOptions, getDefaultOptions, getDefaultStreamOptions, getDescription, getInstructions, getLLM, getMemory, getMetadata, getModel, getSkill, getVoice, listAgents, listScorers, listSkills, listSuspendedRuns, listTools, listWorkflows, network
## Import map

| Symbol | Import path |
| --- | --- |
| `Agent`, `getMessageAuthor` | `@mastra/core/agent` |
| `Mastra` | `@mastra/core` (also `@mastra/core/mastra`) |
| `createTool`, `createCodeMode`, `askUserTool`, `submitPlanTool`, `taskWriteTool`, `taskUpdateTool`, `taskCompleteTool`, `taskCheckTool`, `webSearchTool`, `webFetchTool` | `@mastra/core/tools` |
| `createDurableAgent`, `createEventedAgent` | `@mastra/core/agent/durable` |
| `createInngestAgent` | `@mastra/inngest` |
| `AgentController` | `@mastra/core/agent-controller` |
| `createSkill`, `validateSkillContent`, `validateSkillMetadata` | `@mastra/core/skills` |
| Processors (`ModerationProcessor`, `PIIDetector`, `PromptInjectionDetector`, `UnicodeNormalizer`, `LanguageDetector`, `SystemPromptScrubber`, `BatchPartsProcessor`, `TokenLimiter`, `TokenLimiterProcessor`, `TokenCostControl`, `ToolCallFilter`, `ToolSearchProcessor`, `ResponseCache`, `buildResponseCacheKey`, `PrefillErrorHandler`, `StreamErrorRetryProcessor`, `ProviderHistoryCompat`, `SkillsProcessor`, `ProcessorStepOutputSchema`, `createBackgroundWorkSignalProcessor`), types `Processor`, `ProcessInputArgs`, `ProcessInputStepArgs`, `ProcessInputStepResult`, `ProcessAPIErrorArgs`, `ProcessAPIErrorResult`, `ComputeStateSignalArgs` | `@mastra/core/processors` |
| `InMemoryServerCache` | `@mastra/core/cache` |
| `RedisServerCache` | `@mastra/redis` |
| `RequestContext`, `MASTRA_THREAD_ID_KEY`, `MASTRA_RESOURCE_ID_KEY`, `MASTRA_SCOPES_KEY` | `@mastra/core/request-context` |
| `MastraDBMessage` (type) | `@mastra/core/memory` |
| `ChunkType` (type) | `@mastra/core/stream` |
| `Memory` | `@mastra/memory` |
| `LibSQLStore`, `LibSQLVector` | `@mastra/libsql` |
| `PostgresStore` | `@mastra/pg` |
| `RedisStreamsPubSub` | `@mastra/redis-streams` |
| `Workspace`, `LocalSandbox`, `LocalFilesystem`, `CompositeFilesystem`, `CompositeVersionedSkillSource`, `WORKSPACE_TOOLS` | `@mastra/core/workspace` |
| `TaskSignalProvider`, `SignalProvider`, `WebhookSignalProvider`, types `SignalProviderTarget`, `SignalSubscription`, `SignalProviderWebhookRequest` | `@mastra/core/signals` |
| `createNotificationInboxTool` | `@mastra/core/notifications` |
| `Knowledge`, `knowledgeMemoryScopes`, `encodeKnowledgeScopeId` | `@mastra/core/knowledge` |
| `KNOWLEDGE_ROUTES` | `@mastra/server/server-adapter` |
| `ModelRouterEmbeddingModel` | `@mastra/core/llm` |
| `A2AAgent` | `@mastra/core/a2a` (v1 types/codecs: `@mastra/core/a2a/v1`) |
| `AcpAgent`, `createACPTool` | `@mastra/acp` (needs core >= 1.34.0) |
| `ClaudeSDKAgent` / `CursorSDKAgent` / `OpenAISDKAgent` | `@mastra/claude` / `@mastra/cursor` / `@mastra/openai` |
| `MCPClient` | `@mastra/mcp` |
| `MastraClient` | `@mastra/client-js` |
| `defaultTypingStatus`, `toChatLogger`, type `ChannelHandlers` | `@mastra/core/channels` |
| `createScorer`, `runEvals` | `@mastra/core/evals` |
| `createRubricScorer` | `@mastra/evals/scorers/prebuilt` |
| `Classifier` | `@mastra/core/classifier` |
| `toAISdkStream` / `toAISdkMessages` | `@mastra/ai-sdk` / `@mastra/ai-sdk/ui` |
| `createWorkflow`, `createStep` | `@mastra/core/workflows` |

---

## 1. Agent class

**What:** LLM plus tools in a loop until a final answer or stop condition. **When:** open-ended tasks where steps are not known in advance. Use workflows for predetermined control flow.

Required basics: `{ id, name, instructions, model }`. `model` is a string `provider/model` (slash, never colon, no provider import). Env vars: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY` (or `GOOGLE_GENERATIVE_AI_API_KEY`).

```ts
import { Agent } from '@mastra/core/agent'
import { weatherTool } from '../tools/weather-tool.ts'

export const weatherAgent = new Agent({
  id: 'weather-agent',
  name: 'Weather Agent',
  instructions: 'You are a helpful weather assistant. Use the weatherTool to fetch current weather data.',
  model: 'openai/gpt-6.1-sol',
  tools: { weatherTool },
})
```

Register and retrieve:

```ts
import { Mastra } from '@mastra/core'
export const mastra = new Mastra({ agents: { weatherAgent } })

const agent = mastra.getAgentById('weather-agent')
const res = await agent.generate('Weather in SF')
console.log(res.text)
```

Use `mastra.getAgentById()` so the agent gets shared storage, logging, agent registry. A directly imported agent works with local config only.

### Constructor parameters (all from reference)

| Param | Notes |
| --- | --- |
| `id`, `name`, `description` | `description` is what supervisors read to decide delegation. |
| `metadata` | Static record or `({ requestContext }) => record`. |
| `instructions` | string, string[], `{ role:'system', content, providerOptions? }`, array of those, or function of `{ requestContext }`. `providerOptions` per message enables per-instruction caching (`anthropic: { cacheControl: { type: 'ephemeral' } }`) or reasoning (`openai: { reasoningEffort: 'low' }`). |
| `model` | String, model config/provider instance, or function of `{ requestContext }`. |
| `agents` | Subagents (static or function). Each becomes tool `agent-<key>`. |
| `tools` | `ToolsInput` or `({ requestContext, mastra }) => ToolsInput`. |
| `workflows` | Each becomes tool `workflow-<key>`. |
| `hooks` | `{ beforeToolCall, afterToolCall }` around every tool call. |
| `transform` | Agent-level tool payload transform policy (display/transcript). |
| `defaultOptions` | Default `AgentExecutionOptions` for `stream()`/`generate()` (static or function). |
| `defaultGenerateOptionsLegacy`, `defaultStreamOptionsLegacy` | Legacy only. |
| `scorers` | Runtime evaluation config. |
| `scopes` | `string[]` adds to incoming scopes; function `({ scopes, requestContext, mastra })` replaces them but must keep every incoming `resource:` and `thread:` scope. |
| `memory` | `MastraMemory` or function. |
| `notifications.deliveryPolicy` | See Signals. |
| `voice` | `IMastraVoice` or function. |
| `inputProcessors`, `outputProcessors` | Arrays (or function returning array) of `Processor` or processor workflows. |
| `errorProcessors`, `errorProcessorDefaults` | See Processors. |
| `maxProcessorRetries` | Retry cap for processor-requested retries. |
| `requestContextSchema` | Standard JSON Schema; validated at start of `generate()`/`stream()`, throws `MastraError`. |
| `durable` | `boolean | { pubsub?, cache?, shouldCache?, cleanupTimeoutMs? }`. Resumable streams only, NOT durable execution. |
| `editor` | `false | { instructions?, tools?: boolean | { description?: boolean }, model? }`. Which fields Studio owns. |
| Also used in docs | `skills`, `workspace`, `channels`, `signals`, `knowledge`, `goal`, `backgroundTasks`. |

### Tool hooks

```ts
hooks: {
  beforeToolCall: ({ toolName, input }) => {
    if (toolName === 'deleteRecord') return { proceed: false, output: { blocked: true } }
  },
  afterToolCall: ({ toolName, output, error }) => { /* audit */ },
}
```

Context `metadata` has `agentId`, `agentName`. Hooks apply to all tool sources (assigned, memory, toolsets, client, agent/workflow tools, workspace tools). Per call `hooks` override matching agent hooks per key (passing only `beforeToolCall` keeps agent `afterToolCall`). Workspace `tools.hooks` run inside the agent hook wrapper.

### Getter and list methods

All take optional `{ requestContext }` and resolve function-valued config:

- `getInstructions()`, `getModel({ requestContext?, modelConfig? })` (always await), `getLLM({ requestContext?, model? })` (request-scoped override, does not mutate), `getMemory()` (Promise, undefined if none), `getVoice()`, `getMetadata()`, `getDefaultOptions()`, `getDescription()` (sync, `''` if none).
- `listAgents()`, `listTools()`, `listWorkflows()`, `listScorers()`, `listSkills()`, `getSkill(name)`.
- `listSuspendedRuns({ threadId?, resourceId?, fromDate?, toDate?, perPage?, page? })` (added 1.43.0).
- `hasResumableStreams()`, `observe(runId)`, `abortRunStream(runId)`.

### Editor overrides

With `MastraEditor` registered: omit `editor` to let Studio edit instructions and tools (code values are defaults). `false` locks. `instructions: true` means Studio owns them and you must omit `instructions` in code (type error otherwise); the agent fails closed until a published version exists. `id` and `name` always come from code. Models are code-owned unless `model: true` (only static fallback arrays with immutable IDs; function-valued models cannot be overridden).

---

## 2. generate() and stream()

`agent.generate(messages, options?)` returns full output. `agent.stream(messages, options?)` returns `MastraModelOutput` with `textStream`, `fullStream`, and promises `text`, `steps`, `finishReason`, `usage`, `toolCalls`, `toolResults`, `object`, `objectStream`.

`messages`: `string | string[] | CoreMessage[] | AiMessageType[] | UIMessageWithMetadata[]`.

### Key options (`AgentExecutionOptions`)

| Option | Notes |
| --- | --- |
| `maxSteps` | Max sequential LLM calls. **Default 5.** |
| `stopWhen` | Custom stop conditions. |
| `onIterationComplete(ctx)` | ctx: `iteration`, `maxIterations`, `text`, `isFinal`, `finishReason`, `toolCalls`, `messages`. Return `{ continue?, feedback? }`. |
| `isTaskComplete` | `{ scorers, strategy: 'all'|'any', onComplete, parallel, timeout }`. Scorers return 0/1. |
| `delegation` | `onDelegationStart`, `onDelegationComplete`, `messageFilter`, `hookErrorStrategy`, `includeSubAgentToolResultsInModelContext`, `enableResultReferences`. |
| `memory` | `{ resource, thread: string | { id, title?, metadata? }, options?: MemoryConfig, onTitleGenerated? }`. |
| `scopes` | `string[]` like `org:acme`, `resource:user-123`, `thread:conv-1`. Throws on resource/thread conflict. |
| `structuredOutput` | `{ schema, model?, errorStrategy: 'strict'|'warn'|'fallback', fallbackValue?, instructions?, jsonPromptInjection?, useAgent?, logger?, providerOptions? }`. |
| `requireToolApproval` | `boolean` or `({ toolName, args, requestContext, workspace }) => boolean | Promise<boolean>`. |
| `autoResumeSuspendedTools` | Resume `suspend()` tools from next user message. Needs memory. |
| `toolCallConcurrency` | Default 1 when approval may be required, else 10. |
| `toolChoice` | `'auto'|'none'|'required'|{ type:'tool', toolName }`. |
| `activeTools` | Subset of tool names. |
| `toolsets`, `clientTools` | Extra tools for this call. |
| `hooks` | Per-call tool hooks. |
| `prepareStep` | Shorthand for `processInputStep` (per-step model/tools/toolChoice override). |
| `inputProcessors`, `outputProcessors`, `errorProcessors`, `maxProcessorRetries` | Replace agent arrays for the call. |
| `instructions` | Override agent instructions. `system` adds supplemental system messages. |
| `context` | `ModelMessage[]` seen this run but NOT saved to memory. |
| `modelSettings` | `temperature`, `maxOutputTokens` (not `maxTokens`), `maxRetries`, `topP`, `topK`, `presencePenalty`, `frequencyPenalty`, `stopSequences`, `timeout: { totalMs, stepMs, firstChunkMs }`. |
| `providerOptions` | `{ openai: {...}, anthropic: {...}, google: {...} }`. |
| `savePerStep` | Save messages after each step (default false; disabled with Observational Memory). |
| `requestContext`, `runId`, `abortSignal` | Abort also cancels in-flight subagent runs. |
| `tracingContext`, `tracingOptions` | `rootSpanName`, `metadata`, `requestContextKeys`, `traceId`, `parentSpanId`, `nestUnderParent`, `tags`. |
| `scorers`, `returnScorerData` | Per-run evals with `sampling: { type: 'none'|'ratio', rate }`. |
| `onChunk`, `onError`, `onAbort`, `onFinish`, `onStepFinish` | Callbacks. `onStepFinish` only without structured output. |
| `versions` | Editor version selectors for subagents. |
| `untilIdle` (stream) | Keep stream open for background task continuations. |
| `hideSignals` | Only filters streamed signal chunks. |
| `includeRawChunks` | Provider dependent. |
| `output` | **Deprecated**, use `structuredOutput` without `model`. |

### Timeouts

`totalMs` is a hard deadline for the whole run (no fallback models tried). `stepMs` bounds one model call; not retried on same model but advances to next fallback model. `firstChunkMs` (streaming only) bounds time to first content chunk, behaves like `stepMs`, resets per provider retry. Failures throw `MastraTimeoutError`.

### Result shape (generate)

`text`, `object`, `usedFallbackValue`, `toolCalls[]`, `toolResults[]`, `usage`, `steps[]`, `finishReason` (`'stop'|'tool-calls'|'suspended'|'error'`, and `'other'` on tripwire), `response` (`id`, `timestamp`, `modelId`, `headers`, `messages`, `uiMessages`), `request.body`, `warnings`, `providerMetadata`, `reasoning`, `reasoningText`, `sources`, `files`, `suspendPayload`, `resumeSchema`, `runId`, `traceId`, `spanId`, `messages`, `rememberedMessages`, `error`, `tripwire`, `scoringData`.

**Tool arrays use chunk format**: data lives under `payload`.

```ts
for (const tc of response.toolCalls) console.log(tc.payload.toolName, tc.payload.args)
for (const step of response.steps) for (const tr of step.toolResults) console.log(tr.payload.result)
```

Rate limit headers: `result.response?.headers?.['anthropic-ratelimit-requests-remaining']`.

### Multimodal input

```ts
await agent.generate([{ role: 'user', content: [
  { type: 'image', image: 'https://placebear.com/cache/395-205.jpg', mimeType: 'image/jpeg' },
  { type: 'text', text: 'Describe the image.' },
]}])
```

`image`/`data` must be absolute URL, data URL, or base64. Relative paths are replaced with a placeholder plus a warning.

### Streaming basics

```ts
const stream = await agent.stream('Help me organize my day')
for await (const chunk of stream.textStream) process.stdout.write(chunk)
// or inspect all events
for await (const chunk of stream.fullStream) console.log(chunk.type)
```

Agent chunk types include `start`, `text-start/-delta/-end`, `reasoning-*`, `tool-call`, `tool-call-delta`, `tool-result`, `step-start`, `step-finish`, `finish`, `tool-call-approval`, `tool-call-suspended`, `tool-call-resumed`, `tripwire`, `object-result`, `data-*` custom, `background-task-*`, `goal`.

AI SDK: `toAISdkStream(stream, { from: 'agent', version: 'v7' })`; converters default to v5, pass your installed version. `toAISdkMessages(msgs, { version: 'v7' })` for `useChat` initial messages.

### Legacy API (deprecated)

`generateLegacy()` / `streamLegacy()` only work with legacy model adapters, do not run error processors or `maxProcessorRetries`, legacy `maxRetries` defaults to 2. Migration: top-level `temperature` moves into `modelSettings`.

---

## 3. Tools

**What:** typed functions the model calls. **Import:** `createTool` from `@mastra/core/tools`. Plain object tools silently fail; always use `createTool()`.

`execute` has exactly one signature: `execute(inputData, context)`. `context` has `requestContext`, `tracingContext`, `abortSignal`, `writer`, `agent` (`toolCallId`, `suspend`, `resumeData`, `suspendPayload`), `workspace`, `mcp`. Other shapes are outdated.

```ts
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'

export const weatherTool = createTool({
  id: 'weather-tool',
  description: 'Fetches weather for a location',
  inputSchema: z.object({ location: z.string() }),
  outputSchema: z.object({ location: z.string(), temperatureCelsius: z.number(), conditions: z.string() }),
  execute: async ({ location }, { abortSignal }) => {
    const r = await fetch(`https://wttr.in/${location}?format=j1`, { signal: abortSignal })
    const d = await r.json()
    return { location, temperatureCelsius: Number(d.current_condition[0].temp_C), conditions: d.current_condition[0].weatherDesc[0].value }
  },
})
```

Schemas: any Standard JSON Schema lib (Zod, Valibot via `toStandardJsonSchema` from `@valibot/to-json-schema`, ArkType).

### createTool options seen in docs

`id`, `description`, `inputSchema`, `outputSchema`, `execute`, `outputValidation: 'warn'`, `toModelOutput`, `transform`, `requireApproval`, `suspendSchema`, `resumeSchema`, `background`, lifecycle hooks `onInputStart`, `onInputDelta`, `onInputAvailable`, `onOutput`.

- **Output validation:** mismatch returns a validation error to the model, which may retry. For side-effecting tools (order already placed) set `outputValidation: 'warn'` to return the real result.
- **Expected failures:** returning `{ error: 'not found' }` that violates `outputSchema` gives the model a validation error, not your message. Throw from `execute` or model the case in `outputSchema`.
- **Validation errors to model** name fields and issue kinds only (e.g. `endDate: custom`); refinement messages are dropped when `toModelOutput` is set. Put rules in `description`/`.describe()`.
- **`toModelOutput(output)`** returns a smaller/multimodal model view, e.g. `{ type: 'content', value: [{ type: 'text', text }, { type: 'image-url', url }] }`. Not called when validation fails.
- **`transform`** shapes payloads for `display` (browser streams) and `transcript` (user-visible messages). Phases: `input`, `inputDelta`, `output`, `error`, `approval`, `suspend`, `resume`. Failed transform does not fall back to raw payload.

```ts
transform: {
  display: { output: () => ({ ssn: '***-**-****' }) },
  transcript: { output: () => ({ ssn: '***-**-****' }) },
}
```

### Tool name in streams

`toolName` is the **object key**, not `id`. `tools: { weatherTool }` gives `weatherTool`; `{ [weatherTool.id]: weatherTool }` gives `weather-tool`. Subagents: `agent-<key>`; workflows: `workflow-<key>`. `data-tool-agent` chunks carry the subagent's real `id`.

### Client tools

A tool without `execute` is a client tool: run ends with `finishReason: 'tool-calls'`. Patterns: client runs and sends result in a new request; render-only tool gets an `execute` returning a short ack (`{ rendered: true }`); structured user answer uses `suspend()`. **Subagents cannot run client tools** (stops, pending calls in `subAgentPendingToolCalls`).

### Built-in tools (`@mastra/core/tools`)

| Export | Tool ID |
| --- | --- |
| `askUserTool` | `ask_user` (suspends; free text, `options`, `selectionMode: 'multi_select'`) |
| `submitPlanTool` | `submit_plan` (takes plan file path; resume `{ action: 'approved' }` or `{ action: 'rejected', feedback }`) |
| `taskWriteTool`, `taskUpdateTool`, `taskCompleteTool`, `taskCheckTool` | `task_write`, `task_update`, `task_complete`, `task_check` (need Memory; prefer `TaskSignalProvider`) |
| `webSearchTool` | provider native: `openai.web_search`, `anthropic.web_search_20250305`, `google.google_search`, `xai.web_search` |
| `webFetchTool` | `web_fetch` |

`webSearchTool` supports OpenAI, Anthropic, Gemini, xAI; otherwise `MastraError`. Via Mastra Gateway (`mastra/openai/...`) it uses `openrouter.web_search`, results inline in text; other provider-native tools fail through the gateway.

`webFetchTool` limits: http/https only, blocks localhost and private/reserved IPs (including via DNS), truncates at 100,000 chars, max 5 redirects, 15 s timeout, returns `isError: true` instead of throwing.

Testing: `npx mastra api tool execute weather-tool '{"location":"San Francisco"}'` (needs running server; `--schema` for input shape).

### Code mode (added 1.38.0)

`createCodeMode({ id?, tools, sandbox }, transport?)` returns `{ tool, instructions }`; default tool id `execute_typescript`. Model writes one function calling `external_<toolName>()`; tools still run on host with validation.

```ts
const { tool, instructions } = createCodeMode({
  tools: { getTopProducts, getProductRatings },
  sandbox: new LocalSandbox(), // required; runs as host node process
})
const agent = new Agent({ id: 'shop-assistant', name: 'shop-assistant',
  instructions: ['You are a helpful shopping assistant.', instructions],
  model: 'openai/gpt-6.1-sol', tools: { execute_typescript: tool } })
```

Multiple instances with distinct `id` give least-privilege scoping. Transports: `E2BCodeModeTransport` (`@mastra/e2b`) for remote sandbox; `IsolatedVmCodeModeTransport({ memoryLimitMb })` (`@mastra/isolated-vm`, needs `--no-node-snapshot` on Node 20+); `QuickJsCodeModeTransport` (`@mastra/quickjs`, WASM, slower, serverless friendly). Connected tools: `tools().codeMode()` from `@mastra/connect`.

---

## 4. Human-in-the-loop (approvals and suspension)

Requires a **storage provider** on Mastra (else "snapshot not found"). Snapshots are minimal and deleted when the run finishes.

Two mechanisms:

1. **Pre-execution approval**: `requireApproval: true` on tool, or `requireToolApproval` on the call (OR logic). Stream emits `tool-call-approval` (`toolCallId`, `toolName`, `args`).
2. **Runtime suspension**: tool calls `context.agent.suspend(payload)`; stream emits `tool-call-suspended`; resume with data matching `resumeSchema`.

```ts
const stream = await agent.stream('Delete record abc-123')
for await (const chunk of stream.fullStream) {
  if (chunk.type === 'tool-call-approval') {
    const approved = await agent.approveToolCall({ runId: stream.runId, toolCallId: chunk.payload.toolCallId })
    for await (const c of approved.textStream) process.stdout.write(c)
  }
}
```

| | stream | generate |
| --- | --- | --- |
| Detect | `tool-call-approval` chunk | `finishReason: 'suspended'` |
| Approve | `approveToolCall({ runId, toolCallId? })` | `approveToolCallGenerate({ runId, toolCallId? })` |
| Decline | `declineToolCall({ runId, toolCallId?, reason? })` | `declineToolCallGenerate(...)` |
| Resume suspend() | `resumeStream(data, { runId, toolCallId? })` | `resumeGenerate(data, { runId })` |

- `toolCallId` optional; omitted resumes the most recent. Pass it when several may be pending (supervisors).
- Decline `reason` goes to the model instead of the result (default: `Tool call was not approved by the user`) and is stored in `approval` metadata.
- Resume with invalid data throws `AGENT_RESUME_INVALID_DATA`; run stays suspended.
- Pass per-call options (`requestContext`, callbacks) again on resume.
- On resume, `tool-call-resumed` chunk with `payload.kind: 'suspension'|'approval'`.

Suspending tool:

```ts
const weatherTool = createTool({
  id: 'get-weather',
  inputSchema: z.object({ location: z.string().optional() }),
  suspendSchema: z.object({ question: z.string() }),
  resumeSchema: z.object({ location: z.string() }),
  execute: async ({ location }, context) => {
    if (!location) return await context?.agent?.suspend({ question: 'Which city?' })
    return await fetchWeather(location)
  },
})
```

**Conditional approval** with function `requireToolApproval: ({ toolName }) => /^delete_/.test(toolName)`. Can be async (e.g. a `Classifier`). If the function throws, approval is required. Tool-level `requireApproval` function is authoritative for that tool. Function form only on regular `stream()`/`generate()`; durable and stored agents accept only boolean (function falls back to approve-everything).

**Bind approval to exact args:** fingerprint `toolName + args` from the approval chunk; in `beforeToolCall` block if fingerprint is not in an approved set (consume once). In production store fingerprints durably, scoped to user, run, tool call, policy version.

**Auto resumption:** `autoResumeSuspendedTools: true` (default options or per call) extracts `resumeData` from the next user message. Needs memory, same thread/resource, `resumeSchema`. Does NOT approve `requireApproval` tools.

**After restart:** `agent.listSuspendedRuns({ threadId, resourceId })` returns runs with `toolCalls[]` (`toolCallId`, `toolName`, `args`, `requiresApproval`, `suspendPayload`). Also `GET /agents/:agentId/suspended-runs` and client `agent.listSuspendedRuns()`. Scoped to the agent you call it on (subagent inner runs only visible from subagent). `sendToolApproval()` uses same discovery.

**Crash during resume:** `agent.recoverResume({ runId })` takes over an abandoned claim (60 s unclaimed or lease not renewed). Errors: `AGENT_RESUME_ALREADY_CLAIMED`, `AGENT_RESUME_NOTHING_TO_RECOVER`. The tool runs again.

**Supervisors:** approvals/suspensions from any depth bubble to the top supervisor. Chunk `toolCallId` is the supervisor's delegation call (always pass it). `delegatedToolCallId` and `delegatedToolName` name the deepest paused tool call.

---

## 5. Structured output

```ts
const response = await agent.generate('Help me plan my day.', {
  structuredOutput: { schema: z.array(z.object({ name: z.string(), activities: z.array(z.string()) })) },
})
response.object // validated, typed
```

- Schema: Zod, Valibot (`toStandardJsonSchema`), ArkType, or raw JSON Schema.
- Stream: `object-result` chunk in `fullStream`, `await stream.object`, `stream.objectStream` partials.
- **Structuring model**: `structuredOutput.model` uses a second internal agent (two LLM calls, more latency/cost). `useAgent: true` gives it read-only memory context.
- **Tools plus structured output** may not be supported by some models. Workarounds: `jsonPromptInjection: 'auto'` (native if supported else inline), separate `model`, or `prepareStep` splitting steps.
- `jsonPromptInjection` values: `false`/omitted native; `'inline'` latest user message; `true`/`'system'` system message; `'auto'`.
- `instructions` replaces the injected serialized schema (saves tokens); still validated against `schema`.
- `errorStrategy`: `'strict'` (default, throws), `'warn'`, `'fallback'` with `fallbackValue`; check `response.usedFallbackValue`.

---

## 6. Processors and guardrails

**What:** hooks around the model call. `inputProcessors` before LLM, `outputProcessors` during/after, `errorProcessors` on provider errors. Run in array order. Each array can be a function `({ requestContext }) => [...]`. Per-call arrays **replace** agent arrays (framework processors still run).

Memory ordering: input `[Memory] -> [yours]`; output `[yours] -> [Memory]`. Output guardrail `abort()` skips memory save.

### Processor hooks (in order around a model step)

1. `processInput({ messages, systemMessages, abort, messageList })` once at start. Return messages or `{ messages, systemMessages }`.
2. `processInputStep({ stepNumber, model, tools, toolChoice, messages, messageList, sendSignal })` each step; return overrides `{ model, toolChoice, tools, systemMessages, structuredOutput }`.
3. `computeStateSignal(args)` per step after `processInputStep` (state lanes).
4. `processLLMRequest({ prompt, model, stepNumber, steps, state })` transient provider-prompt rewrite (not persisted).
5. `processOutputStream({ part, state })` per chunk; return chunk to emit, `null`/`undefined` drops. Skips `data-*` unless `processDataParts = true`.
6. `processLLMResponse({ chunks, fromCache, state })` after step.
7. `processOutputStep({ messages, text, abort, retryCount })` after step, before tools.
8. `processToolResult` before raw tool result enters message list.
9. `processOutputResult({ messages, result, writer, state })` once at finalization (also on provider throw).
10. `processAPIError({ error, messageList, retryCount })` return `{ retry: true }`.

Text lives in `message.content.parts` (filter `type === 'text'`); `content.content` is legacy fallback. `state` is per request, keyed by processor `id`. Custom stream events: `writer.custom({ type: 'data-...', data })` (must use `data-` prefix).

```ts
export class DynamicModelProcessor implements Processor {
  id = 'dynamic-model'
  async processInputStep({ stepNumber }: ProcessInputStepArgs): Promise<ProcessInputStepResult> {
    if (stepNumber === 0) return { model: 'openai/gpt-6-luna' }
    if (stepNumber > 5) return { toolChoice: 'none' }
    return {}
  }
}
```

`toolChoice: 'none'` still sends tool definitions (dropped only when the step also sends a structured-output schema).

### Retries and tripwires

- `abort(reason, { retry?: true, metadata? })` throws `TripWire`. Stream emits `tripwire` chunk (`payload.processorId`, `payload.reason`); generate gives `result.tripwire` with `finishReason === 'other'`.
- `retry: true` in `processInputStep`/`processOutputStep` replays the step with the reason appended as a system reminder. **Requires explicit `maxProcessorRetries`** (unset by default, disabling those retries).
- Error processor retries: default budget 3 when `maxProcessorRetries` omitted. `StreamErrorRetryProcessor` own `maxRetries` defaults 1; keep model retries 0 when it is the only retry mechanism.
- `onViolation = ({ processorId, message, detail }) => ...` on any processor. Fires on `abort()` (not from `processToolResult` or streaming processor workflows), on `RegexFilterProcessor` redaction, on `TokenCostControl` warn. Errors inside are caught.

### Default error processors (always added unless same `id` supplied)

`ProviderHistoryCompat`, `PrefillErrorHandler`, `UnsupportedFileHandler`, `StreamErrorRetryProcessor` (in that order; first `{ retry: true }` wins). Customize one by passing an instance with the same id. Empty list still gets defaults. `errorProcessorDefaults: false` disables. Per-call `errorProcessors` replaces the resolved list including defaults. Memory may add its own error processors after.

```ts
new Agent({ id: 'tuned-agent', name: 'tuned-agent', model: 'openai/gpt-5.6', instructions: '...',
  errorProcessors: [new StreamErrorRetryProcessor({ maxRetries: 5 })], maxProcessorRetries: 5 })
```

Attachment download failures: `processAPIError` gets `MastraError` id `DOWNLOAD_ASSETS_FAILED` with `error.details.url`; if unrecovered, agent retries with `[Attachment unavailable: <name>]` placeholder and records `metadata.mastra.unavailableAttachments`.

### Built-in processors

| Processor | Purpose |
| --- | --- |
| `UnicodeNormalizer({ stripControlChars, collapseWhitespace })` | Input normalization |
| `PromptInjectionDetector({ model, threshold, strategy, errorStrategy, detectionTypes })` | Injection/jailbreak/system-override |
| `LanguageDetector({ model, targetLanguages, strategy: 'translate', threshold })` | Detect/translate |
| `ModerationProcessor({ model, categories, threshold, strategy })` | Hybrid input/output |
| `PIIDetector({ model, threshold, strategy, redactionMethod, detectionTypes })` | Hybrid |
| `SystemPromptScrubber({ model, strategy, customPatterns, redactionMethod, placeholderText })` | Output |
| `BatchPartsProcessor({ batchSize, maxWaitTime, emitOnNonText })` | Output chunk batching |
| `TokenLimiter(n)` / `TokenLimiterProcessor({ limit })` | Drop oldest messages over budget |
| `TokenCostControl({ maxCost, scope: 'thread'|'resource', window, strategy })` | Cost cap; needs observability storage with `getMetricAggregate` |
| `ToolCallFilter({ filterAfterToolSteps?, preserveModelOutput? })` | Remove old tool calls from LLM input (still saved) |
| `ToolSearchProcessor` | `search_tools`/`load_tool` meta tools for large catalogs |
| `ResponseCache({ cache, ttl, scope?, key? })` | Beta response caching |
| `SkillsProcessor({ injectCatalog: false })` | Hide skills list |
| `createBackgroundWorkSignalProcessor()` | `work-deferred/-awaited/-completed/-failed` notifications |

Strategies: `block`, `warn`, `detect`, `redact`, `rewrite`, `translate`. Model-backed guardrails (except `ClassifierProcessor`) default `errorStrategy: 'warn'`; use `'strict'` when content must not pass if the guardrail model fails.

Parallel guardrails via workflow processor:

```ts
const moderationWorkflow = createWorkflow({ id: 'moderation-pipeline',
  inputSchema: ProcessorStepOutputSchema, outputSchema: ProcessorStepOutputSchema })
  .parallel([
    createStep(new PIIDetector({ model: 'openai/gpt-6-luna', strategy: 'redact' })),
    createStep(new PromptInjectionDetector({ model: 'openai/gpt-6-luna', strategy: 'block' })),
  ])
  .map(async ({ inputData }) => inputData['processor:pii-detector'])
  .commit()
// inputProcessors: [moderationWorkflow]
```

Map to the mutating (`redact`) branch so its output carries forward. Speed tips: small fast guardrail model, `BatchPartsProcessor` before heavy output processors.

### Response caching (Beta)

```ts
const cache = new InMemoryServerCache() // RedisServerCache({ client }) in prod
inputProcessors: [new ResponseCache({ cache, ttl: 600 })]
// per call
await agent.stream('hello', { requestContext: ResponseCache.context({ key: 'custom-key', bust: true }) })
```

Key derived from `agentId`, `stepNumber`, `scope`, model identity, resolved prompt (post memory, post processors), multimodal digests. Default scope is `MASTRA_RESOURCE_ID_KEY` (per user isolation). `scope: null` shares globally (public content only). Failed/tripwire runs not cached. Skip when tools have side effects (hits replay tool calls without executing).

### Reminder signals from processors

`sendSignal({ type: 'reactive', contents, attributes, transient? })` inside `processInputStep` renders as `<system-reminder ...>`. Explain the tag in instructions. `transient: true` delivers for the current call only, not stored, keeps prompt cache prefix stable; use for per-turn steering. A processor that sends on every pass can duplicate context; react to specific triggers.

---

## 7. Subagents (supervisor pattern)

Added 1.8.0. Add agents to `agents`; each needs a `description`. Parent decides delegation.

```ts
const researchAgent = new Agent({ id: 'research-agent',
  description: 'Gathers factual information and returns bullet-point summaries.', model: 'openai/gpt-6-luna' })
const parentAgent = new Agent({ id: 'parent-agent',
  instructions: 'Delegate to research-agent for facts, then writing-agent for content.',
  model: 'openai/gpt-6.1-sol', agents: { researchAgent, writingAgent }, memory: new Memory({ storage }) })
await parentAgent.stream('Research AI in education and write an article', { maxSteps: 10 })
```

### Delegation hooks (`delegation` in `defaultOptions` or per call)

- `onDelegationStart(ctx)` ctx: `primitiveId`, `prompt`, `iteration`, `requestContext`. Return `{ proceed, rejectionReason?, modifiedPrompt?, modifiedMaxSteps?, threadMetadata? }`. Mutate `ctx.requestContext.set(...)` to pass values (JSON-serializable for durable).
- `onDelegationComplete(ctx)` ctx: `primitiveId`, `result` (`text`, `usage`, `finishReason`, `subAgentToolResults`, `subAgentPendingToolCalls`, `subAgentThreadId`, `subAgentResourceId`), `success`, `error`, `messages`, `bail()`. Return `{ feedback }` (saved to parent memory, next turn) or `{ resultText }` (replaces what parent sees now).
- `messageFilter({ messages, primitiveId, prompt })` returns filtered messages (default forwards full parent context).
- `hookErrorStrategy: 'throw'` (default continues). Hook errors recorded at `requestContext.get('__mastra_delegationHookErrors')`.
- `includeSubAgentToolResultsInModelContext: true` adds nested results to parent context (default only text).
- `enableResultReferences: true` gives results ref IDs (`explorer-1`) and `contextFromRefs` input; refs in memory for one run only.

maxSteps: supervisor-supplied `maxSteps` is capped at subagent `defaultOptions.maxSteps`; `modifiedMaxSteps` applies after the cap and can raise it.

Memory isolation: subagent gets full context but only its delegation prompt and response are saved; fresh thread per invocation. Abort signal propagates. Background delegation: `backgroundTasks.tools: { researchAgent: { enabled: true, timeoutMs: 900_000 } }` plus `stream(..., { untilIdle: true })` (`streamUntilIdle()` is the deprecated equivalent).

### Task completion scoring

```ts
const rubricScorer = createRubricScorer({ model: 'openai/gpt-6-luna',
  criteria: [{ description: 'The response includes an analysis section' }] })
await parentAgent.stream('Research AI in education', { maxSteps: 10,
  isTaskComplete: { scorers: [rubricScorer], strategy: 'all' } })
```

Custom: `createScorer({ id, name }).generateScore(async ctx => ...)` from `@mastra/core/evals`.

### Multi-agent patterns (guide)

| Pattern | Control | Mastra |
| --- | --- | --- |
| Handoffs | Current specialist | Agents + workflows + memory |
| Workflows | Execution graph | Workflows |
| Supervisor | Lead agent | `agents` property |
| Council | Synthesis step | Workflow `.parallel()` (no dedicated primitive) |

Start with one agent; add more when structure improves quality, speed, reliability.

---

## 8. Agent networks (DEPRECATED)

`agent.network()` is deprecated; migrate to supervisor agents. Requires memory. Chunks `network-execution-event-step-finish`, approvals `agent-execution-approval`/`tool-execution-approval` via `approveNetworkToolCall(toolCallId, { runId, memory })`/`declineNetworkToolCall`, `resumeNetwork(data, { runId, memory })`, abort chunks `routing-agent-abort`, etc. Do not use for new work.

---

## 9. Skills

Agent Skills spec. Agent gets `skill`, `skill_read`, `skill_search` tools.

```ts
import { createSkill } from '@mastra/core/skills'
const codeReview = createSkill({ name: 'code-review', description: 'Use when reviewing code changes.',
  instructions: 'When reviewing code: 1. Check correctness ...',
  references: { 'checklist.md': '# Review Checklist' } })
export const reviewer = new Agent({ id: 'reviewer', model: 'openai/gpt-6.1-sol',
  instructions: 'You are a code review assistant.', skills: [codeReview] })
```

- `createSkill` params: `name` (slug), `description`, `instructions`, `references`, `license`, `compatibility`, `user-invocable`, `metadata`. Synthetic path `inline/<name>`. Throws on invalid.
- `skills` accepts filesystem paths (`'./skills/code-review'`, uses `LocalSkillSource`) and functions `({ requestContext, tracingContext }) => SkillInput[]`. Resolver also runs on metadata reads (no span), keep fast, guard `tracingContext?.currentSpan`.
- Agent skills win name conflicts over workspace skills.
- `validateSkillContent({ content, directoryName })` returns `{ valid, errors, warnings }`.

### Workspace (filesystem) skills

`new Workspace({ filesystem: new LocalFilesystem({ basePath: './workspace' }), skills: ['skills'] })`. `SKILL.md` frontmatter requires `name` (matches dir, max 64 lowercase/digits/hyphens, no leading/trailing/double hyphen) and `description`. Optional `license`, `compatibility`, `user-invocable`, `metadata`. Dirs: `references/`, `scripts/`, `assets/`.

Path forms: `skills` (scan subdirs), `skills/x`, `skills/x/SKILL.md`, globs `./**/skills`, `./**/SKILL.md` (glob depth 4). Same-name priority: local project > `.mastra/skills` managed > `node_modules` external; tie in same type throws. Custom `skillSource` (e.g. `CompositeVersionedSkillSource`) has no fallback.

With ~100+ skills use `SkillsProcessor({ injectCatalog: false })`. Do not combine with `SkillSearchProcessor` (agent gets both tool sets).

---

## 10. Workspace: sandbox, filesystem, search, LSP, computer

### Sandbox

```ts
new Agent({ id: 'coding-agent', name: 'Coding agent', instructions: 'Use the sandbox.', model: 'openai/gpt-6.1-sol',
  workspace: new Workspace({ sandbox: new LocalSandbox({ workingDirectory: './workspace' }) }) })
```

Tools: `execute_command` (supports `background: true`, `timeout` in seconds), `get_process_output`, `kill_process`. Configure via `tools: { requireApproval: true, [WORKSPACE_TOOLS.SANDBOX.EXECUTE_COMMAND]: { enabled: false } }`. Top-level `enabled: false` disables generated tools; per-tool `enabled: true` overrides.

`LocalSandbox` native isolation: `isolation: 'seatbelt'` (macOS) or `'bwrap'` (Linux), `nativeSandbox: { allowNetwork: false, readOnlyPaths }`. `LocalSandbox.detectIsolation()`. `workingDirectory` does not copy the project. Remote sandboxes: AgentCore, Apple Container, Blaxel, Cloudflare, Daytona, Docker, E2B, E2B Desktop, Mastra, Modal, Railway, Fly Sprites, Vercel.

Per user/thread: `sandbox: async ({ requestContext }) => {...}` plus `sandboxCacheKey`. `agent.stream()` does **not** copy `memory.thread` into `MASTRA_THREAD_ID_KEY`; set it yourself from a trusted thread ID. Static `mounts` cannot combine with sandbox resolver; mount inside the resolver. Resolver sandboxes expose all tools up front; unsupported ones throw `SandboxFeatureNotSupportedError`.

Tool access to sandbox: `await ctx.workspace.resolveSandbox({ requestContext: ctx.requestContext })`, then `sandbox.processes?.spawn(cmd)`.

Lifecycle hooks `onStart`, `onStop`, `onDestroy`. `workspace.init()` starts static sandbox early (not resolver ones). Cleanup: `mastra.shutdown()` or `workspace.destroy()` for owned sandboxes. Background process callbacks via `[WORKSPACE_TOOLS.SANDBOX.EXECUTE_COMMAND]: { backgroundProcesses: { onStdout, onStderr, onExit } }`; processes inherit agent abort signal unless `abortSignal: null|false`. E2B `timeout` option is ms (default 300000) while `execute_command` `timeout` is seconds.

### Filesystem

Use `filesystem` OR `mounts`, never both (`WorkspaceError` `INVALID_CONFIG`). Tools: `mastra_workspace_read_file`, `write_file`, `edit_file`, `list_files`, `delete`, `file_stat`, `mkdir`, `grep`, `ast_edit` (needs `@ast-grep/napi`), `apply_patch` (opt-in via its own entry, not enabled by top-level `enabled`).

Providers: `LocalFilesystem` plus AgentFS, S3, Archil, Azure Blob, GCS, Google Drive, Mastra Platform, Mesa, Neon, Vercel Files. `mounts: { '/workspace': new S3Filesystem({...}) }` creates `CompositeFilesystem`; mount paths cannot nest. Built-in FUSE mounting: LocalSandbox+LocalFilesystem (symlink), E2B and Daytona (S3, GCS, Azure), Blaxel (S3, GCS). Failed mount leaves file tools working only.

`LocalFilesystem` contained to `basePath`, `allowedPaths` for extras; containment does not restrict shell commands. `readOnly: true` removes write tools for static providers (resolver keeps them registered, rejects at runtime). Keep `contained: true` in composites.

### Search

`bm25: true` (or `{ k1, b }`), `vectorStore` + `embedder` (single text or batch with `Object.assign(fn, { batch: true, maxBatchSize: 2048 })`), hybrid when both. Server-side embeddings (MongoDB `autoEmbed`) omit `embedder`. `workspace.index(id, content, { metadata })`, `workspace.search(q, { topK, mode, minScore, vectorWeight, filter })`. API `topK` default 10, agent tool default 5. Tools `mastra_workspace_search`, `mastra_workspace_index`. `autoIndexPaths` runs only in `await workspace.init()` (call once at startup, never in a request/tool); not for filesystem resolvers. Index and files are independent: write and index both; no public method removes one indexed document. Index name: letters/digits/_, max 63, starts with letter or `_`. A workspace needs at least filesystem, sandbox, or skills.

### LSP

`lsp: { root, diagnosticTimeout, initTimeout, maxOpenClients, disableServers, binaryOverrides, searchPaths, servers }`. Needs static sandbox with bidirectional process manager, `vscode-jsonrpc` and `vscode-languageserver-protocol`, language server binary. Tool `mastra_workspace_lsp_inspect` input `{ path, line (1-indexed), match: 'line with <<<marker' }`. Direct `prepareQuery()` positions are 0-indexed; always `notifyClose` and `release()` in `finally`. Built-ins: TS/JS, Python, Go, Rust.

### Computer use

`DaytonaSandbox`, `E2BDesktopSandbox` (static only). Tools `mastra_workspace_computer_screenshot`, `_click`, `_double_click`, `_right_click`, `_move_mouse`, `_drag`, `_type`, `_press_key`, `_scroll`, `_get_screen_info`, `_wait`. Per tool `screenshotAfterAction`, `screenshotDelayMs`, `requireApproval`.

---

## 11. Signals (added 1.39.0)

Send input into a memory thread at any time; read output via a thread subscription. Subscribe first, then send.

```ts
const thread = { resourceId: 'user_123', threadId: 'thread_456' }
const subscription = await agent.subscribeToThread(thread)
const result = agent.sendMessage('Compare that with the previous option.', thread)
await result.accepted
for await (const chunk of subscription.stream) console.log(chunk)
```

| Method | Use |
| --- | --- |
| `sendMessage(msg, opts)` | User input; active run receives it, idle thread wakes. |
| `queueMessage(msg, opts)` | Wait for current run to finish. Optional `queueOwnerId`. |
| `queueSignal(signal, opts)` | Typed queued signal. |
| `sendSignal(signal, opts)` | System context: `{ type: 'user'|'state'|'reactive'|'notification', tagName?, contents, attributes?, metadata?, providerOptions?, transient? }`. |
| `sendStateSignal(state, opts)` | Named state lane (snapshot/delta). |
| `sendNotificationSignal(n, opts)` | Durable inbox record plus policy. |
| `cancelQueuedMessages({ resourceId, threadId, signalIds | queueOwnerId })` | Exactly one selector. |
| `abortThreadStream({ resourceId, threadId, clearPendingSignals? })` | Pending signals survive by default. |
| `subscribeToThread({ resourceId, threadId, hideSignals?, withRunStatus?, withInitialHistory? })` | Returns `{ stream, activeRunId(), abort(), unsubscribe() }`. |

Message with attributes renders `<user name="Devin" from="slack">...</user>`. `ifActive.behavior: 'deliver'|'persist'|'discard'` (default deliver), `ifIdle.behavior: 'wake'|'persist'|'discard'` (default wake), `ifIdle.streamOptions`, per-state `attributes`, `ifIdle.requireClaimedOwner`. Legacy types `user-message` and `system-reminder` are normalized; unknown types rejected. `reactive` default tag `system-reminder`. Tag/attribute names XML-safe.

`accepted` resolves to `{ action: 'wake', runId, output }`, `'deliver'`, `'persist'` (await `persisted`), `'discard'`, `'blocked'` (paused run owns thread). Rejects only on routing failure; generation errors surface via `output.consumeStream()`.

Interruption: input during a request may cancel and retry it while only reasoning/metadata has streamed; does not consume `maxSteps`. Once text/tool call appears, input waits for the next loop boundary. Usage totals exclude interrupted requests but providers may still bill.

Thread streams: `withInitialHistory: true` (or `{ perPage }`, default 40) emits `thread-history` first (`messages`, `hasMore`, `activeRunId`). `withRunStatus: true` adds `thread-run-status` with `status: 'success'|'failed'|'aborted'|'suspended'`. `hideSignals` is per subscriber, not a security boundary, in-process only (not HTTP/client-js). Client SDK: `client.getAgent(id).subscribeToThread(...)`, `processDataStream({ onChunk, reconnect: true })`. Custom SSE endpoints should send `': keep-alive\n\n'` heartbeats (example every 25 s).

### State signals

```ts
await agent.sendStateSignal({ id: 'browser', mode: 'snapshot', cacheKey: 'browser:https://example.com:3-tabs',
  contents: 'Browser is open. Active tab URL: https://example.com.', value: { activeUrl: 'https://example.com' } },
  { resourceId: 'user-123', threadId: 'thread-abc' })
```

Needs Memory and an existing thread (cannot create it). Same `cacheKey`+mode returns `{ skipped: true, reason: 'unchanged' }`. Cannot be transient. `value` is not shown to the model. Processor form: `computeStateSignal` with `stateId`, reads `activeStateSignals`, `lastSnapshot`, `deltasSinceSnapshot`, `contextWindow.hasSnapshot`. Built-in lanes: `browser`, `goal`, task tracking, `working-memory` (`useStateSignals: true`).

### Notifications

Needs storage with `notifications` domain (libSQL, PostgreSQL, MongoDB), else throws.

```ts
const { record, decision } = await agent.sendNotificationSignal({ source: 'github', kind: 'ci-status',
  priority: 'high', summary: 'CI failed on main: 3 tests failed.', payload: { branch: 'main' },
  dedupeKey: 'github:acme/app:main:ci' }, thread)
```

Default policy: `urgent` deliver always; `high` deliver when idle, summarize then deliver when active; `medium` deliver idle, batch active; `low` batch both. Policy order: `decide()` > `sources` > `priorities` > `default` > built-in. Decisions: `deliver`, `queue`, `summarize`, `defer`, `persist`, `discard`, plus `hold`. `payload` is not sent to the model. Statuses: `pending`, `delivered`, `seen`, `dismissed`, `archived`, `discarded`, `failed`. After 5 failed attempts (`MAX_NOTIFICATION_DELIVERY_ATTEMPTS`) record becomes `failed`. Dispatcher config on Mastra: `notifications.dispatch: { enabled: true, cron: '*/1 * * * *', batchSize: 100 }`. Inbox tool: `createNotificationInboxTool({ storage: await storage.getStore('notifications') })` with `list`, `read`, `search`, `markSeen`, `dismiss`, `archive`. Client `sendSignal` with notification type bypasses the inbox.

### Signal providers

Extend `SignalProvider<'id'>` with `pollInterval` + `poll(subs)` or `handleWebhook(req)`; call protected `notify(notification, { resourceId, threadId })`. Register in agent `signals: [provider]`. Registry is in memory per instance; persist and rehydrate in `start()`. Polling never overlaps, errors logged, timer `unref()`. `stop()` is sync, call `super.stop()`; the agent does not call `stop()` for you. Built-ins: `TaskSignalProvider` (task tools + `TaskStateProcessor`), `WebhookSignalProvider({ extractResourceId, buildNotification })` with `subscribeThread()`.

### Across processes

Default `EventEmitterPubSub` is single process. Use `UnixSocketPubSub` (one host), `RedisStreamsPubSub` / `ValkeyStreamsPubSub` (multi host, leases), `GoogleCloudPubSub` (no leases; only if another layer guarantees one process per thread). Thread lease default TTL 15000 ms, renew every TTL/3 (`MASTRA_AGENT_THREAD_LEASE_TTL_MS`, `MASTRA_AGENT_THREAD_LEASE_RENEW_INTERVAL_MS`). Delivery is at-least-once. In-memory queues are lost on crash; persisted, state, and notification signals survive with shared storage.

```ts
export const mastra = new Mastra({ agents: { agent },
  storage: new PostgresStore({ id: 'mastra-storage', connectionString: process.env.DATABASE_URL }),
  pubsub: new RedisStreamsPubSub({ url: process.env.REDIS_URL, keyPrefix: 'mastra:my-app' }) })
```

---

## 12. Resumable streams

Publishes each run to PubSub with a replay cache; reconnect via `observe(runId)`. Not crash recovery.

| Agent | Streams |
| --- | --- |
| Registered on Mastra | On |
| Standalone | Off |
| `durable: true` | On |
| `durable: false` | Off |
| `createDurableAgent()` | Always (pass `cache: false` to disable replay cache) |

Options: `pubsub`, `cache` (`false` disables), `shouldCache(topic)`, `cleanupTimeoutMs` (default 30000). In-memory cache holds 1,000 entries; run logs/ownership ask for 24 h TTL. Redis Streams idle TTL default 7 days (`streamIdleTtlMs`).

```ts
const { output, detach } = await supportAgent.observe(runId)
request.signal.addEventListener('abort', detach, { once: true })
for await (const chunk of output.fullStream) { /* chunk.index; resume with offset: index + 1 */ }
```

**With streams on, a disconnected reader does NOT stop the run** (keeps generating tokens and calling tools). Stop with `observe().abort()` (best effort), `agent.abortRunStream(runId)`, or `POST /agents/:agentId/runs/:runId/abort` (confirmed; records cancellation for durable agents so later resume gets `409 AGENT_RESUME_ABORTED_RUN`). Set `durable: false` for agents whose runs should end with the request. Run IDs must be unique across agents on a bus. `observe()` after `streamUntilIdle()` replays only the initial segment.

---

## 13. Durable agents (added 1.45.0, Beta)

Wraps the loop in a workflow; state persisted; PubSub streaming.

```ts
import { createDurableAgent } from '@mastra/core/agent/durable'
export const durableResearcher = createDurableAgent({ agent })
const { output, runId, cleanup } = await durableResearcher.stream('Research quantum computing advances')
for await (const chunk of output.fullStream) {}
cleanup()
```

Factories: `createDurableAgent()` (in-process), `createEventedAgent()` (fire-and-forget, needs Mastra with storage, no id/name override), `createInngestAgent({ agent, inngest })` (production, memoized retried steps; no cache by default).

Factory options: `agent`, `id`, `name`, `cache`, `pubsub`, `maxSteps`, `shouldCache`, `shouldPersistSnapshot({ stepResults, workflowStatus })`, `storageVersion: 1|2` (experimental; 2 needs in-memory, pg, or libsql), class-only `cleanupTimeoutMs`.

Methods: `stream()`, `resume(runId, data)`, `observe(runId, { offset?, idleTimeoutMs?, isAlive? })`, `prepare()`, `abortRunStream(runId)`, `abortThreadStream({ threadId, resourceId?, expectedRunId? })`, `listActiveRuns()`, `recoverActiveRuns({ runId? })`, `recover(runId, { force? })`. Result: `{ output, fullStream, runId, threadId, resourceId, cleanup, abort }`.

Stream options worth knowing: `closeOnSuspend` (default false keeps stream open across suspension), `untilIdle`, `disableBackgroundTasks`, `onSuspended`. Closure options (`stopWhen`, `prepareStep`, function `requireToolApproval`, per-call `delegation`, `transform`, `abortSignal`) live in the in-process registry and are lost on cross-process resume. Put durable delegation hooks in `defaultOptions.delegation`; redaction in tool-level `transform.transcript`. `modelSettings` credential headers are stripped from snapshots.

**Crash recovery:** set `recovery: { durableAgents: 'auto' }` on Mastra with persistent storage. Default (`'off'`) persists only `pending`, `paused`, `suspended` plus step boundaries after `mastra.shutdown()` starts. Recovery concurrency: 5 agents x 5 run waits, 30 s per wait. Claims renew every 5 s, lapse after 15 s. Errors: `DURABLE_AGENT_EXECUTION_CONFLICT`, `DURABLE_AGENT_RUN_ACTIVE`, `DURABLE_AGENT_RECOVER_CHECKPOINT_NOT_AVAILABLE`, `DURABLE_AGENT_RECOVER_RUN_ACTIVE_LOCALLY`, `DURABLE_AGENT_RECOVER_ALREADY_IN_PROGRESS`, `DURABLE_AGENT_RECOVER_RUN_SUSPENDED`, `DURABLE_AGENT_RECOVER_RUN_NOT_ACTIVE`, `DURABLE_AGENT_OBSERVE_AGENT_MISMATCH`.

Run fencing stores: InMemoryStore, pg, libsql, turso, mysql, mssql, oracledb, spanner, dsql, cloudflare-d1, cloudflare (DO), convex (redeploy functions), mongodb (replica/sharded), dynamodb, redis, upstash, valkey. Without fencing, a stale execution's writes are not rejected.

Idempotency pattern (tool call ID is stable across repeats):

```ts
execute: async ({ paymentIntentId }, context) => {
  const toolCallId = context.agent?.toolCallId
  if (!toolCallId) throw new Error('refund-payment must be called by an agent')
  const refund = await stripe.refunds.create({ payment_intent: paymentIntentId },
    { idempotencyKey: `refund-payment:${paymentIntentId}:${toolCallId}` })
  return { refundId: refund.id, status: refund.status }
}
```

Inside subagents the delegation reruns from scratch with **new** `toolCallId`s; build keys from business data instead.

Stored agents: `durable: true` on `createStoredAgent()` now only enables resumable streams (no durable execution).

---

## 14. Background tasks (added 1.29.0)

Needs storage. Off by default.

```ts
export const mastra = new Mastra({ storage: new LibSQLStore({ id: 'storage', url: 'file:mastra.db' }),
  backgroundTasks: { enabled: true, globalConcurrency: 10, perAgentConcurrency: 5, backpressure: 'queue', defaultTimeoutMs: 300_000 } })
```

Eligibility: tool-level `background: { enabled: true, defaultDisposition: 'deferred', timeoutMs, maxRetries, onComplete, onFailed }`, or agent-level `backgroundTasks: { tools: { researchTool: { enabled: true, timeoutMs }, summarizeTool: false } | 'all', disabled?, waitTimeoutMs?, onTaskComplete?, onTaskFailed? }`. LLM may pass `_background: { disposition: 'foreground'|'deferred'|'awaited', timeoutMs }` only for already-eligible tools. `timeoutMs: 0` means no timeout.

`stream(..., { untilIdle: true | { maxIdleMs } })` keeps stream open (default idle 5 min; Mastra-level `untilIdleMaxIdleMs`). Aggregate props (`text`, `toolCalls`, `getFullOutput()`) resolve against the first turn only. Without `untilIdle`, completion sends a `notification` signal tagged `background-task` (needs memory thread+resource). `notifyAgentOnFinish: false` if you send your own. `wokenRunsEndAfterTurn` is temporary; next major makes end-after-turn the only behavior.

Suspend/resume: `mastra.backgroundTaskManager.resume(taskId, data, { onNoSlot: 'queue' })`; queued resume is in-memory only. HTTP `POST /api/background-tasks/:id/resume` with `suspendedAt` (409 on stale), requires `background-tasks:execute`. Executors live in memory; re-register with `registerTaskContext` after restart. Manager streams: `bgManager.stream({ agentId, runId, threadId, resourceId, taskId, allResources, abortSignal })`; `getTask`, `listTasks`. Leases: `leaseDurationMs` default 30 s (min 3000), renew every 1/3, keep clocks NTP synced, `recoverStaleTasksOnStart` default true. One nested background level inside a delegated run.

---

## 15. Goals (added 1.43.0)

Durable thread-scoped objective judged each iteration. Needs storage and memory thread. **Judge model is the activation switch**; without it the goal does nothing.

```ts
const worker = new Agent({ id: 'worker', name: 'worker', instructions: 'You complete software tasks end to end.',
  model: 'openai/gpt-6.1-sol', memory, goal: { judge: 'openai/gpt-6-luna', maxRuns: 50 } })
await worker.setObjective('Add and test a /health endpoint', { threadId, resourceId })
await worker.stream('Start working on the goal', { memory: { thread: threadId, resource: resourceId } })
```

Config: `judge` (string or resolver), `maxRuns` (default 50), `prompt`, `tools` (read-only verification), `maxSteps` (judge loop, default 5), `scorer` (custom; still needs judge). Default scorer: 1 achieved, 0.5 waiting for user, 0 otherwise. Budget exhausted marks objective `paused`. Methods `getObjective`, `updateObjectiveOptions`, `clearObjective`. Emits `goal` chunks; model sees `<current-objective>`.

---

## 16. Schedules (added 1.50.0)

`mastra.schedules.create({ agentId, cron, prompt, timezone?, threadId?, resourceId?, tagName?, attributes?, ifActive?, ifIdle?, providerOptions?, id? })`. Threadless fires `agent.generate()`; threaded sends a signal (needs `resourceId`). Also `pause`, `resume`, `run`, and workflow schedules with `workflowId` + `inputData`. Needs storage with schedules domain. **Schedules fire only where workers run**: `mastra dev`/`mastra build` servers start them; with a server adapter or script call `mastra.startWorkers()`. Delivery best effort (3 publish attempts, skipped occurrences not replayed). Hooks on Mastra `schedules: { prepare, onFinish, onError, onAbort }`; for threaded schedules `onFinish` fires at hand-off.

---

## 17. AgentController and Session

Shared host for interactive apps (modes, models, approvals, subagents, channels). `createCodingAgent()` for codebase agents.

```ts
import { AgentController } from '@mastra/core/agent-controller'
const controller = new AgentController({ id: 'assistant-controller', agent,
  storage: new LibSQLStore({ id: 'agent-controller-storage', url: 'file:./mastra.db' }),
  workspace: new Workspace({ id: 'assistant-workspace', filesystem: new LocalFilesystem({ basePath: './workspace' }) }),
  modes: [{ id: 'plan', name: 'Plan', metadata: { default: true }, instructions: 'Reason first.' },
          { id: 'build', name: 'Build', instructions: 'Implement the approved plan.' }] })
await controller.init()
const session = await controller.createSession({ resourceId: 'user-123' })
const unsubscribe = session.subscribe(e => {
  if (e.type === 'message_update' && e.event.type === 'text-delta') process.stdout.write(e.event.delta)
})
await session.sendMessage({ content: 'Plan a small TypeScript CLI.' })
```

Constructor: `id`, `modes` (at least one; `id`, `name`, `defaultModelId`, `description`, `instructions`, `transitionsTo`, `availableTools`, `metadata`, `tools` XOR `additionalTools`), `agent`, `resourceId`, `storage`, `stateSchema`, `initialState`, `memory`, `defaultModeId`, `instructions`, `tools`, `workspace`, `browser`, `channels`, `intervalHandlers`, `idGenerator`, `modelUseCountProvider/Tracker`, `subagents` (`id`, `name`, `description`, `instructions`, `tools`, `allowedControllerTools`, `allowedWorkspaceTools`, `defaultModelId`, `maxSteps`, `stopWhen`, `forked`), `resolveSubagentModel`, `gateways`, `omConfig`, `disableBuiltinTools`, `toolCategoryResolver`, `pubsub`, `threadLock`, `observability`.

Controller methods: `init`, `initStorage`, `destroy`, `createSession({ id?, resourceId, threadId?, createInitialThread?, ownerId?, tags?, workspace?, browser?, requestContext? })` (get-or-create by id), `getSession`, `deleteSession`, `onSessionCreated(fn, { blocking? })`, `onSessionDeleted`, `setResourceId`, `listActiveThreadRuns`, `queryThreads`, `queryThreadById`, `queryThreadMessages`, `generateThreadTitle`, `listModes`, `getDefaultMode`, `listAvailableModels`, `invalidateAvailableModelsCache`, `registerInterval`, etc.

Session APIs: `sendMessage`, `queueMessage`, `queueSignal`, `steer` (abort then send), `followUp`, `abort`, `subscribe`, `initialStateEvents()`, `respondToToolApproval({ decision: 'approve'|'decline'|'always_allow_category', toolCallId })`, `respondToToolSuspension({ toolCallId|address, resumeData })`, `grantCategory`, `grantTool`, `permissions.setForCategory/setForTool({ policy: 'allow'|'ask'|'deny' })`, `mode.switch/get/resolve`, `model.switch(modelId, { thinkingLevel })`, `thread.create/switch/clone/delete/list/transferOwnership/getOwner/ensureId`, `state.get/set/update`, `displayState.get`, `om.observer|reflector.*`, `subagents.model.get/set`, `getTokenUsage`.

Persistence: threads, messages, token usage, mode, model, thinking level, OM and subagent model settings persist. **Not persisted**: event bus, custom state, permission rules, grants, follow-ups, pending approvals, active streams, channel auto-approval state.

Channels on controller: webhook `/api/agent-controllers/<CONTROLLER_ID>/channels/<PLATFORM>/webhook`; `resolveResourceId`, `onSessionStart` (errors swallowed, cannot refuse), `resolveSession` (throw to refuse; `ChannelSessionRejectedError`), `onStaleToolApproval` (approvals after restart are stale; tool never runs). Client: `client.getAgentController(key).session(id)`; `subscribe({ onEvent, onError, onReconnect, reconnect: true })`, idle timeout 60000 ms, server closes slow clients at 5,000 pending events or 60 s wait; no replay so resync via `session.state()` on reconnect.

---

## 18. Channels (Agent `channels`, added 1.22.0)

```ts
import { createSlackAdapter } from '@chat-adapter/slack'
new Agent({ id: 'support-agent', name: 'Support Agent', instructions: '...', model: 'openai/gpt-6.1-sol',
  channels: { adapters: { slack: { adapter: createSlackAdapter(), streaming: true, toolDisplay: 'timeline' } } } })
```

`ChannelConfig`: `adapters`, `handlers` (`onDirectMessage`, `onMention`, `onMessage` opt-in, `onSubscribedMessage`; function `(thread, message, defaultHandler, ctx)`), `inlineMedia` (default png/jpeg/webp/pdf), `inlineLinks`, `maxAttachmentStorageBytes` (100 MiB), `tools` (channel tools never auto-added; spread `channels.getTools()`), `state` (requires storage), `userName`, `threadContext: { maxMessages: 10, addSystemMessage: true }`, `chatOptions`, `resolveResourceId` (default `${platform}:${userId}`), `resolveThreadId`, `waitUntil` (required on Vercel), `resolveWaitUntil`.

Per adapter: `gateway` (default true; false for serverless), `cors`, `formatError` (default exposes raw message), `streaming` (default false everywhere), `generativeUI` (experimental, Slack, needs `@json-render/chat`, zod 4, add to `bundler.dynamicPackages`), `textFormat`, `textDisplay`, `toolDisplay` (`'cards'` default, `'text'`, `'timeline'`/`'grouped'` need streaming, `'hidden'`, function), `toolApprovers: 'requester'|'anyone'`, `typingStatus`. Custom approval cards must keep button ids `tool_approve:<toolCallId>` / `tool_deny:<toolCallId>` and the default `onAction` handler.

---

## 19. Knowledge (added 1.82.0, ALPHA)

Shared graph of pages and notes in scopes, outliving conversations. Agents use tools; pinned pages arrive as state signals.

```ts
export const knowledge = new Knowledge({ id: 'company', storage, scopes: { ...knowledgeMemoryScopes() }, tools: true })
export const agent = new Agent({ id: 'assistant', name: 'Assistant', instructions: '...',
  model: 'openai/gpt-6.1-sol', memory: new Memory({ storage }), knowledge })
export const mastra = new Mastra({ agents: { agent }, knowledge: { company: knowledge },
  server: { apiRoutes: [...KNOWLEDGE_ROUTES] } })
await agent.generate('How long is our refund window?', { scopes: ['org:acme', 'resource:bea', 'thread:bea-1'] })
```

- Tools off by default. `tools: true`, `{ read: true }`, `{ read: { maxTokens: 3000 }, write: true }`. Tool names include `knowledge_page`, `knowledge_search`, `knowledge_read`, `knowledge_list`, `knowledge_pin`. Read cap default 1,000 tokens per read. Manual: `knowledge.createTools(opts)` + `knowledge.getInstructions(opts)`.
- Scopes: declared patterns like `'team:$orgId:$teamId': { description, belongsTo, access: [{ principal: 'self'|pattern, role }], pages, pinnedContext, pinnedContextPriority }`. Roles: `viewer` < `contributor` < `editor` < `owner`. Roles do not chain; `belongsTo` grants nothing.
- `knowledgeMemoryScopes({ org?, orgRole? })` declares `org:`, `resource:`, `thread:`. Run is owner of its resource/thread scopes, editor of its org.
- Set run scopes only from server code: middleware `requestContext.set(MASTRA_SCOPES_KEY, [...])` plus `MASTRA_RESOURCE_ID_KEY`, or `scopes` call option. Encode IDs containing `:`, `/`, `#`, `%` with `encodeKnowledgeScopeId()`.
- Seeding: `upsertPage({ scope, path, name, body, author })` (idempotent), `addNote` (duplicates on rerun), `updateNote`, `removePage` (children first). These bypass access checks, server only.
- Pinned context needs Memory: `pinnedContext: true` (20 pins, 500 tokens/turn) or `{ maxTokens }`. Config pins always delivered (shortened); agent pins listed by name when over budget. Listings `{ list, depth: 1..3 }`.
- Semantic search: `vector` + `embedder` (both or neither); `reembed({ cursor })` for old content; checks max 1,000 semantic candidates.
- `explainAccess(scopes, { scope })` for tests only (server code, reveals hidden pages).

---

## 20. Connections

- **A2A** (`A2AAgent` from `@mastra/core/a2a`): v0.3 default, `protocolVersion: '1.0'`. Options `url`, `headers`, `retries`, `backoffMs`, `maxBackoffMs`, `timeoutMs`, `credentials`, `fetch`, `abortSignal`, `verifyAgentCard: { verify }`. Exposed agents at `/api/.well-known/<id>/agent-card.json` and `/api/a2a/<id>`. `input-required` maps to suspension. Card signing via `server.a2a.agentCardSigning`. Client `client.getA2A(id)`, `getA2AV1(id)`.
- **ACP** (`@mastra/acp`): `new AcpAgent({ id, description, command, args, cwd, persistSession })` as subagent or `createACPTool(...)` as tool. Default permission handling selects the first option; supply `onPermissionRequest`.
- **SDK agents**: `ClaudeSDKAgent({ sdkOptions: { model: 'claude-sonnet-5-5', cwd, mcpServers, allowedTools: ['mcp__weather__get_temperature'] } })` (does not accept Mastra `tools`; use Claude SDK `tool()` + `createSdkMcpServer`, raw Zod shape), `CursorSDKAgent` (explicit model required; no `structuredOutput`), `OpenAISDKAgent({ sdkOptions: { name, model, tools } })`. Resume via provider data (`sessionId`, `previousResponseId`).
- **MCP**: `new MCPClient({ id, servers: { wikipedia: { command: 'npx', args: ['-y', 'wikipedia-mcp'] } } })`, `await client.listTools()`, always `disconnect()` in `finally`.

---

## 21. Context engineering and lifecycle (guides)

| Need | Mechanism |
| --- | --- |
| Stable rules | `instructions` (keep stable part first for prompt cache) |
| DB/API data | Tools (+ `toModelOutput`) |
| Current data | Inline in message (saved to memory) or `context` option (not saved) |
| Large stable corpus | RAG `createVectorQueryTool({ vectorStoreName, indexName, model: new ModelRouterEmbeddingModel('openai/text-embedding-3-small') })` from `@mastra/rag` |
| Files | Workspace filesystem + search |
| Conversation | Memory `lastMessages` (default 10) |
| Long conversations | Observational Memory `observationalMemory: true` (recommended over compaction; Mastra ships no compaction) |
| Changing state | Signals |
| Task specific procedures | Skills |

Time-dependent instructions must be computed inside an `instructions` callback with explicit `timeZone`; values interpolated at construction are fixed for the process lifetime.

Lifecycle: run > loop iteration > model step. `RequestContext` is validated before `getDefaultOptions()`. Model, instructions, workspace, skills, and `processInput` processor selection resolve before `processInput`; dynamic `tools` resolution runs in parallel with it. Set context values at the earliest trusted boundary (middleware or caller). Durable resume skips initial `processInput` (signal and schedule wakes rerun it); only serializable context survives.

---

## Gotchas and deprecations

**Deprecated / legacy**
- `agent.network()` and agent networks: deprecated, will be removed in a future major. Use supervisor agents.
- `generateLegacy()`, `streamLegacy()`, `getDefaultGenerateOptionsLegacy()`, `getDefaultStreamOptionsLegacy()`, `defaultGenerateOptionsLegacy`, `defaultStreamOptionsLegacy`: legacy model adapters / V1 models only. No error processors or `maxProcessorRetries`.
- `options.output` on `generate()`: deprecated, use `structuredOutput` without `model`.
- `streamUntilIdle()`: deprecated, use `stream(..., { untilIdle: true })`.
- AgentController `modes.agent` and `modes.default`: deprecated; use top-level `agent` and `metadata.default` / `defaultModeId`.
- Channel adapter `cards` and `formatToolCall`: deprecated; use `toolDisplay`.
- Session `listMessages` `limit`: deprecated alias for `perPage`.
- Legacy signal types `user-message`, `system-reminder`: accepted and normalized to `user`/`reactive`.
- `wokenRunsEndAfterTurn`: temporary; removed in next major (end-after-turn becomes default).
- Stored agents with `durable: true` now load with resumable streams only, not durable execution (breaking behavior change).
- Legacy DCR for MCP OAuth is deprecated in the spec; `MCPOAuthClientProvider` does not support it.

**Beta / alpha / experimental**
- Durable agents (Beta), `ResponseCache` (Beta), Knowledge (Alpha, can leak across scopes one agent can access, no importers, no page expiry), `generativeUI` (experimental), `storageVersion` 2 (experimental), Mastra Code schedule tools (experimental).

**Footguns**
- Plain object tools silently fail; use `createTool()`. Only `execute(inputData, context)` is valid.
- Model string uses `/` not `:`; do not import provider objects for router strings.
- Default `maxSteps` is 5; agent may end on a tool call with empty text. Use `EnsureFinalResponseProcessor` pattern or raise `maxSteps`.
- Tool `toolName` in streams is the object key, not the tool `id`.
- Returning an error object that violates `outputSchema` gives the model a validation error; throw instead.
- Side-effecting tools whose output fails validation get retried unless `outputValidation: 'warn'`.
- Refinement messages are hidden from the model when `toModelOutput` is set.
- `afterToolCall` must return void; a throwing hook fails the tool call; it does not run for calls skipped by `beforeToolCall` or declined approvals.
- `suspend()` does not throw; `return await suspend(...)` or code after it still runs.
- HITL without storage gives "snapshot not found"; in-memory store loses suspended runs on restart.
- `autoResumeSuspendedTools` never approves `requireApproval` tools.
- Function `requireToolApproval` falls back to "approve everything" on durable and stored agents.
- `maxProcessorRetries` is unset by default, so `abort(..., { retry: true })` in input/output step processors does nothing until set.
- Per-call processor arrays replace (not merge) agent arrays; per-call `errorProcessors` drops the defaults.
- `processOutputStream` returning nothing drops the chunk; returning `[]` from `processOutputStep` wipes the message list.
- `writer.write()` must be awaited or you get `WritableStream is locked`.
- Custom stream chunk types must start with `data-`; `data-*` chunks persist unless `transient: true`.
- Structured output plus tools fails on some models (Gemini 2.5 needs `jsonPromptInjection: true`).
- `onStepFinish` unavailable with structured output.
- `useChat`/AI SDK converters default to v5; pass your version.
- Subagents cannot run client tools; give them to the supervisor or use `suspend()`.
- Supervisor-passed `maxSteps` cannot exceed subagent default; use `modifiedMaxSteps`.
- Forwarding `error.message` via `resultText` can leak provider errors to users.
- With resumable streams on (default for registered agents) a client disconnect does not stop the run; tokens and tools keep running.
- `agent.stream()` does not set `MASTRA_THREAD_ID_KEY` from `memory.thread`; sandbox/filesystem resolvers need you to set it.
- Agent `workspace` function is called on metadata routes too; never start paid infra in it.
- `workspace.destroy()` / `mastra.shutdown()` do not destroy resolver-returned sandboxes; call `destroy()` and `clearSandboxCache(key)`.
- File tool approval does not stop `execute_command` writing the same mounted path.
- `LocalFilesystem` containment does not restrict shell commands or LSP.
- `autoIndexPaths` only runs on `await workspace.init()`; `new Mastra({ workspace })` does not init it. Do not call `init()` per request.
- Deleting or editing files does not update the search index.
- `apply_patch` is not enabled by top-level `tools.enabled`.
- State signals cannot create a missing thread and cannot be transient.
- `sendNotificationSignal()` throws without notification storage; `payload` is never shown to the model.
- Signal provider registries are in memory; the agent never calls `provider.stop()`.
- `GoogleCloudPubSub` has no leases; competing runs possible.
- Schedules never fire unless workers run (`mastra.startWorkers()` with server adapters).
- Goals do nothing without a judge model.
- AgentController live state (grants, approvals, custom state) is lost on restart; channel approvals after restart are stale.
- Channel `formatError` default posts raw error messages to chat.
- `onSessionStart` swallows errors and cannot refuse; use `resolveSession`.
- ClaudeSDKAgent ignores Mastra tools; Cursor SDK has no structured output.
- A2A task records and push configs are in memory: resume fails after restart or on another instance without sticky routing.
- Background task `allResources: true` streams every user's args and results.
- `untilIdle` aggregate properties reflect only the first turn.
- Durable recovery reruns tools and model calls (billed again); subagent delegations rerun entirely with new tool call IDs.
- Per-call closures (stopWhen, prepareStep, delegation hooks, transform, abortSignal) do not survive durable cross-process resume.
- `cleanup()` from `observe()` destroys a suspended run's cached events; do not call it if you plan to resume.
- `explainAccess()` reveals hidden vs missing; never expose to agents.
- Instructions with `new Date()` interpolated at construction are frozen for the process lifetime.
- `lastMessages` sliding window invalidates provider prompt cache each turn past the limit.

---

## Production notes

**Security and identity**
- Mastra routes are **public** when `server.auth` is not configured. Configure `server.auth` (`authenticateToken` or provider) and always `mapUserToResourceId`; without it any authenticated caller can read/write any resource's threads (startup warning). Update auth paths if you change `apiPrefix`.
- Derive ownership (user, tenant) from `requestContext.get('user')` in tool code, never from model tool arguments. Select downstream credentials from trusted identity; fail closed.
- Keep tokens (`MASTRA_AUTH_TOKEN_KEY`), API keys, credentials out of instructions, tool args, and tool results. Reserved keys (`mastra__*`, `__mastra_*`) are omitted from traces and score records; your own logs must do the same.
- RBAC (`server.rbac`) for role capabilities, FGA (`server.fga`) for user-resource relationships, scoped queries for DB rows. 401 for missing identity, 403 for forbidden.
- Public webhooks (`requiresAuth: false`) must verify signatures on the raw body before parsing.
- MCP: `createOAuthMiddleware` without a validator accepts unvalidated tokens (dev only). Validate audience and expiry. Never forward the MCP token upstream. Default-deny `/api/mcp/*` REST routes if not using `server.auth`. FGA on MCP covers tools only, not resources/prompts/subscriptions. `MCPOAuthClientProvider` per user and server; default OAuth storage is in memory.
- Signal content is escaped only for its own closing tag; treat forwarded third-party text as untrusted (not an injection defense). `hideSignals` is not a security boundary.
- Subagent result references are data from another agent; add checks in `onDelegationStart` or processors when inputs are untrusted.
- Knowledge: only server code sets scopes; one agent per tenant when tenants must stay apart.
- Sandboxes: `LocalSandbox` runs on host unisolated; enable native isolation or use remote/container sandboxes for untrusted code. Block outbound network by default (e.g. Daytona `networkBlockAll` + `domainAllowList`). Pass least-privilege env per command. `getPortUrl()` may expose services publicly. ACP agents are not sandboxed by the workspace. Code mode with `LocalSandbox` runs model code with host privileges; prefer `IsolatedVmCodeModeTransport` or `QuickJsCodeModeTransport`.
- LSP root should be a trusted project; do not expose LSP tool when users can supply host paths.
- `webFetchTool` blocks private IPs and localhost by design (SSRF protection).
- Use `transform` to redact PII from UI and transcripts; HTTP streaming redacts system prompts, tool definitions, and API keys by default.
- Channels: `toolApprovers: 'requester'` default; custom `formatError` to avoid leaking errors.

**Approvals**
- Prefer `requireApproval` on destructive/irreversible/costly tools; bind approvals to exact args via fingerprints stored durably.
- Use persistent storage so approvals survive restarts; rediscover with `listSuspendedRuns()`; recover crashed resumes with `recoverResume()`.
- Abort parked durable runs across servers with `POST /agents/:agentId/runs/:runId/abort` (on Redis/Valkey/LanceDB an overlapping approval can still run).
- Use `submit_plan`/`ask_user` plus AgentController permission policies (`allow|ask|deny`) for interactive apps.

**Idempotency and recovery**
- Assume at-least-once everywhere (signals, PubSub, background tasks, durable recovery, Inngest retries). Use `context.agent.toolCallId` plus business keys as idempotency keys; inside subagents use business keys only. Respect `abortSignal` in tools.
- Durable crash recovery requires `recovery: { durableAgents: 'auto' }` plus persistent workflow storage with run fencing; multi-replica recovery needs shared fencing or shared leases.

**Limits and defaults**
- `maxSteps` 5; `toolCallConcurrency` 1 (approval possible) or 10; error processor retries 3; `StreamErrorRetryProcessor.maxRetries` 1.
- Resumable stream cleanup 30 s; in-memory cache 1,000 entries; 24 h TTL for run logs; Redis Streams idle TTL 7 days.
- Thread lease 15 s TTL, renew 5 s; durable claim renew 5 s, lapse 15 s; resume claim abandoned after 60 s.
- Background lease 30 s (min 3 s); untilIdle idle 5 min; default task timeout configurable (`defaultTimeoutMs`).
- Notification dispatch every minute, batch 100, max 5 delivery attempts.
- webFetch 100k chars, 5 redirects, 15 s. Knowledge read 1,000 tokens; pinned 20 pins / 500 tokens; 1,000 semantic candidates.
- Workspace search topK 10 (API) / 5 (tool); glob depth 4 (skills) / 10 (autoIndex).
- Channels attachments 10 MiB each, 100 MiB total; text attachments truncated at 128 KB; thread context 10 messages.
- AgentController SSE slow client close at 5,000 events or 60 s; client idle timeout 60 s; model catalog refresh 5 min.
- Postgres pool `max` 20 per `PostgresStore` per process; sum across replicas below `max_connections`.

**Cost**
- Guardrail LLM processors add latency and cost per request; use a small fast model, run block-only guardrails in parallel, batch stream parts.
- `TokenCostControl` is approximate (async metrics), fast agents can overshoot.
- Structuring model doubles LLM calls; `jsonPromptInjection` embeds schema every step (use `instructions` to shrink).
- Interrupted requests may still be billed. Durable recovery re-requests and re-bills unsaved model calls.
- Pinned Knowledge pages and skills catalogs cost tokens every turn; turn off catalog at ~100+ skills.
- Keep stable prompt prefixes for provider caching: put stable instructions first, use transient/state signals for changing context, prefer Observational Memory over sliding `lastMessages`.
- `ResponseCache` cuts repeated calls; never for side-effecting tools.
- Councils duplicate effort; code mode reduces round trips and context.

**Scaling**
- Multi-process: shared storage plus shared PubSub (`RedisStreamsPubSub`/`ValkeyStreamsPubSub`, same `keyPrefix` per environment) plus shared cache (`RedisServerCache`) for cross-replica observe/replay.
- Streams cost a publish (and cache write) per chunk; set `durable: false` on high-volume agents that never reconnect.
- Durable snapshot table `mastra_workflow_snapshot` churns dead rows: tune autovacuum, give agents a fixed `Memory` instance (checkpoints store references), return small tool results, split long runs, consider `storageVersion: 2`.
- Serverless: await `accepted` and pass `output.consumeStream()` to `waitUntil`; channels on Vercel need `waitUntil`; set `gateway: false`.
- Graceful shutdown: generated server handles SIGINT/SIGTERM and calls `mastra.shutdown()`; embedded servers must call it; stop signal providers yourself.
- Evals in CI: `runEvals({ target, data, scorers: [{ scorer, threshold: 1 }] })`, require `verdict === 'passed'`; use a judge model from a different provider and keep it fixed across comparisons.
