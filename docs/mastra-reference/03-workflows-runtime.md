# 03: Workflows and Runtime (verified reference)

Source of truth: `node_modules/@mastra/core/dist/docs/references/` (installed `@mastra/core` 1.85.0). Every claim below comes from those files. Model IDs in examples are copied from the docs verbatim.

## Files read (130)

docs-mastra-platform-observability-overview.md, docs-workflows-agents-and-tools.md, docs-workflows-control-flow.md, docs-workflows-dynamic-workflows.md, docs-workflows-error-handling.md, docs-workflows-human-in-the-loop.md, docs-workflows-overview.md, docs-workflows-scheduled-workflows.md, docs-workflows-snapshots.md, docs-workflows-suspend-and-resume.md, docs-workflows-time-travel.md, docs-workflows-workflow-state.md, reference-classifier-classifier.md, reference-configuration.md, reference-core-addDynamicWorkflow.md, reference-core-addDynamicWorkflows.md, reference-core-addGateway.md, reference-core-getAgent.md, reference-core-getAgentById.md, reference-core-getClassifier.md, reference-core-getClassifierById.md, reference-core-getDeployer.md, reference-core-getEditor.md, reference-core-getGateway.md, reference-core-getGatewayById.md, reference-core-getLogger.md, reference-core-getMCPServer.md, reference-core-getMCPServerById.md, reference-core-getMemory.md, reference-core-getScorer.md, reference-core-getScorerById.md, reference-core-getServer.md, reference-core-getStorage.md, reference-core-getTool.md, reference-core-getToolById.md, reference-core-getVector.md, reference-core-getWorkflow.md, reference-core-listAgents.md, reference-core-listClassifiers.md, reference-core-listGateways.md, reference-core-listLogs.md, reference-core-listLogsByRunId.md, reference-core-listMCPServers.md, reference-core-listMemory.md, reference-core-listScorers.md, reference-core-listTools.md, reference-core-listVectors.md, reference-core-listWorkflows.md, reference-core-mastra-class.md, reference-core-mastra-model-gateway.md, reference-core-removeWorkspace.md, reference-core-setLogger.md, reference-core-setStorage.md, reference-manual-install.md, reference-processors-agents-md-injector.md, reference-processors-batch-parts-processor.md, reference-processors-classifier-processor.md, reference-processors-cyber-refusal-handler.md, reference-processors-file-upload-processor.md, reference-processors-language-detector.md, reference-processors-memory-input-filter.md, reference-processors-message-history-processor.md, reference-processors-model-selection-processor.md, reference-processors-moderation-processor.md, reference-processors-pii-detector.md, reference-processors-prefill-error-handler.md, reference-processors-processor-interface.md, reference-processors-prompt-injection-detector.md, reference-processors-provider-history-compat.md, reference-processors-regex-filter-processor.md, reference-processors-response-cache.md, reference-processors-semantic-recall-processor.md, reference-processors-skill-search-processor.md, reference-processors-skills-processor.md, reference-processors-stream-error-retry-processor.md, reference-processors-system-prompt-scrubber.md, reference-processors-token-cost-control.md, reference-processors-token-limiter-processor.md, reference-processors-tool-call-filter.md, reference-processors-tool-search-processor.md, reference-processors-unicode-normalizer.md, reference-processors-unsupported-file-handler.md, reference-processors-working-memory-processor.md, reference-project-structure.md, reference-pubsub-base.md, reference-pubsub-caching-pubsub.md, reference-pubsub-event-emitter.md, reference-pubsub-google-cloud-pubsub.md, reference-pubsub-lease-provider.md, reference-pubsub-redis-streams.md, reference-pubsub-unix-socket-pubsub.md, reference-pubsub-valkey-streams.md, reference-schedules-overview.md, reference-streaming-ChunkType.md, reference-streaming-agents-MastraModelOutput.md, reference-streaming-agents-streamLegacy.md, reference-streaming-agents-streamUntilIdle.md, reference-streaming-smoothStream.md, reference-streaming-workflows-observeStream.md, reference-streaming-workflows-resumeStream.md, reference-streaming-workflows-stream.md, reference-streaming-workflows-timeTravelStream.md, reference-templates-overview.md, reference-workers-overview.md, reference-workflows-dynamic-workflow-definition.md, reference-workflows-run-methods-cancel.md, reference-workflows-run-methods-restart.md, reference-workflows-run-methods-resume.md, reference-workflows-run-methods-start.md, reference-workflows-run-methods-startAsync.md, reference-workflows-run-methods-timeTravel.md, reference-workflows-run.md, reference-workflows-step.md, reference-workflows-workflow-methods-agent.md, reference-workflows-workflow-methods-branch.md, reference-workflows-workflow-methods-classifier.md, reference-workflows-workflow-methods-commit.md, reference-workflows-workflow-methods-create-run.md, reference-workflows-workflow-methods-dountil.md, reference-workflows-workflow-methods-dowhile.md, reference-workflows-workflow-methods-foreach.md, reference-workflows-workflow-methods-map.md, reference-workflows-workflow-methods-parallel.md, reference-workflows-workflow-methods-sleep.md, reference-workflows-workflow-methods-sleepUntil.md, reference-workflows-workflow-methods-then.md, reference-workflows-workflow-methods-tool.md, reference-workflows-workflow-state-reader.md, reference-workflows-workflow.md, reference.md

## Import cheat sheet

| Symbol | Import path |
| --- | --- |
| `Mastra` | `@mastra/core` or `@mastra/core/mastra` (both used in docs) |
| `createWorkflow`, `createStep`, `cloneWorkflow`, `mapVariable`, `createWorkflowStateReader`, `getWorkflowStepOutput`, `getWorkflowSuspendedSteps`, ... | `@mastra/core/workflows` |
| Evented `createWorkflow` (for scheduled workflows with the `workers` option) | `@mastra/core/workflows/evented` |
| `MastraNonRetryableError` | `@mastra/core/error` |
| `RequestContext` | `@mastra/core/request-context` |
| `Classifier`, `MastraDecisionModel`, `DecisionModelResult` | `@mastra/core/classifier` |
| All built-in processors, `Processor` types, `REPROCESS_PART_KEY`, `FILE_UPLOAD_ERROR_CODES`, `CompatRule` | `@mastra/core/processors` |
| `PubSub`, `EventEmitterPubSub`, `UnixSocketPubSub`, `CachingPubSub`, `withCaching`, `LeaseProvider` type | `@mastra/core/events` |
| `RedisStreamsPubSub`, `PublishRetryBudgetExhaustedError` | `@mastra/redis-streams` |
| `ValkeyStreamsPubSub` | `@mastra/valkey-streams` |
| `GoogleCloudPubSub` | `@mastra/google-cloud-pubsub` |
| `InMemoryServerCache` | `@mastra/core/cache` |
| `smoothStream` (TransformStream) | `@mastra/core/stream` (factory form: `@mastra/ai-sdk`) |
| `ChunkType`, `ThreadRunStatusChunk` | `@mastra/core/stream` |
| `TripWire` | `@mastra/core/agent` |
| `MastraModelGateway`, `GatewayLanguageModel`, `ProviderConfig` | `@mastra/core/llm` |
| `registerApiRoute` | `@mastra/core/server` |
| `SpanType` | `@mastra/core/observability` |
| `Observability`, `MastraPlatformExporter`, `MastraStorageExporter` | `@mastra/observability` |
| `createTool`, `isValidationError` | `@mastra/core/tools` |

---

## 1. Mastra class and configuration

**What:** Central registry/orchestrator. Create one instance. Register agents, workflows, tools, storage, etc. Project convention: register in `src/mastra/index.ts`.

**Minimal:**

```typescript
import { Mastra } from '@mastra/core'
import { PinoLogger } from '@mastra/loggers'
import { LibSQLStore } from '@mastra/libsql'
import { weatherWorkflow } from './workflows/weather-workflow'
import { weatherAgent } from './agents/weather-agent'

export const mastra = new Mastra({
  workflows: { weatherWorkflow },
  agents: { weatherAgent },
  storage: new LibSQLStore({ id: 'mastra-storage', url: ':memory:' }),
  logger: new PinoLogger({ name: 'Mastra', level: 'info' }),
})
```

### Top-level options

| Option | Type | Notes |
| --- | --- | --- |
| `agents` | `Record<string, Agent>` | default `{}` |
| `workflows` | `Record<string, Workflow>` | key is the registration key used by `getWorkflow()` |
| `tools` | `Record<string, Tool>` | key used by `getTool()`; dynamic workflow `toolId` refers to this key |
| `storage` | `MastraCompositeStore` | needed for snapshots, suspend/resume, schedules, background tasks. Without it `getStorage()` returns a default `InMemoryStore` |
| `vectors` | `Record<string, MastraVector>` | |
| `memory` | `Record<string, MastraMemory>` | reusable memory referenced by stored agents (`{ type: 'id', memoryId }`) |
| `logger` | `IMastraLogger \| false` | default ConsoleLogger: INFO in dev, WARN in prod. `false` disables |
| `loggerOptions` | `{ correlation?, export? }` | default both `true` |
| `observability` | `ObservabilityEntrypoint` | `new Observability({ configs: { default: { serviceName, exporters } } })` |
| `environment` | `string` | attached to all observability signals; resolves to `development` under `mastra dev`, then `NODE_ENV` |
| `processors` | `Record<string, Processor>` | reusable, shared across agents |
| `scorers` | `Record<string, Scorer>` | registration required to persist scores |
| `classifiers` | `Record<string, Classifier>` | |
| `gateways` | `Record<string, MastraModelGateway>` | custom model router gateways |
| `mcpServers` | `Record<string, MCPServerBase>` | |
| `tts` | `Record<string, MastraVoice>` | |
| `workspace` | `Workspace` | global workspace agents inherit |
| `deployer` | `IDeployer` | e.g. `NetlifyDeployer` |
| `pubsub` | `PubSub` | default `EventEmitterPubSub`. Internal; most users do not set |
| `events` | `Record<string, EventHandler \| EventHandler[]>` | internal, used by workflow engine |
| `idGenerator` | `(ctx?: IdGeneratorContext) => string` | default `crypto.randomUUID()`. ctx: `idType` (`thread\|message\|run\|step\|generic`), `source`, `entityId`, `threadId`, `resourceId`, `role`, `stepType` |
| `workers` | `MastraWorker[] \| false` | omitted: auto default workers. `false`: no event processing. Custom array merges with defaults; same name replaces |
| `scheduler` | `{ enabled?: boolean }` | auto-enables when a workflow declares `schedule`, schedule rows exist, or one is created at runtime |
| `recovery` | `MastraRecoveryConfig` | default `{ durableAgents: 'off', workflows: 'auto', workflowConcurrency: 5, workflowGraceMs: 2000, workflowScanIntervalMs: 60000 }` |
| `backgroundTasks` | `BackgroundTaskManagerConfig` | requires `storage` |
| `notifications.dispatch` | `{ enabled, cron, batchSize }` | internal dispatcher workflow, default cron `*/1 * * * *`, lazy activation |
| `versions.agents` | `Record<string, { versionId } \| { status }>` | sub-agent version overrides, needs editor package |
| `editor` | `MastraEditor` (`@mastra/editor`) | read with `getEditor()` |
| `bundler` | `BundlerConfig` | see below |
| `server` | `ServerConfig` | see below |

