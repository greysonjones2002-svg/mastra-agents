# 06: Observability and CLI (verified reference)

Installed versions this was verified against: `@mastra/core` 1.85.0, `@mastra/observability` 1.24.2, `mastra` (CLI) 1.40.1, Mastra skill 2.5.0. Installed `@mastra/*` packages: core, deployer, duckdb, libsql, loggers, memory, observability, schema-compat, server. Third party exporter packages (`@mastra/langfuse`, `@mastra/otel-exporter`, `@mastra/datadog`, etc.) are NOT installed; their APIs below come only from the docs.

## Sources read (66 files)

**@mastra/core/dist/docs/references/** (13 files matching the patterns; 9 are byte identical to the `@mastra/observability` copies and were read once):
- Identical to observability copies: `docs-observability-feedback.md`, `integrations-observability-arthur.md`, `reference-observability-feedback.md`, `reference-observability-tracing-bridges-datadog.md`, `reference-observability-tracing-bridges-otel.md`, `reference-observability-tracing-configuration.md`, `reference-observability-tracing-exporters-console-exporter.md`, `reference-observability-tracing-exporters-datadog.md`, `reference-observability-tracing-span-filtering.md`
- Core only: `reference-observability-metrics-queries.md`, `reference-observability-tracing-instances.md`, `reference-observability-tracing-interfaces.md`, `reference-observability-tracing-spans.md`

**@mastra/observability/dist/docs/** (37 files): `SKILL.md`, `assets/SOURCE_MAP.json`, and references: `docs-mastra-platform-observability-overview.md`, `docs-observability-feedback.md`, `docs-observability-integrations-exporters-mastra-storage.md`, `docs-observability-logging.md`, `docs-observability-metrics-overview.md`, `docs-observability-overview.md`, `docs-observability-tracing-overview.md`, `docs-studio-observability.md`, `integrations-observability-arize.md`, `integrations-observability-arthur.md`, `integrations-observability-braintrust.md`, `integrations-observability-confident-ai.md`, `integrations-observability-datadog.md`, `integrations-observability-laminar.md`, `integrations-observability-langfuse.md`, `integrations-observability-langsmith.md`, `integrations-observability-opentelemetry.md`, `integrations-observability-posthog.md`, `integrations-observability-sentry.md`, `reference-file-based-agents-observability.md`, `reference-observability-feedback.md`, `reference-observability-metrics-automatic-metrics.md`, `reference-observability-tracing-bridges-datadog.md`, `reference-observability-tracing-bridges-otel.md`, `reference-observability-tracing-configuration.md`, `reference-observability-tracing-exporters-cloud-exporter.md`, `reference-observability-tracing-exporters-console-exporter.md`, `reference-observability-tracing-exporters-datadog.md`, `reference-observability-tracing-exporters-default-exporter.md`, `reference-observability-tracing-exporters-langfuse.md`, `reference-observability-tracing-exporters-mastra-platform-exporter.md`, `reference-observability-tracing-exporters-mastra-storage-exporter.md`, `reference-observability-tracing-exporters-sentry.md`, `reference-observability-tracing-processors-sensitive-data-filter.md`, `reference-observability-tracing-span-filtering.md`

**mastra/dist/docs/** (5 files): `SKILL.md`, `assets/SOURCE_MAP.json`, `references/reference-cli-mastra.md`, `references/docs-mastra-platform-api.md`, `references/docs-mastra-platform-observability-overview.md` (identical to the observability copy)

**.claude/skills/mastra/** (11 files): `SKILL.md`, `references/trace-query.md`, `references/mastra-api.md`, `references/platform.md`, `references/feedback.md`, `references/common-errors.md`, `references/create-mastra.md`, `references/embedded-docs.md`, `references/remote-docs.md`, `references/migration-guide.md`, `references/model-selection.md`, `references/core-concepts.md` (`scripts/provider-registry.mjs` not in scope)

Pages referenced by these docs but NOT shipped locally (so not verified here): `reference/observability/tracing/advanced-queries` (full trace/span query contract), `reference/client-js/observability`, `reference/storage/retention`, `reference/storage/composite`, `reference/logging/pino-logger`, `reference/cli/create-mastra`, OtelExporter/Braintrust/LangSmith/PostHog/Arize/Laminar exporter reference pages.

---

# Part 1: Observability

## 1.1 Mental model

- Signals: traces (spans), logs, metrics (derived from spans), scores, feedback. All share correlation fields (trace ID, span ID, entity type/name, etc.).
- One `Observability` registry on the `Mastra` instance holds one or more named configs (instances). Each config has exporters, optional bridge, span output processors, sampling, filters.
- Metrics need no instrumentation: extracted when spans end. Logs from `logger.*` inside a traced context are auto tagged with trace/span IDs and forwarded to observability storage.
- Exporters push data out (storage, Platform, Langfuse, OTLP...). Bridges (`OtelBridge`, `DatadogBridge`) create native spans in an existing tracing system in real time.

## 1.2 Packages and import paths

| Import | From |
| --- | --- |
| `Mastra` | `@mastra/core/mastra` (also `@mastra/core` in examples) |
| `MastraCompositeStore` | `@mastra/core/storage` |
| `SpanType`, `isSpanRecordOfType`, `describeSpanInput`, `describeSpanOutput`, `describeSpanError`, `describeProcessorPipeline`, `nestUnderRun` | `@mastra/core/observability` |
| types `SpanOutputProcessor`, `AnySpan`, `CustomSpanFormatter`, `ObservabilityDropEvent`, `TracingEvent` | `@mastra/core/observability` |
| `MastraLogger`, `buildLogRecordData`, type `LoggerAdapterContext`, `ConsoleLogger`, `LogLevel` | `@mastra/core/logger` |
| `PinoLogger` | `@mastra/loggers` |
| `Observability`, `MastraStorageExporter`, `MastraPlatformExporter`, `ConsoleExporter`, `SensitiveDataFilter`, `BaseExporter`, `chainFormatters`, `buildTracingOptions`, `NoOpSpan`, `DefaultObservabilityInstance`, `BaseObservabilityInstance`; deprecated `DefaultExporter`, `CloudExporter` | `@mastra/observability` |
| `LibSQLStore` / `DuckDBStore` | `@mastra/libsql` / `@mastra/duckdb` |
| `MastraClient` | `@mastra/client-js` |
| `OtelExporter`, type `ExportProtocol` | `@mastra/otel-exporter` |
| `OtelBridge` | `@mastra/otel-bridge` (experimental) |
| `LangfuseExporter`, `withLangfusePrompt` | `@mastra/langfuse` |
| `DatadogExporter`, `DatadogBridge` (experimental) | `@mastra/datadog` |
| `ArizeExporter` / `ArthurExporter` / `BraintrustExporter` | `@mastra/arize` / `@mastra/arthur` / `@mastra/braintrust` |
| `LangSmithExporter`, `withLangsmithMetadata`, `langsmithRunIdFor` | `@mastra/langsmith` |
| `PosthogExporter` (note casing) | `@mastra/posthog` |
| `SentryExporter` | `@mastra/sentry` |
| `MastraExporter`, `Laminar` | `@lmnr-ai/lmnr` (preferred Laminar path); `LaminarExporter` in `@mastra/laminar` also exists |
| `ConfidentMastraExporter` | `confident-trace/mastra` |

Other `@mastra/observability` exports per SOURCE_MAP (undocumented in the pages read): `CardinalityFilter`, `JsonExporter`, `TestExporter`, `TrackingExporter`, `createClientObservabilityProxy`, `parseTraceparent`, `formatTraceparent`, `deepClean`, `observabilityRegistryConfigSchema`, etc.

## 1.3 Quickstart (local dev: LibSQL app store + DuckDB observability store)

```bash
npm install @mastra/observability @mastra/libsql @mastra/duckdb
```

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
    domains: {
      observability: await new DuckDBStore().getStore('observability'),
    },
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new MastraStorageExporter(),  // Studio + metrics
          new MastraPlatformExporter(), // no-op unless MASTRA_PLATFORM_ACCESS_TOKEN set
        ],
        spanOutputProcessors: [new SensitiveDataFilter()],
      },
    },
  }),
})
```

File based alternative: `src/mastra/observability.ts` default-exports an `Observability` instance. Code-registered observability on `new Mastra()` wins over the file.

## 1.4 Registry config (`new Observability({...})`)

```ts
interface ObservabilityRegistryConfig {
  default?: { enabled?: boolean }          // enables default config with MastraStorageExporter + MastraPlatformExporter
  configs?: Record<string, Omit<ObservabilityInstanceConfig, 'name'> | ObservabilityInstance>
  configSelector?: ConfigSelector          // (options: { requestContext? }, availableConfigs) => string | undefined
  sensitiveDataFilter?: boolean | SensitiveDataFilterOptions  // default true
}
```

Registry methods: `registerInstance(name, instance, isDefault?)`, `getInstance(name)`, `getDefaultInstance()`, `getSelectedInstance({ requestContext })`, `listInstances()`, `hasInstance(name)`, `setConfigSelector(fn)`, `unregisterInstance(name)`, `clear()` (no shutdown), `shutdown()`.

Runtime helpers used on `mastra.observability`: `flush()`, `shutdown()`, `addFeedback?()`, `replaceFeedback?()`, `updateFeedbackReviewStatus?()`, `addScore()`.

## 1.5 Instance config (each entry in `configs`)

```ts
interface ObservabilityInstanceConfig {
  name: string
  serviceName: string
  sampling?: SamplingStrategy               // default always
  exporters?: ObservabilityExporter[]
  retainStorageExporterOnPlatform?: boolean // default false
  spanOutputProcessors?: SpanOutputProcessor[]
  includeInternalSpans?: boolean
  excludeSpanTypes?: SpanType[]
  spanFilter?: (span: AnyExportedSpan) => boolean
  requestContextKeys?: string[]             // dot notation supported
  serializationOptions?: SerializationOptions
  logging?: { enabled?: boolean; level?: LogLevel }
}
```

Plus `bridge: new OtelBridge()` / `bridge: new DatadogBridge({...})`, used in every bridge example although it is not in the interface listing above.

| `serializationOptions` | Default |
| --- | --- |
| `maxStringLength` | 131072 (128 KB) |
| `maxDepth` | 8 |
| `maxArrayLength` | 50 |
| `maxObjectKeys` | 50 |

Multi config with selector:

```ts
new Observability({
  configs: {
    development: { serviceName: 'svc-dev', exporters: [storageExporter] },
    production: { serviceName: 'svc-prod', exporters: [storageExporter, langfuseExporter] },
  },
  configSelector: () => process.env.NODE_ENV || 'development',
})
```

Top level `environment` on `Mastra` tags all signals:

```ts
new Mastra({ environment: 'production', observability: new Observability({ ... }) })
```

Resolution if unset: runs via `mastra dev` resolve to `development` (even though the dev server runs with `NODE_ENV=production`), else `process.env.NODE_ENV`, else undefined. Per call `tracingOptions.metadata.environment` wins.

## 1.6 Sampling

```ts
type SamplingStrategy =
  | { type: 'always' }
  | { type: 'never' }
  | { type: 'ratio'; probability: number }   // 0..1
  | { type: 'custom'; sampler: (options?: { requestContext?: RequestContext; metadata?: Record<string, any> }) => boolean }
```

```ts
sampling: {
  type: 'custom',
  sampler: options => options?.metadata?.userTier === 'premium' ? Math.random() < 0.5 : Math.random() < 0.01,
}
```

Unsampled runs return NO-OP spans (`id: 'no-op'`, `traceId: 'no-op-trace'`, `isValid: false`), `result.traceId` is `undefined`, and no metrics are emitted. Resumed workflow runs keep the original sampling decision (snapshots from earlier versions resample).

## 1.7 Tracing: spans and span types

`SpanType` enum (from `@mastra/core/observability`, abbreviated in docs): `AGENT_RUN`, `GENERIC`, `MODEL_GENERATION`, `MODEL_STEP`, `MODEL_INFERENCE`, `MODEL_CHUNK`, `MCP_TOOL_CALL`, `MCP_SERVER_REQUEST`, `PROCESSOR_RUN`, `MEMORY_OPERATION`, `WORKSPACE_ACTION`, `SKILL_ACTION`, `AGENT_SIGNAL` (event span), `SKILL_RESOLUTION` (deprecated), `TOOL_CALL`, `CLIENT_TOOL_CALL`, `PROVIDER_TOOL_CALL`, `WORKFLOW_RUN`, `WORKFLOW_STEP`, `WORKFLOW_CONDITIONAL`, `WORKFLOW_CONDITIONAL_EVAL`, `WORKFLOW_PARALLEL`, `WORKFLOW_LOOP`, `WORKFLOW_SLEEP`, `WORKFLOW_WAIT_EVENT`. String values are snake case (e.g. `'tool_call'`, `'model_generation'`).

Model span hierarchy: `MODEL_GENERATION` (whole loop) > `MODEL_STEP` (one step) > `MODEL_INFERENCE` (provider call only; records usage) and `MODEL_CHUNK` (content after output processors). In agent streaming paths inference spans no longer capture response output.

Auto traced: agent runs (including `agent:load-thread` and `agent:prepare-tools` setup spans; slow tool sources >= 100 ms listed in `slowSourcesMs`), LLM calls, tool calls, memory ops, workflow runs, steps, control flow, sleeps/waits. MCP client/server calls link traces via span links automatically.

`Span` methods: `end({ output?, metadata?, attributes? })`, `error({ error, endSpan?, metadata?, attributes? })`, `update({ input?, output?, metadata?, attributes? })`, `createChildSpan({...})`, `createEventSpan({...})` (point in time, only `output`, no `input`), getters `isRootSpan`, `isValid`. Instance level: `startSpan`, `flush`, `shutdown`, `getConfig`, `getExporters`, `getSpanOutputProcessors`, `getLogger`.

`ExportedSpan` extra fields: `parentSpanId`, `externalParentSpanId`, `resumedFromSpanId`, `model`, `provider`, `outcome`, `stopReason`, `stopReasonContext`, `timeToFirstTokenMs`, `errorCount` (unset means unknown, not zero), `isRootSpan`. Identity: `entityType`, `entityId`, `entityName` (on `WORKFLOW_STEP`, `entityId` is the step ID; workflow ID is on the enclosing `WORKFLOW_RUN`).

Execution outcomes: `outcome` in `success | error | abort | interrupted | suspend | limit | blocked | unknown`; `stopReason` examples `max_steps`, `guardrail`, `observer_failed`, `caller_cancelled`, `timeout`, `stop_condition`, `iteration_hook`, `delegation_bail`, `context_window_exceeded`. Guardrail tripwire example: `{ outcome: 'blocked', stopReason: 'guardrail', stopReasonContext: { processorId: 'moderation' } }`. `null` outcome means not recorded; use `endTime` to know if finished.

### Child spans and metadata from tools/steps

```ts
execute: async (inputData, context) => {
  const span = context?.tracingContext.currentSpan?.createChildSpan({
    type: 'generic',
    name: 'database-query',
    input: { query: inputData.query },
    metadata: { database: 'production' },
    requestContext: context?.requestContext, // only then are requestContextKeys extracted on child spans
  })
  try {
    const results = await db.query(inputData.query)
    span?.end({ output: results.data, metadata: { rowsReturned: results.length } })
    return results
  } catch (error) {
    span?.error({ error, metadata: { retryable: true } })
    throw error
  }
}

// add metadata to the current span
context?.tracingContext.currentSpan?.update({ metadata: { apiStatusCode: 200 } })
```

### `tracingOptions` (per `agent.generate/stream`, `run.start/stream`)

```ts
interface TracingOptions {
  rootSpanName?: string          // root span only; default `agent run: '<id>'`
  metadata?: Record<string, any> // root span
  requestContextKeys?: string[]  // merged with config level keys
  traceId?: string               // 1..32 hex
  parentSpanId?: string          // 1..16 hex
  nestUnderParent?: boolean      // with traceId+parentSpanId: child of an earlier Mastra run
  tags?: string[]                // root span only
  hideInput?: boolean            // trace wide, at export time
  hideOutput?: boolean
}
```

```ts
const result = await agent.generate('Hello', {
  requestContext,
  tracingOptions: {
    tags: ['production', 'experiment-v2'],
    metadata: { userId: 'user-123' },
    requestContextKeys: ['experimentId'],
    hideInput: true,
  },
})
console.log(result.traceId) // also on stream result; workflows: result.traceId or (await getWorkflowState()).traceId
```

Join an external OTEL trace manually:

```ts
import { trace } from '@opentelemetry/api'
const ctx = trace.getActiveSpan()?.spanContext()
await agent.generate(msg, { tracingOptions: ctx ? { traceId: ctx.traceId, parentSpanId: ctx.spanId } : undefined })
```

Nest a judge run under an earlier turn: `tracingOptions: nestUnderRun(turn)` (import from `@mastra/core/observability`), equivalent to `{ traceId: turn.traceId, parentSpanId: turn.spanId, nestUnderParent: true }`. Invalid IDs never crash: bad trace ID generates a new one, bad parent ID is ignored.

`TracingPolicy.internal` takes bitwise `InternalSpans` (`NONE`, `WORKFLOW`, `AGENT`, `TOOL`, `MODEL`, `ALL`); internal spans are hidden unless `includeInternalSpans: true`.

## 1.8 Span processing pipeline

Export time order:
1. Internal spans dropped unless `includeInternalSpans: true`
2. `excludeSpanTypes` drops whole types
3. `spanOutputProcessors` transform (config level, all exporters, sync)
4. `spanFilter(exportedSpan) => boolean` keeps or drops (throwing keeps the span and logs)

Then per exporter `customSpanFormatter` (sync or async) runs.

```ts
import { SpanType } from '@mastra/core/observability'
excludeSpanTypes: [SpanType.MODEL_CHUNK, SpanType.MODEL_STEP],
spanFilter: span => !(span.type === SpanType.TOOL_CALL && span.attributes?.success),
```

Custom processor (must mutate and return the SAME instance, or `undefined` to drop):

```ts
import type { SpanOutputProcessor, AnySpan } from '@mastra/core/observability'
export class LowercaseInputProcessor implements SpanOutputProcessor {
  name = 'lowercase-processor'
  process(span: AnySpan): AnySpan { span.input = `${span.input}`.toLowerCase(); return span }
  async shutdown() {}
}
```

Custom formatter per exporter:

```ts
import type { CustomSpanFormatter } from '@mastra/core/observability'
import { chainFormatters } from '@mastra/observability'
const fmt: CustomSpanFormatter = async span => ({ ...span, metadata: { ...span.metadata, extra: 1 } })
new BraintrustExporter({ customSpanFormatter: chainFormatters([fmtA, fmt]) })
```

Keep async formatters under ~100 ms; they add export latency.

## 1.9 Sensitive data filtering

Three layers:
1. `SensitiveDataFilter` span processor: auto applied to plain configs (registry `sensitiveDataFilter` defaults `true`), runs after user processors.
2. `tracingOptions.hideInput` / `hideOutput`: trace wide, at export time only.
3. Exporter specific: PostHog `enablePrivacyMode`, LangSmith `hideInputs/hideOutputs`, Confident `captureContent: false`.

```ts
new Observability({
  configs: { default: { serviceName: 'svc', exporters: [new MastraStorageExporter()] } },
  sensitiveDataFilter: {
    sensitiveFields: ['password', 'authorization', 'customerSecret'], // REPLACES defaults
    redactionToken: '[HIDDEN]',
    redactionStyle: 'full', // 'full' | 'partial' | 'indexed'
  },
})
// or sensitiveDataFilter: false
```

| Option | Default |
| --- | --- |
| `sensitiveFields` | `password, token, secret, key, apikey, auth, authorization, bearer, bearertoken, jwt, credential, clientsecret, privatekey, refresh, ssn` |
| `redactionToken` | `'[REDACTED]'` |
| `redactionStyle` | `'full'` |

- Matching: lowercase, strip non alphanumerics, then EXACT match (`api_key` = `apikey`; `token` does NOT match `authToken`, `promptTokens`).
- `partial`: keeps first and last 3 chars (`sk-…789`); values of 6 chars or fewer get the token.
- `indexed`: stable per trace tokens like `[APIKEY_1]`; state bounded to 1000 traces (LRU) and 1000 unique values per trace, after which new values get `redactionToken`.
- Fields filtered: `attributes`, `metadata`, `input`, `output`, `errorInfo`, `requestContext`. Traverses nested objects/arrays, parses JSON strings, preserves Dates, marks circular refs. A failure replaces the whole field with `{ error: { processor: 'sensitive-data-filter' } }`.
- Processor `name`: `'sensitive-data-filter'`. Pre-instantiated `ObservabilityInstance` values are NOT modified by the registry option.

## 1.10 Exporters

All extend `BaseExporterConfig`: `logger?: IMastraLogger`, `logLevel?: 'debug' | 'info' | 'warn' | 'error'` (default INFO). Exporter interface hooks: `init`, `onTracingEvent`, `onLogEvent`, `onMetricEvent`, `onScoreEvent`, `onFeedbackEvent`, `onDroppedEvent`, `exportTracingEvent`, `flush`, `shutdown` (`addScoreToTrace` deprecated).

### `MastraStorageExporter` (`name: 'mastra-storage-exporter'`)

Persists traces, logs, metrics, scores, feedback to the Mastra storage `observability` domain; powers Studio.

```ts
new MastraStorageExporter({
  maxBatchSize: 1000,      // default
  maxBufferSize: 10000,    // emergency flush
  maxBatchWaitMs: 5000,
  maxRetries: 4,
  retryDelayMs: 500,       // backoff retryDelayMs * 2^attempt (500, 1s, 2s, 4s)
  strategy: 'auto',        // 'realtime' | 'batch-with-updates' | 'insert-only' | 'event-sourced'
  byteBatching: { maxBatchBytes: 8 * 1024 * 1024, maxConcurrentWrites: 1 }, // opt in; ignored with realtime
})
```

`exporter.getByteBatchingStats()` inspects the byte queue. Generates `inputPreview`/`outputPreview`/`errorPreview` (100 chars).

| Store | Preferred strategy | Supported | Use |
| --- | --- | --- | --- |
| ClickHouse | insert-only | insert-only | Production high volume |
| PostgresStore | batch-with-updates | batch-with-updates, insert-only | Production low volume |
| PostgresStoreVNext | event-sourced | event-sourced | Production high volume, in progress traces visible |
| MSSQL, MongoDB, OracleDB | batch-with-updates | batch-with-updates, insert-only | Production low volume |
| libSQL | batch-with-updates | batch-with-updates, insert-only | Dev default |

No observability domain support: Convex, DynamoDB, Cloudflare D1, Cloudflare Durable Objects, Upstash, LanceDB (route via composite storage).

Drop events (`onDroppedEvent`): reasons `unsupported-storage`, `retry-exhausted`, `span-not-updatable`. Forward them:

```ts
import { BaseExporter } from '@mastra/observability'
import type { ObservabilityDropEvent, TracingEvent } from '@mastra/core/observability'
class DropAlertExporter extends BaseExporter {
  name = 'drop-alerts'
  async onDroppedEvent(e: ObservabilityDropEvent) { /* POST e.count, e.signal, e.reason, e.exporterName */ }
  protected async _exportTracingEvent(_e: TracingEvent) {}
}
```

Cross process span ends (durable execution): with `batch-with-updates` a worker retries ends for about 7.5 s; keep that longer than the originating process's `maxBatchWaitMs`. Needs conditional span updates (libSQL, PostgreSQL, in-memory).

### `MastraPlatformExporter` (`name: 'mastra-platform-exporter'`, added 1.12.0)

Sends ended spans, logs, metrics, scores, feedback to hosted Mastra Platform. No token means warning plus no-op.

```ts
new MastraPlatformExporter({
  accessToken, projectId, endpoint,     // env fallbacks below
  tracesEndpoint, logsEndpoint, metricsEndpoint, scoresEndpoint, feedbackEndpoint,
  maxBatchSize: 1000, maxBatchWaitMs: 5000, maxRetries: 3,
  byteBatching: { maxBatchBytes: 8 * 1024 * 1024, maxConcurrentUploads: 2, uploadTimeoutMs: 30_000 },
  resolveFromEnv: true, // false: ignore env vars entirely
})
```

Env: `MASTRA_PLATFORM_ACCESS_TOKEN`, `MASTRA_PROJECT_ID`, `MASTRA_PLATFORM_OBSERVABILITY_ENDPOINT` (1.17.4+, default `https://observability.mastra.ai`; EU `https://observability.eu.mastra.ai`), legacy `MASTRA_CLOUD_TRACES_ENDPOINT` (wins if both set). Only `SPAN_ENDED` exported; model chunk spans not exported. Quota exhausted: HTTP 402 or `x-mastra-observability: disabled` pauses all signals, probes every `x-mastra-observability-retry-after` seconds (default 5 min), resumes automatically. Error IDs prefixed `MASTRA_PLATFORM_EXPORTER_*`.

