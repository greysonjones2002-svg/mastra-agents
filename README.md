# mastra-agents

Welcome to your new [Mastra](https://mastra.ai) project! We're excited to see what you build.

This starter provides you with a general-purpose Mastra agent that can research current information, manage multi-step tasks, work with local files, run approved shell commands, and create recurring schedules.

## Features

- A local `workspace/` for files and command execution (created under `src/mastra/public/workspace/` when running `mastra dev`)
- Approval gates for file changes, deletions, and shell commands
- Conversation memory, generated thread titles, and task tracking
- Built-in web search and direct web page fetching
- Recurring schedules that persist across restarts
- Local libSQL storage and DuckDB observability, with optional Turso storage
- A bundled Mastra skill that helps coding agents use current Mastra APIs

## Get started

Set your `ANTHROPIC_API_KEY` in `.env` or in your environment, then run:

```shell
npm run dev
```

Open [http://localhost:4111](http://localhost:4111) in your browser to access [Mastra Studio](https://mastra.ai/docs/studio/overview).

Select **Agent** in Mastra Studio and try one of these prompts:

- `Get the weather forecast for Austin this weekend.`
- `Create a landing page for a Japanese sakura festival.`
- `Check the SPCX stock price now, then check it every minute.`

The agent asks for approval before it changes files or runs commands. When it creates a schedule, it returns an ID that you can use to pause the schedule.

## Workspace safety

The local filesystem tools stay inside the `workspace/` directory, which resolves relative to the server's working directory (`src/mastra/public/workspace/` during `mastra dev`). Shell commands start in that directory, but `LocalSandbox` does not provide operating-system isolation by default. Review command approvals carefully, and do not expose this template through an unauthenticated public server.

## Mastra reference

`docs/mastra-reference/` holds a distilled, version-matched reference built from every page of the docs bundled with the installed Mastra packages. Read it before writing Mastra code; the APIs are newer than most AI models' training data.

## Lead research agent

`lead-research-agent` researches a company on the public web. It has two tools, Anthropic's native web search and page fetch, and no shell or file access. The `lead-brief` workflow wraps it and returns a validated JSON brief: summary, facts, recent signals with source URLs, likely pain points with evidence, an outreach angle, open questions, and every source used. Unknown facts come back as `"unknown"`, never estimates.

Run it from Studio (Workflows, then lead-brief), or over the API:

```shell
curl -X POST https://your-host/api/workflows/leadBriefWorkflow/start-async \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"inputData":{"company":"Acme Roofing","website":"acmeroofing.com","context":"What you sell, for the outreach angle"}}'
```

Cost: each brief is one Sonnet research run (up to 15 steps) plus one Haiku pass to structure it, plus Anthropic's per-search fee for web search. Check a few briefs by hand before trusting it on a list.

## Self-hosting

This repo is set up to run on your own server with Docker. Studio and the API ship in one container.

1. Copy `.env.example` to `.env`. Set `ANTHROPIC_API_KEY`, and set `AGENT_API_TOKENS` to a long random value (`openssl rand -hex 32`).
2. Start it:

   ```shell
   docker compose up -d --build
   ```

3. The server listens on `127.0.0.1:4111`. Put a TLS reverse proxy in front of it (Caddy is the least work) and point your domain at it.
4. Open Studio and enter your token when it asks. API calls send `Authorization: Bearer <token>`.

What the self-host config changes from the stock template:

- **Auth is enforced.** With `NODE_ENV=production`, the server refuses to start unless `AGENT_API_TOKENS` is set. This matters because the agent has a shell sandbox, so an open port is an open shell.
- **Telemetry stays local.** Traces go to Mastra Platform only if you set `MASTRA_PLATFORM_ACCESS_TOKEN`.
- **All state is in one volume.** libSQL memory and threads, DuckDB traces, and the agent workspace all live under `/data`. Back up the `mastra-data` volume.
- **Per-token isolation.** Each token maps to its own resource ID via `mapUserToResourceId`, so one token cannot read another's threads even if the client asks for a different resource ID. Verified: a thread created under a forged resource ID is stored under the caller's own ID.
- **Sandboxed shell.** The agent's shell commands run under bubblewrap: no network, no secrets in the environment, writes limited to the workspace. In production the server probes bwrap at startup and refuses to start if it cannot create namespaces, unless `SANDBOX_ALLOW_UNISOLATED=true`.
- **No CLI telemetry.** `MASTRA_TELEMETRY_DISABLED=1` is set in the image.
- **Non-root container**, Debian slim base (DuckDB needs glibc).

### Bubblewrap inside Docker (check this on first deploy)

Docker's default seccomp profile often blocks the user namespaces bwrap needs. If it does, the container exits with `Sandbox isolation unavailable`. That is deliberate: it fails closed instead of silently running commands unsandboxed. Pick one:

1. Allow namespaces for this container only, by adding to the service in `docker-compose.yml`:
   ```yaml
   security_opt:
     - seccomp=unconfined
     - apparmor=unconfined
   ```
   This weakens the container's own syscall filter to make room for bwrap's stronger per-command sandbox.
2. Remove the shell sandbox from the agent if it doesn't need one (most client-facing agents don't).
3. Set `SANDBOX_ALLOW_UNISOLATED=true` and rely on the container alone. Weakest option.

Verified in development on Linux: with bwrap on, commands could not write outside the workspace, read host files, see `ANTHROPIC_API_KEY`, or reach the network. Not yet verified inside the Docker image.

Running on more than one replica: point `TURSO_DATABASE_URL` at Turso, or swap the default store to `@mastra/pg`. The local SQLite file only works with a single instance.

## Storage

The default `file:./mastra.db` database stores agent memory, tasks, and schedules locally. To use Turso, set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env`.

Recurring schedules continue to use model tokens until you pause them. Ask the agent to pause a schedule with the ID returned by `start_schedule`.

## Making it yours

- Edit `src/mastra/agents/agent.ts` to change the model, instructions, memory, workspace, or approval policy.
- Edit `src/mastra/tools/` to customize scheduling.
- Edit `src/mastra/index.ts` to change storage and observability.
- Add files or reusable skills under `src/mastra/public/workspace/` for the agent to use during `mastra dev`.

## Learn more

To learn more about Mastra, visit our [documentation](https://mastra.ai/docs/). If you're new to AI agents, check out our [course](https://mastra.ai/learn) and [YouTube videos](https://youtube.com/@mastra-ai). You can also join our [Discord](https://discord.gg/mastra-ai) community to get help and share your projects.

## Deploy to the Mastra platform

The [Mastra platform](https://projects.mastra.ai) provides two products for deploying and managing AI applications built with the Mastra framework. Learn more in the [Mastra platform documentation](https://mastra.ai/docs/mastra-platform/overview).
