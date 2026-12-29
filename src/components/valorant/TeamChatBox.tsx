import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { hireMailto } from '../../data/portfolioData';
import { fetchTestimonials, type Testimonial } from '../../lib/testimonials';
import { valAudio } from '../../lib/valorantAudio';

interface TeamChatBoxProps {
  /** Role the visitor is looking at, used as the email subject. */
  roleLabel: string;
  onAddTestimonial: () => void;
}

/** "Lead PM, Acme", or whichever half was given. */
const jobOf = ({ role, company }: Testimonial) => [role, company].filter(Boolean).join(', ');

/**
 * The game's team chat, made honest: the messages are testimonials Tarun has
 * approved, and whatever the visitor types becomes the body of an email to
 * him, opened in their own mail app.
 */
export const TeamChatBox: React.FC<TeamChatBoxProps> = ({ roleLabel, onAddTestimonial }) => {
  const [input, setInput] = useState('');
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const logRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const request = new AbortController();
    fetchTestimonials(request.signal)
      .then(setTestimonials)
      .catch(() => {
        // The chat works without them.
      });
    return () => request.abort();
  }, []);

  // Like any chat, it opens on the latest message.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [testimonials]);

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
      <div className="bg-[#0F1923]/72 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        {testimonials.length > 0 && (
          <ul
            ref={logRef}
            tabIndex={0}
            aria-label="Testimonials"
            className="val-chat-log max-h-[min(168px,22vh)] overflow-y-auto overscroll-contain px-3 pt-2.5 space-y-2 font-val-body text-sm leading-snug text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#ECE8B1]"
          >
            {testimonials.map((t) => (
              <li key={t.id} className="break-words">
                <span className="font-semibold text-sky-300">(Team) {t.name}</span>
                {jobOf(t) && <span className="text-slate-300"> ({jobOf(t)})</span>}
                <span className="font-semibold text-sky-300">:</span> {t.message}
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={() => {
            valAudio.playSelect();
            onAddTestimonial();
          }}
          onMouseEnter={() => valAudio.playHover()}
          className="group w-full min-h-11 px-3 py-2 text-left font-val-body text-sm leading-snug text-white cursor-pointer"
        >
          <span className="font-semibold text-[#ECE8B1]">(Broadcast)</span> Worked with Tarun?{' '}
          <span className="underline underline-offset-4 decoration-white/40 group-hover:decoration-[#ECE8B1] group-hover:text-[#ECE8B1] transition-colors">
            Add a testimonial
          </span>
        </button>
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 pl-3 pr-1 h-11 bg-black/40 border border-transparent focus-within:border-[#ECE8B1] transition-colors"
        >
          <label
            htmlFor="team-chat-input"
            className="font-val-label text-[13px] font-semibold text-sky-300 shrink-0 select-none"
          >
            Team:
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
    </div>
  );
};