### `backgroundTasks` options

`enabled` (default `false`, availability switch only, tools must opt in), `globalConcurrency` (10), `perAgentConcurrency` (5), `perOwnerConcurrency` (record keyed by agentId, still counts toward global), `backpressure`: `'queue' | 'reject' | 'fallback-sync'` (default `'queue'`), `defaultTimeoutMs` (300000, 0 = none), `defaultRetries` { `maxRetries`, `retryDelayMs`, `backoffMultiplier`, `maxRetryDelayMs`, `retryableErrors` }, `cleanup` { `completedTtlMs` (1h), `failedTtlMs` (24h), `cleanupIntervalMs` (1m) } (cleanup only runs if set), `recoverStaleTasksOnStart` (true), `leaseDurationMs` (30000, min 3000, renewed every lease/3), `waitTimeoutMs`, `untilIdleMaxIdleMs` (300000), `notifyAgentOnFinish` (true), `wokenRunsEndAfterTurn` (false, temporary opt in, becomes only behavior next major), `onTaskComplete`, `onTaskFailed`.

### `recovery` options

- `durableAgents: 'auto' | 'off'`: `'auto'` re-drives orphaned RUNNING durable agent runs on boot and also enables running checkpoints. Tools must be idempotent.
- `workflows: 'auto' | 'off'`: `'off'` skips boot restart and the recovery loop.
- `workflowConcurrency`: max simultaneous restarts (Infinity allowed).
- `workflowGraceMs`: how long a run must be unowned and unchanged before restart (needs run ownership support in storage).
- `workflowScanIntervalMs`: recovery loop interval (jitter of one fifth), capped at 2^31 minus 1 ms.

`mastra.recoverAllDurableAgents()` returns `{ agents, recovered, succeeded, failed, skipped }`. Up to 5 agents concurrently, 5 run waits per agent, 30 s wait per attempt; timed out attempts become `skipped` with `reason: 'recovery-timeout'` and are re-checked automatically.

### `server` options

| Option | Default | Notes |
| --- | --- | --- |
| `port` | `4111` (or `PORT`) | |
| `host` | `localhost` (or `MASTRA_HOST`) | |
| `timeout` | `180000` | independent of serverless platform timeout (raise both) |
| `bodySizeLimit` | `4_718_592` (4.5 MB) | |
| `drainTimeout` | `5000` | HTTP drain then workflow drain sequentially: worst case 2x plus 5 s cleanup; keep below platform grace period |
| `handleShutdownSignals` | `true` | `false` means you own SIGINT/SIGTERM and call `mastra.shutdown()` |
| `studioBase` | `/` | |
| `apiRoutes` | | `registerApiRoute(path, { method, handler })` |
| `middleware` | | `{ handler: async (c, next) => ..., path }` |
| `auth` | | e.g. `new MastraJwtAuth({ secret, mapUserToResourceId })` |
| `cors` | origin `*` | or `false` |
| `onError`, `onValidationError` | | route-level `onValidationError` wins |
| `https` | | `{ key, cert }` |
| `build` | all `false` | `swaggerUI`, `apiReqLogs`, `openAPIDocs` |
| `mcp` | `enabled: 'dev'` | built-in MCP server at `/api/mcp`; `featured`, `include`, `exclude`, `readOnly`, `toolsets`, `enumLimit` (25), `oauth` |
| `mcpOptions` | | `setRequestAuth`; `serverless` and `sessionIdGenerator` accepted but have no effect |

### `bundler` options

`externals` (default `true` = all package.json deps external; `false`; or `string[]`), `sourcemap` (false), `minify` (false; dev never minified), `transpilePackages` (`[]`, monorepo workspace packages auto-added), `pnpmWorkspaceSettings` (only keys: `allowBuilds`, `onlyBuiltDependencies`, `ignoredBuiltDependencies`, `minimumReleaseAge`, `minimumReleaseAgeExclude`, `trustPolicy`, `trustPolicyExclude`, `trustPolicyIgnoreAfter`, `blockExoticSubdeps`; others throw).

### Registry methods

| Method | Behavior |
| --- | --- |
| `getAgent(name, version?)` | by registration key. Passing `version` (`{ versionId }` or `{ status: 'draft'\|'published' }`) returns a Promise. Throws if missing |
| `getAgentById(id, version?)` | by `agent.id`, falls back to registry key. Throws `MastraError` |
| `getWorkflow(key, { serialized? })` | preferred: full type inference. Throws if missing |
| `getWorkflowById(id)` | by `id` property, weaker typing |
| `listWorkflows({ serialized? })`, `listAgents()` | records |
| `getTool(key)`, `getToolById(id)`, `listTools()` | `listTools` excludes tools only in a function-based Agent `tools` callback |
| `getClassifier(key)` | throws `MASTRA_GET_CLASSIFIER_NOT_FOUND` |
| `getClassifierById(id)` | throws `MASTRA_GET_CLASSIFIER_BY_ID_NOT_FOUND` |
| `listClassifiers()` | |
| `getScorer(key)` / `getScorerById(id)` | throw `MASTRA_GET_SCORER_NOT_FOUND` / `MASTRA_GET_SCORER_BY_ID_NOT_FOUND`; byId falls back to `name` |
| `listScorers()` | |
| `getMemory(key)`, `listMemory()` | |
| `getVector(name)`, `listVectors()` | |
| `getMCPServer(registryKey)` | returns `undefined` if missing |
| `getMCPServerById(id, version?)` | ids are slugified (`myMcpServer` becomes `my-mcp-server`) |
| `listMCPServers()` | |
| `getGateway(key)`, `getGatewayById(id)` (throws `MASTRA_GET_GATEWAY_BY_ID_NOT_FOUND`), `listGateways()`, `addGateway(gw, key?)` | `addGateway` skips if key exists; in `MASTRA_DEV=true` triggers type generation |
| `getStorage()`, `setStorage(store)` | |
| `getLogger()`, `setLogger({ logger })` | |
| `listLogs(transportId, opts)`, `listLogsByRunId({ runId, transportId, ... })` | need a logger supporting it |
| `getServer()`, `getDeployer()`, `getEditor()` | |
| `removeWorkspace(id, { destroy? })` | resolves `true`/`false`; on destroy failure rejects and keeps it registered |
| `addDynamicWorkflow(def)`, `addDynamicWorkflows(defs)` | Beta, see section 9 |
| `restartAllActiveWorkflowRuns()`, `startWorkers()`, `stopWorkers()`, `shutdown({ drainTimeout })`, `recoverAllDurableAgents()` | runtime lifecycle |
| `mastra.schedules` | CRUD schedule service, section 11 |

### MastraModelGateway (custom gateway)

Extend `MastraModelGateway` from `@mastra/core/llm`. Required: `id`, `name`, `fetchProviders()`, `buildUrl()`, `getApiKey()`, `resolveLanguageModel()` (returns AI SDK v5/v6/v7 model). Optional `resolveAuth()`. Model IDs: `[gateway-id]/[provider]/[model]`, or two part `[gateway-id]/[model]`. `getId()` is deprecated, use `id`. Built-ins: `NetlifyGateway`, `ModelsDevGateway`.

---

## 2. Workflows: steps

**What:** Workflows are defined-upfront multi-step task sequences with typed data flow. Built-in execution engine by default; managed runners (Inngest) optional.

**When:** order of operations known in advance, you want control over data flow, durability, suspend/resume. Use agents when the model must decide the path.

### `createStep(config)`

```typescript
import { createStep } from '@mastra/core/workflows'
import { z } from 'zod'

const step1 = createStep({
  id: 'step-1',
  description: 'passes value from input to output',
  inputSchema: z.object({ value: z.number() }),
  outputSchema: z.object({ value: z.number() }),
  execute: async ({ inputData }) => ({ value: inputData.value }),
})
```

Schemas accept any Standard JSON Schema library (Zod, Valibot via `toStandardJsonSchema`, ArkType).

Constructor fields: `id`, `description`, `inputSchema`, `outputSchema`, `resumeSchema`, `suspendSchema`, `stateSchema` (subset of workflow stateSchema), `requestContextSchema` (validated before execute, failing the step), `execute`, `scorers`, `retries`, `metadata` (serializable only).

`execute` params:

| Param | Meaning |
| --- | --- |
| `inputData` | validated input |
| `resumeData` | only when resuming |
| `suspendData` | data originally passed to `suspend()`, available on resume |
| `suspend(payload, { resumeLabel? })` | pause; `return await suspend(...)` |
| `bail(payload)` | end the workflow successfully with this payload |
| `abort()` | stop execution (used with `abortSignal`) |
| `abortSignal` | AbortSignal fired by `run.cancel()` |
| `mastra` | Mastra instance (`mastra.getAgent(...)`) |
| `getStepResultAsync(step \| id)` | output or `null` if not successful |
| `getStepResult` | **deprecated**, use `getStepResultAsync` |
| `getInitData()` | workflow input |
| `state`, `getState(keys?)`, `setState`, `updateState` | shared state (section 5) |
| `runId`, `workflowId` | for idempotency keys |
| `requestContext` | `requestContext.get('key')` |
| `retryCount` | auto incremented on retry |
| `writer` | stream writer; pipe agent `textStream` into it |

### Steps from agents, tools, classifiers

```typescript
const agentStep = createStep(testAgent)            // input { prompt }, output { text }, id = agent name
const typed = createStep(testAgent, {
  structuredOutput: { schema: articleSchema },     // outputSchema becomes articleSchema
})
const toolStep = createStep(testTool)              // tool schemas apply
const classifyTicket = createStep(router, { maxRetries: 2, retries: 1 })
```

Agent step options: `structuredOutput`, `onFinish`. Classifier step output: `{ answers, usage }`; `maxRetries` = model call retries, `retries` = step retries. A classifier without constructor questions cannot be a step.

Calling directly inside `execute` gives more control:

```typescript
const step = createStep({
  execute: async ({ inputData, mastra, requestContext }) => {
    const agent = mastra.getAgent('testAgent')
    const res = await agent.generate(`Bullet points: ${inputData.message}`, {
      memory: { thread: 'user-123', resource: 'test-123' },
    })
    const out = await testTool.execute?.({ text: res.text }, { requestContext })
    if (!out || isValidationError(out)) throw new Error('testTool did not return a result')
    return { list: res.text }
  },
})
```

### Step scorers

```typescript
scorers: {
  retrievalRelevance: { scorer: retrievalRelevanceScorer(), sampling: { type: 'ratio', rate: 1 } },
}
```

Run asynchronously after success, scored on the step's own input/output, attached to the step trace. Also accepted by `.agent()` and `.tool()` options. Disable per run with `createRun({ disableScorers: true })`.

---

## 3. Workflows: definition and control flow

### `createWorkflow(config)`

```typescript
import { createWorkflow, createStep } from '@mastra/core/workflows'
import { z } from 'zod'

export const testWorkflow = createWorkflow({
  id: 'test-workflow',
  inputSchema: z.object({ message: z.string() }),
  outputSchema: z.object({ output: z.string() }),
})
  .then(step1)
  .commit()
```

Config: `id`, `inputSchema`, `outputSchema`, `stateSchema`, `requestContextSchema` (validated at `run.start()`), `schedule`, `retryConfig: { attempts, delay }`, `options`.

`options`:

| Option | Notes |
| --- | --- |
| `validateInputs` | validates input/resume data and applies defaults; start/resume throw on invalid input, step input failure fails the step |
| `tracingPolicy` | |
| `autoRestartActiveRuns` | `false` excludes from blanket boot restart |
| `shouldPersistSnapshot({ stepResults, workflowStatus })` | return false to skip persisting |
| `pruneSnapshot({ snapshot, workflowStatus })` | transform before persist; must keep resume info |
| `storageVersion: 1 \| 2` | **Experimental**. v2 saves diffs; only in-memory, `@mastra/pg`, `@mastra/libsql`; incompatible with `pruneSnapshot` |
| `onStart(info)` | awaited before any step; errors **propagate** and reject start/stream (pre-flight gate). Only on initial start |
| `onFinish(result)` | any terminal status; errors caught and logged |
| `onError(info)` | only `failed` or `tripwire`; errors caught and logged |

Rules:
- First step `inputSchema` matches workflow `inputSchema`; last step `outputSchema` matches workflow `outputSchema`; each step output matches next input, else use `.map()`.
- Must call `.commit()`. Creating a run with uncommitted step changes throws.

### Control flow methods

| Method | Signature | Notes |
| --- | --- | --- |
| `.then(step)` | sequential | |
| `.parallel([a, b], opts?)` | output `{ [stepId]: output }` | all run at once, no concurrency limit; any throw fails the whole block |
| `.branch([[cond, step], ...], opts?)` | output `{ [executedStepId]: output }` | **every** true condition runs; all branch steps share input/output schemas; cond may be `{ predicate }` |
| `.foreach(step, { concurrency, id, description, metadata })` | `T[]` to `U[]`, order preserved | default concurrency `1` |
| `.dountil(step, cond, opts?)` | runs at least once, stop when true | cond gets `iterationCount` (starts at 1) |
| `.dowhile(step, cond, opts?)` | runs at least once, continue while true | |
| `.map(fn \| object, opts?)` | reshape | fn must be `async` |
| `.sleep(ms \| fn, opts?)` | status `waiting` | |
| `.sleepUntil(date \| fn, opts?)` | | |
| `.agent(agentOrId, options?, { id? })` | declarative agent step | |
| `.tool(toolOrId, { retries, scorers, metadata }, { id? })` | declarative tool step | |
| `.classifier(classifierOrId, options?, { id? })` | declarative classifier step | |
| `.commit()` | finalize | |

Every control-flow method takes an optional last argument `{ id, description, metadata }` (no effect on execution; shows in `serializedStepGraph`). For `.map()`, `.sleep()`, `.sleepUntil()` a supplied `id` replaces the generated id.

### Parallel then combine

```typescript
const combine = createStep({
  id: 'combine-step',
  inputSchema: z.object({
    'format-step': z.object({ formatted: z.string() }),
    'count-step': z.object({ count: z.number() }),
  }),
  outputSchema: z.object({ result: z.string() }),
  execute: async ({ inputData }) => ({
    result: `${inputData['format-step'].formatted} (${inputData['count-step'].count})`,
  }),
})

createWorkflow({ id: 'p', inputSchema: z.object({ message: z.string() }), outputSchema: z.object({ result: z.string() }) })
  .parallel([formatStep, countStep])
  .then(combine)
  .commit()
```

Resilient parallel: catch inside the step and return `{ brief: null, failed: true }`.

### Branch

```typescript
.then(step1)
.branch([
  [async ({ inputData }) => inputData.value > 10, highValueStep],
  [async ({ inputData }) => inputData.value <= 10, lowValueStep],
])
.then(finalStep) // inputSchema uses .optional() for each branch key
```

Write mutually exclusive conditions; an unconditional `true` fallback runs alongside matching branches. Quick reference table notes `perStep: true` schedules only the first matching branch.

### Map helpers

```typescript
import { mapVariable } from '@mastra/core/workflows'

.then(step1)
.map(async ({ inputData, getStepResultAsync, getInitData }) => ({
  bar: `new ${inputData.foo}`,
  prev: await getStepResultAsync(step1),
  init: getInitData<any>(),
}))

// declarative form
.map({ details: mapVariable({ step: step1, path: 'value' }) })
.map({ details: mapVariable({ initData: testWorkflow, path: 'value' }) })
.map({ message: { initData: true, path: 'message' } }) // descriptor form used with .classifier()
```

### Loops: carrying data

Each iteration receives the previous iteration's output, validated against the body `inputSchema`; undeclared keys are stripped by `z.object()` (use `.passthrough()` to keep). Nested workflow bodies validate against both the nested workflow `inputSchema` and its first step's. Abort runaway loops by throwing on `iterationCount`:

```typescript
.dountil(step1, async ({ inputData: { userResponse, iterationCount } }) => {
  if (iterationCount >= 10) throw new Error('Maximum iterations reached')
  return userResponse === 'yes'
})
```

### Foreach patterns

- `.foreach().then(aggregate)`: aggregate gets the whole array.
- Step returning array inside foreach gives array of arrays; flatten with `.map(async ({ inputData }) => inputData.flat())`.
- Prefer `.foreach(nestedWorkflow, { concurrency: N })` over chained `.foreach().foreach()` for per-item pipelines.
- `.parallel()` and `.foreach()` are synchronization points; results cannot stream to the next step.
- Stream emits `workflow-step-progress` per iteration (`completedCount`, `totalCount`, `currentIndex`, `iterationStatus`, `iterationOutput`).

### Nested workflows and cloning

```typescript
createWorkflow({...}).then(childWorkflow).commit()
const cloned = cloneWorkflow(parentWorkflow, { id: 'cloned-workflow' }) // separate id in logs/observability
```

---

## 4. Running workflows

```typescript
const workflow = mastra.getWorkflow('testWorkflow') // registration key
const run = await workflow.createRun({ runId?, resourceId?, disableScorers? })
const result = await run.start({ inputData: { message: 'Hello world' } })
if (result.status === 'success') console.log(result.result)
```

### Run methods

| Method | Notes |
| --- | --- |
| `start({ inputData, initialState?, requestContext?, outputWriter?, tracingContext?, tracingOptions?, outputOptions: { includeState } })` | waits for completion; returns result plus `traceId`, `spanId` |
| `startAsync({ inputData, requestContext?, initialState?, tracingOptions?, outputOptions? })` | returns `{ runId }` immediately; poll `workflow.getWorkflowRunById(runId)` |
| `stream(opts)` | returns `WorkflowRunOutput` (section 7) |
| `resume({ step?, resumeData, forEachIndex?, requestContext?, ... })` | section 6 |
| `resumeStream(...)` | streaming resume; with no args reconnects to an interrupted stream |
| `observeStream()` | new ReadableStream to a running run |
| `restart({ requestContext?, tracingOptions?, outputOptions: { includeState, includeResumeLabels } })` | restart active run from last active step |
| `timeTravel(...)`, `timeTravelStream(...)` | section 6 |
| `cancel()` | section 6 |

Workflow level: `listActiveWorkflowRuns()` (status `running` or `waiting`), `restartAllActiveWorkflowRuns()`, `getWorkflowRunById(runId)` (returns `null` if not found; without storage returns in-memory state with `isFromInMemory: true`).