### `ConsoleExporter` (`name: 'tracing-console-exporter'`)

`new ConsoleExporter({ logLevel: 'debug' })` or `{ logger: new ConsoleLogger({ level: LogLevel.DEBUG }) }`. Prints SPAN_STARTED / SPAN_UPDATED / SPAN_ENDED blocks with durations.

### OpenTelemetry: `OtelExporter`

```bash
npm install @mastra/otel-exporter@latest @opentelemetry/exporter-trace-otlp-proto   # http/protobuf
npm install @mastra/otel-exporter@latest @opentelemetry/exporter-trace-otlp-grpc @grpc/grpc-js  # grpc
npm install @mastra/otel-exporter@latest @opentelemetry/exporter-trace-otlp-http   # http/json
# logs signal needs the matching @opentelemetry/exporter-logs-otlp-{http|proto|grpc}
```

```ts
import { OtelExporter } from '@mastra/otel-exporter'
new OtelExporter({
  provider: {
    custom: {
      endpoint: 'https://your-collector.example.com/v1/traces',
      protocol: 'http/protobuf', // 'http/json' | 'http/protobuf' | 'grpc'
      headers: { 'x-api-key': process.env.API_KEY },
    },
  },
  signals: { traces: true, logs: true }, // both default true
  timeout: 30000,
  batchSize: 100,
  resourceAttributes: { 'deployment.environment': 'dev' },
  logLevel: 'info',
})
```

