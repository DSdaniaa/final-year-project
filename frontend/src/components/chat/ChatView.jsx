'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Sparkles, Trash2, AlertCircle, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { apiGet, apiPost } from '@/lib/api';
import { createClient } from '@/lib/supabase';
import ChatBubble, { TypingBubble } from './ChatBubble';
import ChatInput from './ChatInput';

const STARTER_QUESTIONS = [
  'How should I layer retinol with moisturizer?',
  'What does niacinamide actually do?',
  "I'm getting hormonal breakouts on my chin — any ingredient tips?",
  'Why does my skin feel tight after cleansing?',
];

export default function ChatView() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');
  const [clearing, setClearing] = useState(false);
  const scrollerRef = useRef(null);

  // Load history on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet('/chat/history');
        setMessages(res.data || []);
      } catch (e) {
        // Non-fatal — just start fresh
        console.warn('history load failed', e);
      } finally {
        setLoadingHistory(false);
      }
    })();
  }, []);

  // Auto-scroll on new messages / sending state
  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  async function send() {
    const text = input.trim();
    if (!text) return;

    setError('');
    setSending(true);

    // Optimistic add of user msg
    const tempUser = { id: `tmp-${Date.now()}`, role: 'user', message: text };
    setMessages((m) => [...m, tempUser]);
    setInput('');

    try {
      const res = await apiPost('/chat/message', { message: text });
      const reply = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        message: res.reply,
        was_redirected: res.was_redirected,
        redirect_to: res.redirect_to,
      };
      setMessages((m) => [...m, reply]);
    } catch (e) {
      setError(e.message || 'Could not send message.');
      // Roll back the optimistic user message so they can retry
      setMessages((m) => m.filter((x) => x.id !== tempUser.id));
      setInput(text);
    } finally {
      setSending(false);
    }
  }

  async function clearChat() {
    if (!messages.length || clearing) return;
    if (!confirm('Clear your full chat history? This cannot be undone.')) return;

    setClearing(true);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      const res = await fetch(
        `${window.location.protocol}//${window.location.hostname}:8000/api/v1/chat/history`,
        { method: 'DELETE', headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!res.ok) throw new Error('Server rejected the request.');
      setMessages([]);
    } catch (e) {
      setError(e.message || 'Could not clear chat.');
    } finally {
      setClearing(false);
    }
  }

  function sendStarter(q) {
    setInput(q);
    // Defer submit so the input visibly fills first.
    setTimeout(() => {
      const tempUser = { id: `tmp-${Date.now()}`, role: 'user', message: q };
      setMessages((m) => [...m, tempUser]);
      setSending(true);
      apiPost('/chat/message', { message: q })
        .then((res) => {
          setMessages((m) => [
            ...m,
            {
              id: `asst-${Date.now()}`,
              role: 'assistant',
              message: res.reply,
              was_redirected: res.was_redirected,
              redirect_to: res.redirect_to,
            },
          ]);
          setInput('');
        })
        .catch((e) => {
          setError(e.message || 'Could not send.');
          setMessages((m) => m.filter((x) => x.id !== tempUser.id));
        })
        .finally(() => setSending(false));
    }, 60);
  }

  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-[calc(100dvh-180px)] flex-col gap-3 md:h-[calc(100dvh-140px)]">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-sage-700">Module 5</p>
          <h1 className="mt-1 font-display text-3xl italic leading-tight text-sage-800 md:text-4xl">
            Skincare Assistant
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-500">
            Ask any skincare question. Off-topic asks get a polite no, and
            things like recipes or food guidance get redirected to the
            right tab.
          </p>
        </div>
        {hasMessages && (
          <button
            onClick={clearChat}
            disabled={clearing}
            className="rounded-pill px-3 py-2 text-xs text-ink-500 hover:bg-cream-100 hover:text-ink-700 disabled:opacity-50"
            aria-label="Clear chat"
          >
            <Trash2 size={14} className="inline" strokeWidth={1.5} />
            <span className="ml-1 hidden sm:inline">Clear</span>
          </button>
        )}
      </header>

      {/* Messages */}
      <div
        ref={scrollerRef}
        className="flex-1 overflow-y-auto rounded-3xl bg-cream-100/40 p-3 md:p-4"
      >
        {loadingHistory ? (
          <div className="flex h-full items-center justify-center text-sm text-ink-500">
            <Loader2 size={16} className="mr-2 animate-spin" />
            Loading chat...
          </div>
        ) : !hasMessages ? (
          <EmptyState onPick={sendStarter} />
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <ChatBubble
                key={m.id || `${m.role}-${m.created_at}`}
                role={m.role}
                message={m.message}
                redirect_to={m.redirect_to}
              />
            ))}
            {sending && <TypingBubble />}
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-2xl bg-blush-100 px-4 py-3 text-sm text-ink-700">
          <AlertCircle size={14} className="mr-1 inline" /> {error}
        </p>
      )}

      <ChatInput
        value={input}
        onChange={setInput}
        onSubmit={send}
        sending={sending}
      />
    </div>
  );
}

function EmptyState({ onPick }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-4 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-3xl bg-sage-700 text-cream-50 shadow-card">
        <MessageCircle size={28} strokeWidth={1.5} />
      </div>
      <div>
        <h2 className="font-display text-2xl italic text-sage-800">
          How can I help?
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Try one of these or ask anything skincare-related.
        </p>
      </div>
      <div className="grid w-full max-w-md gap-2">
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="group flex items-start gap-3 rounded-2xl bg-cream-100 px-4 py-3 text-left text-sm text-ink-700 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
          >
            <Sparkles
              size={14}
              strokeWidth={1.5}
              className="mt-0.5 flex-shrink-0 text-sage-700"
            />
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