`tracingOptions`: `rootSpanName`, `metadata`, `requestContextKeys` (dot notation), `traceId` (1 to 32 hex), `parentSpanId` (1 to 16 hex), `nestUnderParent`, `tags`.

### Result union

| `status` | Unique fields |
| --- | --- |
| `success` | `result` |
| `failed` | `error` |
| `tripwire` | `tripwire: { reason, retry?, metadata?, processorId? }` |
| `suspended` | `suspendPayload`, `suspended` (array of step paths) |
| `paused` | none (per-step execution) |

Always present: `status`, `input`, `steps`, optional `state`. Inspect failures via `Object.entries(result.steps)` where `stepResult.status === 'failed'`.

Run status values: `pending`, `running`, `waiting`, `success`, `failed`, `tripwire`, `suspended`, `paused`, `canceled`, `bailed` (internal: bailed runs report `success`; evented engine with `perStep: true` reports `paused`), `skipped`.

### RequestContext

```typescript
import { RequestContext } from '@mastra/core/request-context'
const requestContext = new RequestContext()
requestContext.set('user-tier', 'enterprise')
await run.start({ inputData, requestContext })
// in step: requestContext.get('user-tier')
```

CLI: `npx mastra api workflow run start test-workflow '{"inputData":{...}}'` (needs a running server; `--schema` shows input shape).

---

## 5. Workflow state

**What:** shared store across steps, outside input/output chaining. Persists across suspend/resume. Propagates parent to nested child.

Workflow `stateSchema` is the master; each step declares the subset it needs.

```typescript
const step1 = createStep({
  id: 'step-1',
  inputSchema: z.object({ message: z.string() }),
  outputSchema: z.object({ formatted: z.string() }),
  stateSchema: z.object({ counter: z.number() }),
  execute: async ({ inputData, getState, updateState }) => {
    const { counter } = await getState()
    await updateState({ counter: counter + 1 })
    return { formatted: inputData.message.toUpperCase() }
  },
})

await run.start({ inputData: { message: 'hi' }, initialState: { counter: 0 } })
```

Semantics:
- `setState(full)`: validated alone against step `stateSchema`, must contain all required fields; omitted keys keep current value; second call replaces the first. **Evented engine:** merges without validation, second call adds.
- `updateState(partial)`: merges then validates; key set to `undefined` is removed. Prefer it: spreading earlier state can overwrite parallel steps' changes.
- Always `await` both: validation failure fails the step.
- `getState(keys?)`: works on every engine and storage version.
- `state` (direct read) **throws** on `storageVersion: 2` runs.

---

## 6. Suspend/resume, human in the loop, snapshots, time travel, cancel

### Suspend and resume

```typescript
const approval = createStep({
  id: 'approval-step',
  inputSchema: z.object({ userEmail: z.string() }),
  outputSchema: z.object({ output: z.string() }),
  resumeSchema: z.object({ approved: z.boolean() }),
  suspendSchema: z.object({ reason: z.string() }),
  execute: async ({ inputData, resumeData, suspend, suspendData, bail }) => {
    if (resumeData?.approved === false) return bail({ reason: 'User rejected the request.' })
    if (!resumeData?.approved) return await suspend({ reason: 'Human approval required.' })
    return { output: `Email sent to ${inputData.userEmail} (${suspendData?.reason})` }
  },
})

const result = await run.start({ inputData: { userEmail: 'alex@example.com' } })
if (result.status === 'suspended') {
  const path = result.suspended[0]                      // e.g. ['nested-workflow', 'step-1']
  const payload = result.steps[path[0]].suspendPayload
  await run.resume({ step: path, resumeData: { approved: true } })
}
```

- `step` can be a Step instance (full typing of `resumeData`), id string, array of steps, or a path array (pass `result.suspended[i]` unchanged; treat as opaque).
- Omit `step` when exactly one step is suspended. Multiple suspended steps require explicit `step`.
- Resume from anywhere with only a runId: `const run = await workflow.createRun({ runId: '123' }); await run.resume({ resumeData })`.
- Multi-turn HITL: each suspended step needs its own `resume()` call, in sequence. After resuming, check returned `suspended` for remaining paths. Default engine: a nested workflow contributes one path at a time.
- `foreach` suspensions: `forEachIndex` (zero based) resumes one iteration; omit to resume all with the same data.
- `suspend(payload, { resumeLabel })` creates named labels usable for recovery.
- `bail()` ends with `success` status; logic after it is skipped.
- Sleep vs suspend: `.sleep()`/`.sleepUntil()` set status `waiting` at workflow level; `suspend()` sets `suspended` inside a step.

**Concurrent resume:** resume atomically claims the run (`suspended` to `running`). A loser throws `WORKFLOW_RESUME_ALREADY_CLAIMED` (HTTP `409`) and runs nothing. Only enforced by adapters reporting `supportsConcurrentUpdates()`; not ClickHouse, Cloudflare D1/KV/Durable Objects, LanceDB, Redis; also skipped if `shouldPersistSnapshot` excludes `running`.

### Recovering suspended runs from storage

```typescript
import { createWorkflowStateReader } from '@mastra/core/workflows'

const state = await workflow.getWorkflowRunById('run-123')
if (state?.status === 'suspended') {
  const reader = createWorkflowStateReader(state)
  const suspended = reader.getSuspendedStep()
  const label = reader.getResumeLabel('approve')
  const run = await workflow.createRun({ runId: state.runId })
  await run.resume({
    step: label?.stepId ?? suspended?.path,
    resumeData: { approved: true },
    forEachIndex: label?.foreachIndex,
  })
}
```

Reader methods: `getStatus`, `getResult`, `getError`, `getStepOutput(id)` (dot paths for nested; arrays for foreach), `getStepPayload`, `getSuspendedStep`, `getSuspendedSteps`, `getResumeLabel`, `getResumeLabels`. Standalone: `getWorkflowStepOutput`, `getWorkflowStepPayload`, `getWorkflowSuspendedStep(s)`, `getWorkflowResumeLabel(s)`. `requestContext`/`tracingContext` only returned by `getWorkflowRunById()` when requested via `fields`.

### Snapshots

Serializable full execution state, auto-created on suspend, stored in `workflow_snapshots` table keyed by `runId`. Contains `runId`, `status`, `context` (input plus per-step `payload`, `status`, `suspendPayload`, `resumePayload`, `output`, timestamps), `activePaths`, `serializedStepGraph`, `suspendedPaths`, `waitingPaths`, `result`, `requestContext`, `timestamp`.

```typescript
const store = await mastra.getStorage()?.getStore('workflows')
const snap = await store?.loadWorkflowSnapshot({ runId: '<run-id>', workflowName: '<workflow-id>' })
```

Best practices from docs: keep data JSON-serializable; store IDs not large blobs; monitor long suspended runs; scale storage for many suspended runs.

### Time travel

Re-execute from any step using snapshot or supplied context. Requires storage.

```typescript
await run.timeTravel({ step: 'step2', inputData: { step1Result: 5 } })
await run.timeTravel({ step: 'nestedWorkflow.step3', inputData: { value: 10 } }) // or ['nestedWorkflow','step3'] or [nestedWf, step3]
await run.timeTravel({
  step: 'step2',
  context: { step1: { status: 'success', payload: { value: 0 }, output: { step1Result: 2 }, startedAt: Date.now(), endedAt: Date.now() } },
  nestedStepsContext: { /* keyed by nested workflow id */ },
  initialState: { counter: 5 },
  resumeData: { userInput: 'corrected input' }, // for suspended workflows
})
```

Errors: running workflow ("This workflow run is still running, cannot time travel"); unknown step (lists up to 10 recorded IDs, snapshot unchanged); invalid input when `validateInputs`. Concurrency: `WORKFLOW_TIME_TRAVEL_ALREADY_CLAIMED`, `WORKFLOW_TIME_TRAVEL_RUN_RUNNING`. `POST /api/workflows/:workflowId/time-travel-async` returns `409` for a loser; `time-travel` and `time-travel-stream` respond early so status is unchanged. Inngest runner does not support claims yet. Works on never-run workflows given context/inputData.

### Cancel

`await run.cancel()` fires `abortSignal` and prevents subsequent steps. Resolves once requested; does **not** wait for running steps. Nested runs (including suspended) are canceled with the parent on default and evented engines. Cancel on a finished run leaves status unchanged (except Inngest). Steps must check `abortSignal.aborted` or listen for `'abort'` to stop mid-execution.

---

## 7. Streaming

### Workflow streaming

```typescript
const run = await workflow.createRun()
const stream = run.stream({ inputData: { value: 'initial data' }, closeOnSuspend: true })
for await (const chunk of stream.fullStream) console.log(chunk.type, chunk.payload) // or iterate stream directly
const result = await stream.result   // same union as start()
const usage = await stream.usage     // { inputTokens, outputTokens, totalTokens, reasoningTokens?, cachedInputTokens? }
console.log(stream.status)
```

Events: `workflow-start`, `workflow-step-start`, `workflow-step-output` (custom writer output), `workflow-step-progress` (foreach), `workflow-step-result`, `workflow-finish` (with `payload.finalWorkflowResult` on success). Time travel streams also document `workflow-step-error`, `workflow-step-suspended`.

`closeOnSuspend` default `true`. Resume streaming: `await run.resumeStream({ resumeData, step?, forEachIndex? })`. Reconnect to an interrupted stream: `await run.resumeStream()`. Observe a running run from elsewhere: `await run.observeStream()`. Time travel: `run.timeTravelStream({...})` returns `{ fullStream, result, runId, workflowId }`.

Agent inside a step, streamed through the workflow (usage aggregates into the run):

```typescript
execute: async ({ inputData, mastra, writer }) => {
  const stream = await mastra?.getAgent('testAgent')?.stream(`Weather in ${inputData.city}?`)
  await stream!.textStream.pipeTo(writer!)
  return { value: await stream!.text }
}
```

### Agent streaming: `MastraModelOutput`

