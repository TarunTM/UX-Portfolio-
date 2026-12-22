import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolioData';
import { formatMonth } from '../../lib/experience';
import { valAudio } from '../../lib/valorantAudio';

/** Opens the issuer's verification page in a new tab. */
const CredentialLink: React.FC<{ href: string; className: string }> = ({ href, className }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onMouseEnter={() => valAudio.playHover()}
    onClick={() => valAudio.playSelect()}
    className={`${className} inline-flex items-center gap-1 mt-1 font-semibold text-white underline decoration-white/30 underline-offset-4 hover:text-[#ECE8B1] hover:decoration-[#ECE8B1]`}
  >
    Show credential
    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
  </a>
);

/**
 * Education and certifications, the same for both agents. `compact` sizes it
 * for the Experience tab; without it, it matches the full profile's type.
 */
export const Credentials: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { education, certifications } = portfolioConfig;
  const heading = compact
    ? 'font-val-display text-[22px] font-bold tracking-[0.03em] text-white uppercase leading-tight mb-3'
    : 'font-val-display text-2xl sm:text-[28px] font-bold text-white uppercase leading-tight mb-5';
  const title = compact
    ? 'font-val-display text-[17px] font-bold tracking-[0.03em] text-white uppercase leading-tight'
    : 'font-val-display text-xl font-bold text-white uppercase leading-tight';
  const meta = compact ? 'font-val-label text-[13px]' : 'text-[15px]';
  const item = compact ? 'relative pl-6' : 'relative pl-7';
  const diamond = compact
    ? 'absolute left-0.5 top-[6px] w-2 h-2 rotate-45 bg-[#ECE8B1]'
    : 'absolute left-0.5 top-[7px] w-2.5 h-2.5 rotate-45 bg-[#ECE8B1]';

  return (
    <div className={compact ? 'space-y-6' : 'space-y-10'}>
      <section>
        <h3 className={heading}>Education</h3>
        <ol className={compact ? 'space-y-4' : 'space-y-6'}>
          {education.map((e) => (
            <li key={e.program} className={item}>
              <span className={diamond} aria-hidden="true" />
              <h4 className={title}>{e.program}</h4>
              <p className={`${meta} text-slate-200 mt-0.5`}>{e.school}</p>
              <p className={`${meta} text-slate-300`}>
                {formatMonth(e.start)} – {formatMonth(e.end)}
                {e.note && <span className="text-[#ECE8B1]"> · {e.note}</span>}
              </p>
              {e.url && <CredentialLink href={e.url} className={meta} />}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className={heading}>Certifications</h3>
        <ol className={compact ? 'space-y-4' : 'space-y-6'}>
          {certifications.map((c) => (
            <li key={c.name} className={item}>
              <span className={diamond} aria-hidden="true" />
              <h4 className={title}>{c.name}</h4>
              <p className={`${meta} text-slate-200 mt-0.5`}>{c.issuer}</p>
              {c.url && <CredentialLink href={c.url} className={meta} />}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