Built in `provider` keys: `dash0` (`DASH0_API_KEY`, `DASH0_ENDPOINT`, `DASH0_DATASET`), `laminar` (`LMNR_PROJECT_API_KEY`, `LAMINAR_ENDPOINT`), `newrelic` (`NEW_RELIC_LICENSE_KEY`, `NEW_RELIC_ENDPOINT`), `signoz` (`SIGNOZ_API_KEY`, `SIGNOZ_REGION` us|eu|in, `SIGNOZ_ENDPOINT` for self hosted), `traceloop` (`TRACELOOP_API_KEY`, `TRACELOOP_DESTINATION_ID`, `TRACELOOP_ENDPOINT`), `custom`. Documented `custom` targets: Agnost AI, Latitude (self hostable), MLflow (`${MLFLOW_TRACKING_URI}/v1/traces` + `x-mlflow-experiment-id`), Sazabi (`http/json`), Sentry OTLP (`x-sentry-auth`), telemetry.dev, Datadog Agent OTLP (gRPC, `http://localhost:4317`).

- Log endpoint is derived by replacing `/v1/traces` with `/v1/logs`. Missing log package silently disables logs.
- Semantic conventions: OTel GenAI v1.41.0 (schema URL `https://opentelemetry.io/schemas/1.41.0`). Span names `chat {model}` (only span with `gen_ai.request.model`, messages, `gen_ai.usage.*`), `model_generation {model}`, `agent_step {agent_id}`, `execute_tool {tool_name}`, `invoke_agent {agent_id}`, `invoke_workflow {workflow_id}`. Tags as JSON string in `mastra.tags`.
- gRPC needs explicit imports plus externals:

