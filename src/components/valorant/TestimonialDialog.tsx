import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolioData';
import { MESSAGE_MAX, submitTestimonial, type NewTestimonial } from '../../lib/testimonials';
import { valAudio } from '../../lib/valorantAudio';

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

const FIELD =
  'block w-full bg-white/[0.05] border px-3 text-base font-val-body text-white placeholder:text-slate-300/80 transition-colors focus:outline-none focus:bg-white/[0.09] focus:border-[#ECE8B1]';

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

/** The site's red button, as on the full profile. */
const RedButton: React.FC<React.ComponentPropsWithRef<'button'>> = (props) => (
  <button
    {...props}
    onMouseEnter={() => valAudio.playHover()}
    className="val-lock-glint relative overflow-hidden w-full h-12 bg-[#FF4655] hover:bg-[#ff5866] disabled:opacity-70 transition-colors font-val-display text-xl font-bold tracking-[0.08em] uppercase text-white cursor-pointer disabled:cursor-default focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ECE8B1]"
  />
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
    `${FIELD} ${errors[key] ? 'border-[#FF8791]' : 'border-white/20 hover:border-white/50'}`;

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
      className="m-auto w-[calc(100%-24px)] max-w-[520px] max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain val-scrollbar p-0 val-hud-panel-strong text-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop:bg-[#060B10]/60"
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
        <div className="relative h-full pl-4 sm:pl-5 pr-3.5 flex items-center justify-between gap-3">
          <h2
            id="testimonial-title"
            className="font-val-display text-[26px] font-bold uppercase tracking-[0.04em] leading-none"
          >
            {sent ? 'Testimonial sent' : 'Add a testimonial'}
          </h2>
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
        <div className="px-4 sm:px-5 py-5 space-y-5">
          <p className="font-val-body text-base leading-relaxed text-slate-100">
            Thank you. Your note will show in the chat once Tarun approves it.
          </p>
          <RedButton ref={doneRef} type="button" onClick={close}>
            Back to chat
          </RedButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="px-4 sm:px-5 py-5 space-y-4">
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

          <div className="grid gap-4 sm:gap-3 sm:grid-cols-2">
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

          <RedButton type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send for review'}
          </RedButton>
        </form>
      )}
    </dialog>
  );
};
