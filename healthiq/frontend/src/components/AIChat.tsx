import { useEffect, useRef, useState } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { useChatMutation } from '../hooks/useHealth';
import { apiErrorMessage } from '../lib/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'How is my glucose trending?',
  'Am I missing any medication doses?',
  "What's my cardiovascular risk?",
  'When is my next appointment?',
];

export default function AIChat({ patientId }: { patientId?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Hi — I'm your HealthIQ assistant. Ask me about your vitals, labs, medications, or upcoming visits.",
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [provider, setProvider] = useState<'claude' | 'openai'>('claude');
  const endRef = useRef<HTMLDivElement | null>(null);
  const mutation = useChatMutation();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, mutation.isPending]);

  async function send(prompt?: string) {
    const text = (prompt ?? input).trim();
    if (!text || mutation.isPending) return;
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setInput('');
    try {
      const r = await mutation.mutateAsync({ message: text, patientId, provider });
      setMessages((m) => [...m, { role: 'assistant', content: r.reply }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: `Sorry — request failed (${apiErrorMessage(e)}).` },
      ]);
    }
  }

  return (
    <div className="card flex flex-col h-[480px]">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="card-title">AI Assistant</div>
          <div className="text-base font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
            <Sparkles size={14} className="text-clinical-500" />
            Ask anything about your health
          </div>
        </div>
        <select
          value={provider}
          onChange={(e) => setProvider(e.target.value as 'claude' | 'openai')}
          className="text-sm border border-slate-200 rounded px-2 py-1"
        >
          <option value="claude">Claude</option>
          <option value="openai">GPT-4</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={[
                'max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed',
                m.role === 'user'
                  ? 'bg-clinical-500 text-white rounded-br-sm'
                  : 'bg-slate-100 text-slate-800 rounded-bl-sm',
              ].join(' ')}
            >
              {m.content}
            </div>
          </div>
        ))}
        {mutation.isPending && (
          <div className="flex justify-start">
            <div className="bg-slate-100 text-slate-500 text-sm px-3 py-2 rounded-2xl rounded-bl-sm inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse [animation-delay:120ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse [animation-delay:240ms]" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="text-xs px-2.5 py-1 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Type a question…"
          className="flex-1 px-3 py-2 text-sm rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-clinical-500/20 focus:border-clinical-500"
        />
        <button
          onClick={() => send()}
          disabled={mutation.isPending || !input.trim()}
          className="p-2 rounded-lg bg-clinical-500 text-white hover:bg-clinical-600 disabled:opacity-60"
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