```ts
import '@grpc/grpc-js'
import '@opentelemetry/exporter-trace-otlp-grpc'
new Mastra({ bundler: { externals: ['@grpc/grpc-js'] }, observability: /* OtelExporter with protocol 'grpc' */ })
```

### OpenTelemetry: `OtelBridge` (experimental)

Reads ambient OTEL context, respects OTEL sampling, creates native OTEL spans, forwards logs to the global `LoggerProvider`. No Mastra exporters required.

```ts
// instrumentation.ts (load first: tsx --import ./instrumentation.ts ./src/index.ts)
import { NodeSDK } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base'
import { W3CTraceContextPropagator } from '@opentelemetry/core'
export const sdk = new NodeSDK({
  serviceName: 'my-service',
  spanProcessors: [new BatchSpanProcessor(new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces' }))],
  instrumentations: [getNodeAutoInstrumentations()],
  textMapPropagator: new W3CTraceContextPropagator(),
  // optional: logRecordProcessors: [new BatchLogRecordProcessor({ exporter: new OTLPLogExporter({ url: '.../v1/logs' }) })]
})
sdk.start()
```

```ts
import { OtelBridge } from '@mastra/otel-bridge'
new Observability({ configs: { default: { serviceName: 'my-service', bridge: new OtelBridge() /* , exporters: [...] */ } } })
```

Methods: `executeInContext(spanId, fn)`, `executeInContextSync`, `onLogEvent`, `flush`, `shutdown`. If the provider is not registered globally: `new OtelBridge({ tracerProvider })`. In short lived processes also `await sdk.shutdown()` after Mastra's flush.

### Langfuse: `LangfuseExporter`

```ts
import { LangfuseExporter } from '@mastra/langfuse'
new LangfuseExporter({
  publicKey: process.env.LANGFUSE_PUBLIC_KEY!,   // env fallback
  secretKey: process.env.LANGFUSE_SECRET_KEY!,
  baseUrl: process.env.LANGFUSE_BASE_URL,        // default https://cloud.langfuse.com; set for self hosted
  additionalHeaders: {},
  realtime: false,       // true flushes per event (dev)
  flushAt: 500,          // spans per OTEL batch
  flushInterval: 20,     // seconds
  environment: process.env.NODE_ENV,
  release: process.env.GIT_COMMIT,
  resourceAttributes: {},
})
```

- `exporter.client` is the `LangfuseClient` (undefined when credentials missing). Prompt linking: `tracingOptions: buildTracingOptions(withLangfusePrompt({ name, version }))` (both required for Langfuse v5).
- Trace name defaults to agent/workflow name; set `metadata.traceName` to override (`rootSpanName` does not affect Langfuse). Filterable top level metadata: `tracingOptions.metadata.langfuse.{key}`.
- Sessions: `sessionId`, else `threadId`. Cost: only provider reported USD costs on `MODEL_GENERATION` are sent; estimated costs never.

### Datadog: `DatadogExporter` and `DatadogBridge`

```ts
import { DatadogExporter } from '@mastra/datadog'
new DatadogExporter({
  mlApp: process.env.DD_LLMOBS_ML_APP!, apiKey: process.env.DD_API_KEY!,
  site: 'datadoghq.com', service: 'my-service', env: 'production',
  agentless: true,             // false: local Datadog Agent
  integrationsEnabled: false,
  flushGraceMs: 2000,
})
```

Env: `DD_API_KEY`, `DD_LLMOBS_ML_APP`, `DD_SITE`, `DD_ENV`, `DD_LLMOBS_AGENTLESS_ENABLED`. Bridge (experimental, `bridge: new DatadogBridge({ mlApp, requestContextKeys? })`) needs `dd-trace` initialized before all imports, defaults to agent mode on `localhost:8126`. Bundler externals: `dd-trace`, `@datadog/native-metrics`, `@datadog/native-appsec`, `@datadog/native-iast-taint-tracking`, `@datadog/pprof`. Span kinds: `AGENT_RUN` agent, `MODEL_GENERATION` workflow, `MODEL_STEP` llm, tool calls tool, `WORKFLOW_RUN` workflow, rest task.

### Other exporters (constructor options as documented)