Returned by `agent.stream()`. Streams: `fullStream` (all `ChunkType`), `textStream`, `objectStream` (partials), `elementStream` (array elements). Promises: `text`, `object` (rejects on validation failure), `reasoning`, `reasoningText`, `toolCalls`, `toolResults`, `usage` (`inputTokens`, `outputTokens`, `totalTokens`, `reasoningTokens`, `cachedInputTokens`), `finishReason`, `response` (`id`, `timestamp`, `modelId`, `headers`, `messages`, `uiMessages`). `error` property. Methods: `getFullOutput()`, `consumeStream({ onError })`.

```typescript
const stream = await agent.stream('Generate user data', {
  structuredOutput: { schema: z.object({ name: z.string(), age: z.number() }) },
})
for await (const partial of stream.objectStream) console.log(partial)
const user = await stream.object
```

### `ChunkType` (agent stream chunks)

Base: `type`, `runId`, `traceId?`, `from` (`AGENT | USER | SYSTEM | WORKFLOW | NETWORK`). Payload under `chunk.payload`.

- Text: `text-start`, `text-delta` (`payload.text`), `text-end`.
- Reasoning: `reasoning-start`, `reasoning-delta`, `reasoning-end`, `reasoning-signature`, `reasoning-file`.
- Tools: `tool-call` (`toolCallId`, `toolName`, `title?`, `args`, `providerExecuted`), `tool-result` (`result`, `isError`), `tool-call-input-streaming-start`, `tool-call-delta` (`argsTextDelta`), `tool-call-input-streaming-end`, `tool-error`.
- Sources/files: `source`, `file`.
- Control: `start`, `step-start` (`modelId`, `provider`), `step-finish`, `finish` (`stepResult.reason`, `reason === 'error'` means failed run), `error`, `abort`, `raw` (only with `includeRawChunks`), `custom` (`payload.kind` = `{provider}.{type}`).
- Output: `object`, `tool-output`, `step-output`.
- Background tasks: `background-task-started`, `-running`, `-progress`, `-output`, `-completed`, `-failed`, `-suspended` (resume via `mastra.backgroundTaskManager.resume(taskId, resumeData)`), `-resumed`, `-cancelled`.
- Other: `response-metadata`, `watch`, `goal`, `tripwire` (`reason`, `retry`, `metadata`, `processorId`).
- Thread subscription: `data-user-message-pending`, `data-user-message-cancelled` (both transient), `thread-history` (first chunk with `withInitialHistory: true`, `perPage` 40), `thread-run-status` (`success | failed | aborted | suspended`, only with `withRunStatus: true`).
- Custom data chunks: `type` must start with `data-`.

### `smoothStream()`

```typescript
import { smoothStream } from '@mastra/core/stream'
const out = result.fullStream.pipeThrough(smoothStream({ delayInMs: 20, chunking: 'word' }))
```

`chunking`: `'word' | 'line' | RegExp | Intl.Segmenter | (buffer) => prefix | null`. Experimental. Only affects the piped stream; `result.text` and `onChunk` keep original timing. For routes use the factory from `@mastra/ai-sdk` (`handleChatStream({ experimentalTransform })` or `agent.stream(msg, { experimentalTransform })`).

### Deprecated agent streaming

- `agent.streamLegacy()`: deprecated, V1 models only. Migrate to `agent.stream()`; e.g. `temperature` moves into `modelSettings`. Legacy options `memoryOptions`, `resourceId`, `threadId` are deprecated in favor of `memory.options`, `memory.resource`, `memory.thread`.
- `agent.streamUntilIdle()` (added 1.29.0): deprecated. Use `agent.stream(msg, { untilIdle: true })` or `untilIdle: { maxIdleMs: 60_000 }`. Needs a BackgroundTaskManager and memory, else falls back to plain `stream()`. Aggregate props (`text`, `toolCalls`, ...) resolve against the **first turn only**; accumulate `fullStream` yourself.

---

## 8. Error handling and retries

```typescript
import { MastraNonRetryableError } from '@mastra/core/error'

const fetchTemplate = createStep({
  id: 'step-1',
  inputSchema: z.object({ templateId: z.string() }),
  outputSchema: z.object({ value: z.string() }),
  retries: 3,                                        // overrides workflow retryConfig
  execute: async ({ inputData }) => {
    const res = await fetch(`https://example.com/templates/${inputData.templateId}`)
    if (res.status === 404) throw new MastraNonRetryableError(`Template ${inputData.templateId} not found`)
    if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
    return { value: await res.text() }
  },
})

createWorkflow({ id: 'w', retryConfig: { attempts: 5, delay: 2000 }, inputSchema, outputSchema })
```

- Workflow level `retryConfig: { attempts, delay }`; step level `retries` overrides.
- `MastraNonRetryableError` fails immediately, skipping remaining attempts.
- Early exit: `return bail(payload)` (success) or `throw new Error()` (failed).
- Branch on success/failure by catching in a step and returning a status field.
- Lifecycle callbacks (`onStart`, `onFinish`, `onError`) are awaited but **not durable or retried**. Put must-complete work in steps.

---

## 9. Dynamic workflows (Beta)

**What:** workflow definitions as JSON (`DynamicWorkflowGraph`), validated, registered live, persisted in the `workflowDefinitions` storage domain, restored on boot in dependency order.

**When:** users, agents, visual editors, or external systems create workflows without redeploys. Keep `createWorkflow()` for code-owned workflows or custom step functions.

```typescript
await mastra.addDynamicWorkflow({
  id: 'greeting-workflow',
  inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
  outputSchema: { type: 'object', properties: { message: { type: 'string' } }, required: ['message'] },
  graph: [{ type: 'tool', id: 'greet', toolId: 'create-greeting' }], // toolId = Mastra tools registration key
})
const run = await mastra.getWorkflow('greeting-workflow').createRun()
await run.start({ inputData: { name: 'Ada' } })
```

- Definition fields: `id`, `description?`, `inputSchema`, `outputSchema` (JSON Schema), `stateSchema?`, `requestContextSchema?`, `metadata?`, `graph`.
- Graph entry types: `agent` (`agentId`, optional `outputSchema`), `classifier` (`classifierId`), `tool` (`toolId`), `mapping` (`mapConfig` JSON string, or object when calling `addDynamicWorkflow` directly), `workflow` (`workflowId`), `parallel` (`steps`), `conditional` (`steps` + `predicates`), `foreach` (`step`, `opts.concurrency`), `loop` (`loopType: 'dowhile'|'dountil'`, `step`, `predicate`), `sleep` (`duration`), `sleepUntil` (`date` ISO string).
- Mapping descriptors: `{ value }`, `{ template: 'Hello, ${initData.name}!' }`, `{ initData: true, path }`, `{ step: 'id' | ['a','b'], path }`, `{ requestContextPath }`. Templates resolve `initData`, `inputData`, `state`, `requestContext`, `stepResults.<id>`.
- Predicate DSL: `eq ne lt lte gt gte` (`left`/`right` with `{ path }` or `{ literal }`), `in notIn`, `exists notExists`, `truthy falsy`, `and or`, `not`. Missing paths return `false`, never throw.
- Only `retries` and `metadata` persist from agent/tool options. `.agent()`, `.tool()`, `.classifier()` in code produce the same declarative entries.
- Same `id` replaces definition and registration; in-flight runs keep their original graph.
- `addDynamicWorkflows([...])` validates as a unit, registers in dependency order, rolls back the in-memory registry on failure.
- HTTP: `POST /api/stored/workflows` (`stored-workflows:read`/`write` permissions; running needs `workflows:execute`); client `upsertDynamicWorkflow()`.
- Validation error paths look like `graph.2.steps.0`.

---

## 10. Agents and tools inside workflows (declarative)

```typescript
createWorkflow({...})
  .map(async ({ inputData }) => ({ prompt: `Generate an article about: ${inputData.topic}` }))
  .agent(testAgent, { structuredOutput: { schema: articleSchema } }) // or .agent('test-agent', { maxSteps: 3 })
  .tool('lookup-customer', { retries: 2 })
  .commit()
```

`.agent()` options: agent call options (`maxSteps`, `modelSettings`, `memory`, `providerOptions`) plus `retries`, `scorers`, `metadata`. Excluded (engine managed): `requestContext`, `resourceId`, `threadId`, `onStepFinish`. Use `stepOptions.id` when the same agent or tool appears twice. Storing a workflow with function-valued options (`onFinish`, function `toolChoice`, function `scorers`) throws.

---

## 11. Schedules

### Declarative (on the workflow)

```typescript
export const dailyReport = createWorkflow({
  id: 'daily-report',
  inputSchema: z.object({ userId: z.string() }),
  outputSchema: z.object({ ok: z.boolean() }),
  schedule: { cron: '0 9 * * *', timezone: 'America/New_York', inputData: { userId: 'system' } },
})
  .then(sendReport)
  .commit()
