/**
 * Thin Anthropic Claude client. If ANTHROPIC_API_KEY is unset we throw,
 * and the caller falls back to a deterministic stub. This keeps the demo
 * runnable without a key while making real-AI mode trivial to flip on.
 */
import Anthropic from '@anthropic-ai/sdk';
import { env } from './env.js';

let client: Anthropic | null = null;

export function hasClaudeKey(): boolean {
  return Boolean(env.ANTHROPIC_API_KEY);
}

function getClient(): Anthropic {
  if (!hasClaudeKey()) {
    throw new Error('ANTHROPIC_API_KEY not set');
  }
  if (!client) {
    client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return client;
}

export interface AskOpts {
  system: string;
  user: string;
  maxTokens?: number;
}

export async function ask({ system, user, maxTokens = 600 }: AskOpts): Promise<string> {
  const c = getClient();
  const res = await c.messages.create({
    model: env.ANTHROPIC_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: user }]
  });
  // Claude returns an array of content blocks; we only need the text
  const textBlock = res.content.find((b: any) => b.type === 'text');
  if (textBlock && 'text' in textBlock) {
    return (textBlock as { type: 'text'; text: string }).text.trim();
  }
  return '';
}