| Exporter | Key env vars | Notable options |
| --- | --- | --- |
| `ArizeExporter` (Phoenix or AX, OpenInference) | `PHOENIX_COLLECTOR_ENDPOINT`, `PHOENIX_API_KEY`, `PHOENIX_PROJECT_NAME`; `ARIZE_SPACE_ID`, `ARIZE_API_KEY`, `ARIZE_PROJECT_NAME` | `endpoint`, `spaceId`, `apiKey`, `projectName`, `headers`, `batchSize` 512, `timeout` 30000, `resourceAttributes` |
| `ArthurExporter` (Arthur Engine, OpenInference) | `ARTHUR_API_KEY`, `ARTHUR_BASE_URL`, `ARTHUR_TASK_ID` | `apiKey`, `endpoint`, `taskId` (wins over serviceName routing), `headers`, `batchSize`, `timeout` |
| `BraintrustExporter` | `BRAINTRUST_API_KEY`, `BRAINTRUST_ENDPOINT` | `apiKey`, `projectName` (default `'mastra-tracing'`), `endpoint`, `braintrustLogger`, `currentSpan`, `customSpanFormatter` |
| `LangSmithExporter` | `LANGSMITH_API_KEY`, `LANGCHAIN_PROJECT`, `LANGSMITH_BASE_URL` | `apiKey`, `apiUrl`, `projectName`, `callerOptions { timeout, maxRetries }`, `hideInputs`, `hideOutputs`; per run `withLangsmithMetadata({ projectName, sessionId, sessionName })` |
| `PosthogExporter` | `POSTHOG_API_KEY`, `POSTHOG_HOST` | `host` (self hosted URL ok), `flushAt` 20, `flushInterval` 10000, `serverless`, `defaultDistinctId`, `enablePrivacyMode`; groups via `metadata.$groups` |
| `SentryExporter` | `SENTRY_DSN`, `SENTRY_ENVIRONMENT`, `SENTRY_RELEASE` | `dsn`, `environment`, `tracesSampleRate`, `release`, `options` (Sentry.NodeOptions); skips MODEL_STEP/MODEL_CHUNK |
| `MastraExporter` (`@lmnr-ai/lmnr`) | `LMNR_PROJECT_API_KEY`, `LMNR_BASE_URL` | call `Laminar.initialize()` first; `realtime` |
| `ConfidentMastraExporter` | `CONFIDENT_API_KEY`, `CONFIDENT_OTEL_ENDPOINT` | `captureContent`, `maxContentBytes`, `timeoutMillis`, `resourceAttributes`; traces only; sends on shutdown |

Studio access rule: when adding external exporters keep `MastraStorageExporter` (and/or `MastraPlatformExporter`). External exporters do not surface metrics in Mastra.

## 1.11 Logging

```ts
import { PinoLogger } from '@mastra/loggers'
new Mastra({
  logger: new PinoLogger({ name: 'Mastra', level: 'info', prettyPrint: false }), // JSON stdout
  loggerOptions: {
    correlation: true, // inject trace_id/span_id into native output (default true)
    export: true,      // forward to observability storage (default true)
  },
  observability: new Observability({
    configs: { default: { serviceName: 'my-app', exporters: [new MastraStorageExporter()],
      logging: { enabled: true, level: 'info' } } },
  }),
})
```

- Inside traced operations, records get W3C `trace_id` and `span_id` (JSON record: `{"level":30,"trace_id":"...","span_id":"...","msg":"..."}`). Pino pretty printing is on by default.
- Use from steps: `mastra.getLogger().info('msg', { data })`; from tools: `context?.mastra.getLogger()`.
- Custom loggers: extend `MastraLogger` and implement `__attachObservability(ctx: LoggerAdapterContext)`; use `ctx.resolveTraceFields()` and `ctx.getLogSink()?.[level](message, buildLogRecordData(args))`. Without it a deprecated dual write fallback forwards logs but adds no trace fields to native output.
- Query: `new MastraClient().listLogsVNext({ filters: { level: 'error' }, pagination: { page: 1, perPage: 50 }, orderBy: { field: 'timestamp', direction: 'desc' } })`. CLI: `mastra api log list '{"level":"error","page":0,"perPage":50}'`.

## 1.12 Metrics

Automatic metrics (stored only with `MastraStorageExporter` on an analytics store, or via `MastraPlatformExporter`):

| Metric | Source span |
| --- | --- |
| `mastra_agent_duration_ms` | `AGENT_RUN` |
| `mastra_tool_duration_ms` | `TOOL_CALL`, `MCP_TOOL_CALL`, `PROVIDER_TOOL_CALL` |
| `mastra_workflow_duration_ms` | `WORKFLOW_RUN` |
| `mastra_model_duration_ms` | `MODEL_GENERATION` |
| `mastra_processor_duration_ms` | `PROCESSOR_RUN` |
| `mastra_model_total_input_tokens`, `_input_text_tokens`, `_input_cache_read_tokens`, `_input_cache_write_tokens`, `_input_cache_write_5m_tokens`, `_input_cache_write_1h_tokens`, `_input_audio_tokens`, `_input_image_tokens` | `MODEL_GENERATION`, `CLASSIFIER_EVALUATION` |
| `mastra_model_total_output_tokens`, `_output_text_tokens`, `_output_reasoning_tokens`, `_output_audio_tokens`, `_output_image_tokens` | same |

Duration metrics carry `status` label `ok` or `error`. Detailed token categories only emitted when nonzero and reported. Cost fields: `provider`, `model`, `estimatedCost`, `costUnit`, `costMetadata` (provider reported totals: `source: 'provider_reported'`, `scope: 'query_total'`). Prices: models.dev snapshot bundled in `@mastra/observability`; `mastra dev` refreshes daily in background; elsewhere enable with `MASTRA_AUTO_REFRESH_PRICING=true`; disable with `MASTRA_AUTO_REFRESH_PRICING=false` or `MASTRA_OFFLINE=true`. Cache: `~/.cache/mastra/pricing-data.json`. Stored costs are never recalculated.

Metric storage support: DuckDB (local), ClickHouse (prod high volume), PostgresStoreVNext (observability domain enabled; always pass a time range), in-memory (lost on restart), Google Cloud Spanner only with `disableMetrics: false`. NOT supported: LibSQL, MSSQL, MongoDB.

Querying:

```ts
const obs = await mastra.getStorage()?.getStore('observability') // undefined if no domain
await obs!.getMetricAggregate({
  name: ['mastra_model_total_input_tokens', 'mastra_model_total_output_tokens'],
  aggregation: 'sum', // sum | avg | min | max | count | count_distinct (needs distinctColumn) | last
  filters: { timestamp: { start: new Date(Date.now() - 86_400_000) } },
  comparePeriod: 'previous_period', // | 'previous_day' | 'previous_week'
})
const client = new MastraClient({ baseUrl: 'http://localhost:4111' })
await client.getMetricBreakdown({ name: ['mastra_model_total_input_tokens'], groupBy: ['entityName'], aggregation: 'sum', limit: 10, orderDirection: 'DESC' })
await client.getMetricTimeSeries({ name: [...], interval: '1h', aggregation: 'sum' }) // 1m 5m 15m 1h 1d
await client.getMetricPercentiles({ name: 'mastra_agent_duration_ms', percentiles: [0.5, 0.95, 0.99], interval: '1h' })
```

Raw `listMetrics({ mode: 'page' | 'delta', ... })` exists on the store only (not on `MastraClient`). Discovery: `getMetricNames`, `getMetricLabelKeys`, `getMetricLabelValues`, `getEntityTypes`, `getEntityNames`, `getServiceNames`, `getEnvironments`, `getTags`. Filter field `source` is deprecated; use `executionSource`.

HTTP routes (runtime server): `GET /api/observability/metrics`, `POST /api/observability/metrics/{aggregate|breakdown|timeseries|percentiles}`, `GET /api/observability/discovery/{metric-names|metric-label-keys|metric-label-values|entity-types|entity-names|service-names|environments|tags}`. Analytics routes need `observability:read` when runtime authorization is on.

## 1.13 Feedback and scores