```

Fields: exactly one of `cron` (5, 6, or 7 part, validated at construction) or `runAt` (epoch ms or Date, one-off); `endAt` (cron only); `timezone` (defaults to host local; set explicitly); `inputData`; `initialState`; `requestContext`; `metadata`. Array form needs a unique stable `id` per entry. Schedule IDs: `wf_<workflowId>` or `wf_<workflowId>__<scheduleId>`.

Redeploy diffing: changing `cron`/`timezone`/`endAt` recomputes `nextFireAt`; changing only `inputData`/`initialState`/`metadata` patches in place; user-set pause is never overwritten; removing an array entry deletes its row on next boot. A `runAt` already past at first registration is recorded `completed` without firing.

Pause/resume at runtime:

```typescript
import { MastraClient } from '@mastra/client-js'
const client = new MastraClient({ baseUrl: 'http://localhost:4111' })
await client.pauseSchedule('wf_daily-report')
await client.resumeSchedule('wf_daily-report')
```

Routes `POST /api/schedules/:scheduleId/pause|resume` need `schedules:write`. Pause is durable and idempotent. Resuming a cron recomputes from now (no backlog replay). Editing `schedule` config does not unpause.

### Imperative: `mastra.schedules` (added 1.50.0)

```typescript
await mastra.schedules.create({ workflowId: 'daily-report', cron: '0 9 * * *', inputData: { reportType: 'summary' } })
await mastra.schedules.create({ agentId: 'pinger', cron: '0 * * * *', prompt: 'Give me a status update.' })
await mastra.schedules.create({ workflowId: 'send-report', runAt: new Date(Date.now() + 3_600_000) })
```

Methods: `create`, `get(id)`, `list({ agentId, workflowId, threadId, resourceId, name, status })` (hides `completed` by default), `update(id, patch)`, `pause(id)` (409 on completed), `resume(id)` (409 on completed), `run(id)` (fire once now, cadence unchanged), `delete(id)` (no-op if missing). Workflow schedule IDs `schedule_<slug>`, agent `agent_<slug>`. Agent input extras: `prompt`, `name`, `threadId` (+ required `resourceId`), `signalType` (default `notification`), `tagName`, `attributes`, `providerOptions`, `ifActive`, `ifIdle`, `status`. `threadId`/`resourceId` not patchable on agent schedules. Statuses: `active`, `paused`, `completed` (no automatic fires remain; does not mean the run succeeded).

Storage adapters with the schedules domain: `@mastra/libsql`, `@mastra/pg`, `@mastra/mysql`, `@mastra/mongodb`, `@mastra/convex`, `@mastra/spanner`.

### Delivery guarantees (best effort, not at least once)

Occurrence claimed and `nextFireAt` advanced before publish; up to 3 publish attempts (100 ms then 200 ms waits); retries can duplicate with the same run ID; after exhaustion: logs `publicationOutcome: 'unknown'`, `automaticReplay: false`, calls `scheduler.onError`, records trigger `failed`. No automatic replay. A crash after claim can silently skip an occurrence. Verify target execution independently before manually rerunning.

### Topology

- Built-in scheduler is a `setInterval` tick loop dispatching through in-process pubsub; needs a long-lived host. `mastra build` server starts it automatically.
- With a server adapter you must call `mastra.startWorkers()` after listen, or schedules never fire.
- Serverless (Vercel, Netlify, Lambda, Cloudflare Workers): declarative schedules do not fire; use `@mastra/inngest` cron (managed in Inngest dashboard; not visible in Studio schedules; `pauseSchedule` does not affect it).
- If `MASTRA_WORKERS` is set (any value, including `false`), scheduled workflows are built on the **evented engine** and fire on the orchestration worker; requires atomic-update storage (`@mastra/libsql`, `@mastra/pg`) or `createRun()` throws. If you split workers with the `workers` option instead, import `createWorkflow` from `@mastra/core/workflows/evented` for scheduled workflows.
- Studio: `/workflows/schedules`, `?workflowId=<id>`, `/workflows/schedules/:scheduleId` with trigger history (`pending`, `publish failed` badges).

---

## 12. Workers (Beta)

`MASTRA_WORKERS` env var: unset (auto), `"false"` (serve HTTP, publish but not consume), `"orchestration"`, `"scheduler"`, `"backgroundTasks"`, or comma list. Same build artifact, different containers.

| Worker | Name | Topic / group | Notes |
| --- | --- | --- | --- |
| OrchestrationWorker | `orchestration` | `workflows` / `mastra-orchestration` | needs pull-capable pubsub (Redis Streams, Google Cloud Pub/Sub) |
| SchedulerWorker | `scheduler` | publishes `workflow.start` to `workflows` | **run exactly one instance** |
| BackgroundTaskWorker | `backgroundTasks` | `background-tasks` / `background-task-workers` | multiple replicas OK |

Env: `MASTRA_STEP_EXECUTION_URL=http://api:4111/api` (required when orchestration runs separate from API; calls `${url}/workflows/:workflowId/runs/:runId/steps/execute`; use HTTPS), `MASTRA_WORKER_AUTH_TOKEN` (bearer token the API auth must accept).

Storage with `workflows`, `backgroundTasks`, `schedules` domains: `@mastra/pg`, `@mastra/libsql`, `@mastra/mysql`, `@mastra/mongodb`, `@mastra/spanner`, `@mastra/convex`. Upstash, DynamoDB, Cloudflare D1, ClickHouse, Redis lack `schedules` (no scheduler).

Evented agent takeover (Postgres + Redis): API `MASTRA_WORKERS=false`, workers `MASTRA_WORKERS=orchestration`, all sharing Postgres, Redis settings, and `keyPrefix`.

---

## 13. PubSub

**What:** event transport for workflow events, streaming, cross-component signals. Default `EventEmitterPubSub` (in-process). Separate leasing contract `LeaseProvider`.

### Base contract (`@mastra/core/events`)

```typescript
import { PubSub } from '@mastra/core/events'
import type { Event, EventCallback, SubscribeOptions } from '@mastra/core/events'

export class CustomPubSub extends PubSub {
  async publish(topic: string, event: Omit<Event, 'id' | 'createdAt'>) {}
  async subscribe(topic: string, cb: EventCallback, options?: SubscribeOptions) {}
  async unsubscribe(topic: string, cb: EventCallback) {}
  async flush() {}
}
```

- Optional overrides: `clearTopic(topic)`, `trimTopic(topic, { runId, producedBefore? })` (best effort, never throw), replay: `getHistory`, `subscribeWithReplay`, `subscribeFromOffset`.
- Properties: `supportedModes` (default `['pull']`), `supportsNativeBatching` (false), `supportsOffsets` (false), `redeliversUnacked` (false; return true only if broker redelivers after 30 s or more, because recovery then stops restarting evented runs).
- `SubscribeOptions`: `group` (competing consumers), `batch` (`maxSize`, `maxWaitMs`, `minIntervalMs`, `isImmediate`, `coalesce` must return subset by reference, `maxBufferSize` 256, `overflow` default `coalesce-or-drop-oldest`), `startFrom: 'earliest' | 'latest'`.
- `EventCallback(event, ack?, nack?)`. `Event`: `type`, `id`, `data`, `runId`, `createdAt`, `index`, `deliveryAttempt`.

### Implementations

| Class | Package | Mode | Use |
| --- | --- | --- | --- |
| `EventEmitterPubSub` | core | pull + push, batching yes, offsets no | single process; `close()` on shutdown |
| `UnixSocketPubSub(socketPath)` | core | push | multiple processes on one host; broker election via hard link |
| `CachingPubSub(inner, cache)` / `withCaching()` | core | mirrors inner | adds replay/offsets to transports without history |
| `RedisStreamsPubSub` | `@mastra/redis-streams` | pull | distributed; implements `LeaseProvider`; Redis 7.0+ |
| `ValkeyStreamsPubSub` | `@mastra/valkey-streams` | pull | Valkey via GLIDE; implements `LeaseProvider` |
| `GoogleCloudPubSub({ projectId })` | `@mastra/google-cloud-pubsub` | | distributed on GCP; `destroy(topic)` |

```typescript
import { RedisStreamsPubSub } from '@mastra/redis-streams'
export const mastra = new Mastra({ pubsub: new RedisStreamsPubSub({ url: process.env.REDIS_URL }) })
```

RedisStreamsPubSub options (defaults): `url` (`redis://localhost:6379`), `keyPrefix` (`mastra:topic`), `blockMs` (1000), `redisOptions`, `cluster` or `client` (mutually exclusive with url), `maxStreamLength` (10000), `streamIdleTtlMs` (7 days sliding, refreshed only on writes), `reclaimIntervalMs` (30000; 0 disables and makes recovery restart evented runs at boot), `reclaimIdleMs` (60000; keep at 30000 or more), `maxDeliveryAttempts` (5), `inFlightTimeoutMs` (0; set for single-consumer groups), `publishRetryBudgetMs` (120000, then `PublishRetryBudgetExhaustedError`), `logger`. Valkey has the same set minus `publishRetryBudgetMs`/`cluster`/`client`, plus `valkeyOptions`.

### LeaseProvider

Methods: `acquireLease(key, owner, ttlMs)` returns `{ acquired, owner? }` (owner may be missing; check before routing), `getLeaseOwner`, `releaseLease` (no-op if not owner), `renewLease` (false when lost), `transferLease` (atomic, gap-free; non-atomic backends must document it). Detected structurally (all five methods). Without it the runtime uses an always-win no-op (single process semantics). Used by signals (single owner per thread) and durable agents.

---

## 14. Processors and guardrails

**What:** hooks around the agent loop on `inputProcessors`, `outputProcessors`, `errorProcessors`. Each array may be a function of `{ requestContext }`. Per-call `generate()/stream()` arrays **replace** the agent arrays (auto-added memory/workspace/skill/channel/browser processors are preserved).

### Hook order per step

1. `processInput` (once) 2. `processInputStep` (each step) 3. `prepareStep` 4. `computeStateSignal` 5. `processLLMRequest` (transient prompt rewrite) 6. LLM call 7. `processOutputStream` (per chunk) 8. `processLLMResponse` 9. `processOutputStep` (before tool execution) 10. tools 11. repeat. Also `processToolResult` (before raw tool result enters the message list), `processAPIError` (error processors), `processOutputResult` (once at end).

### Interface essentials

```typescript
import type { Processor } from '@mastra/core/processors'

export class QualityGuardrail implements Processor {
  id = 'quality-guardrail'
  async processOutputStep({ messages, text, abort, retryCount }) {
    if ((await score(text)) < 0.7) {
      if (retryCount < 3) abort('Response quality too low. Please provide more detail.', { retry: true, metadata: { q: 1 } })
      else abort('Response quality too low after multiple attempts.')
    }
    return messages
  }
}

new Agent({ id: 'a', name: 'a', instructions: '...', model: 'openai/gpt-5.6',
  inputProcessors: [...], outputProcessors: [new QualityGuardrail()], errorProcessors: [...], maxProcessorRetries: 3 })
```

