# 04 · Memory, Storage, RAG, Datasets, Evals (verified reference)

Installed versions this reference was verified against: `@mastra/core@1.85.0`, `@mastra/memory@1.41.2`, `@mastra/libsql@1.31.1`, `@mastra/duckdb@1.19.1`. Every claim below comes from the bundled docs listed here. Where docs disagree, the conflict is called out in [Gotchas and deprecations](#gotchas-and-deprecations).

Not installed in this project (docs reference them, add before use): `@mastra/pg`, `@mastra/mongodb`, `@mastra/rag`, `@mastra/evals`, `@mastra/fastembed`, `@mastra/clickhouse`, `@mastra/redis`, `@mastra/upstash`, `@mastra/dynamodb`, `@mastra/oracledb`, `@mastra/dsql`, `@mastra/elasticsearch`, `@mastra/valkey`.

## Files read (143 total)

**A. `@mastra/core/dist/docs/references/` (67 files, all read in full)**

- docs-memory (7): docs-memory-overview, docs-memory-message-history, docs-memory-multi-user-threads, docs-memory-observational-memory, docs-memory-working-memory, docs-memory-semantic-recall, docs-memory-memory-processors
- reference-memory (5): reference-memory-memory-class, reference-memory-observational-memory, reference-memory-serialized-memory-config, reference-memory-settled, reference-memory-deleteMessages
- docs-storage (1): docs-storage
- reference-storage (3): reference-storage-overview, reference-storage-composite, reference-storage-retention
- reference-rag (7): reference-rag-overview, reference-rag-chunking-and-embedding, reference-rag-embeddings, reference-rag-retrieval, reference-rag-vector-databases, reference-rag-database-config, reference-rag-graph-rag-guide
- reference-datasets (30): addItem, addItems, compareExperiments, create, createExperiment, dataset, datasets-manager, delete, deleteExperiment, deleteItem, deleteItems, finalizeExperiment, get, getDetails, getExperiment, getItem, getItemHistory, list, listExperimentResults, listExperiments, listItems, listVersions, purgeItem, runExperimentItem, startExperiment, startExperimentAsync, submitExperimentResult, update, updateExperiment, updateItem
- docs-evals (8): docs-evals-overview, docs-evals-custom-scorers, docs-evals-datasets, docs-evals-experiments, docs-evals-gates-and-verdicts, docs-evals-multi-turn, docs-evals-running-in-ci, docs-evals-evals-with-memory
- reference-evals (6): reference-evals-create-scorer, reference-evals-create-classifier-scorer, reference-evals-filter-run, reference-evals-mastra-scorer, reference-evals-not-scorable, reference-evals-run-evals

**B. `@mastra/memory/dist/docs/` (47 files)**

- Read in full (unique to this package): SKILL.md, assets/SOURCE_MAP.json (export list), reference-memory-createThread, reference-memory-getThreadById, reference-memory-listThreads, reference-memory-updateThreadResourceId, reference-memory-cloneThread, reference-memory-copyThread, reference-memory-clone-utilities, reference-memory-summarizeThread, reference-memory-summarizeConversation, integrations-databases-postgresql, integrations-databases-mongodb, integrations-databases-dynamodb, integrations-databases-libsql, integrations-databases-redis, integrations-databases-upstash, integrations-databases-valkey, integrations-databases-elasticsearch, integrations-databases-oracledb, integrations-databases-aurora-dsql
- Byte-identical to core pages, not reread: docs-memory-overview, docs-storage, docs-evals-evals-with-memory, reference-memory-memory-class, reference-memory-observational-memory, reference-memory-settled, docs-subagents, docs-harness-goals, integrations-channels-github, reference-core-getMemory, reference-core-listMemory, reference-file-based-agents-memory (the last five were read once from this package)
- Differ from core only cosmetically (diffed line by line; read core version): docs-memory-memory-processors, docs-memory-message-history, docs-memory-multi-user-threads, docs-memory-semantic-recall, docs-memory-working-memory, docs-guides-context-engineering, reference-processors-token-limiter-processor, docs-signals-overview, integrations-channels-ring, docs-agents-networks, docs-agents-human-in-the-loop
- Differ substantively (noted in Gotchas): docs-memory-observational-memory (OM adapter list omits `@mastra/mssql`), docs-knowledge-overview (older alpha warning), docs-harness-background-tasks (core adds a durable-agent suspend section)
- Off-topic pages skimmed for memory and storage requirements only: docs-agents-human-in-the-loop, docs-agents-networks, docs-harness-background-tasks, docs-harness-goals, docs-subagents, integrations-channels-github, integrations-channels-ring

**C. `@mastra/libsql/dist/docs/` (25 files)**

- Read in full (unique or new): SKILL.md, assets/SOURCE_MAP.json (export list), integrations-vectors-libsql, reference-file-based-agents-storage, reference-ai-sdk-overview, docs-knowledge-overview, docs-knowledge-load-your-content, docs-knowledge-search, reference-core-mastra-class (storage, vectors, memory, scorers options), docs-workflows-snapshots (storage portions), docs-studio-editor (storage portions)
- Identical to core or memory package copies, not reread: integrations-databases-libsql, integrations-databases-dynamodb (header casing only), docs-memory-overview, docs-memory-message-history, docs-memory-multi-user-threads, docs-memory-observational-memory, docs-signals-overview, docs-agents-human-in-the-loop, docs-agents-networks, integrations-channels-ring, reference-core-getMemory, reference-core-listMemory, reference-file-based-agents-memory, reference-memory-memory-class

**D. `@mastra/duckdb/dist/docs/` (4 files, all read):** SKILL.md, assets/SOURCE_MAP.json, integrations-databases-duckdb, integrations-vectors-duckdb

---

## Contents

1. [Import map](#import-map)
2. [Memory: mental model](#memory-mental-model)
3. [Threads and resources](#threads-and-resources)
4. [Message history](#message-history)
5. [Working memory](#working-memory)
6. [Semantic recall](#semantic-recall)
7. [Observational Memory](#observational-memory)
8. [Memory processors, guardrails, aborts](#memory-processors-guardrails-aborts)
9. [Memory API surface](#memory-api-surface)
10. [Storage: domains, adapters, init](#storage-domains-adapters-init)
11. [Composite storage](#composite-storage)
12. [Retention and pruning](#retention-and-pruning)
13. [Vectors and RAG](#vectors-and-rag)
14. [Datasets](#datasets)
15. [Experiments](#experiments)
16. [Evals and scorers](#evals-and-scorers)
17. [Choosing storage for self-hosting](#choosing-storage-for-self-hosting)
18. [Gotchas and deprecations](#gotchas-and-deprecations)

---

## Import map

| Symbol | Import path |
| --- | --- |
| `Mastra` | `@mastra/core` (also `@mastra/core/mastra`) |
| `Agent`, `TripWire`, type `MastraDBMessage` | `@mastra/core/agent` |
| type `MastraDBMessage` (also) | `@mastra/core/memory` |
| `Memory`, `Extractor`, `ModelByInputTokens`, `resolveAutoModelId`, `summarizeConversation`, `WorkingMemoryExtractor` | `@mastra/memory` |
| `ObservationalMemory`, `ObservationalMemoryProcessor`, types `DataOmObservationEndPart`, `DataOmBufferingEndPart` | `@mastra/memory/processors` |
| `skillResultRedactor` | `@mastra/memory/hooks` |
| `MessageHistory`, `TokenLimiter`, `TokenLimiterProcessor`, `StreamErrorRetryProcessor`, type `Processor` | `@mastra/core/processors` |
| `MastraCompositeStore`, type `RetentionConfig` | `@mastra/core/storage` |
| `LibSQLStore`, `LibSQLVector`, `LIBSQL_PROMPT`, domain classes `MemoryLibSQL`, `WorkflowsLibSQL`, `ScoresLibSQL`, `DatasetsLibSQL`, `ExperimentsLibSQL`, `ObservabilityLibSQL`, ... | `@mastra/libsql` |
| `DuckDBStore`, `DuckDBVector`, `ObservabilityStorageDuckDB`, `DuckDBConnection` | `@mastra/duckdb` |
| `PostgresStore`, `PostgresStoreVNext`, `PgVector`, `MemoryPG`, `WorkflowsPG`, `ScoresPG`, `PGVECTOR_PROMPT` | `@mastra/pg` |
| `MongoDBStore`, `MongoDBVector`, `MemoryStorageMongoDB`, `WorkflowsStorageMongoDB`, `MONGODB_PROMPT` | `@mastra/mongodb` |
| `ObservabilityStorageClickhouseVNext`, `ObservabilityStorageClickhouse` (legacy), `ClickhouseStore` | `@mastra/clickhouse` |
| `ModelRouterEmbeddingModel` | `@mastra/core/llm` |
| `embedV1`, `embedV2`, `embedV3`, `embedV4` | `@mastra/core/vector` |
| `embed`, `embedMany` | `ai` |
| `MDocument`, `createVectorQueryTool`, `createGraphRAGTool`, `rerankWithScorer`, `MastraAgentRelevanceScorer` | `@mastra/rag` |
| `fastembed` | `@mastra/fastembed` |
| `RequestContext` | `@mastra/core/request-context` |
| `createScorer`, `runEvals`, `filterRun`, `notScorable`, `ScorerRunError`, `createClassifierScorer` | `@mastra/core/evals` |
| `checks` | `@mastra/evals/checks` |
| `createAnswerRelevancyScorer`, `createToxicityScorer`, `createMultiTurnJudgeScorer`, `createTrajectoryAccuracyScorerCode` | `@mastra/evals/scorers/prebuilt` |
| `extractToolCalls`, `extractAgentResponseMessages`, `getUserMessageFromRunInput`, `getAssistantMessageFromRunOutput` | `@mastra/evals/scorers/utils` |
| `createDatasetSnapshot`, `parseDatasetSnapshot`, type `ExperimentEvent` | `@mastra/core/datasets` |
| `Knowledge`, `knowledgeMemoryScopes` (alpha) | `@mastra/core/knowledge` |

Datasets have no import: use `mastra.datasets` on a `Mastra` instance that has storage.

---

## Memory: mental model

Memory layers on an agent (all stored through a storage adapter):

| Layer | Default | Enable with | Scope default |
| --- | --- | --- | --- |
| Message history | on, 10 messages | `options.lastMessages` or `options.messageHistory` | thread |
| Working memory | off | `options.workingMemory: { enabled: true }` | resource |
| Semantic recall | off | `options.semanticRecall: true` + `vector` + `embedder` | resource |
| Observational Memory (OM, recommended for long threads) | off | `options.observationalMemory: true` | thread |

What the model sees (from docs-memory-overview):

- Working memory: a system message (template plus data), or a state signal with `useStateSignals`.
- Semantic recall: same-thread hits interleave with history by timestamp; cross-thread hits go into a system message.
- Message history: last N messages chronologically; the new message is always last.
- OM: observations and reflections in a system message; only unobserved messages remain as conversation; a short continuation reminder at the start of conversation messages.
- `context` array on a call (`agent.generate(msg, { context: [...] })`): appears for that request only, never saved.

Memory requires storage. Configure it on `Mastra` (shared) or on `Memory` (overrides for that agent's memory only). If neither exists, accessing `memory.storage` throws `Memory requires a storage provider to function`.

Minimal setup:

```typescript
// src/mastra/index.ts
import { Mastra } from '@mastra/core'
import { LibSQLStore } from '@mastra/libsql'

export const mastra = new Mastra({
  storage: new LibSQLStore({ id: 'mastra-storage', url: 'file:./mastra.db' }),
})
```

```typescript
import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'

export const memoryAgent = new Agent({
  id: 'memory-agent',
  name: 'Memory Agent',
  instructions: 'You are a helpful assistant.',
  model: 'openai/gpt-6-luna',
  memory: new Memory({ options: { lastMessages: 20 } }),
})
```

Per-request memory selection: `memory` can be a function `({ requestContext }) => Memory`.

File-based agents: `memory.ts` next to `config.ts` default-exports a `Memory`; `config.memory` wins over `memory.ts`; no memory if neither. Project storage: `src/mastra/storage.ts` default-exports a store; code-registered storage wins over `storage.ts`.

Registry: `new Mastra({ memory: { conversationMemory } })`, then `mastra.getMemory('conversationMemory')` (throws if missing) and `mastra.listMemory()`.

---

## Threads and resources

- **Thread**: one conversation (sequence of messages).
- **Resource**: the owner of threads (user, org, project, any entity). Each thread has exactly one `resourceId`, which can't change after creation except through `updateThreadResourceId()`.
- Pass both on every call to continue a conversation:

```typescript
await memoryAgent.generate('Remember my favorite color is blue.', {
  memory: { resource: 'user-123', thread: 'conversation-123' },
})

// Thread object form with title and metadata
await memoryAgent.stream('Hello', {
  memory: {
    thread: { id: 'thread-123', title: 'Support conversation', metadata: { category: 'billing' } },
    resource: 'user-456',
  },
})
```

**Scopes alternative.** Pass `scopes: ['org:acme', 'resource:user-123', 'thread:conversation-123']` instead of `memory`. Memory reads `resource:` and `thread:`; other scopes go to tools and processors. Agent option `scopes` can be a list or a function `({ scopes, requestContext }) => string[]`, which must return every `resource:` and `thread:` scope it receives. A conflicting `resource:`/`thread:` value versus `memory.*` throws. Scopes must come from the server (auth middleware or `MASTRA_SCOPES_KEY` request context key), never the client body. Tools, processors and subagents don't receive the `resource:`/`thread:` scopes.

**Multi-agent delegation.** Each delegation gets a fresh `threadId` and resource `{parentResourceId}-{agentName}`, so resource-scoped memory persists across delegations of the same subagent. A subagent without its own `Memory` inherits the supervisor's. Only the delegation prompt and response are saved. `generateTitle` isn't applied to inherited subagent threads.

**Sharing between agents called directly.** Same `resource`, different `thread`: share working memory and semantic embeddings (resource scoped), separate histories. Same `resource` and `thread`: share full history (OM is thread scoped).

**Multi-user threads.** Key `resourceId` on the conversation (e.g. `doc_${docId}`), then send with speaker attributes:

```typescript
const { accepted } = collabAgent.sendMessage(
  { contents: 'Please make the cover page teal.', attributes: { name: 'Alice', role: 'editor' } },
  { resourceId: 'doc_42', threadId: 'doc_42' },
)
const result = await accepted
if (result.action === 'wake') console.log((await result.output.getFullOutput()).text)
// 'deliver' means it joined a running turn; render from the thread stream instead.
```

The model sees `<user name="Alice" role="editor">...</user>`. Attribute names must be valid XML names (else `Invalid signal XML attribute name`). OM labels speakers as `User (name="Alice" role="editor")`. Set attributes server side from the authenticated user.

---

## Message history

**What:** recent messages loaded into context and new messages persisted, via the auto-added `MessageHistory` processor.
**When:** short or medium conversations. For long ones use OM (the sliding `lastMessages` window changes the prompt prefix each turn and breaks provider prompt caching).

Key options (`new Memory({ options })`):

| Option | Notes |
| --- | --- |
| `lastMessages: number \| false` | Default 10. Counts every stored message including tool calls, tool results and signals. `false` disables history entirely (no load, no save). `Number.MAX_SAFE_INTEGER` for all. |
| `messageHistory: { maxTokens, atMaxRemoveTokens? }` | Token budget for the whole prompt. Trims oldest remembered messages to `maxTokens - atMaxRemoveTokens` (default 25% of maxTokens). Never trims system messages, context, current input or responses. Linked tool call/result removed together. Persists a per-thread boundary; rows stay in storage. Without `lastMessages`, the 10 cap is not applied. `maxTokens: 0` disables history. Preferred over `lastMessages`. |
| `readOnly: boolean` | Load but don't save; working memory read only (no update tool). |
| `retainFullInput: boolean` | Process client-supplied input exactly as sent (disables `MemoryInputFilter` trimming). Every unstored input message gets saved, including few-shot examples. |
| `generateTitle: boolean \| { model?, instructions?, minMessages?, emitEvent? }` | Async title generation. `emitEvent: true` (stream only) emits transient `data-thread-title` chunk before `finish` and delays finish on that turn. |

```typescript
import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'

export const agent = new Agent({
  id: 'test-agent',
  model: 'openai/gpt-6.1-sol',
  memory: new Memory({
    options: {
      messageHistory: { maxTokens: 8_000, atMaxRemoveTokens: 2_000 },
      generateTitle: { model: 'openai/gpt-6-luna', instructions: 'Generate a one-word title.' },
    },
  }),
})
```

Client apps: send only the new message; Mastra loads history and dedupes echoed history by message ID.

---

## Working memory

**What:** a persistent scratchpad (Markdown template or JSON schema) the agent updates via the `updateWorkingMemory` tool.
**When:** stable user/task facts that should always be in context (name, preferences, goals).

| Option (`options.workingMemory`) | Notes |
| --- | --- |
| `enabled` | Required true. |
| `scope: 'resource' \| 'thread'` | Default `'resource'` (shared across a user's threads). Scopes are fully separate. |
| `template` | Markdown. Replace semantics: agent writes the whole block each update. |
| `schema` | Zod/Valibot/ArkType/JSON Schema. Merge semantics: objects deep merged, `null` deletes a field, arrays replaced. Can't combine with `template`. |
| `useStateSignals` | Experimental. Delivers as state signal (`stateId: 'working-memory'`); tool renamed `setWorkingMemory`. Not with template `version: 'vnext'`. |
| `agentManaged` | Defaults to false when OM `observation.manageWorkingMemory` is on. |

Resource-scoped working memory needs an adapter with `mastra_resources`: libSQL, PostgreSQL, OracleDB, Upstash, MongoDB.

```typescript
import { z } from 'zod'
import { Memory } from '@mastra/memory'

const memory = new Memory({
  options: {
    workingMemory: {
      enabled: true,
      scope: 'resource',
      schema: z.object({
        name: z.string().optional(),
        timezone: z.string().optional(),
        preferences: z.object({ communicationStyle: z.string().optional() }).optional(),
      }),
    },
  },
})
// Call with resource set:
// agent.generate('Hello', { memory: { thread: 'conv-1', resource: 'user-1' } })
```

Programmatic writes:

- `memory.createThread({ threadId, resourceId, metadata: { workingMemory: '...' } })` seeds it.
- `memory.updateThread({ id, title, metadata: { ...thread.metadata, workingMemory } })`.
- `memory.updateWorkingMemory({ threadId, resourceId, workingMemory })` (resourceId required for resource scope).
- `memory.mergeWorkingMemory({ threadId, resourceId, workingMemory: {...} })`: schema based plus resource scoped plus atomic adapter only (currently `@mastra/pg`, row-locked transaction). Check `await memory.supportsAtomicWorkingMemoryMerge()` first. Other adapters merge in app memory, serialized only within one process.
- Per call read only: `memory: { thread, resource, options: { readOnly: true } }`.

---

## Semantic recall

**What:** built-in RAG over past messages. New messages are embedded after the response; each new input queries the vector store.
**When:** details from long threads or a user's other threads that fell out of history. Skip it for latency sensitive apps (realtime voice).

Requires `vector` and `embedder` on `Memory`, unless the vector store embeds server side (`vector.isSelfEmbedding`, e.g. MongoDB `autoEmbed`). Missing both raises an error naming both options.

| Option (`options.semanticRecall`) | Default / notes |
| --- | --- |
| `true` or object | Off by default. |
| `topK` | 4 |
| `messageRange` | `{ before: 1, after: 1 }`; number or `{ before, after }` |
| `scope` | `'resource'` default per overview; `'resource'` supported by LibSQL, OracleDB, PostgreSQL, MongoDB, Upstash |
| `filter` | Thread metadata filter: `$and $or $eq $ne $gt $gte $lt $lte $in $nin`. Metadata is captured on embeddings at save time. |
| `maxChunkChars` | Default 16,384 chars per chunk; derived from embedder input limit if declared. Constructor only (per request options can't change it). |
| `indexConfig` | PgVector: `{ type: 'hnsw', metric: 'dotproduct', hnsw: { m: 16, efConstruction: 64 } }` |

Constructor extras: `embeddingDimension` (skip probe call; mismatch throws `MASTRA_MEMORY_EMBEDDING_DIMENSION_MISMATCH`), `embedder` as string `'openai/text-embedding-3-small'` or `new ModelRouterEmbeddingModel(...)`, `vector: false` to disable vectors.

```typescript
import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { LibSQLStore, LibSQLVector } from '@mastra/libsql'
import { ModelRouterEmbeddingModel } from '@mastra/core/llm'

export const supportAgent = new Agent({
  id: 'support-agent',
  name: 'SupportAgent',
  instructions: 'You are a helpful support agent.',
  model: 'openai/gpt-6.1-sol',
  memory: new Memory({
    storage: new LibSQLStore({ id: 'agent-storage', url: 'file:./local.db' }),
    vector: new LibSQLVector({ id: 'agent-vector', url: 'file:./local.db' }),
    embedder: new ModelRouterEmbeddingModel('openai/text-embedding-3-small'),
    embeddingDimension: 1536,
    options: {
      semanticRecall: { topK: 3, messageRange: 2, scope: 'resource' },
    },
  }),
})
```

Manual query: `memory.recall({ threadId, vectorSearchString: '...', threadConfig: { semanticRecall: true } })`.

Embedders: model router supports OpenAI (`text-embedding-3-small`, `-3-large`, `ada-002`), Google `gemini-embedding-001`, OpenRouter (`new ModelRouterEmbeddingModel({ providerId: 'openrouter', modelId })`). Keys from `OPENAI_API_KEY`, `GOOGLE_API_KEY` (fallback `GOOGLE_GENERATIVE_AI_API_KEY`), `OPENROUTER_API_KEY`. Local: `fastembed` (512 token window, chunking auto sized) or `fastembed.multilingualE5LargePassage` (1024 dims; use one model for both store and recall).

PgVector: semantic recall always filters by thread/resource; only HNSW on pgvector 0.8.0+ uses the index for that. IVFFlat (Mastra default) scans every message in the thread/resource.

---

## Observational Memory

**What:** an Observer agent compresses older messages into dated observations in the background; a Reflector condenses the observation log. Context stays small and prompt-cache friendly (docs cite 97 to 99% cache hit rates).
**When:** any multi-step agent or long-running thread (chat, coding, browser, support). Added in `@mastra/memory@1.1.0`.

**Requirements:** adapter with OM support (`@mastra/libsql`, `@mastra/pg`, `@mastra/mysql`, `@mastra/mongodb`, `@mastra/convex`, `@mastra/oracledb`, `@mastra/mssql`), a thread on every call, `observationalMemory: true`.

```typescript
import { Agent } from '@mastra/core/agent'
import { LibSQLStore } from '@mastra/libsql'
import { Memory } from '@mastra/memory'

const memory = new Memory({
  storage: new LibSQLStore({ id: 'memory-storage', url: 'file:./memory.db' }),
  options: { observationalMemory: true },
})

const agent = new Agent({
  id: 'memory-agent',
  name: 'Memory Agent',
  instructions: 'You are a helpful assistant.',
  model: 'openai/gpt-6-luna',
  memory,
})

await agent.generate('Remember that my favorite color is blue.', {
  memory: { resource: 'user-123', thread: 'conversation-123' },
})
await memory.settled() // before closing storage or exiting
```

**Lifecycle with defaults**

1. History grows to `observation.messageTokens` (30,000). Observer buffers in background every `bufferTokens` (0.2, so about 6,000).
2. At 30,000, buffered observations activate; `bufferActivation: 0.8` keeps about 6,000 tokens of recent messages.
3. If buffering falls behind, at `blockAfter` (1.2, so 36,000) the agent waits for a synchronous observation.
4. Observations reach `reflection.observationTokens` (40,000): Reflector rewrites the log. Background reflection starts at `reflection.bufferActivation` 0.5.
5. Context overflow from the provider: OM activates, observes everything pending, retries once (`observation.observeOnContextOverflow`, default true; keep it on).

Token counts are local `tokenx` estimates; provider counts are often higher.

**Key options** (`options.observationalMemory`)

| Option | Default | Notes |
| --- | --- | --- |
| `model` | `'auto'` | One model for both roles. Can't combine with `observation.model`/`reflection.model` (throws). `'auto'`: `google/gemini-2.5-flash` if Google usable, else low cost model of main provider, else main model. `'default'` is legacy fixed default. |
| `autoModels`, `canUseProvider`, `resolveModel` | | Tune `'auto'` per provider or per tenant credentials. |
| `scope` | `'thread'` | `'resource'` deprecated. |
| `retrieval` | `false` | `true`: `recall` tool browses raw messages and other threads (scope `'resource'` default). `{ vector: true }`: semantic search over observation groups (needs Memory vector+embedder). `{ scope: 'thread' }`, `{ instructions }`. |
| `activateAfterIdle` | unset | ms, `'5m'`, `'auto'` (provider cache TTL), `false`, or `{ default: 'auto', anthropic: '1h' }`. Observations only. |
| `activateOnProviderChange` | `false` | Observations only. |
| `shareTokenBudget` | `false` | Requires `observation.bufferTokens: false`. |
| `temporalMarkers` | `false` | Gap markers after 10+ minutes. |
| `hooks` | | Lifecycle (`onObservationStart/End`, `onReflectionStart/End`) and transform (`beforeObservation`, `afterObservation`, `beforeReflection`, `afterReflection`). |
| `observation.messageTokens` | 30,000 | Raise to 60,000 to 80,000 for long tool-call chains (coding/browser agents). |
| `observation.bufferTokens` | 0.2 | Fraction or absolute; `false` disables all async buffering (observation and reflection). |
| `observation.bufferActivation` | 0.8 | Ratio removes; value >= 1000 is tokens to keep. |
| `observation.blockAfter` | 1.2 | Multiplier (1 to <100) or absolute (>=100). |
| `observation.bufferOnIdle` | `false` | Buffer when a turn ends idle. |
| `observation.instruction` | | Appended to Observer prompt. |
| `observation.continuationHints` | | `{ suggestedResponse: false }` for agents that drive their own control flow. |
| `observation.threadTitle` | `false` | Observer updates titles. |
| `observation.extract` | | `Extractor[]`. |
| `observation.manageWorkingMemory` | `false` | Observer updates working memory; defaults `agentManaged: false`, `useStateSignals: true`. |
| `observation.observeAttachments` | `['image/*','application/pdf']` | `false` for text-only Observer, `true`, MIME list, `'auto'`. |
| `observation.maxRetries` / `failurePolicy` | 8 / `'abort'` | `'continue'` lets the turn proceed (no backstop for long outages). Set on both stages. |
| `observation.previousObserverTokens` | `false` | Cap the log the Observer rereads; `0` sends none. |
| `reflection.observationTokens` | 40,000 | |
| `reflection.model`, `instruction`, `extract`, `blockAfter`, `bufferActivation` | | |

Per-role models:

```typescript
import { Memory, ModelByInputTokens } from '@mastra/memory'

const memory = new Memory({
  options: {
    observationalMemory: {
      observation: {
        model: new ModelByInputTokens({
          upTo: { 20_000: 'openai/gpt-6-luna', 1_000_000: 'google/gemini-3.8-flash' },
        }),
        failurePolicy: 'continue',
      },
      reflection: { model: 'deepseek/deepseek-flash', failurePolicy: 'continue' },
      activateAfterIdle: 'auto',
      retrieval: { scope: 'thread' },
    },
  },
})
```

`ModelByInputTokens`: each tier needs a concrete model ID; keys are inclusive upper bounds; input above the largest key throws and OM aborts via TripWire (empty text or streamed `tripwire`).

**Extractors** persist structured values alongside observations (stored in thread OM metadata under `om.extracted`):

```typescript
import { Extractor, Memory } from '@mastra/memory'
import { z } from 'zod'

new Memory({
  options: {
    observationalMemory: {
      observation: {
        extract: [
          new Extractor({
            name: 'User profile',
            instructions: 'Extract stable user profile facts that should be remembered.',
            schema: z.object({ preferredName: z.string().optional(), timezone: z.string().optional() }),
          }),
        ],
      },
    },
  },
})
```

Extractor options: `name` (slugified, unique), `instructions` (string or fn), `schema` (optional; schema means follow-up structured call), `includePreviousExtraction` (default true), `metadataKeyPath` (default `extracted.<slug>`, `false` skips persistence), `onExtracted({ current, previous, sendSignal, ... })`.

**Stream data parts:** `data-om-status` (each step), `data-om-observation-start/end/failed`, `data-om-buffering-start/end/failed`, `data-om-activation`, `data-om-thread-update`. Read `extractedValues` and `extractionFailures` from `data-om-observation-end` and `data-om-buffering-end`.

**Standalone engine** (custom processor ordering, e.g. with guardrails):

```typescript
import { LibSQLStore } from '@mastra/libsql'
import { Memory } from '@mastra/memory'
import { ObservationalMemory, ObservationalMemoryProcessor } from '@mastra/memory/processors'

const storage = new LibSQLStore({ id: 'my-storage', url: 'file:./memory.db' })
const memory = new Memory({ storage })
const om = new ObservationalMemory({ storage: storage.stores.memory!, memory, model: 'google/gemini-3.8-flash' })
const omProcessor = new ObservationalMemoryProcessor(om, memory)
// new Agent({ ..., inputProcessors: [omProcessor], outputProcessors: [omProcessor] })
// om.observe({ threadId, resourceId, force: true }) observes now.
```

Standalone adds `storage`, `onDebugEvent`, `obscureThreadIds`. Debug: `OM_DEBUG=1` writes `om-debug.log`; also `getStatus()`, `onDebugEvent`.

**Summaries without OM on an agent:** `memory.summarizeThread({ model, threadId, resourceId?, lastMessages?, maxInputTokens? (1,000,000), instructions?, extract? })` and standalone `summarizeConversation({ model, messages, ... })`. Nothing is written back; you store the result.

**Migration:** none needed. On an existing thread the first turn loads all stored messages until the first observation completes (one-time cost).

---

## Memory processors, guardrails, aborts

Auto-added when memory is enabled: `MemoryInputFilter` (first; trims client-echoed history), `WorkingMemory` (input), `MessageHistory` (input load + output persist), `SemanticRecall` (input search + output embed). OM replaces `MessageHistory`.

Order: input `[memory processors] -> [your inputProcessors]`; output `[your outputProcessors] -> [memory processors]`.

| Event | Memory processors | Persisted |
| --- | --- | --- |
| Input guardrail `abort()` | output skipped | nothing |
| Output guardrail `abort()` | skipped | nothing |
| Caller `abortSignal` | still run | user message + partial assistant text the user saw |

Adding your own `MessageHistory` (from `@mastra/core/processors`) to `inputProcessors` disables the auto one and gives you ordering control:

```typescript
import { MessageHistory, TokenLimiter } from '@mastra/core/processors'
// inputProcessors: [new MessageHistory({ storage, lastMessages: 20 }), new TokenLimiter({ limit: 4000 })]
```

`TokenLimiterProcessor({ limit, strategy: 'truncate'|'abort', countMode: 'cumulative'|'part', trimMode: 'best-fit'|'contiguous'|'memory-only' })`: default modes trim the provider prompt per step without modifying storage; register after `ToolCallFilter`. Throws `TripWire` if nothing fits.

Large attachments: DynamoDB 400 KB, Convex 1 MiB, Cloudflare D1 1 MiB record limits. Use an input processor that uploads `data:` URIs and swaps in URLs. Don't mutate input `messages` in custom processors.

---

## Memory API surface

Get it: `const memory = await agent.getMemory()` or `mastra.getMemory(key)`. The memory system doesn't enforce access control: verify the caller owns `resourceId` first.

| Method | Signature essentials |
| --- | --- |
| `createThread` | `{ resourceId, threadId?, title?, metadata? }` |
| `getThreadById` | `{ threadId }` returns thread or `null` |
| `listThreads` | `{ filter?: { resourceId?, metadata? (AND) }, page?, perPage? (default 100, false = all), orderBy?: { field: 'createdAt'\|'updatedAt', direction } }` returns `{ threads, total, page, perPage, hasMore }` |
| `updateThread` | `{ id, title, metadata }` |
| `updateThreadResourceId` | `{ threadId, resourceId }` moves thread and its messages; trusted server only |
| `recall` | `{ threadId, resourceId?, page?, perPage? (false = all), filter?: { dateRange?, metadata? }, include?: [{ id, withPreviousMessages?, withNextMessages? }], vectorSearchString?, threadConfig?, hideSignals? }` returns `{ messages }` (`MastraDBMessage[]`) |
| `saveMessages` | `{ messages: MastraDBMessage[], memoryConfig? }`; each needs `threadId`, `resourceId`; `content: { format: 2, parts: [...] }` |
| `deleteMessages` | `string[]` or `{ id }[]` |
| `cloneThread` | `{ sourceThreadId, newThreadId?, resourceId?, title?, metadata?, options?: { messageLimit?, messageFilter?: { startDate?, endDate?, messageIds? } } }` returns `{ thread, clonedMessages, messageIdMap }`; copies OM (current generation) and working memory per scope |
| `copyThread` | same params, returns `{ thread, messageIdMap }`; in-database copy on libSQL and PG |
| `isClone`, `getCloneMetadata`, `getSourceThread`, `listClones`, `getCloneHistory` | clone utilities |
| `updateWorkingMemory`, `mergeWorkingMemory`, `supportsAtomicWorkingMemoryMerge` | see Working memory |
| `summarizeThread` | see OM |
| `settled(scope?)` | await background OM work and vector cleanup before closing storage; failures don't reject |

`recall` metadata filters: shallow scalars only (string, finite number, boolean, null), AND semantics, keys must match `[A-Za-z_][A-Za-z0-9_]*`, at most 128 chars. Recall hides reminder signals by default (`hideSignals`). Convert for UI with `toAISdkV5Messages`.

Memory and storage in evals: see [Evals and scorers](#evals-and-scorers).

---

## Storage: domains, adapters, init

**What:** persistence for memory, workflows (suspend/resume snapshots), observability, scores, datasets, experiments, background tasks, schedules, thread state, Editor data, knowledge. Default store is in-memory (lost on exit).

Domain keys (`MastraCompositeStore` routable): `memory`, `workflows`, `workflowDefinitions`, `scores`, `observability`, `datasets`, `experiments`, `agents`, `promptBlocks`, `scorerDefinitions`, `mcpClients`, `mcpServers`, `workspaces`, `skills`, `favorites`, `blobs`, `backgroundTasks`, `schedules`, `channels`, `harness`, `toolProviderConnections`, `notifications`, `threadState`, `knowledge` (experimental).

Backend by access pattern: `memory` transactional (libSQL, PostgreSQL, MongoDB); `observability` OLAP (ClickHouse, DuckDB) or dedicated store; `workflows` reliable persistent DB; evals data lower frequency.

Core tables: `mastra_threads`, `mastra_messages`, `mastra_resources` (working memory), `mastra_workflow_snapshot`, `mastra_scorers`, `mastra_ai_spans`, `mastra_notifications`, plus `observational_memory`.

**Initialization:** passing a store to `Mastra` calls `init()` automatically. Using a store directly: call `await storage.init()`, then `await storage.getStore('memory')`. `disableInit: true` (PG, MongoDB, Oracle, Valkey, Elasticsearch, composite) skips auto init and makes explicit `init()` a no-op on PG.

**Shutdown:** `await mastra.shutdown()` closes the configured store(s); `await store.close()` for stores you own. With a user-provided pool/client, Mastra doesn't close it.

LibSQL options: `id`, `url` (`:memory:`, `file:...`, `libsql://...`), `authToken`, `syncUrl` + `syncInterval` (embedded replica), `retention`.

```typescript
new LibSQLStore({
  id: 'libsql-storage',
  url: 'libsql://your-db-name.aws-ap-northeast-1.turso.io',
  authToken: process.env.TURSO_AUTH_TOKEN,
})
```

PostgreSQL options: `id`, `connectionString` or `host/port/database/user/password` or `pool`, `schemaName` (default `public`), `ssl`, `max` (20), `idleTimeoutMillis` (30000), `disableInit`, `skipDefaultIndexes`, `indexes`. Works through PgBouncer transaction mode. Separate admin init: run `init()` (and `initKnowledge()` if used) with an admin role at deploy, then `disableInit: true` at runtime. `PostgresStoreVNext` uses event-sourced, day-partitioned observability (`observability.partitioning.futureDays`, `ensurePartitions()`).

Next.js HMR: keep one store instance on `global` to avoid `Creating a duplicate database object`.

---

## Composite storage

**What:** route domains to different backends. **When:** observability volume, isolation, or an adapter lacking a domain.

Options: `id`, `default` (fallback store), `editor` (Editor domains; beats default, loses to explicit domains), `domains` (explicit overrides; `false` disables with no fallback), `disableInit`.

```typescript
import { Mastra } from '@mastra/core'
import { MastraCompositeStore } from '@mastra/core/storage'
import { LibSQLStore } from '@mastra/libsql'
import { DuckDBStore } from '@mastra/duckdb'
import { Observability, MastraStorageExporter } from '@mastra/observability'

// Standard local-dev layout from the DuckDB docs (matches this project's installed packages)
export const mastra = new Mastra({
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({ id: 'mastra-storage', url: 'file:./mastra.db' }),
    domains: { observability: new DuckDBStore().observability },
  }),
  observability: new Observability({
    configs: { default: { serviceName: 'mastra', exporters: [new MastraStorageExporter()] } },
  }),
})
```

Production layout:

```typescript
import { MastraCompositeStore } from '@mastra/core/storage'
import { MemoryPG, WorkflowsPG, ScoresPG } from '@mastra/pg'
import { ObservabilityStorageClickhouseVNext } from '@mastra/clickhouse'

const storage = new MastraCompositeStore({
  id: 'composite',
  domains: {
    memory: new MemoryPG({ connectionString: process.env.DATABASE_URL }),
    workflows: new WorkflowsPG({ connectionString: process.env.DATABASE_URL }),
    scores: new ScoresPG({ connectionString: process.env.DATABASE_URL }),
    observability: new ObservabilityStorageClickhouseVNext({
      url: process.env.CLICKHOUSE_URL,
      username: process.env.CLICKHOUSE_USERNAME,
      password: process.env.CLICKHOUSE_PASSWORD,
    }),
  },
})
```

Only mix domains that adapter packages actually export. A store constructed only to supply a domain (`clickhouseStore.stores?.observability`) isn't closed by the composite; close it yourself. Self-managed ClickHouse replicas: `replication: { cluster }`; not on ClickHouse Cloud. Providers without observability (Convex, DynamoDB, Cloudflare, Upstash) need composite routing for traces.

---

## Retention and pruning

Opt-in, age-based. Declare `retention` on the store (or composite), call `storage.prune()` from your own scheduler. Mastra never runs it.

```typescript
import { LibSQLStore } from '@mastra/libsql'

const storage = new LibSQLStore({
  id: 'mastra-storage',
  url: 'file:./mastra.db',
  retention: {
    memory: { messages: { maxAge: '30d' }, threads: { maxAge: '90d', batchSize: 500 } },
    observability: { spans: { maxAge: '7d' } },
  },
})

const results = await storage.prune({ maxRows: 100_000, pauseMs: 25 }) // PruneResult[]: { domain, table, deleted, done }
```

- `maxAge`: ms number or `'30d'`, `'12h'`, units `ms s m h d w`. `batchSize` default 1000.
- `prune({ maxBatches, maxRows, pauseMs, signal, retention })`: resumable, `done: false` means call again.
- Eligible tables: memory `threads/messages/resources/runFences`, `threadState`, observability `spans` (+ vNext `metrics/logs/scores/feedback`), `scores.scorers`, `workflows.workflowSnapshot/runOwnership`, `backgroundTasks`, `experiments`, `notifications`, `harness.sessions`, `schedules.triggers`. Not `observational_memory`. Use `satisfies RetentionConfig` for typed separate objects.
- Coverage: libSQL all; PostgreSQL all except `harness`; MongoDB all except `threadState`, `harness` (or native TTL indexes); DuckDB, MySQL, MSSQL, Oracle, DSQL, Spanner mostly observability and run fencing; ClickHouse native TTL (`retention: { tracing: 30, logs: 7, ... }` in days, `applyRetention()`).
- Pruning doesn't shrink files. libSQL reuses pages (VACUUM yourself); DuckDB run `CHECKPOINT`; MongoDB `compact`.
- Run from a single scheduler/worker, off-peak; not in startup/shutdown hooks.

---

## Vectors and RAG

**What:** chunk, embed, upsert, query your own corpus. **When:** semantic search over large, stable unstructured content. Docs now recommend Knowledge (alpha, `@mastra/core@1.82.0`+) for agents answering from your docs with per-customer scopes, and direct source-specific tools when a structured query works.

**Pipeline**

```typescript
import { MDocument } from '@mastra/rag'
import { embedMany, embed } from 'ai'
import { ModelRouterEmbeddingModel } from '@mastra/core/llm'
import { LibSQLVector } from '@mastra/libsql'

const doc = MDocument.fromText('Climate change poses significant challenges to global agriculture.')
const chunks = await doc.chunk({ strategy: 'recursive', maxSize: 256, overlap: 50 })

const model = new ModelRouterEmbeddingModel('openai/text-embedding-3-small')
const { embeddings } = await embedMany({ model, values: chunks.map(c => c.text) })

const store = new LibSQLVector({ id: 'libsql-vector', url: 'file:./vectors.db' })
await store.createIndex({ indexName: 'embeddings', dimension: 1536 })
await store.upsert({
  indexName: 'embeddings',
  vectors: embeddings,
  metadata: chunks.map(c => ({ text: c.text, source: 'article1.txt' })),
})

const { embedding } = await embed({ model, value: 'What affects crop yields?' })
const results = await store.query({ indexName: 'embeddings', queryVector: embedding, topK: 3, filter: { source: 'article1.txt' } })
// [{ id, score, metadata: { text, ... }, vector? }]
```

**MDocument:** `fromText`, `fromHTML`, `fromMarkdown`, `fromJSON`. Strategies: `recursive`, `character`, `token`, `markdown`, `semantic-markdown`, `html`, `json`, `latex`, `sentence`. `extract: { title: true }` may call an LLM.

**Embeddings:** `embed`/`embedMany` from `ai` (`maxRetries` default 2). Dimensions option: `options: { dimensions: 256 }` (text-embedding-3). Direct calls by AI SDK version: `embedV4` for AI SDK v7 models (`v1` = AI SDK v4, `v2` = v5, `v3` = v6, `v4` = v7). Common dims: OpenAI 3-small 1536, Cohere multilingual v3 1024, Voyage 3.5 1024, Gemini embedding 768.

**Vector store interface (shared):** `createIndex({ indexName, dimension, metric? })`, `upsert({ indexName, vectors, metadata, ids? })` (same ID updates), `query({ indexName, queryVector, topK, filter?, includeVector?, minScore? })`, `describeIndex`, `listIndexes`, `deleteIndex`, `updateVector({ id | filter, update })`, `deleteVector`, `deleteVectors({ ids | filter })`, `close()`. Always store source text in metadata (`metadata.text`, needed for reranking).

Stores documented: `PgVector` (@mastra/pg), `MongoDBVector` (hybrid `$rankFusion` via `createSearchIndex`/`hybridQuery`, `autoEmbed: { model: 'voyage-4' }` with `documents`/`queryText`), `OracleVector`, `PineconeVector`, `QdrantVector`, `ChromaVector`, `AstraVector`, `LibSQLVector`, `UpstashVector` (namespaces auto-created), `WeaviateVector`, `CloudflareVector` (@mastra/vectorize), `OpenSearchVector`, `ElasticSearchVector`, `AzureAISearchVector`, `CouchbaseVector`, `LanceVectorStore.create(path)` (uses `tableName`), `S3Vectors`, `DuckDBVector`, plus Turbopuffer and Convex in the memory list.

**LibSQLVector extras:** `maxRetries` (5, lock retries), `initialBackoffMs` (100), `vectorTopKOverFetchMultiplier` (10, filtered queries). Only cosine supported. Index names: start with letter/underscore, `[A-Za-z0-9_]`.

**DuckDBVector:** `{ id, path (':memory:' default), dimensions (1536), metric }`; VSS extension, HNSW; filters include `$not $nor $all $exists $contains`, nested paths `'user.profile.tier'`. Embedded, no server.

**Filters:** MongoDB-style across stores. MongoDB applies in-index only for fields declared in `createIndex({ filterFields })` (then `waitForIndexReady`); otherwise a pre-filter limited by 16 MB BSON. PgVector: HNSW + pgvector 0.8.0 filters in index; IVFFlat compares every matching row.

**Agent tools**

```typescript
import { createVectorQueryTool, createGraphRAGTool } from '@mastra/rag'
import { ModelRouterEmbeddingModel } from '@mastra/core/llm'
import { LIBSQL_PROMPT } from '@mastra/libsql'

const model = new ModelRouterEmbeddingModel('openai/text-embedding-3-small')
const vectorQueryTool = createVectorQueryTool({ vectorStoreName: 'libsqlVector', indexName: 'embeddings', model })
const graphQueryTool = createGraphRAGTool({
  vectorStoreName: 'libsqlVector',
  indexName: 'embeddings',
  model,
  graphOptions: { threshold: 0.7, dimension: 1536 },
})
// Register the store: new Mastra({ vectors: { libsqlVector: store }, agents: {...} })
// Agent instructions should include the store prompt, e.g. `${LIBSQL_PROMPT}`, when filtering.
```

`vectorStoreName` must match a store registered on the same `Mastra` (`vectors` option). `databaseConfig` per store: `pinecone { namespace, sparseVector }`, `pgvector { minScore, ef, probes }`, `chroma { where, whereDocument }`, `mongodb { numCandidates }`, `turbopuffer { consistency }`, `lance { tableName, includeAllColumns }`. Override at runtime via `requestContext.set('databaseConfig', ...)` and `requestContext.set('vectorStoreName', ...)`. GraphRAG builds a per-request graph from retrieved chunks (threshold 0.7 start; 0.8 to 0.9 strict, 0.4 to 0.6 broad).

**Reranking**

```typescript
import { rerankWithScorer as rerank, MastraAgentRelevanceScorer } from '@mastra/rag'

const reranked = await rerank({
  results: initialResults,
  query,
  scorer: new MastraAgentRelevanceScorer('relevance-scorer', 'openai/gpt-6.1-sol'),
  options: { weights: { semantic: 0.5, vector: 0.3, position: 0.2 }, topK: 10 },
})
```

Alternatives: `VoyageRelevanceScorer` (@mastra/voyageai, `rerank-2.5`), `CohereRelevanceScorer('rerank-v3.5')`, `ZeroEntropyRelevanceScorer('zerank-1')`.

**Knowledge (alpha) in one example**

```typescript
import { Knowledge, knowledgeMemoryScopes } from '@mastra/core/knowledge'
import { LibSQLStore, LibSQLVector } from '@mastra/libsql'
import { ModelRouterEmbeddingModel } from '@mastra/core/llm'

export const knowledge = new Knowledge({
  id: 'company',
  storage: new LibSQLStore({ id: 'knowledge', url: 'file:./knowledge.db' }),
  vector: new LibSQLVector({ id: 'knowledge-vector', url: 'file:./knowledge.db' }),
  embedder: new ModelRouterEmbeddingModel('openai/text-embedding-3-small'),
  scopes: { ...knowledgeMemoryScopes() },
  tools: true, // off by default
})
// Agent: new Agent({ ..., knowledge }); call with scopes: ['org:acme', 'resource:dana', 'thread:dana-1']
// Seed from trusted server code: knowledge.upsertPage({ scope, path, name, body, author }), addNote, removePage, reembed
```

---

## Datasets

**What:** versioned collections of test cases (`input`, optional `groundTruth`, `expectedTrajectory`, `toolMocks`, `requestContext`, `scorerIds`, `metadata`). Every add/update/delete bumps the version (SCD-2). Added in `@mastra/core@1.4.0`.
**When:** repeatable experiments across prompt, model or code changes.
**Requires:** storage with the `datasets` domain (libSQL qualifies). Access via `mastra.datasets` (`DatasetsManager`).

```typescript
import { z } from 'zod'
import { mastra } from '../index'

const dataset = await mastra.datasets.create({
  name: 'translation-pairs',
  description: 'English to Spanish translation test cases',
  inputSchema: z.object({ text: z.string(), sourceLang: z.string(), targetLang: z.string() }),
  groundTruthSchema: z.object({ translation: z.string() }),
})

await dataset.addItems({
  items: [
    { input: { text: 'Goodbye', sourceLang: 'en', targetLang: 'es' }, groundTruth: { translation: 'Adiós' } },
    { input: { text: 'Thank you', sourceLang: 'en', targetLang: 'es' }, groundTruth: { translation: 'Gracias' }, scorerIds: [] },
  ],
})

const { items, pagination } = await dataset.listItems({ version: 2, search: 'Hello', page: 0, perPage: 50 })
```

**Manager (`mastra.datasets`):** `create({ name, description?, inputSchema?, groundTruthSchema?, metadata? })`, `get({ id })` (throws `MastraError` if missing), `list({ page?, perPage? (20, false), filters?: { organizationId, projectId, candidateKey, candidateId, targetType, targetIds, datasetIds, name } })`, `delete({ id, organizationId?, projectId? })` (experiments kept but detached; DB adapters remove their results; tenancy mismatch silent no-op), `getExperiment({ experimentId })`, `deleteExperiment({ experimentId, organizationId?, projectId? })`, `compareExperiments({ experimentIds (2 distinct minimum), baselineId? })`.

**Dataset instance:** `id`, `getDetails()`, `update({ name, description, metadata, inputSchema, groundTruthSchema })`, `addItem`, `addItems`, `getItem({ itemId, version? })` (null if missing), `updateItem({ itemId, ...fields })`, `deleteItem`, `deleteItems({ itemIds })`, `purgeItem({ itemId })`, `listItems`, `listVersions({ page, perPage })`, `getItemHistory({ itemId })`, plus all experiment methods below. `new Dataset(id, mastra)` skips tenancy scoping.

`scorerIds` semantics: omitted inherits dataset scorers, `[]` runs none, `null` (on update) removes the override.

**Purge** (`@mastra/core@1.65.0`): scrubs content across all history rows, tombstones and linked experiment results; no new version; irreversible; `externalId` unchanged (never put PII there); concurrent `updateItem` may reject `DATASET_ITEM_PURGED`; MongoDB needs replica set/sharded with transactions.

**Snapshot artifacts** (`createDatasetSnapshot`, `parseDatasetSnapshot` from `@mastra/core/datasets`): pure format helpers (no storage import/export), digest is SHA-256 over RFC 8785 canonical JSON, default 4 MiB budget (`{ maxBytes }`), items need UTC ISO ms `createdAt`/`updatedAt`, max depth 100. Use `parseDatasetSnapshot` for untrusted text.

Null handling: in-memory, LibSQL, PostgreSQL, MySQL, MongoDB, Spanner preserve JSON `null` in item payloads; unset config reads as `undefined` (use `??`).

CLI shortcut (needs running server with dataset storage): `npx mastra api dataset create '{"name":"translation-pairs"}'`.

---

## Experiments

**What:** run every dataset item through a target (registered agent, workflow, or scorer, or an inline `task`) and optionally score outputs. Results persist for comparison.

```typescript
const summary = await dataset.startExperiment({
  name: 'baseline',
  targetType: 'agent',
  targetId: 'translation-agent',
  scorers: ['accuracy', 'fluency'], // registered IDs or MastraScorer instances, or categorized { agent, trajectory } / { workflow, steps, trajectory }
  agentModel: 'anthropic/claude-haiku-5-5', // optional model override, agent targets only
  version: 3,
  maxConcurrency: 10, // default 5
  itemTimeout: 30_000,
  maxRetries: 2, // default 0, exponential backoff, abort never retried
  unmockedToolPolicy: 'deny',
  persistence: { experiments: 'default', scores: 'none' },
})
console.log(summary.status, summary.succeededCount, summary.failedCount, summary.skippedCount)
for (const item of summary.results) for (const s of item.scores) console.log(s.scorerName, s.score, s.reason)
```

- Status and counts describe execution, not quality. A wrong answer with score 0 still counts as succeeded.
- Scorer source precedence (never merged): run `scorers` > item `scorerIds` > dataset `scorerIds` > none. Missing ID at run or dataset level fails setup; stale item-level ID fails that item with `EXPERIMENT_ITEM_SCORER_NOT_FOUND`. Workflow step scorers only via run-level categorized config.
- Memory-enabled agent targets: fresh thread per item and retry; isolated experiment-owned resource unless `MASTRA_RESOURCE_ID_KEY` is set in `requestContext`; `MASTRA_THREAD_ID_KEY` pins a thread. Threads tagged with `experimentId`, `experimentItemId`; no titles.
- Scorer as target: runner calls `scorer.run(item.input)`; `item.input` holds the full scorer payload; top-level `groundTruth` is the expected judge result (needs another scorer to compare).
- Workflow target: item `input` becomes `inputData` of `run.start()`.
- Hooks: `beforeAll` (failure fails experiment), `beforeEach` (fails item `EXPERIMENT_ITEM_BEFORE_EACH_FAILED`), `afterEach`, `afterAll` (logged only; `afterAll` always runs once).
- `onEvent` observer: `experiment.run.started`, `experiment.item.completed`, `experiment.run.finished`; serialized delivery; a throwing observer aborts with `EXPERIMENT_EVENT_OBSERVER_FAILED`.
- Tool mocks (agent targets only): `toolMocks: [{ toolName, args, output, matchArgs?: 'strict'|'ignore' }]` on items; strict deep-equal args; consumed in order per `(toolName, args)`; failures `TOOL_MOCK_MISMATCH`, `TOOL_MOCK_EXHAUSTED`, `TOOL_MOCK_NOT_DECLARED` abort the run, not retried; `item.toolMockReport` has `served`, `unconsumed`, `liveCalls`, `failure`. Sub-agent mocks use tool name `agent-<name>` with `matchArgs: 'ignore'`. MySQL rejects tool mock writes.
- Async: `startExperimentAsync(...)` returns `{ experimentId, status: 'pending' }`; poll `dataset.getExperiment({ experimentId })`.
- Inline task: `startExperiment({ scorers, task: async ({ input, metadata }) => ... })`.

**Caller-driven experiments** (`@mastra/core@1.61.0`, for Temporal/Airflow style orchestrators):

```typescript
const { experimentId } = await dataset.createExperiment({
  id: 'temporal-wf-run-42', // idempotent create; EXPERIMENT_ID_CONFLICT on mismatch
  targetType: 'agent',
  targetId: 'translation-agent',
  scorers: ['accuracy'],
})
const { result, scores } = await dataset.runExperimentItem({ experimentId, itemId: 'item-1', attempt: 0 })
const final = await dataset.finalizeExperiment({ experimentId }) // server-computed per-item counts
```

Target-less variant: omit target and scorers, then `submitExperimentResult({ experimentId, itemId, output, scores: [{ scorerId, score, reason }] })`. Upserts keyed by `(experimentId, itemId, attempt)`; dataset version pinned at create; post-finalize writes throw `EXPERIMENT_ALREADY_FINALIZED`; wrong shape throws `EXPERIMENT_HAS_TARGET` or `EXPERIMENT_HAS_NO_TARGET`.

Reading: `listExperiments({ targetType, targetId, agentVersion, status, filters, page, perPage })`, `listExperimentResults({ experimentId, traceId?, status?: 'needs-review'|'reviewed'|'complete', page, perPage })`, `updateExperiment({ experimentId, name?, description?, metadata? })` (`@mastra/core@1.64.0`), `deleteExperiment` (also deletes traces on `@mastra/core@1.65.0`+ when supported).

---

## Evals and scorers

**What:** scorers return numeric scores (typically 0 to 1) via a four-step pipeline: `preprocess` (opt), `analyze` (opt), `generateScore` (required), `generateReason` (opt). Each step is a function (deterministic) or a prompt object (`{ description, createPrompt, outputSchema? }`, runs the judge LLM).
**When:** live sampling on agents/steps, trace scoring, CI (`runEvals`), experiments.

**Custom scorer**

```typescript
import { createScorer, notScorable } from '@mastra/core/evals'
import { extractToolCalls } from '@mastra/evals/scorers/utils'
import { z } from 'zod'

export const quoteSourcesScorer = createScorer({
  id: 'quote-sources', // required; name defaults to id
  description: 'Check if the response includes sources',
  type: 'agent',
  judge: { model: 'openai/gpt-6-luna', instructions: 'You are a strict evaluator.' },
})
  .preprocess(({ run }) => {
    const { tools } = extractToolCalls(run.output)
    return tools.includes('search') ? { tools } : notScorable('search was not called')
  })
  .analyze({
    description: 'Detect whether sources are present',
    outputSchema: z.object({ hasSources: z.boolean(), sources: z.array(z.string()) }),
    createPrompt: ({ run }) => `Does the response contain sources? Extract them.\n\n${JSON.stringify(run.output)}`,
  })
  .generateScore(({ results }) => (results.analyzeStepResult.hasSources ? 1 : 0))
  .generateReason(({ results, score }) => `Score ${score}: ${results.analyzeStepResult.sources.join(', ')}`)

const r = await quoteSourcesScorer.run({ input, output, groundTruth })
// r.score, r.reason, r.analyzeStepResult, r.notScorable?, r.judge?.analyze?.executions[0]
```

`createScorer` options: `id`, `name`, `description`, `type` (`'agent'`, `'trajectory'`, or `{ input, output }` Zod), `judge: { model, instructions, requestContext?, jsonPromptInjection?, inputProcessors?, outputProcessors?, errorProcessors?, maxProcessorRetries? }`, `prepareRun` (e.g. `filterRun({ partTypes, toolNames, maxRememberedMessages, maxOutputMessages, dropRequestContext, dropGroundTruth, dropExpectedTrajectory })`; system messages never filtered). Prompt-object `generateScore` must not set `outputSchema`; the judge returns `{ score }` unclamped, so anchor the scale (name endpoints and a middle value) and don't ask for "only the number". Agent run types: `ScorerRunInputForAgent` (`inputMessages`, `rememberedMessages`, `systemMessages`, `taggedSystemMessages`), `ScorerRunOutputForAgent` (message array).

Judge retries: `errorProcessors: [new StreamErrorRetryProcessor({ maxRetries: 2, ... })]` with `maxProcessorRetries: 2`; keep model retries at 0. Failed run: catch `ScorerRunError` (`failedStep`, `completedSteps`, `result`).

`createClassifierScorer({ id, classifier, question, type, state, scores? })` adapts a `Classifier` (`@mastra/core/classifier`) question to a score: score questions normalize level/(N-1); boolean returns P(true); choice needs an exhaustive `scores` map. All classifier questions run each time.

**Live scoring on agents and workflow steps**

```typescript
import { Agent } from '@mastra/core/agent'
import { createAnswerRelevancyScorer } from '@mastra/evals/scorers/prebuilt'

export const evaluatedAgent = new Agent({
  id: 'evaluated-agent',
  model: 'openai/gpt-6.1-sol',
  scorers: {
    relevancy: {
      scorer: createAnswerRelevancyScorer({ model: 'openai/gpt-6-luna' }),
      sampling: { type: 'ratio', rate: 0.1 },
      filter: { op: 'eq', left: { path: 'requestContext.plan' }, right: { literal: 'enterprise' } },
    },
  },
})
```

Async, non-blocking. Sampling is deterministic per trace ID (run ID without tracing). Filters run before sampling; roots `requestContext.*`, `entity.*`, `entityType`, `source`, `threadId`, `resourceId`, `projectId`; ops `eq ne lt lte gt gte in notIn exists notExists truthy falsy and or not`. Unknown root fails at construction. Steps: `createStep({ ..., scorers: { name: { scorer, sampling } } })`. Scores land in `mastra_scorers`.

**Score persistence:** requires `storage` on `Mastra` and the scorer registered. Agent/step scorers self-register; scorers passed to `runEvals` need `new Mastra({ scorers: { ... } })`. Otherwise saves warn `Scorer with id <id> not found` and nothing is stored. Lookup is by ID only (e.g. all `checks.calledTool()` share `check-called-tool`).

**runEvals (CI)**

```typescript
import { runEvals } from '@mastra/core/evals'
import { checks } from '@mastra/evals/checks'
import { mastra } from '../src/mastra'

const result = await runEvals({
  target: mastra.getAgent('weatherAgent'), // resolve from Mastra, not a direct import
  data: [
    { input: 'What is the weather in Brooklyn?', groundTruth: { city: 'Brooklyn' } },
    { inputs: ['My favorite city is Brooklyn.', 'What is the weather in my favorite city?'] },
  ],
  gates: [checks.calledTool('get_weather'), checks.noToolErrors()], // must average 1.0
  scorers: [{ scorer: mastra.getScorer('faithfulnessScorer'), threshold: 0.7 }, checks.includes('Brooklyn')],
  targetOptions: { maxSteps: 5, modelSettings: { temperature: 0 } },
  concurrency: 2, // default 1
})
if (result.verdict === 'failed') process.exit(1) // 'passed' | 'scored' | 'failed'
```

- Returns `scores` (averages by scorer id), `summary.totalItems`, `summary.notScorable`, `verdict`, `gateResults`, `thresholdResults`, `turnResults`.
- Threshold: number = min, or `{ min?, max? }` in 0..1 (use `max` for hallucination/toxicity). Bare scorers are tracked only. Verdict omitted when no gate/threshold produces a number.
- `scorers` can be `AgentScorerConfig { agent, trajectory }` or `WorkflowScorerConfig { workflow, steps, trajectory }`. Trajectory needs `expectedTrajectory` on items.
- Data item fields: `input`, `inputs` (multi-turn, agent only), `turns` (per-turn `{ input, gates?, scorers? }`, agent only, exclusive with input/inputs), `groundTruth`, `expectedTrajectory`, `requestContext`, `tracingContext`, `startOptions` (workflow).
- Multi-turn: runEvals creates the thread and injects a resource (override via `targetOptions.memory.resource`). `run.output` accumulates all turns; `run.input` is only the first turn. Prebuilt LLM judges grade only the last assistant message; use `createMultiTurnJudgeScorer({ model, criterion })` or `turns`. Cross-turn recall needs memory on the agent. Empty `inputs` throws.

**Evals with memory**

| Goal | Approach |
| --- | --- |
| One shared conversation | `runEvals({ targetOptions: { memory: { thread, resource } } })` (global per call) |
| Thread per item in CI | loop: `memory.createThread(...)` then `runEvals` per item |
| Stored dataset, fresh thread per item | `dataset.startExperiment` with registered agent |
| Explicit thread per item | `startExperiment({ task })` reading `{ threadId, resourceId }` from item metadata |

Thread-scoped memory (including OM) without a thread fails: `ObservationalMemory (scope: 'thread') requires a threadId...`. Create the thread before the eval. Pre-seeding `RequestContext` with `MastraMemory` isn't supported.

---

## Choosing storage for self-hosting

### Capability matrix (only what the docs state; blank means not stated)

| Adapter (package) | Memory | OM | Resource WM | SR resource scope | Observability | Datasets | Retention via `prune()` | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| libSQL (`@mastra/libsql`) | yes | yes | yes | yes | yes, local dev; PG/ClickHouse for volume | yes | all growth domains | File DB, `:memory:`, Turso remote, embedded replica. Run fencing supported. `copyThread` in database. Vector: `LibSQLVector` (cosine). |
| PostgreSQL (`@mastra/pg`) | yes | yes | yes, atomic merges (only adapter) | yes | yes, low volume; `PostgresStoreVNext` partitions | yes | all except `harness` | Recommended production default. Pools, PgBouncer, schemas, custom indexes. Run fencing. `PgVector` (HNSW). |
| MongoDB (`@mastra/mongodb`) | yes | yes | yes | yes | | yes | all except `threadState`, `harness`; native TTL | Vector + hybrid + auto embedding. Purge needs replica set. |
| MySQL (`@mastra/mysql`) | yes | yes | | | spans | yes, no tool mocks | spans, run fencing | |
| MSSQL (`@mastra/mssql`) | yes | yes (core docs only) | | | spans | | spans, run fencing | |
| OracleDB (`@mastra/oracledb`) | yes | yes | yes | yes | yes | | spans, logs, run fencing | Repeatable migrations, `exportSchemas()`, shared pool with `OracleVector`. |
| Convex (`@mastra/convex`) | yes | yes | | | no | | run fencing | 1 MiB records; redeploy functions after upgrades. |
| Upstash (`@mastra/upstash`) | yes | | yes | yes | no | | | Pay-as-you-go cost warning; use fixed plan. |
| Redis (`@mastra/redis`) | yes | | | | | | | Standalone or Sentinel via custom client. No Cluster (`CROSSSLOT`). |
| Valkey (`@mastra/valkey`) | yes | | | | | | | Standalone only, GLIDE client. |
| DynamoDB (`@mastra/dynamodb`) | yes | | | | no | | run fencing | Table and GSIs provisioned externally; 400 KB items; per-entity TTL. |
| Elasticsearch (`@mastra/elasticsearch`) | yes | | | | no (memory, workflows, scores only) | | | Shares client with `ElasticSearchVector`. |
| Aurora DSQL (`@mastra/dsql`) | yes | | | | spans | | spans, run fencing | IAM auth, no pgvector, OCC retries, 60 min connections. |
| Cloudflare D1 / KV | yes | | | | no | | run fencing | 1 MiB records (D1). |
| Spanner | | | | | spans, metrics | yes | spans, run fencing | |
| DuckDB (`@mastra/duckdb`) | no | no | no | no | yes (only domain) | no | observability | Dev only, single local file, in-process. `DuckDBVector` separate. |
| ClickHouse (`@mastra/clickhouse`) | | | | | yes, recommended production | | native TTL | Use `ObservabilityStorageClickhouseVNext`. |

Workflow snapshot docs list libSQL, PostgreSQL, OracleDB, MongoDB, Upstash. Background tasks, goals, human-in-the-loop approvals and agent networks all need persistent storage (snapshots, task records). Background-task suspend after a durable run finished needs run fencing (`InMemoryStore`, `@mastra/libsql`, `@mastra/pg`).

### Single instance (one process)

- **Local dev / single box:** `LibSQLStore` with `file:` URL as default, DuckDB for observability via composite (the layout in [Composite storage](#composite-storage)). Use an absolute `file:` path when `mastra dev` Studio and your app must share the DB.
- File storage doesn't work on ephemeral filesystems (serverless, Railway, Fly.io, Render, Heroku). Use Turso or a server database there.
- In-process coordination is enough: OM's observation mutex and app-level working memory merges only serialize within one process.

### Multi instance (several processes or replicas)

- Keep local file databases out of multi-process production. Use PostgreSQL (managed, backups, pooling) or MongoDB as the shared store.
- **OM across processes:** configure every process with the same storage and the same shared PubSub backend with leases; the agent loop runs one loop per thread and the Observer runs inside it (see "Running across processes" in signals docs). Without it, OM coordination is per process only.
- **Working memory concurrency:** only `@mastra/pg` does row-locked atomic merges (`mergeWorkingMemory`) across processes.
- **Observability volume:** route `observability` to ClickHouse (`ObservabilityStorageClickhouseVNext`) through composite storage; PG `insert-only` or vNext event-sourced strategies reduce writes.
- **Retention:** run `prune()` from a single scheduler or worker.
- **Recovery:** `recovery.durableAgents: 'auto'` and workflow recovery need persistent storage; run ownership leases default to 15 s (`MASTRA_AGENT_THREAD_LEASE_TTL_MS`); keep `runOwnership` retention well above its 30 s lease.
- **Schema control:** run `init()` once at deploy with an admin role, `disableInit: true` at runtime (PG, MongoDB, Oracle).
- **Redis/Valkey:** standalone servers only; no clustering.

### Recommendation summary

| Situation | Choice |
| --- | --- |
| Local dev (this repo today) | `LibSQLStore` default + `DuckDBStore().observability` |
| Single small server, persistent disk | `LibSQLStore` file or Turso; ClickHouse or PG for traces if volume grows |
| Production, multiple instances | `PostgresStore` (or `MemoryPG`/`WorkflowsPG`/`ScoresPG` domains) + ClickHouse observability + shared PubSub backend for OM |
| Need vectors with no extra infra | `PgVector` alongside PG, or `LibSQLVector` alongside libSQL |
| Serverless, ephemeral FS | Turso libSQL, managed PG, or Upstash (fixed plan) |

---

## Gotchas and deprecations

### Memory

1. OM with an adapter that doesn't support it turns off without a warning and stored history doesn't load. Check the OM adapter list.
2. OM requires a thread on every call, else `OBSERVATIONAL_MEMORY_THREAD_ID_REQUIRED`.
3. `lastMessages` does nothing under OM (MessageHistory is skipped). Leave it out.
4. `lastMessages` counts tool calls, tool results and signals; the sliding window invalidates prompt caching each turn past the limit.
5. Setting `messageHistory` without `lastMessages` removes the default 10-message cap.
6. Setting top-level OM `model` together with `observation.model` or `reflection.model` throws.
7. Some OM options validate on first use, not construction (e.g. `shareTokenBudget: true` with async buffering on). Read the error, don't retry.
8. With async buffering, call `await memory.settled()` before closing storage or exiting, or background work is lost. Scoped `settled({ threadId })` doesn't cover other threads on shared storage.
9. `observation.activateAfterIdle`, `observation.activateOnProviderChange`, `reflection.activateAfterIdle`, `reflection.activateOnProviderChange` apply only to the standalone `ObservationalMemory` class; through `new Memory(...)` only the top-level `activateAfterIdle`/`activateOnProviderChange` apply.
10. `ModelByInputTokens` throws above its largest tier; OM then aborts via TripWire and the caller gets empty text.
11. OM `failurePolicy: 'continue'` has no backstop: pending messages grow until the context limit.
12. OM token counts are local estimates; provider counts are higher (attachments). Keep `observeOnContextOverflow: true`.
13. Mastra Gateway project keys (`msk_...`) store observations on the gateway, so your storage stays empty and `memory.recall()` returns nothing; with your own provider key or memory disabled for the project, nobody stores the thread.
14. Thread owner (`resourceId`) is fixed at creation; reusing a thread ID across owners causes query errors. Transfer only with `updateThreadResourceId()` from a trusted context.
15. Memory APIs enforce no access control; the memory HTTP endpoints are unauthenticated unless `server.auth` is configured.
16. Working memory: `template` and `schema` are mutually exclusive; templates replace whole content; switching scope hides the other scope's data; resource scope only on libSQL, PG, OracleDB, Upstash, MongoDB.
17. `mergeWorkingMemory()` throws unless schema-based, resource-scoped and on an atomic adapter (`@mastra/pg`).
18. `useStateSignals` renames the tool to `setWorkingMemory`; not supported with template `version: 'vnext'`.
19. Semantic recall: embedder required unless the vector store self-embeds; `embeddingDimension` mismatch throws `MASTRA_MEMORY_EMBEDDING_DIMENSION_MISMATCH`; vector index dimensions can't change after creation; filter metadata is frozen at save time; `maxChunkChars` only on the constructor; saving a shorter message leaves stale chunk rows until `updateMessages()` or delete; MongoDB auto embedding is eventually consistent.
20. Doc conflict: the memory-processors page shows `semanticRecall: { enabled: true }` and `workingMemory: { enabled: true }` as top-level `Memory` constructor keys, while the Memory class reference documents them under `options`. Use `options.semanticRecall` / `options.workingMemory`.
21. Doc conflict: the semantic recall page comments that LibSQL storage and vector are "the default if omitted", while the Memory class reference says omitted storage falls back to the Mastra instance and throws if none. Always configure storage explicitly.
22. Adding a memory processor manually to `inputProcessors`/`outputProcessors` disables the automatic one.
23. Processor `abort()` saves nothing; caller `abortSignal` saves the user message and partial answer.
24. `cloneThread`/`copyThread` don't copy source metadata (only a `clone` record); only the current OM generation is cloned.
25. Multi-user `attributes` names must be valid XML names; set them server side.
26. Subagent threads skip `generateTitle`; subagent resources are always `{parentResourceId}-{agentName}`.
27. `scopes` resolvers must return every `resource:`/`thread:` scope they receive; conflicting values with `memory.*` throw.

### Storage

28. Always pass `id` to stores. The memory quickstart explicitly says to add `id` to `LibSQLStore`, yet the evals overview example omits it, and the DynamoDB TTL example uses `name:` instead of `id:`.
29. Stores used outside `Mastra` need `await storage.init()`; otherwise operations fail silently or throw.
30. Relative `file:./mastra.db` resolves per process working directory; use an absolute path to share with Studio.
31. Doc conflict: libSQL storage docs say `syncInterval` is seconds; the libSQL vector docs say milliseconds. Verify against types before relying on it.
32. Composite: a domain set to `false` doesn't fall back to `default`; stores created only to supply a domain must be closed by you.
33. DuckDB supports only `observability` and isn't for production.
34. DynamoDB, Upstash, Convex, Cloudflare don't support observability; route it with composite storage.
35. Upstash pay-as-you-go can be expensive due to command volume.
36. Redis Cluster and Valkey Cluster aren't supported.
37. Aurora DSQL has no extensions (no pgvector), async-only index creation, OCC retries, 60 minute connections.
38. Retention: `prune()` never runs automatically, doesn't reclaim disk, and can't prune `observational_memory`; first prune of a big table builds an index once; too-short `runOwnership` maxAge can drop running executions' ownership.
39. MongoDB `url` option is deprecated: use `uri`.
40. `ObservabilityStorageClickhouse` is legacy (still supported); use `ObservabilityStorageClickhouseVNext`. Don't set `replication` on ClickHouse Cloud.
41. Next.js HMR creates duplicate store instances; cache on `global`.
42. Version skew: the `@mastra/memory@1.41.2` OM page omits `@mastra/mssql` from OM adapters and has an older Knowledge alpha warning ("doesn't guarantee isolation between scopes yet"). Core `1.85.0` docs are newer; prefer them.

### RAG

43. Doc conflict: RAG overview and GraphRAG pages call `doc.chunk({ strategy: 'recursive', size: 512, overlap: 50, separator: '\n' })`, while the chunking page uses `maxSize` and `separators: ['\n']`. Prefer `maxSize`/`separators` (the dedicated chunking page) and check the installed `@mastra/rag` types.
44. Index naming rules differ per store (hyphens invalid in PgVector, libSQL, MongoDB, Astra; uppercase invalid in Pinecone, OpenSearch, Elasticsearch, S3 Vectors, Cloudflare, Azure).
45. `databaseConfig` merges every configured block into query params (e.g. `pgvector.minScore` also filters LibSQL). Pass only the block for the store you query.
46. MongoDB filters on undeclared fields fall back to a pre-filter limited by the 16 MB BSON document size.
47. PgVector IVFFlat (default) doesn't use the index under filters; use HNSW with pgvector 0.8.0+.
48. Reranking semantic scoring needs `metadata.text` on each result.
49. FastEmbed truncates beyond 512 tokens; chunk to about `maxSize: 1500`. E5 vectors (1024 dims) can't mix with other embedders in one index.
50. Knowledge is alpha (API may change, no importers, no expiry); server-side write methods skip access checks; `addNote()` duplicates on rerun.

### Datasets and experiments

51. `listItems({ version })` alone returns a bare array: deprecated. Pass `page`/`perPage`.
52. `compareExperiments` HTTP route still accepts deprecated `{ experimentIdA, experimentIdB }`; unknown `baselineId` now throws `COMPARE_INVALID_INPUT` (earlier versions ignored it).
53. Experiment `completed` with `failedCount: 0` says nothing about quality; inspect scores per item. Averages hide individual failures.
54. Scorer sources never merge; `[]` blocks fallback, `null` restores inheritance.
55. Tool mocks are agent-target only; MySQL rejects them; mocked tool spans are flat.
56. `purgeItem` is irreversible, doesn't scrub `externalId`, needs MongoDB transactions.
57. `startExperimentAsync` with `persistence.experiments: 'none'` can't report completion without an `onEvent` observer.
58. `deleteExperiment` trace cascade needs `@mastra/core@1.65.0`+ and an observability store with trace deletion; partial trace deletion can happen; repeat the call.

### Evals

59. Resolve `runEvals` targets with `mastra.getAgent()`/`mastra.getWorkflow()`. Directly imported targets break registry lookups, skip score persistence and trace-based trajectories. Several doc examples (multi-turn, gates, evals-with-memory) import agents directly anyway.
60. Scorers passed to `runEvals` must be registered on `Mastra({ scorers })` for scores to persist (warning `Scorer with id <id> not found`).
61. `createScorer` requires `id`; the MastraScorer reference examples pass only `name`. Always set `id`.
62. Judge scores aren't clamped; thresholds must be within 0..1, so a 1 to 10 judge scale silently passes gates.
63. Multi-turn: prebuilt LLM judges see only the last assistant message; input-relative judges see only the first turn's input.
64. `targetOptions` in `runEvals` is global per call; no per-item memory override.
65. Scorer judge error-processor configuration didn't exist in `@mastra/core@1.49.0` (fine on 1.85.0). Legacy model adapters (`generateLegacy()`) bypass error processors.
66. `createClassifierScorer` evaluates every question configured on the classifier per run; use one question per classifier to limit cost.

### Deprecations (consolidated)

| Deprecated | Replacement |
| --- | --- |
| OM `scope: 'resource'` (logs warning; disables async buffering; no migration of observations) | thread scope + `retrieval`; Knowledge planned |
| `SerializedObservationalMemoryConfig.scope: 'resource'` | omit `scope` |
| Agent networks (`.network()`) | supervisor agents with `agent.stream()`/`generate()` |
| `listItems({ version })` bare array | paginated form |
| `compareExperiments` `{ experimentIdA, experimentIdB }` body | `experimentIds` + `baselineId` |
| MongoDB store `url` | `uri` |
| `TokenLimiterProcessor` `encoding` option (ignored) | none needed (tokenx) |
| `ObservabilityStorageClickhouse` (legacy, supported) | `ObservabilityStorageClickhouseVNext` |
| `content.toolInvocations`, `content.reasoning`, `content.experimental_attachments` mirrors | write `content.parts` |
| OM `model: 'default'` (legacy fixed default) | `'auto'` or explicit model |
