import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { hireMailto } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';

interface TeamChatBoxProps {
  /** Role the visitor is looking at, used as the email subject. */
  roleLabel: string;
}

/**
 * The game's team chat, made honest: whatever the visitor types becomes the
 * body of an email to Tarun, opened in their own mail app.
 */
export const TeamChatBox: React.FC<TeamChatBoxProps> = ({ roleLabel }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    valAudio.playChatSend();
    window.location.href = hireMailto(roleLabel, text);
    setInput('');
  };

  // Below lg it lines up with the ability box's content, inset by that box's padding.
  return (
    <div className="relative z-20 mx-4 sm:mx-5 lg:mx-0 lg:w-full lg:max-w-[380px] pointer-events-auto">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 pl-3 pr-1 h-11 bg-[#0F1923]/72 backdrop-blur-md border border-white/20 focus-within:border-[#ECE8B1] transition-colors shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
      >
        <label
          htmlFor="team-chat-input"
          className="font-val-label text-[13px] font-semibold text-sky-300 shrink-0 select-none"
        >
          (Team)
        </label>
        <input
          id="team-chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message Tarun by email"
          enterKeyHint="send"
          className="w-full min-w-0 bg-transparent text-sm font-val-body text-white placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send as email"
          disabled={!input.trim()}
          className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-[#ECE8B1] disabled:opacity-40 disabled:hover:text-slate-300 transition-colors cursor-pointer disabled:cursor-default shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