Key facts:
- `abort(reason, { retry?, metadata? })` throws `TripWire`; stream emits `tripwire` chunk; `generate()` sets `result.tripwire` and `finishReason === 'other'`.
- `retry: true` only runs when `maxProcessorRetries` is set on agent or call; otherwise treated as abort. Error processors default cap is 3 when unset.
- `processInputStep` can return `{ model, toolChoice, activeTools, tools, messages | messageList, systemMessages, providerOptions, modelSettings, structuredOutput }`; changes chain through processors. System messages reset each step.
- `processOutputStream` return: chunk to emit, `null`/`undefined` drops it, `abort()` stops stream. Emit an extra chunk via `state[REPROCESS_PART_KEY]` (it re-enters the processors).
- `processOutputStep` returning `[]` removes **all** messages (not a no-op).
- `processToolResult` replaces results via `messageList.updateToolInvocation(...)`; does not fire when the tool throws.
- `processLLMRequest` prompt changes are transient (not persisted). Processor workflows do **not** run `processLLMRequest`.
- `state`: per processor id, per request, shared across methods. Same `id` instances share state.
- `messageList` is canonical; returning a different `MessageList` instance is an error. `MastraDBMessage.content` is an object; read text from `content.parts` (fallback `content.content`).
- `writer.custom({ type: 'data-x', data, transient? })`; processors see `data-*` only with `processDataParts = true`.
- `onViolation` callback for side effects; tracing via `spanType`, `spanName`, `spanAttributes`.

### Default error processors (added automatically unless the `id` is present)

Order: `ProviderHistoryCompat` (first) then `PrefillErrorHandler` then `UnsupportedFileHandler` then `StreamErrorRetryProcessor` (last; default `maxRetries: 2`, connection reset matcher, no unknown error retry, no HTTP 400 replay). Disable all with `errorProcessorDefaults: false`. Call-time `errorProcessors: []` replaces the resolved list (memory contributed ones still run).

### Built-in processor catalog (all from `@mastra/core/processors`)

| Processor | Lane | Key options / behavior |
| --- | --- | --- |
| `ModerationProcessor` | input/output | `model`, `categories`, `threshold`, `strategy: block\|warn\|filter`, `lastMessageOnly`, `bufferSize` (recommend 200 for streaming), `chunkWindow`, `errorStrategy: warn\|strict` |
| `PIIDetector` | input/output | `detectionTypes`, `strategy: block\|warn\|filter\|redact`, `redactionMethod: mask\|hash\|remove\|placeholder`, `preserveFormat`, `onDetection` |
| `PromptInjectionDetector` | input | `detectionTypes`, `strategy: block\|warn\|filter\|rewrite`, `threshold`, `onDetection` |
| `SystemPromptScrubber` | output | `strategy`, `redactionMethod`, `customPatterns`, `placeholderText`, `bufferSize` |
| `LanguageDetector` | input | `targetLanguages`, `strategy: detect\|translate\|block\|warn`, `threshold`, `minTextLength`, `preserveOriginal` |
| `RegexFilterProcessor` | input/output | no LLM; `presets: pii\|secrets\|urls`, `rules`, `strategy: block (default)\|redact\|warn`, `phase: input\|output\|all`, `streamCarryoverSize` (128), `includeRedactedValues` (false) |
| `UnicodeNormalizer` | input | NFKC always; `stripControlChars` opt in, `collapseWhitespace`, `trim`, `preserveEmojis` |
| `BatchPartsProcessor` | output | `batchSize`, `maxWaitTime`, `emitOnNonText`; put before LLM based output guards |
| `ClassifierProcessor` | input/output/stream | `classifier` (instance or registered id), `onResult(answers, { abort, filter })`, `onDecision` audit, `errorStrategy`, `lastMessageOnly`, `chunkWindow`, `maxInputLength`; unique `id` per instance |
| `ModelSelectionProcessor` | input | cost routing; `choices` + decision `model` or `classifier` + `select`; `scope: 'run' (default) \| 'first-step'`; `minProbability` fails closed; routing fails open |
| `TokenLimiterProcessor` | prompt/input/output | `limit`, `strategy: truncate\|abort`, `countMode`, `trimMode: best-fit\|contiguous\|memory-only`; register after `ToolCallFilter` |
| `TokenCostControl` | input step | `maxCost` (number or fn), `scope: run\|resource (default)\|thread\|user\|organization\|session`, `window` (7d), `strategy`, `warnAtPercent`, `includeBreakdown`; approximate; agent attribution only |
| `ToolCallFilter` | prompt | `exclude`, `filterAfterToolSteps`, `preserveModelOutput`; transient |
| `ToolSearchProcessor` | input step | meta tools `search_tools`/`load_tool`; `tools`, `search: { topK, minScore, autoLoad }`, `storage: 'in-memory' \| 'context'`, `ttl`, `filter`, `includeResolvedTools` |
| `SkillsProcessor` / `SkillSearchProcessor` | input step | eager list vs on-demand (`search_skills`, `load_skill`); configure one, not both |
| `AgentsMDInjector` | input step | injects `AGENTS.md`/`CLAUDE.md`/`CONTEXT.md` from tool path ancestry; `maxTokens` 1000 |
| `FileUploadProcessor` | input | uploads files to workspace sandbox, replaces with path note; `filter`, `maxFileSize` (10 MB default); stops turn on failure with `FILE_UPLOAD_ERROR_CODES` |
| `ResponseCache` (Beta) | prompt | `cache` (`InMemoryServerCache` or `RedisServerCache` from `@mastra/redis`), `ttl` (300 s), `scope` (default resourceId), `key`, `bust`; per call via `ResponseCache.context({ bust: true })` |
| `MessageHistory`, `WorkingMemory`, `SemanticRecall`, `MemoryInputFilter` | memory | normally auto-added by `Memory` |
| `ProviderHistoryCompat` | error + prompt | built-in cross-provider rules; `additionalRules: CompatRule[]` |
| `PrefillErrorHandler` | error | default; first retry only |
| `UnsupportedFileHandler` | error | default; strips/uploads unreadable files and retries once |
| `StreamErrorRetryProcessor` | error | `maxRetries` (1 when you construct it), `delayMs` (number or fn), `matchers`, `retryUnknownErrors`, `maxRetryAfterMs` (30000) |
| `CyberRefusalHandler` | error + output | put in both lanes; before `StreamErrorRetryProcessor`; requires explicit `maxProcessorRetries` |

Moderation with batching:

```typescript
outputProcessors: [
  new BatchPartsProcessor({ batchSize: 10 }),
  new ModerationProcessor({ model: 'openrouter/openai/gpt-oss-safeguard-20b', strategy: 'filter', chunkWindow: 1 }),
]
```

---

## 15. Classifier

**What:** asks a decision model fixed-domain questions about JSON state; returns typed `choice`, `score`, or boolean `probability` (P(true)). Your code decides policy.

```typescript
import { Classifier } from '@mastra/core/classifier'
import { typeSafeAi } from '@ai-sdk/typesafe-ai'

const classifier = new Classifier({
  id: 'request-classifier',
  model: typeSafeAi.decisionModel('jev-latest'),
  questions: {
    route: { type: 'choice', instructions: 'Choose the team.', criteria: { billing: '...', support: '...' } },
    urgent: { type: 'boolean', instructions: 'Immediate response needed?' },
    quality: { type: 'score', criteria: ['Incorrect', 'Partial', 'Complete'] }, // scores 0..2, fractional allowed
  },
})

const r = await classifier.decide({ state: { subject: 'Duplicate charge', message: '...' } })
if (r.answers.urgent.type === 'refusal') { /* handle */ } else if (r.answers.urgent.probability > 0.8) { /* escalate */ }
```

- `model` must be a decision model (`DecisionModelV4`, deprecated `EvaluationModelV4`, or `MastraDecisionModel`). No `'provider/model'` strings, no language models. Providers expose `decisionModel()` (`evaluationModel()` deprecated alias). Requires `TYPESAFE_AI_API_KEY` for the example provider.
- Constructor `questions` and per-call `questions` are mutually exclusive. Processors, workflow steps, scorers require constructor questions.
- `decide({ state, questions?, abortSignal?, providerOptions?, maxRetries? (2) })` returns `{ answers, usage, warnings, rounding, providerMetadata, response }`. `evaluate()` is a deprecated alias.
- Refusal answer `{ type: 'refusal' }` leaves fields `undefined`; equality checks become false.
- Only retryable `APICallError` is retried.
- Observability: `CLASSIFIER_EVALUATION` span; hide with `tracingOptions.hideInput/hideOutput`.
- Workflow use: `.classifier(router)` or string id with type arg `.classifier<typeof router.questions>('router')`. Classifier errors fail the step (no fail open).
- Design rules: one judgment per question, exclusive criteria, add an escape level (`other`), put fields in `state` not `instructions`.

---

## 16. Project config, manual install, templates

### Project structure

```
src/mastra/
  agents/  tools/  workflows/  mcp/  scorers/
  index.ts          # Mastra config entry
  public/           # copied to .mastra/output on build
.env.example  AGENTS.md  package.json  tsconfig.json
```

`src/mastra/agents/<name>` also supports file-based agents. Default `create mastra` project is based on the Agent Harness template.

### Manual install essentials

