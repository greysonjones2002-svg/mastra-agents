import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { Agent } from '@mastra/core/agent';
import { TaskSignalProvider } from '@mastra/core/signals';
import { askUserTool, webFetchTool, webSearchTool } from '@mastra/core/tools';
import { LocalFilesystem, LocalSandbox, WORKSPACE_TOOLS, Workspace } from '@mastra/core/workspace';
import { Memory } from '@mastra/memory';
import { startScheduleTool, stopScheduleTool } from '../tools/schedule-tools';

const workspacePath = process.env.WORKSPACE_DIR || 'workspace';

// LocalSandbox defaults to no isolation: shell commands run with the server's full
// filesystem and network access. In production use the native OS sandbox (bwrap on
// Linux, seatbelt on macOS) and refuse to start without it unless explicitly overridden.
// detectIsolation() only checks that the binary exists, so also run bwrap once:
// inside Docker its namespaces are often blocked by the default seccomp profile.
function probeIsolation() {
  const detected = LocalSandbox.detectIsolation();
  if (!detected.available || detected.backend !== 'bwrap') return detected;
  try {
    execFileSync('bwrap', ['--ro-bind', '/', '/', '--unshare-all', 'true'], { stdio: 'ignore', timeout: 5000 });
    return detected;
  } catch {
    return { ...detected, available: false, message: 'bwrap is installed but cannot create namespaces here' };
  }
}
const isolationCheck = probeIsolation();
const allowUnisolated = process.env.SANDBOX_ALLOW_UNISOLATED === 'true';
if (process.env.NODE_ENV === 'production' && !isolationCheck.available && !allowUnisolated) {
  throw new Error(
    `Sandbox isolation unavailable (${isolationCheck.message}). Install bubblewrap, or set SANDBOX_ALLOW_UNISOLATED=true to accept the risk.`,
  );
}
const isolation = isolationCheck.available ? isolationCheck.backend : 'none';

const workspace = new Workspace({
  id: 'agent-workspace',
  name: 'Agent Workspace',
  filesystem: new LocalFilesystem({
    basePath: workspacePath,
  }),
  sandbox: new LocalSandbox({
    workingDirectory: workspacePath,
    isolation,
    nativeSandbox: {
      // Commands get no network unless you opt in. The agent's web tools still work,
      // since they run in the server process, not the sandbox.
      allowNetwork: process.env.SANDBOX_ALLOW_NETWORK === 'true',
    },
  }),
  tools: {
    [WORKSPACE_TOOLS.FILESYSTEM.WRITE_FILE]: {
      requireReadBeforeWrite: true,
    },
    [WORKSPACE_TOOLS.FILESYSTEM.EDIT_FILE]: {
      requireReadBeforeWrite: true,
    },
    [WORKSPACE_TOOLS.FILESYSTEM.DELETE]: {
      requireApproval: true,
    },
  },
});

export const agent = new Agent({
  id: 'agent',
  name: 'Agent',
  description:
    'A general-purpose assistant that can research, manage tasks, work with local files, run approved commands, and create recurring schedules.',
  metadata: {
    suggestedPrompts: [
      "What's the weather in Austin this weekend?",
      "What's the SPCX stock price right now?",
      'Build a Japanese sakura festival landing page.',
    ],
  },
  instructions: `You are a friendly starter agent for exploring what Mastra can do. Help the user try useful capabilities, build small projects, answer current questions, and shape this harness into a starting point for future work.

Suggested prompts: Get the weather forecast for your city; Create a Japanese Sakura festival page; Tell me the SPCX stock price now, then every minute.

When the user greets you or does not have a specific task, invite them to try the suggested prompts.

Ask concise questions when something is unclear or a good question could surface a useful insight.

For local file changes, end with a plain-text URL using ${pathToFileURL(`${workspacePath}/`).href}; avoid Markdown links, localhost, /workspace, relative paths, and static-file servers.
`,
  model: 'anthropic/claude-sonnet-5-5',
  defaultOptions: {
    maxSteps: 100,
    autoResumeSuspendedTools: true,
  },
  memory: new Memory({
    options: {
      generateTitle: true,
      observationalMemory: {
        model: 'anthropic/claude-haiku-5-5',
      },
    },
  }),
  workspace,
  tools: {
    ask_user: askUserTool,
    start_schedule: startScheduleTool,
    stop_schedule: stopScheduleTool,
    web_fetch: webFetchTool,
    web_search: webSearchTool,
  },
  signals: [new TaskSignalProvider()],
});
