import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  MapPin,
  MessageCircleHeart,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { generateAerisChatReply } from '../services/aiEngine';
import type {
  ChatActionSuggestion,
  ChatMessage,
  CityAirProfile,
  UserPreferences,
} from '../types/aeris';

interface AskAerisViewProps {
  air: CityAirProfile;
  prefs: UserPreferences;
  messages: ChatMessage[];
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onAddRoutineAction: (action: ChatActionSuggestion) => void;
}

const SUGGESTED_PROMPTS = [
  'Is it safe for my child to play outside today?',
  'Should I open my windows right now?',
  'I travel to college on a bike. What should I change?',
  'How can I improve air quality without buying an air purifier?',
  'Can I go running this evening?',
  'Why is PM2.5 dangerous?',
];

export const AskAerisView: React.FC<AskAerisViewProps> = ({
  air,
  prefs,
  messages,
  onMessagesChange,
  onAddRoutineAction,
}) => {
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bottomRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [messages, isThinking]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isThinking) return;

    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const userMsg: ChatMessage = {
      id: `u-${uid}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };

    onMessagesChange((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const reply = await generateAerisChatReply(trimmed, air, prefs);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'aeris',
        text: reply.text,
        reasoning: reply.reasoning,
        uncertaintyNote: reply.uncertaintyNote,
        suggestedAction: reply.suggestedAction,
        addedToRoutine: false,
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      };
      onMessagesChange((prev) => [...prev, botMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleAddAction = (msgId: string, action: ChatActionSuggestion) => {
    onAddRoutineAction(action);
    onMessagesChange((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, addedToRoutine: true } : m))
    );
  };

  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className={i > 0 ? 'mt-2' : ''}>
          {parts.map((part, idx) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={idx} className="font-semibold text-[#254334]">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={idx}>{part}</span>
            )
          )}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Header + Active Context Pill */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <MessageCircleHeart className="h-3.5 w-3.5 text-[#8BAF95]" />
            Everyday Environmental Companion
          </span>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#254334]">
            Ask AERIS
          </h1>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            Clear, grounded lifestyle guidance—no fear-mongering, no medical diagnosis, and transparent about uncertainty.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs aeris-border">
          <MapPin className="h-3.5 w-3.5 text-[#8BAF95]" />
          <span className="font-semibold text-[#254334]">{air.city}</span>
          <span className="text-[#79847A]">·</span>
          <span className="font-semibold text-[#254334] tabular-nums">AQI {air.aqi}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              air.dataMode === 'demo'
                ? 'bg-[#F9F0DD] text-[#6E4E16]'
                : 'bg-[#E6F0E5] text-[#254334]'
            }`}
          >
            {air.dataMode === 'demo' ? 'Demo mode' : 'Live context'}
          </span>
        </div>
      </div>

      {/* Suggested Starter Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendPrompt(prompt)}
            disabled={isThinking}
            className="rounded-full bg-white px-3.5 py-2 text-xs font-medium text-[#254334] aeris-border hover:bg-[#E6F0E5]/70 transition-colors disabled:opacity-50 text-left"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Surface */}
      <div className="rounded-3xl bg-white aeris-border aeris-card-shadow flex flex-col overflow-hidden">
        <div className="p-5 sm:p-7 space-y-6 max-h-[540px] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[78%] rounded-3xl px-5 py-4 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#254334] text-[#F7F7F1] rounded-br-md'
                    : 'bg-[#F7F7F1] text-[#26352C] rounded-bl-md aeris-border'
                }`}
              >
                {msg.sender === 'aeris' && (
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8BAF95]">
                    <Sparkles className="h-3 w-3" />
                    AERIS Guidance · {msg.timestamp}
                  </div>
                )}

                <div>{renderFormattedText(msg.text)}</div>

                {msg.reasoning && (
                  <div className="mt-3 rounded-2xl bg-white/85 p-3 text-xs text-[#79847A] aeris-border">
                    <strong className="text-[#254334]">Why this recommendation: </strong>
                    {msg.reasoning}
                  </div>
                )}

                {msg.uncertaintyNote && (
                  <p className="mt-2 text-[11px] text-[#79847A] italic">
                    Note: {msg.uncertaintyNote}
                  </p>
                )}

                {msg.suggestedAction && (
                  <div className="mt-3 pt-3 border-t border-[#26352C]/10">
                    <button
                      type="button"
                      disabled={msg.addedToRoutine}
                      onClick={() => handleAddAction(msg.id, msg.suggestedAction!)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                        msg.addedToRoutine
                          ? 'bg-[#E6F0E5] text-[#254334]'
                          : 'bg-[#254334] text-white hover:bg-[#1b3327]'
                      }`}
                    >
                      {msg.addedToRoutine ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added to My Routine
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          {msg.suggestedAction.label}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#79847A]">
              <Loader2 className="h-4 w-4 animate-spin text-[#8BAF95]" />
              Reviewing {air.city} air conditions & your preferences...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="border-t border-[#26352C]/8 bg-[#F7F7F1]/70 p-3 sm:p-4 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${air.city} air, masks, exercise, windows, or kids...`}
            className="flex-1 rounded-full bg-white px-4 py-3 text-sm text-[#26352C] placeholder:text-[#79847A] aeris-border focus:outline-none focus:ring-2 focus:ring-[#8BAF95]"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            aria-label="Send message to AERIS"
            className="inline-flex h-11 w-11 sm:w-auto sm:px-5 items-center justify-center gap-1.5 rounded-full bg-[#254334] text-xs font-semibold text-white hover:bg-[#1b3327] disabled:opacity-50 transition-colors"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
