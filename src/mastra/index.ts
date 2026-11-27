import { Mastra } from '@mastra/core/mastra';
import { SimpleAuth } from '@mastra/core/server';
import { LibSQLStore } from '@mastra/libsql';
import { DuckDBStore } from '@mastra/duckdb';
import { MastraCompositeStore } from '@mastra/core/storage';
import {
  MastraStorageExporter,
  MastraPlatformExporter,
  Observability,
  SensitiveDataFilter,
} from '@mastra/observability';
import { agent } from './agents/agent';
import { leadResearchAgent } from './agents/lead-research-agent';
import { leadBriefWorkflow } from './workflows/lead-brief';
import { startScheduleTool, stopScheduleTool } from './tools/schedule-tools';

// All persistent state lives under DATA_DIR so one volume holds it in Docker.
const dataDir = process.env.DATA_DIR || '.';

// Bearer-token auth for the API and Studio. Required in production because the
// agent can run shell commands in its workspace: an open port is an open shell.
const apiTokens = (process.env.AGENT_API_TOKENS || '')
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);

if (process.env.NODE_ENV === 'production' && apiTokens.length === 0) {
  throw new Error('AGENT_API_TOKENS must be set in production. Refusing to start an unauthenticated server.');
}

const auth =
  apiTokens.length > 0
    ? new SimpleAuth<{ id: string }>({
        tokens: Object.fromEntries(apiTokens.map((token, i) => [token, { id: `token-${i + 1}` }])),
        // Each token owns its own memory and threads. Without this, any valid token
        // can read and write threads under any resource ID supplied by the client.
        mapUserToResourceId: (user) => user.id,
      })
    : undefined;

// Traces stay local by default. They go to Mastra Platform only if you opt in with a token.
const exporters = [
  new MastraStorageExporter(),
  ...(process.env.MASTRA_PLATFORM_ACCESS_TOKEN ? [new MastraPlatformExporter()] : []),
];

export const mastra = new Mastra({
  bundler: {
    externals: ['@duckdb/node-bindings'],
  },
  server: {
    host: process.env.MASTRA_HOST || 'localhost',
    port: Number(process.env.PORT) || 4111,
    ...(auth ? { auth } : {}),
  },
  agents: { agent, leadResearchAgent },
  workflows: { leadBriefWorkflow },
  tools: { startScheduleTool, stopScheduleTool },
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({
      id: 'mastra-storage',
      url: process.env.TURSO_DATABASE_URL || `file:${dataDir}/mastra.db`,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    }),
    domains: {
      observability: await new DuckDBStore({ path: `${dataDir}/mastra.duckdb` }).getStore('observability'),
    },
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters,
        spanOutputProcessors: [new SensitiveDataFilter()],
      },
    },
  }),
});
