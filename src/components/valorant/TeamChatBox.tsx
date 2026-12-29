import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PenLine } from 'lucide-react';
import { fetchTestimonials, type Testimonial } from '../../lib/testimonials';
import { valAudio } from '../../lib/valorantAudio';

interface TeamChatBoxProps {
  /** Goes up by one after each new testimonial, to load it into the chat. */
  refreshKey: number;
  onAddTestimonial: () => void;
}

/** "Lead PM, Acme", or whichever half was given. */
const jobOf = ({ role, company }: Testimonial) => [role, company].filter(Boolean).join(', ');

/**
 * The game's chat, made honest: the messages are testimonials, tagged with the
 * author's job where the game says (Team), and the line you would type on opens
 * the form to add one. Authors are blue once Tarun has reviewed them, red before,
 * in the game chat's own two colors (tuned a little, to read the same on navy).
 */
export const TeamChatBox: React.FC<TeamChatBoxProps> = ({ refreshKey, onAddTestimonial }) => {
  // null until loaded, so the empty message never flashes before the real ones.
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const logRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const request = new AbortController();
    fetchTestimonials(request.signal)
      .then(setTestimonials)
      .catch(() => {
        // The form still opens without them.
      });
    return () => request.abort();
  }, [refreshKey]);

  // Like any chat, it opens on the latest message.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [testimonials]);

  // Fills its container: the corner slot on desktop, the ability box's width below lg.
  // On desktop the chat grows to 60% of the room under the agent cards, then scrolls: enough
  // for several notes, and the big agent's laptop stays in view. That room is the window minus
  // 321px (337px from xl) of cards, gap and corner inset; the input row takes 48px of the 60%.
  // Very short windows still get 96px, about three lines.
  return (
    <div className="relative z-20 w-full pointer-events-auto" data-tour="chat">
      <div className="bg-[#0F1923]/80 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        {testimonials && testimonials.length > 0 && (
          <ul
            ref={logRef}
            tabIndex={0}
            aria-label="Testimonials"
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}
            className={`val-chat-log ${scrolled ? 'val-chat-log-fade' : ''} max-h-[min(188px,25vh)] lg:max-h-[max(96px,calc(60vh-241px))] xl:max-h-[max(96px,calc(60vh-250px))] overflow-y-auto overscroll-contain px-3.5 py-3 space-y-2 font-val-body text-[15px] leading-snug text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#ECE8B1]`}
          >
            {testimonials.map((t) => (
              <li key={t.id} className="break-words">
                <span className={`font-semibold ${t.status === 'true' ? 'text-[#98CCE2]' : 'text-[#D47876]'}`}>
                  {jobOf(t) && `(${jobOf(t)}) `}
                  {t.name}
                  {t.status === 'review' && <span className="sr-only"> (not reviewed yet)</span>}:
                </span>{' '}
                {t.message}
              </li>
            ))}
          </ul>
        )}
        {testimonials?.length === 0 && (
          <p className="px-3.5 py-3 font-val-body text-sm leading-snug text-white">
            <span className="font-semibold text-[#ECE8B1]">(Broadcast)</span> Worked with Tarun? Leave
            the first note.
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            valAudio.playSelect();
            onAddTestimonial();
          }}
          onMouseEnter={() => valAudio.playHover()}
          className="group flex items-center w-full h-12 px-3.5 text-left bg-black/40 hover:bg-black/60 border border-transparent hover:border-[#ECE8B1] focus-visible:border-[#ECE8B1] focus-visible:outline-none transition-colors cursor-text"
        >
          <span className="font-val-body text-[15px] font-semibold text-[#98CCE2] shrink-0">All:</span>
          <span className="val-chat-caret ml-2 mr-0.5 w-px h-4 bg-[#ECE8B1] shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0 font-val-body text-[15px] italic text-slate-400 group-hover:text-slate-300 transition-colors">
            Write a note in chat
          </span>
          <PenLine
            className="w-4 h-4 text-slate-400 group-hover:text-[#ECE8B1] transition-colors shrink-0"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};
