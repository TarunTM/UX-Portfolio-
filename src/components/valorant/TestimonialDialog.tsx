import React, { useEffect, useRef, useState } from 'react';
import { Check, PenLine, X } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolioData';
import { MESSAGE_MAX, submitTestimonial, type NewTestimonial } from '../../lib/testimonials';
import { valAudio } from '../../lib/valorantAudio';
import { PickedFrame } from './LeftPersonaPanel';
import { HexBadge } from './LockInControls';
import { ChatMessage } from './TeamChatBox';

type FieldKey = keyof NewTestimonial;
type Errors = Partial<Record<FieldKey, string>>;

const EMPTY: NewTestimonial = { name: '', company: '', role: '', email: '', message: '' };

const validate = (form: NewTestimonial): Errors => {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = 'Add your name';
  if (!form.email.trim()) errors.email = 'Add your email';
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errors.email = 'Use a full email address';
  if (!form.message.trim()) errors.message = 'Write a short note';
  return errors;
};

/** "Priya Shah" gives PS, "Priya" gives P. */
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => [...word][0].toUpperCase()).join('');
};

/** What stands in for a portrait: the visitor's initials, or a blank agent. */
const Portrait: React.FC<{ initials: string; className: string }> = ({ initials, className }) => (
  <div className={`absolute inset-0 flex items-center justify-center ${className}`}>
    {initials ? (
      <span className="font-val-display text-[84px] font-bold leading-none tracking-[0.02em]">{initials}</span>
    ) : (
      <svg viewBox="0 0 100 80" className="absolute bottom-0 h-[86%] opacity-60" fill="currentColor" aria-hidden="true">
        <circle cx="50" cy="26" r="17" />
        <path d="M14 80C14 60 29 49 50 49C71 49 86 60 86 80Z" />
      </svg>
    )}
  </div>
);

/**
 * The visitor's own player card, like the agent's one under Hire me: a blue
 * hologram while they fill in the form, clear and gold-framed once it's sent.
 */
const VisitorCard: React.FC<{ form: NewTestimonial; locked: boolean }> = ({ form, locked }) => {
  const initials = initialsOf(form.name);
  const job = [form.role.trim(), form.company.trim()].filter(Boolean).join(', ');
  return (
    <div className="relative bg-[#0F1923]/80 border border-white/20 shadow-[0_12px_28px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <div className="relative">
        <div className="relative h-[148px] overflow-hidden border-b border-[#ECE8B1]/60 bg-gradient-to-b from-[#24384A] to-[#152330]">
          <Portrait initials={initials} className="text-[#ECE8B1]" />
          <div className={`val-holo ${locked ? 'is-locking' : ''}`}>
            <Portrait initials={initials} className="text-[#8FDCF5]" />
            <div className="val-holo-lines" />
            <div className="val-holo-lines-hi" />
            <div className="val-holo-band" />
            <div className="val-holo-glow" />
            <div className="val-holo-frame" />
          </div>
          {locked && (
            <>
              <div className="val-holo-scan" />
              <div className="val-holo-flash" />
            </>
          )}
        </div>
        <HexBadge>
          {locked ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <PenLine className="w-3.5 h-3.5" />}
        </HexBadge>
      </div>
      <div className="h-[68px] pt-4 px-3 text-center">
        <p className="font-val-display text-[19px] font-bold tracking-[0.04em] text-[#ECE8B1] leading-snug truncate">
          {form.name.trim() || 'Your name'}
        </p>
        <p className="font-val-label text-[13px] leading-tight text-slate-300 truncate">
          {job || 'Role, company'}
        </p>
      </div>
      {locked && <PickedFrame />}
    </div>
  );
};

const FIELD =
  'block w-full bg-black/35 border px-3.5 text-base font-val-body text-white placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-black/55 focus:border-[#ECE8B1]';