```ts
if (!mastra.observability.addFeedback) throw new Error('unsupported')
await mastra.observability.addFeedback({
  traceId: 'trace-123', spanId: 'span-456',
  feedback: { feedbackSource: 'user', feedbackType: 'rating', value: 1, comment: 'Solved it' },
})
await mastra.observability.flush()
```

- Assistant messages carry `content.metadata.traceId` (also when recalled from memory). `chatRoute({ messageMetadata: ({ part, traceId }) => part.type === 'start' ? { traceId } : undefined })` exposes it to `useChat`. Verify the caller owns the message before accepting client supplied trace IDs.
- Storage level: `createFeedback({ feedback: { feedbackId, timestamp, ... } })` (timestamp required), `batchCreateFeedback`, `listFeedback` (page or delta), `getFeedbackAggregate/Breakdown/TimeSeries/Percentiles` (numeric values only), `deleteFeedback({ feedbackIds })` (max 1000; ClickHouse vNext, PostgreSQL vNext, DuckDB, in-memory only), `deleteScores`, `getFeedbackById`.
- Entrypoint: `replaceFeedback?()`, `updateFeedbackReviewStatus?({ feedbackId, reviewStatus: 'reviewed' | 'needs-review' })`, `addScore({ traceId, correlationContext, score: { scorerId, scoreSource, score, reason } })`.
- Routes: `GET/POST/DELETE /api/observability/feedback`, `GET/PUT /api/observability/feedback/:feedbackId`, `PATCH .../:feedbackId/review-status`, `POST /api/observability/feedback/{aggregate|breakdown|timeseries|percentiles}`, `DELETE /api/observability/scores`. Permissions `observability:read|write|delete`.
- `contextMode`: `"provided"` (OSS default) or `"resolve"` (Platform default).
- Trace deletion: `ObservabilityStorage.batchDeleteTraces({ traceIds, organizationId?, resourceId? })` (max 1000; cascades to metrics, logs, scores, feedback).

## 1.14 Studio observability

Views: Metrics (24 h to 30 d; KPI cards, cost per model, latency p50/p95, scorer trends), Traces (column picker, metadata columns, "Download trace JSON"), Logs (full text search, filters, jump to trace). All need an observability store. Metadata columns and advanced filters require a store with `queryTraces` (DuckDB yes, LibSQL alone no). Token/cost columns need a metrics capable store.

---

# Part 2: CLI (`mastra`, v1.40.1)

## 2.1 Common and global flags

| Flag | Applies to | Meaning |
| --- | --- | --- |
| `--dir` | dev, build, lint, migrate | Mastra folder, default `src/mastra` |
| `--debug` | dev, build, migrate | Verbose internals, default false |
| `--env` | dev, start, studio, migrate | Custom env file; default includes `.env.development`, `.env.local`, `.env` |
| `--root` | dev, build, lint, migrate | Root folder, default `process.cwd()` |
| `--tools` | dev, build, lint | Comma separated tool paths, default `src/mastra/tools` |
| `--version`, `--help` | global | |

## 2.2 Local development and self hosting commands

Project rule (AGENTS.md): run these through the `package.json` scripts (`npm run dev`, `npm run build`), not `mastra dev` / `mastra build` directly. Pass extra flags after `--`.

**`mastra dev`**: server with Studio and REST at `http://localhost:4111` (Swagger at `/swagger-ui`). Flags: `--https`, `--inspect[=host:port]`, `--inspect-brk[=host:port]` (mutually exclusive), `--custom-args` (e.g. `--require=newrelic`), `--request-context-presets ./presets.json` (object of name to context object). Env: `MASTRA_SKIP_PEERDEP_CHECK=1`, `MASTRA_DEV_NO_CACHE=1`, `MASTRA_CONCURRENCY=4`, `OPENAI_BASE_URL` / `ANTHROPIC_BASE_URL` for proxies.

**`mastra factory dev`**: same runtime and flags as `mastra dev` for Agent Builder; shares the dev lock (cannot run both).

**`mastra build`**: bundles to a production Hono server in `.mastra/output` (Rollup, tree shaken, source maps). Flags: common, `--studio` (bundle Studio UI). Env: `MASTRA_SKIP_PEERDEP_CHECK`, `MASTRA_CONCURRENCY`. Serverless targets need the right deployer.

**`mastra start`**: serves the built output. Requires `mastra build` first. Flags: common (`--env`), `--dir` (default `.mastra/output`), `--custom-args`.

**`mastra studio`**: Studio as a static server. Flags: `--port` (3000), `--server-host` (localhost), `--server-port` (4111), `--server-protocol` (http), `--server-api-prefix` (`/api`), `--request-context-presets`, `--env`. Reads `.env` and `.env.production` in cwd.

**`mastra worker build`**: worker bundle, same output as build. Flags: `--dir` (`src/mastra`), `--root`, `--tools`, `--output-dir` (`.mastra/output`), `--debug`.

**`mastra worker start [name]`**: `name` sets `MASTRA_WORKERS` (e.g. `orchestration`, `scheduler`). Flags: `--dir` (`.mastra/output`), `--env` (default `.env.production`, fallback `.env`).

**`mastra experiment build`**: standalone NDJSON stdin/stdout experiment worker in `.mastra/experiment-worker` with `experiment-worker-manifest.json`. Flags: `--dir`, `--root`, `--output-dir`, `--debug`. Exit codes: 0 completed, 10 item errors, 20 fatal, 21 retryable, 30 cancelled, 31 timed out, 70 protocol failure. Frames over 1 MiB rejected; non empty network allowlists and secret refs rejected in protocol v1.

**`mastra lint`**: validate project. Flags: `--preflight` (bundle checks against `.mastra/output`, builds first), `--skip-build`, `--env-file <file>` (preflight only), `--strict`, `--json`, `--debug`, common flags.

**`mastra migrate`**: storage schema migrations: duplicate spans `(traceId, spanId)` dedupe plus unique constraint; ClickHouse legacy `mastra_ai_spans` to vNext `mastra_span_events` (batched). Common flags.

**`mastra scorers add [id]`**, **`mastra scorers list`**: scorer templates (e.g. `answer-relevancy`).

## 2.3 Project scaffolding

**`mastra create`** (`npx mastra@latest create`): same flow as `create-mastra`. Name plus `--llm` skips prompts; `--template [template]`, `--empty`, `--no-skills`, `--no-git`. Skill notes: `npm create mastra@latest my-project --empty`; `--llm`/`-l` and `--llm-api-key` apply only to the default starter.

**`mastra init`**: add Mastra to an existing project. Flags: `--default` (files in `src` using OpenAI, with examples), `--dir` (default `src`), `--components` (`agents,tools,workflows,scorers`; default agents, tools, workflows), `--llm` (`openai|anthropic|groq|google|cerebras|mistral`), `--llm-api-key` (written to `.env`), `--example` / `--no-example`, `--mcp` (`cursor|cursor-global|windsurf|vscode`), `--observability` / `--no-observability`, `--observability-project <name>`.

Manual setup essentials (skill): `npm install -D typescript @types/node mastra@latest`, `npm install @mastra/core@latest zod@^4`, scripts `"dev": "mastra dev"`, `"build": "mastra build"`, tsconfig `"module": "ES2022"`, `"moduleResolution": "bundler"`, `"target": "ES2022"`; `"type": "module"` in package.json if import errors. Node 20+.

## 2.4 `mastra api` (JSON client for any Mastra server)

```bash
mastra api agent list
mastra api agent run weather-agent '{"messages":"What is the weather in London?"}'
mastra api tool execute get-weather '{"location":"San Francisco"}'
mastra api --url http://localhost:4111 trace list '{"page":0,"perPage":20}'
```

