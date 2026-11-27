import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';

const sourced = z.object({
  claim: z.string(),
  sourceUrl: z.string().describe('URL of the page this came from'),
});

export const leadBriefSchema = z.object({
  identified: z.boolean().describe('false if the company could not be confidently identified'),
  companyName: z.string(),
  website: z.string().describe('"unknown" if not found'),
  summary: z.string().describe('Two or three sentences on what the company does and for whom'),
  facts: z.object({
    industry: z.string(),
    headquarters: z.string().describe('"unknown" if not stated by a source'),
    employeeCount: z.string().describe('As stated by a source, or "unknown". Never estimate.'),
    foundedYear: z.string().describe('"unknown" if not stated by a source'),
    offerings: z.array(z.string()),
  }),
  recentSignals: z.array(sourced).describe('News, funding, hiring, leadership changes in the last 12 months'),
  likelyPainPoints: z
    .array(z.object({ painPoint: z.string(), evidence: z.string() }))
    .describe('Inference, each tied to evidence'),
  outreachAngle: z.string().describe('One specific opening angle grounded in the signals above'),
  openQuestions: z.array(z.string()).describe('What could not be verified and is worth asking on a call'),
  sources: z.array(z.string()).describe('Every URL used'),
});

const research = createStep({
  id: 'research-company',
  description: 'Research the company on the web and return a structured, sourced brief',
  inputSchema: z.object({
    company: z.string().min(1),
    website: z.string().optional(),
    context: z.string().optional().describe('What you sell, so the angle fits your offer'),
  }),
  outputSchema: leadBriefSchema,
  execute: async ({ inputData, mastra }) => {
    const agent = mastra.getAgent('leadResearchAgent');
    const prompt = [
      `Research this company and produce a prospect brief: ${inputData.company}`,
      inputData.website ? `Website: ${inputData.website}` : '',
      inputData.context ? `Our offer, for the outreach angle: ${inputData.context}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const result = await agent.generate(prompt, {
      // A second, cheaper pass turns the research into validated JSON. This avoids
      // mixing native tools and structured output in one model call.
      structuredOutput: { schema: leadBriefSchema, model: 'anthropic/claude-haiku-5-5' },
    });
    return result.object;
  },
});

export const leadBriefWorkflow = createWorkflow({
  id: 'lead-brief',
  inputSchema: research.inputSchema,
  outputSchema: leadBriefSchema,
})
  .then(research)
  .commit();
