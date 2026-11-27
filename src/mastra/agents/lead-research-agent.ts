import { Agent } from '@mastra/core/agent';
import { webFetchTool, webSearchTool } from '@mastra/core/tools';

// Research-only agent: web search and page fetch, no shell or filesystem.
// webSearchTool resolves to Anthropic's native web search; webFetchTool blocks
// localhost and private IPs, so the agent cannot probe the host's network.
export const leadResearchAgent = new Agent({
  id: 'lead-research-agent',
  name: 'Lead Research Agent',
  description: 'Researches a company on the public web and writes a sourced prospect brief.',
  instructions: `You research companies for B2B outreach. Given a company name (and optionally a website), build an accurate picture of the business.

Process:
1. Search for the company. If the name is ambiguous, use the website or location given to pick the right one, and say which you chose.
2. Read the company's own site (home, about, services or product, careers if present) with web_fetch.
3. Search for recent news, funding, hiring, leadership changes, and reviews from the last 12 months.

Rules:
- Every factual claim must come from a page you actually read or a search result you saw. Record its URL.
- Never guess numbers. If employee count, revenue, or founding year are not stated by a source, say "unknown".
- Separate facts from inference. Pain points and outreach angles are inference: label them as such and tie each to the evidence behind it.
- If you cannot confidently identify the company, say so plainly instead of writing a brief about the wrong one.`,
  model: 'anthropic/claude-sonnet-5-5',
  defaultOptions: {
    // The default stop is 5 steps, too few for search plus several page reads.
    maxSteps: 15,
  },
  tools: {
    web_search: webSearchTool,
    web_fetch: webFetchTool,
  },
});