- Output: success `{ "data": ... }` (lists add `page`) to stdout; errors `{ "error": { code, message, details } }` to stderr; exit 0 on HTTP success even if a tool returns an `error` field, 1 on failure. Error codes: `INVALID_JSON`, `MISSING_INPUT`, `MISSING_ARGUMENT`, `HTTP_ERROR`, `REQUEST_TIMEOUT`, `SERVER_UNREACHABLE`.
- Input: exactly one inline JSON argument (no files, no stdin); the CLI splits query vs body by route schema.
- Flags: `--url <url>`, `--server-api-prefix <prefix>` (or `MASTRA_API_PREFIX`), `--header "Key: Value"` (repeatable; sent to any target), `--timeout <ms>` (30000; workflow start/resume 120000), `--pretty`, `--schema` (leaf commands only), `--verbose` (trace list/get), `--help`.
- Runtime command target order: `--url`, then `http://localhost:4111`, then `.mastra-project.json`. Auto Platform auth only for project resolved or recognized Mastra hosted URLs; never for localhost or arbitrary `--url`.
- Observability commands (`trace`, `span`, `log`, `score`, `metric`) default to `https://observability.mastra.ai` (EU: pass `--url https://observability.eu.mastra.ai`). `learning` targets `https://output.signals.mastra.ai`. Credential order: `--header`, `MASTRA_PLATFORM_ACCESS_TOKEN` + `MASTRA_PROJECT_ID`, `.mastra-project.json`, CLI login.
- Route debugging: `curl -fsS "$MASTRA_URL/api/system/api-schema" | jq '.routes[]'`.

Command groups and leaves:

| Group | Leaves |
| --- | --- |
| agent | `list [input]`, `get <agentId>`, `run <agentId> <input>` |
| workflow | `list`, `get <id>`, `run start <id> <input>`, `run list <id> [input]`, `run get <id> <runId>`, `run resume <id> <runId> <input>` (suspended only), `run cancel <id> <runId>` |
| tool | `list`, `get <toolId>`, `execute <toolId> <input>` (raw input wrapped as `data`) |
| mcp | `list`, `get <id>`, `tool list <serverId>`, `tool get <serverId> <toolId>`, `tool execute <serverId> <toolId> <input>` |
| thread | `list`, `get <threadId>`, `create <input>`, `update <threadId> <input>`, `delete <threadId> <input>`, `messages <threadId> [input]` |
| memory | `search <input>`, `current get <input>`, `current update <input>` (working memory must be enabled), `status <input>` |
| trace | `list [input]` (light root spans), `get <traceId>` (light timeline), `span <traceId> <spanId>` (full span), `query <input>`, `aggregate <input>` |
| span | `query <input>`, `aggregate <input>` |
| log | `list [input]` |
| metric | `aggregate`, `breakdown`, `timeseries`, `percentiles`, `names`, `label-keys`, `label-values` |
| score | `create`, `list`, `get`, `aggregate`, `breakdown`, `timeseries`, `percentiles`, `delete` |
| feedback | `create`, `list`, `get`, `replace`, `review-status`, `aggregate`, `breakdown`, `timeseries`, `percentiles`, `delete` |
| dataset | `list`, `get <id>`, `create <input>`, `items <id> [input]` |
| experiment | `list <datasetId>`, `get <datasetId> <experimentId>`, `run <datasetId> <input>`, `results <datasetId> <experimentId>` |
| learning (Trace Intelligence beta) | `entities`, `snapshots`, `flow`, `paths`, `theme list/get/examples/history`, `noise get/examples` |
| factory | `project list`, `work-item transition ...` (root level `/web/factory/...` paths) |

Trace query and aggregate (only completed traces/spans; `timeRange` required, `from` inclusive, `to` exclusive):

```bash
mastra api --url http://localhost:4111 trace query '{"timeRange":{"from":"2026-08-01T00:00:00.000Z","to":"2026-08-08T00:00:00.000Z"},"where":{"spans":{"some":{"op":"and","args":[{"op":"eq","left":{"path":"spanType"},"right":{"literal":"tool_call"}},{"op":"exists","path":"error"}]}}},"page":{"limit":25}}'
mastra api --url http://localhost:4111 trace aggregate '{"timeRange":{...},"groupBy":["entityName"],"measures":["count","errorRate","duration.p95","cost.sum"],"orderBy":{"field":"errorRate","direction":"desc"},"limit":10}'
mastra api --url http://localhost:4111 span query '{"timeRange":{...},"where":{"op":"eq","left":{"path":"status"},"right":{"literal":"error"}}}'
```

- Pagination: keyset by default; pass `data.page.next` unchanged as `page.after` with the identical query (mismatch 409, malformed 400). Trace query also supports numbered `pagination` and `mode: "delta"` with `after`/`limit`. Span query: keyset only. Aggregates are not paginated; check `truncated`.
- Aggregate `orderBy` is one object; query `orderBy` is a one item array. `interval`: `1m|5m|15m|1h|1d`. Empty buckets omitted. Tokens and cost stay on the recording span (not rolled up in span aggregate).
- Errors: 501 unsupported store, 422 `TRACE_QUERY_INVALID` or unsupported context fields, 503 `TRACE_QUERY_RESOURCE_LIMIT`, 504 `TRACE_QUERY_EXECUTION_TIMEOUT` (narrow the range).
- Check `getObservabilityCapabilities()`: `traceQuery`, `spanQuery`, `traceAggregate`, `spanAggregate`, `spanQueryContextFields`, `spanQueryModelFields`, `spanQueryOutcomeFields`, `spanAggregateModelDimensions`.

## 2.5 Mastra Platform commands (hosted; listed for completeness)

- `mastra deploy [dir]`: flags `--env` (default `production`, auto picks `.env.<name>`), `--org`, `--project`, `-y/--yes`, `-c/--config` (`.mastra-project.json`), `--env-file`, `--region`, `--skip-build`, `--skip-preflight`, `--debug`. Skill also lists `--workers dedicated|in-process` (not in the CLI reference). Headless: `MASTRA_API_TOKEN`, `MASTRA_ORG_ID`, `MASTRA_PROJECT_ID`.
- `mastra env list|create <name> [-t production|staging|preview] [-r region]|delete <env> [-y]|restart <env>|vars pull [env] [-o file] [-f]|deploys [env]|diagnosis [deploy-id] [--project] [--environment]`, `mastra env db list|create [env] --kind turso|neon|postgres [--name] [--region] [--shared] [--no-wait]|show <db> [--show-secrets]|delete <db> [-y]` (most accept `--json`).
- Superseded but working: `mastra studio deploy` (+ `list`, `status <id> [-w]`, `logs <id> [-f] [--tail]`, `suggestions [id]`), `mastra studio projects [create]`, `mastra server deploy [dir]` (+ `suggestions`), `mastra server pause|restart [--org --project -c]`, `mastra server env list|set <k> <v>|unset <k>|import <file>|pull [file] [--project]`.
- `mastra auth login|logout|whoami|orgs [switch]|tokens [create <name> [--permission databases:write]] [revoke <id>]`. Credentials stored in `~/.mastra/credentials.json`.
- `mastra connect list|add <provider>|remove <provider> [--all] [--connection <id>]` (`--project`, `--yes`).
- `mastra traces import langfuse [--target-project] [--since] [--until] [--dry-run] [--resume <id>] [-y]`: 30 day window max; state in `~/.mastra/imports/traces/<project>/<import>/`; 5 GiB prepared limit; 4 MiB per trace upload. Imports only into Mastra Platform.

## 2.6 CLI and server telemetry (relevant to self hosting)

- By default Mastra collects CLI telemetry (OS, versions) and server events `mastra_feature_usage`, `mastra_model_token_usage`, `mastra_model_token_usage_v2` (token counts per provider/model every 15 min and at shutdown, no prompt content) from servers run with `mastra dev`, `mastra start`, or a build output, when observability is configured. Events include `project_id` (hashed path) and `project_id2` (unhashed `mp_<uuid>` if `MASTRA_PROJECT_ID` is a UUID, else hashed git origin). Not anonymous.
- Studio UI collects browser analytics.
- Opt out of all of it: `MASTRA_TELEMETRY_DISABLED=1` (also stops git remote lookup; injected into the served Studio page).

---

# Part 3: Self hosted observability (keep all telemetry on your infra)

1. **Store in your own database.** Use `MastraStorageExporter` with a composite store routing the `observability` domain to ClickHouse (high volume) or PostgresStoreVNext; DuckDB for local dev. LibSQL keeps traces but gives no metrics or advanced trace filters.

