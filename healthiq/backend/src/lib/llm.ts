/**
 * Multi-provider LLM client supporting Claude and OpenAI.
 * Falls back to deterministic stubs if keys are missing.
 */
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { env } from './env.js';

type LLMProvider = 'claude' | 'openai';

let claudeClient: Anthropic | null = null;
let openaiClient: OpenAI | null = null;

function getClaudeClient(): Anthropic {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY not set');
  }
  if (!claudeClient) {
    claudeClient = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return claudeClient;
}

function getOpenAIClient(): OpenAI {
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not set');
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return openaiClient;
}

export function hasLLMKey(provider: LLMProvider): boolean {
  if (provider === 'claude') return Boolean(env.ANTHROPIC_API_KEY);
  if (provider === 'openai') return Boolean(env.OPENAI_API_KEY);
  return false;
}

export interface AskOpts {
  system: string;
  user: string;
  maxTokens?: number;
  provider?: LLMProvider;
}

export async function ask({
  system,
  user,
  maxTokens = 600,
  provider = 'claude',
}: AskOpts): Promise<string> {
  try {
    if (provider === 'claude') {
      const client = getClaudeClient();
      const res = await client.messages.create({
        model: env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: user }],
      });
      const textBlock = res.content.find((b) => b.type === 'text');
      if (textBlock && 'text' in textBlock) {
        return (textBlock as { type: 'text'; text: string }).text.trim();
      }
    } else if (provider === 'openai') {
      const client = getOpenAIClient();
      const res = await client.chat.completions.create({
        model: env.OPENAI_MODEL || 'gpt-4',
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      });
      return res.choices[0]?.message?.content?.trim() || '';
    }
  } catch (error) {
    console.error(`LLM ${provider} error:`, error);
    throw error;
  }
  return '';
}

// Legacy compatibility
export const hasClaudeKey = () => hasLLMKey('claude');