const Field: React.FC<{
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ id, label, hint, error, className = '', children }) => (
  <div className={`min-w-0 ${className}`}>
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label htmlFor={id} className="font-val-label text-[15px] font-semibold text-white">
        {label}
      </label>
      <span
        id={`${id}-hint`}
        className={`font-val-label text-[13px] shrink-0 ${error ? 'text-[#FF8791]' : 'text-slate-300'}`}
      >
        {error ?? hint}
      </span>
    </div>
    {children}
  </div>
);

/** The Hire me button's look: red, in a thin frame, with the glint on hover. */
const LockButton: React.FC<React.ComponentPropsWithRef<'button'>> = ({ children, ...props }) => (
  <div className="p-1 border border-white/25 bg-[#0F1923]/30 w-full sm:w-fit shrink-0">
    <button
      {...props}
      onMouseEnter={() => valAudio.playLockInHover()}
      className="val-lock-glint relative overflow-hidden w-full sm:w-[256px] h-[52px] bg-[#FF4655] hover:bg-[#ff5866] active:scale-[0.98] disabled:opacity-70 transition-colors duration-150 font-val-display text-2xl font-bold tracking-[0.08em] uppercase leading-none text-white shadow-[0_10px_30px_rgba(255,70,85,0.35)] cursor-pointer disabled:cursor-default focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[7px] focus-visible:outline-[#ECE8B1]"
    >
      {children}
    </button>
  </div>
);

/**
 * The testimonial form. Mounted only while open. A native modal dialog, so the
 * browser keeps focus inside it. A click outside doesn't close it, so a
 * half-written note isn't lost.
 */