```ts
new Mastra({
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: appStore,                                          // e.g. Postgres/LibSQL for memory, workflows
    domains: { observability: await analyticsStore.getStore('observability') }, // ClickHouse or PostgresStoreVNext
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'agents-prod',
        sampling: { type: 'ratio', probability: 0.2 },
        excludeSpanTypes: [SpanType.MODEL_CHUNK],
        exporters: [new MastraStorageExporter()],                 // no MastraPlatformExporter
        logging: { enabled: true, level: 'info' },
      },
    },
    sensitiveDataFilter: { sensitiveFields: [/* defaults you keep */ 'password', 'token', 'secret', 'key', 'apikey', 'authorization', 'authtoken'], redactionStyle: 'indexed' },
  }),
})
```

2. **Do not ship to Mastra Platform.** Omit `MastraPlatformExporter` (and deprecated `CloudExporter`). If a shared config includes it, it is a no-op without `MASTRA_PLATFORM_ACCESS_TOKEN`; set `resolveFromEnv: false` so a stray `.env` cannot redirect telemetry.
3. **Your own OTLP pipeline.** `OtelExporter` with `provider.custom` pointed at your collector (`http/protobuf`, `http/json`, or `grpc`), or `OtelBridge` with your own `NodeSDK` exporters. Self hostable backends documented: SigNoz (`SIGNOZ_ENDPOINT`), Latitude, MLflow, Arize Phoenix (Docker, `PHOENIX_COLLECTOR_ENDPOINT`), Arthur Engine (Docker Compose), Langfuse (`LANGFUSE_BASE_URL`), LangSmith (`LANGSMITH_BASE_URL`), PostHog (`host`), Datadog Agent OTLP on `localhost:4317`.
4. **Disable phone home.** `MASTRA_TELEMETRY_DISABLED=1` for CLI, server and Studio analytics. For no outbound pricing fetches: `MASTRA_AUTO_REFRESH_PRICING=false` or `MASTRA_OFFLINE=true` (bundled models.dev snapshot is used).
5. **Serve and inspect yourself.** `mastra build` then `mastra start` (or `mastra build --studio`); point a standalone Studio at it with `mastra studio --server-host <host> --server-port <port> --server-protocol https`. Query with `MastraClient({ baseUrl })`, HTTP `/api/observability/*`, or `mastra api --url https://your-server ...` (ALWAYS pass `--url` for trace/span/log/score/metric, which otherwise default to the hosted Platform endpoint).
6. **Retention and deletion.** ClickHouse deletes are lightweight (hide only); configure observability retention TTLs for physical purge; OSS has no background reconciler (retry `batchDeleteTraces` / `deleteFeedback` on failure).
7. **Serverless.** `await mastra.observability.flush()` before the runtime freezes; use external storage, not local files.
8. **Lock down routes.** Analytics and feedback routes check `observability:read|write|delete` when runtime authorization is enabled.

---

# Part 4: Gotchas and deprecations

**Deprecations**
- `DefaultExporter` (deprecated in `@mastra/observability@1.12.0`): use `MastraStorageExporter`. Old name `mastra-default-observability-exporter` kept; `DefaultExporter` stays disabled on Platform even with `retainStorageExporterOnPlatform`.
- `CloudExporter` (deprecated 1.12.0): use `MastraPlatformExporter`. Reads `MASTRA_CLOUD_ACCESS_TOKEN`, not `MASTRA_PLATFORM_OBSERVABILITY_ENDPOINT`; keeps `CLOUD_EXPORTER_*` IDs.
- `SpanType.SKILL_RESOLUTION`: no longer emitted; use `SKILL_ACTION` with `operation: 'resolve'`.
- `ObservabilityExporter.addScoreToTrace`: implement `onScoreEvent`.
- Score `source` (use `scoreSource`) and top level `experimentId` (use `correlationContext.experimentId`); metric filter `source` (use `executionSource`); feedback `source` (use `feedbackSource`), `userId` as author (use `feedbackUserId`), `experimentId` input.
- Custom loggers without `__attachObservability()` use a deprecated dual write fallback.
- `mastra studio deploy` and `mastra server deploy`: superseded by `mastra deploy`.
- `mastra traces import --from/--to`: hidden deprecated aliases of `--since/--until`.

**Behavior traps**
- `logging.level` default is contradictory in the docs: configuration reference says `'debug'`, logging page table says `'warn'`. Set it explicitly.
- `sensitiveFields` replaces the default list entirely, and matching is exact after normalization (`authToken`, `accessToken`, `sessionToken` are NOT redacted by default).
- The registry `sensitiveDataFilter` does not touch pre-instantiated instances.
- `hideInput`/`hideOutput` are export time only; data is still in memory during execution.
- Span processors must return the same span instance; returning `{ ...span }` drops the span with an error.
- `spanFilter` throwing keeps the span. `excludeSpanTypes` on `WORKFLOW_RUN` makes step `entityName` unreliable.
- `requestContextKeys` only extracted on child spans when you pass `requestContext` to `createChildSpan`.
- Tags apply to root spans only. `rootSpanName` does not rename OTEL or Langfuse traces (use `metadata.traceName` for Langfuse).
- `insert-only` strategy (ClickHouse): traces appear only after the root span ends; `status: 'running'` filters return nothing. Use PostgresStoreVNext (`event-sourced`) to see in progress traces.
- `realtime` strategy is for single process dev; with durable agents or Inngest/Temporal/evented workflows it falls back to `batch-with-updates` with a warning.
- Batches are dropped after `maxRetries`; buffered events are lost if the process exits without `flush()`/`shutdown()`. A frozen serverless worker may drop pending ends silently.
- Metrics need `MastraStorageExporter` (or Platform) plus an analytics store; sampling `never`/0 kills metrics; LibSQL/MSSQL/MongoDB have no metrics. Always bound metric queries by time (partition pruning).
- `getStore('observability')` can exist while metric/feedback methods throw `*_NOT_IMPLEMENTED`; many delete/get APIs only work on ClickHouse vNext, PostgreSQL vNext, DuckDB, in-memory.
- `MASTRA_DEPLOYMENT_ID` set (Platform) disables `MastraStorageExporter` unless `retainStorageExporterOnPlatform: true` on the config; local libSQL, DuckDB, in-memory remain blocked regardless.
- `MastraPlatformExporter` without token: silent no-op apart from one warning. Quota 402 pauses all signals.
- OTEL: wrong protocol package errors; missing OTLP logs package silently disables logs; gRPC needs explicit imports and `bundler.externals: ['@grpc/grpc-js']`; `OtelBridge` needs a globally registered tracer provider and context manager or Mastra roots start new traces; call `sdk.shutdown()` after flush in short lived processes.
- `OtelBridge` and `DatadogBridge` are experimental. Never combine `DatadogBridge` with `DatadogExporter` (double writes). `dd-trace` must be initialized before all imports. Datadog `flush()` waits `flushGraceMs` (2 s) per call.
- Sentry: to disable, omit `tracesSampleRate` rather than set `0`.
- Langfuse exports only provider reported USD cost, never estimates. `LangfuseExporter.client` is undefined without credentials.
- Confident AI exporter sends only on `shutdown()`; Laminar prefers `@lmnr-ai/lmnr` over `@mastra/laminar`.
- `mastra api` observability commands target the HOSTED Platform by default; self hosted users must pass `--url`. `--schema` is unavailable against Platform for `trace query`.
- `mastra start` doc still claims "OTEL Tracing is enabled by default"; tracing actually depends on your `observability` config (the rest of the docs configure it explicitly). Treat that line as stale.
- `mastra dev` runs with `NODE_ENV=production` internally but tags `environment: development`.
- `mastra dev` and `mastra factory dev` cannot run concurrently. `mastra auth orgs switch` fails when `MASTRA_API_TOKEN`/`MASTRA_ORG_ID` are set.
- Platform deploy preflight blocks `file:./mastra.db`; guard with an env var (e.g. `process.env.TURSO_DATABASE_URL ?? 'file:./mastra.db'`).
- CLI telemetry is on by default and server usage events are not anonymous; set `MASTRA_TELEMETRY_DISABLED=1` in every environment you control.
- Mastra requires ESM (`"module": "ES2022"`, `"moduleResolution": "bundler"`); CommonJS fails. Model strings must be `provider/model`.