- Deps: `npm install -D typescript @types/node mastra@latest` and `npm install @mastra/core@latest zod@^4`.
- Scripts: `"dev": "mastra dev"`, `"build": "mastra build"` (this repo's AGENTS.md: use the `dev`/`build` scripts, not the CLI directly).
- `tsconfig`: `target`/`module` `ES2022`, `moduleResolution: "bundler"`, `strict`, `noEmit`. `CommonJS` or `node` resolution causes errors.
- Model strings use router format `provider/model` with `/`, not `:`. Do not install AI SDK provider packages for routed models.
- Tools must be created with `createTool()`; plain object tools silently fail.
- Validate with a build and `tsc --noEmit`.

### Templates

`npx create-mastra@latest my-project --template <name>`. Listed: `template-docs-expert`, `template-browser-agent`, `template-meeting-notes`, `template-company-knowledge`, `template-claw-assistant`. Then `cp .env.example .env` and `npm run dev`.

### Mastra platform observability

`MASTRA_PLATFORM_ACCESS_TOKEN` and `MASTRA_PROJECT_ID` in `.env`, then `exporters: [new MastraPlatformExporter()]` (optionally plus `new MastraStorageExporter()`). Batches at 1,000 events or 5 s; model chunk spans not exported. Keep `serviceName` stable. CLI: `npx mastra api trace list|query`, `mastra api span query`, `trace aggregate`. Retention: Starter 15 days, Teams 6 months. Langfuse import: `npx mastra traces import langfuse --target-project <p> --dry-run`, 30 day window max, `--resume <id>`.

---

## Gotchas and deprecations

**Deprecated / beta / experimental**
- `getStepResult()` deprecated; use `await getStepResultAsync()`.
- `agent.streamLegacy()` deprecated (V1 models only); `memoryOptions`, `resourceId`, `threadId` options deprecated there.
- `agent.streamUntilIdle()` deprecated; use `stream(..., { untilIdle: true })`.
- `Classifier.evaluate()` deprecated alias of `decide()`; `EvaluationModelV4`, `evaluationModel()`, `MastraEvaluationModel`, `EvaluationModelResult` deprecated.
- `CostGuardProcessor` and `CostGuard*` types deprecated; renamed `TokenCostControl`.
- `LanguageDetector.translationQuality` deprecated, no effect.
- `TokenLimiterProcessor.encoding` deprecated, ignored.
- `processOutputResult` `result.inputAccepted` deprecated; check `finishReason === 'error'`.
- `MastraModelGateway.getId()` deprecated; use `id`.
- `CloudExporter` deprecated; use `MastraPlatformExporter`.
- `mastra traces import --from/--to` deprecated; use `--since/--until`.
- MCP: `elicitation.sendRequest`, `extra.sendRequest`, `extra.sendNotification` deprecated and throw; `server.mcpOptions.serverless`/`sessionIdGenerator` have no effect.
- `backgroundTasks.wokenRunsEndAfterTurn` is a temporary opt in removed next major.
- Beta: dynamic workflows, workers, `ResponseCache`. Experimental: `storageVersion`, `smoothStream`.
- Tools in agents/workflows still nest `suspend`/`resumeData` under `context.agent`/`context.workflow` until the next major (MCP and direct execution use top level).

**Footguns**
- `.branch()` runs **every** true condition; an always-true fallback runs alongside matches.
- `.foreach()` default concurrency is `1` (sequential). `.parallel()` has no limit option.
- `.foreach().foreach()` yields nested arrays.
- Any throwing step inside `.parallel()` fails the whole block; catch inside the step for resilience.
- Loop bodies with `z.object()` strip undeclared keys between iterations.
- `.map()` function must be `async`.
- Forgetting `.commit()` makes `createRun()` throw.
- Use `getWorkflow(key)` not direct imports; key is the registration key, not `id`.
- `setState` replaces (default engine) vs merges unvalidated (evented engine). Not awaiting `setState`/`updateState` loses validation. Reading `state` throws on `storageVersion: 2`; v2 also makes `result.steps` an async function and stores state as JSON (Dates become strings).
- `onStart` errors reject the run; `onFinish`/`onError` errors are swallowed; none are durable.
- `cancel()` does not wait for running steps; steps must honor `abortSignal`.
- Resume and time travel claims are only atomic on adapters with `supportsConcurrentUpdates()` (not Redis, ClickHouse, Cloudflare D1/KV/DO, LanceDB).
- Restarted runs re-execute the interrupted step even if it finished but did not save. Leases are advisory and do not fence writes; a blocked event loop past the lease TTL can cause a double run.
- `restart()` throws `WORKFLOW_RESTART_RUN_OWNED` while another instance holds the lease.
- In-process `EventEmitterPubSub` with several instances on one storage is unsupported for evented workflows.
- Schedules: no fire on serverless; no fire with server adapters unless `startWorkers()` is called; `timezone` defaults to host locale; publication is best effort; `completed` is not success; run exactly one SchedulerWorker.
- `MASTRA_WORKERS` set to anything (even `false`) switches scheduled workflows to the evented engine (needs libsql/pg); set it on every process.
- Snapshots must be JSON serializable; keep payloads small.
- `TokenCostControl` user/organization/session scopes need both RequestContext keys and trace metadata or they never trip; metrics lag so limits are approximate.
- `ModelSelectionProcessor` can increase cost (prompt cache not shared across models); `minProbability` abstains on every request if the model returns no distribution.
- `processOutputStep` returning `[]` deletes all messages. Returning a new `MessageList` instance errors.
- Processor retries via `abort({ retry: true })` need `maxProcessorRetries` set. `CyberRefusalHandler` must precede `StreamErrorRetryProcessor`. `StreamErrorRetryProcessor` `maxRetries` above 3 needs matching `maxProcessorRetries`.
- Supplying a default error processor with the same `id` replaces the default; per call arrays replace agent arrays.
- `FileUploadProcessor` and `TokenLimiterProcessor` lose prompt-stage behavior inside processor workflows (no `processLLMRequest`).
- Shared sandboxes expose uploaded files across threads.
- Redis/Valkey: set `maxmemory-policy noeviction` (ElastiCache defaults to `volatile-lru`); `reclaimIdleMs` below 30 s can drop step events as duplicates; upgrade `@mastra/core` and `@mastra/redis-streams` together for `clearTopic`.
- `server.mapUserToResourceId` omitted: built-in routes trust client resource IDs (startup warning).
- `server.mcp.enabled: true` without auth logs a warning; `'dev'` serves in prod only with auth.
- `server.timeout` is independent of serverless `maxDuration`; raise both.
- `handleShutdownSignals: false` without your own handler means immediate termination without drain.
- `getMCPServer()` returns `undefined` (does not throw) unlike most getters.
- Plain object tools silently fail; always `createTool()`.

## Production notes

**Durability**
- Configure persistent `storage` (`@mastra/pg` or `@mastra/libsql` cover workflows, background tasks, schedules, atomic claims, `storageVersion: 2`). In-memory storage cannot recover anything after restart.
- Snapshots persist on suspend and are the basis of resume, restart, and time travel. Trim with `pruneSnapshot`/`shouldPersistSnapshot` only if you preserve resume fields (and on evented engine: step status/timestamps, loop `metadata.iterationCount`, foreach output meta, `activePaths`), else steps may rerun.
- Dynamic workflow definitions need a storage adapter with `workflowDefinitions` or they vanish on restart.

**Recovery and idempotency**
- Boot: `mastra.restartAllActiveWorkflowRuns()` restarts default engine runs that are unowned and unchanged for `workflowGraceMs` (2 s). `startWorkers()` adds a leader-elected recovery loop every `workflowScanIntervalMs` (60 s); crashed runs restart after lease expiry (`MASTRA_AGENT_THREAD_LEASE_TTL_MS`, 15 s) plus grace. The loop only recovers workflows the leader registers.
- Evented runs on Redis Streams, Valkey Streams, or Google Cloud Pub/Sub are recovered by broker redelivery, not restart (except scheduled runs). On other pubsubs, boot restarts all active evented runs.
- Make side effects idempotent: key on `runId` + `workflowId` + step `id` + effect name; add item IDs for `foreach`, iteration numbers for loops, and pass the parent `runId` into nested workflows.
- Opt out of blanket restart with `options.autoRestartActiveRuns: false`; whole system with `recovery.workflows: 'off'`; serialize restarts with `recovery.workflowConcurrency: 1` when runs share side effects.
- Durable agents: `recovery.durableAgents: 'auto'` plus idempotent tools.

**Retries**
- Workflow `retryConfig { attempts, delay }`, step `retries`, `MastraNonRetryableError` for permanent failures. Classifier `maxRetries` (model call) is separate from step `retries`.
- Agent level: `StreamErrorRetryProcessor` (honors `Retry-After` up to `maxRetryAfterMs`), never retries credential/quota refusals unless a custom matcher matches. Keep model `maxRetries: 0` when using a single processor retry budget.
- Background tasks: `defaultRetries`, `defaultTimeoutMs`, lease based recovery (`leaseDurationMs`).
- Redis/Valkey: `maxDeliveryAttempts` (5), reclaim loop, `inFlightTimeoutMs` for single-consumer groups.

**Concurrency**
- `.foreach({ concurrency })` for I/O bound fan out; nested workflow per item respects parent concurrency.
- Guard double resume/time travel by catching `WORKFLOW_RESUME_ALREADY_CLAIMED` / `WORKFLOW_TIME_TRAVEL_*` (HTTP 409) and re-reading state.
- Use `updateState` (partial merge) in parallel steps instead of spreading stale state.
- Background tasks: `globalConcurrency`, `perAgentConcurrency`, `perOwnerConcurrency`, `backpressure`.

**Scaling and topology**
- Single process: defaults are fine (`EventEmitterPubSub`, in-process scheduler, built-in engine).
- Multiple hosts: pull pubsub (`RedisStreamsPubSub`/`ValkeyStreamsPubSub`/`GoogleCloudPubSub`), split processes with `MASTRA_WORKERS` (API `false`, workers `orchestration`, one `scheduler`, N `backgroundTasks`), set `MASTRA_STEP_EXECUTION_URL` (HTTPS) and `MASTRA_WORKER_AUTH_TOKEN`, share storage and `keyPrefix`. Redis/Valkey also provide `LeaseProvider` for signals and channels.
- Serverless: no built-in cron; use Inngest for schedules; prefer `startAsync()` with Inngest to avoid polling failures.
- Shutdown: tune `server.drainTimeout` for long steps/agent turns (worst case 2x plus 5 s cleanup under platform grace period); call `pubsub.flush()`/`close()` in custom shutdown.
- Observability: stable `serviceName`, `environment`, `resourceId` on `createRun()` for multi-tenant filtering; tag traces via `tracingOptions`.