export const TestimonialDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const doneRef = useRef<HTMLButtonElement | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const sent = status === 'sent';

  const focusField = (key: FieldKey) =>
    dialogRef.current?.querySelector<HTMLElement>(`#testimonial-${key}`)?.focus();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    focusField('name');
    return () => dialog?.close(); // also returns focus to where it was
  }, []);

  useEffect(() => {
    if (sent) doneRef.current?.focus({ preventScroll: true });
  }, [sent]);

  const bind = (key: FieldKey) => ({
    id: `testimonial-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
    'aria-describedby': `testimonial-${key}-hint`,
    'aria-invalid': errors[key] ? true : undefined,
  });
  const look = (key: FieldKey) =>
    `${FIELD} ${errors[key] ? 'border-[#FF8791]' : 'border-white/25 hover:border-white/50'}`;

  const close = () => {
    valAudio.playTabSwitch();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    const found = validate(form);
    setErrors(found);
    const first = (['name', 'email', 'message'] as const).find((key) => found[key]);
    if (first) {
      focusField(first);
      return;
    }
    valAudio.playLockIn();
    setStatus('sending');
    try {
      // Only bots fill the hidden field; they are told it worked.
      if (!trap) await submitTestimonial(form);
      setStatus('sent');
      dialogRef.current?.scrollTo({ top: 0 });
    } catch {
      setStatus('error');
    }
  };

  // Reversed column: like the chat, it sits at the bottom and follows the last line.
  const preview = (
    <div
      className="val-chat-log flex flex-col-reverse max-h-full overflow-y-auto bg-black/35 px-3.5 py-3 font-val-body leading-snug break-words"
      aria-hidden="true"
    >
      <div>
        <ChatMessage
          note={{
            name: form.name.trim() || 'Your name',
            role: form.role.trim(),
            company: form.company.trim(),
            message: form.message.trim() || 'Your note will look like this in the chat.',
          }}
        />
      </div>
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="testimonial-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-auto w-[calc(100%-24px)] max-w-[840px] max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain val-scrollbar p-0 border border-white/25 bg-[#0F1923]/95 text-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#060B10]/70 backdrop:backdrop-blur-sm"
    >
      {/* The same map strip as the Pick an agent banner. */}
      <div className="relative h-[74px] overflow-hidden border-b border-white/20">
        <img
          src={portfolioConfig.profile.bannerImage}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1923]/95 via-[#0F1923]/75 to-[#0F1923]/35" />
        <div className="relative h-full pl-4 sm:pl-6 pr-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="testimonial-title"
              className="font-val-display text-[26px] font-bold uppercase tracking-[0.04em] leading-none"
            >
              {sent ? 'Testimonial sent' : 'Add a testimonial'}
            </h2>
            <p className="mt-1 font-val-label text-[13px] sm:text-sm text-slate-200 truncate">
              {sent ? 'Waiting for Tarun to approve it' : 'Worked with Tarun? Say how it went.'}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            onMouseEnter={() => valAudio.playHover()}
            aria-label="Close"
            className="inline-flex items-center justify-center gap-2 h-11 min-w-11 sm:px-3 border border-white/25 bg-[#0F1923]/75 hover:border-[#ECE8B1] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
            <kbd className="hidden sm:inline font-val-label text-sm text-slate-200 not-italic">Esc</kbd>
          </button>
        </div>
      </div>

      {sent ? (
        <div className="px-4 sm:px-6 py-6 grid gap-6 sm:grid-cols-[236px_1fr] sm:items-center">
          <div className="w-[236px] max-sm:mx-auto">
            <VisitorCard form={form} locked />
          </div>
          <div className="min-w-0 space-y-5">
            <p className="font-val-body text-[17px] leading-relaxed text-slate-100">
              Thank you, {form.name.trim()}. Once Tarun approves your note, it shows in the chat like this:
            </p>
            {preview}
            <LockButton ref={doneRef} type="button" onClick={close}>
              Back to chat
            </LockButton>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-4 sm:px-6 pt-4 grid gap-x-6 gap-y-4 sm:grid-cols-[236px_1fr]">
            <div className="hidden sm:flex flex-col gap-4">
              <VisitorCard form={form} locked={false} />
              <div className="relative flex-1 min-h-[140px]">
                <div className="absolute inset-0 grid">{preview}</div>
              </div>
            </div>

            <div className="flex flex-col gap-4 min-w-0">
              <Field id="testimonial-name" label="Your name" error={errors.name}>
                <input
                  {...bind('name')}
                  type="text"
                  required
                  maxLength={60}
                  autoComplete="name"
                  className={`${look('name')} h-12`}
                />
              </Field>

              <div className="grid gap-4 md:grid-cols-2">
                <Field id="testimonial-company" label="Where do you work?" hint="optional">
                  <input
                    {...bind('company')}
                    type="text"
                    maxLength={80}
                    placeholder="Company"
                    autoComplete="organization"
                    className={`${look('company')} h-12`}
                  />
                </Field>
                <Field id="testimonial-role" label="Your role" hint="optional">
                  <input
                    {...bind('role')}
                    type="text"
                    maxLength={80}
                    placeholder="Designation"
                    autoComplete="organization-title"
                    className={`${look('role')} h-12`}
                  />
                </Field>
              </div>

              <Field id="testimonial-email" label="Email" hint="only Tarun will see this" error={errors.email}>
                <input
                  {...bind('email')}
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  className={`${look('email')} h-12`}
                />
              </Field>

              <Field
                id="testimonial-message"
                label="Your note"
                hint={`${form.message.length} / ${MESSAGE_MAX}`}
                error={errors.message}
              >
                <textarea
                  {...bind('message')}
                  required
                  maxLength={MESSAGE_MAX}
                  rows={4}
                  className={`${look('message')} py-2.5 resize-none`}
                />
              </Field>
            </div>

            <div className="sm:hidden">{preview}</div>
          </div>

          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
            />
          </div>

          <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {status === 'error' ? (
              <p role="alert" className="font-val-body text-[15px] text-[#FF8791]">
                Your testimonial didn't send. Check your connection and try again.
              </p>
            ) : (
              <p className="font-val-body text-[15px] text-slate-300">
                Tarun reads every note before it shows in the chat.
              </p>
            )}
            <LockButton type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send for review'}
            </LockButton>
          </div>
        </form>
      )}
    </dialog>
  );
};
