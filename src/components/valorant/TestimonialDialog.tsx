import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { MESSAGE_MAX, submitTestimonial, type NewTestimonial } from '../../lib/testimonials';
import { valAudio } from '../../lib/valorantAudio';

const EMPTY: NewTestimonial = { name: '', company: '', role: '', email: '', message: '' };

const FIELD =
  'w-full bg-white/5 border border-white/20 px-3 text-base font-val-body text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ECE8B1] transition-colors';

const Field: React.FC<{ id: string; label: string; hint?: string; children: React.ReactNode }> = ({
  id,
  label,
  hint,
  children,
}) => (
  <div className="min-w-0">
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label htmlFor={id} className="font-val-label text-[15px] font-semibold text-white">
        {label}
      </label>
      {hint && (
        <span id={`${id}-hint`} className="font-val-label text-[13px] text-slate-400 shrink-0">
          {hint}
        </span>
      )}
    </div>
    {children}
  </div>
);

/**
 * The testimonial form. Mounted only while open. A native modal dialog, so the
 * browser keeps focus inside it. A click outside doesn't close it, so a
 * half-written note isn't lost.
 */
export const TestimonialDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const doneRef = useRef<HTMLButtonElement | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    nameRef.current?.focus();
    return () => dialog?.close(); // also returns focus to where it was
  }, []);

  useEffect(() => {
    if (status === 'sent') doneRef.current?.focus();
  }, [status]);

  const bind = (key: keyof NewTestimonial) => ({
    id: `testimonial-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  const close = () => {
    valAudio.playTabSwitch();
    onClose();
  };

  const ready = Boolean(form.name.trim() && form.email.trim() && form.message.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || status === 'sending') return;
    valAudio.playChatSend();
    setStatus('sending');
    try {
      // Only bots fill the hidden field; they are told it worked.
      if (!trap) await submitTestimonial(form);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="testimonial-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-auto w-[calc(100%-24px)] max-w-lg max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain val-scrollbar p-0 border border-white/20 bg-[#0F1923] text-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#060B10]/85 backdrop:backdrop-blur-md"
    >
      <div className="h-1 bg-[#FF4655]" />
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-white/10">
        <h2
          id="testimonial-title"
          className="font-val-display text-2xl font-bold uppercase tracking-[0.04em] leading-tight"
        >
          {status === 'sent' ? 'Testimonial sent' : 'Add a testimonial'}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="inline-flex items-center justify-center w-11 h-11 border border-white/25 bg-white/5 hover:border-[#ECE8B1] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4 text-[#ECE8B1]" />
        </button>
      </div>

      {status === 'sent' ? (
        <div className="px-4 sm:px-5 py-6 space-y-5">
          <p className="font-val-body text-base text-slate-200">
            Thank you, {form.name.trim()}. Tarun reads every testimonial first, and yours will show in
            the chat once it's approved.
          </p>
          <button
            ref={doneRef}
            type="button"
            onClick={close}
            className="h-12 px-6 bg-[#FF4655] hover:bg-[#ff5c69] font-val-display text-lg font-bold uppercase tracking-[0.06em] text-[#0F1923] cursor-pointer"
          >
            Back to chat
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="px-4 sm:px-5 py-5 space-y-4">
          <Field id="testimonial-name" label="Your name">
            <input
              {...bind('name')}
              ref={nameRef}
              type="text"
              required
              maxLength={60}
              autoComplete="name"
              className={`${FIELD} h-12`}
            />
          </Field>

          <div className="grid gap-4 sm:gap-3 sm:grid-cols-2">
            <Field id="testimonial-company" label="Where do you work?" hint="optional">
              <input
                {...bind('company')}
                type="text"
                maxLength={80}
                placeholder="Company"
                autoComplete="organization"
                aria-describedby="testimonial-company-hint"
                className={`${FIELD} h-12`}
              />
            </Field>
            <Field id="testimonial-role" label="Your role" hint="optional">
              <input
                {...bind('role')}
                type="text"
                maxLength={80}
                placeholder="Designation"
                autoComplete="organization-title"
                aria-describedby="testimonial-role-hint"
                className={`${FIELD} h-12`}
              />
            </Field>
          </div>

          <Field id="testimonial-email" label="Email" hint="only Tarun will see this">
            <input
              {...bind('email')}
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              aria-describedby="testimonial-email-hint"
              className={`${FIELD} h-12`}
            />
          </Field>

          <Field id="testimonial-message" label="Your note" hint={`${form.message.length} / ${MESSAGE_MAX}`}>
            <textarea
              {...bind('message')}
              required
              maxLength={MESSAGE_MAX}
              rows={4}
              aria-describedby="testimonial-message-hint"
              className={`${FIELD} py-2.5 resize-none block`}
            />
          </Field>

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

          {status === 'error' && (
            <p role="alert" className="font-val-body text-[15px] text-[#FF8791]">
              Your testimonial didn't send. Check your connection and try again.
            </p>
          )}

          <button
            type="submit"
            disabled={!ready || status === 'sending'}
            className="w-full h-12 bg-[#FF4655] hover:bg-[#ff5c69] disabled:bg-white/10 disabled:text-slate-400 font-val-display text-lg font-bold uppercase tracking-[0.06em] text-[#0F1923] transition-colors cursor-pointer disabled:cursor-default"
          >
            {status === 'sending' ? 'Sending…' : 'Send for review'}
          </button>
        </form>
      )}
    </dialog>
  );
};
