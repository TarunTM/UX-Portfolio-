import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PenLine } from 'lucide-react';
import { fetchTestimonials, type Testimonial } from '../../lib/testimonials';
import { valAudio } from '../../lib/valorantAudio';

interface TeamChatBoxProps {
  onAddTestimonial: () => void;
}

type ChatNote = Omit<Testimonial, 'id'>;

/** "Lead PM, Acme", or whichever half was given. */
const jobOf = ({ role, company }: ChatNote) => [role, company].filter(Boolean).join(', ');

/** One testimonial as it reads in the chat. The form previews with it too. */
export const ChatMessage: React.FC<{ note: ChatNote }> = ({ note }) => (
  <>
    <p className="text-[13px] text-sky-200/80">
      {jobOf(note) && <>({jobOf(note)}) </>}
      <span className="text-sm font-semibold text-sky-300">{note.name}:</span>
    </p>
    <p className="mt-0.5 text-[15px] text-white">{note.message}</p>
  </>
);

/**
 * The game's chat, made honest: the messages are testimonials Tarun has
 * approved, tagged with the author's job where the game says (Team), and the
 * line you would type on opens the form to add one.
 */
export const TeamChatBox: React.FC<TeamChatBoxProps> = ({ onAddTestimonial }) => {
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
  }, []);

  // Like any chat, it opens on the latest message.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [testimonials]);

  // Below lg it lines up with the ability box's content, inset by that box's padding.
  return (
    <div className="relative z-20 mx-4 sm:mx-5 lg:mx-0 lg:w-full lg:max-w-[380px] pointer-events-auto">
      <div className="bg-[#0F1923]/80 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        {testimonials && testimonials.length > 0 && (
          <ul
            ref={logRef}
            tabIndex={0}
            aria-label="Testimonials"
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}
            className={`val-chat-log ${scrolled ? 'val-chat-log-fade' : ''} max-h-[min(188px,25vh)] overflow-y-auto overscroll-contain px-3.5 py-3 space-y-3 font-val-body leading-snug focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#ECE8B1]`}
          >
            {testimonials.map((t) => (
              <li key={t.id} className="break-words">
                <ChatMessage note={t} />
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
          className="group flex items-center w-full h-12 px-3.5 text-left bg-black/40 hover:bg-black/60 border border-transparent hover:border-[#ECE8B1] focus-visible:border-[#ECE8B1] focus-visible:outline-none transition-colors cursor-pointer"
        >
          <span className="font-val-label text-sm font-semibold text-[#ECE8B1] shrink-0">All:</span>
          <span className="val-chat-caret ml-2 mr-0.5 w-px h-4 bg-[#ECE8B1] shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0 font-val-body text-[15px] text-slate-200 group-hover:text-white transition-colors">
            Add a testimonial
          </span>
          <PenLine
            className="w-4 h-4 text-slate-300 group-hover:text-[#ECE8B1] transition-colors shrink-0"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};
