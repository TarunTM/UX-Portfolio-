import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Copy, FileText, Mail } from 'lucide-react';
import {
  hireMailto,
  portfolioConfig,
  type GameId,
  type PersonaData,
  type PersonaId,
} from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { ProjectActionLabel, ProjectActionShell } from './ProjectActionShell';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

interface ProfileDrawerProps {
  isOpen: boolean;
  persona: PersonaData;
  otherPersona: PersonaData;
  onClose: () => void;
  onSwitchPersona: (id: PersonaId) => void;
  onPlay: (game: GameId) => void;
}

const SectionTitle: React.FC<{ title: string; aside?: string }> = ({ title, aside }) => (
  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
    <h3 className="font-val-display text-3xl sm:text-4xl font-bold tracking-[0.03em] uppercase text-white leading-none">
      {title}
    </h3>
    {aside && <span className="font-val-label text-sm text-slate-400">{aside}</span>}
  </div>
);

const TOP_FADE = 'linear-gradient(180deg, transparent 0%, #000 30%)';
const SIDE_FADE = 'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)';

const secondaryLink =
  'flex items-center gap-2.5 px-4 h-12 border border-white/25 bg-white/5 hover:border-[#ECE8B1] hover:bg-white/10 text-white font-val-label text-[15px] transition-colors';

/** The whole profile for one agent on a single scrolling page. */
export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  persona,
  otherPersona,
  onClose,
  onSwitchPersona,
  onPlay,
}) => {
  const { profile } = portfolioConfig;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLButtonElement | null>(null);
  const [copied, setCopied] = useState(false);

  // Focus the way back when the profile opens; stop the page behind it scrolling.
  useEffect(() => {
    if (!isOpen) return;
    backRef.current?.focus({ preventScroll: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Switching agents inside the profile starts the new one from the top.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [persona.id]);

  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.email).catch(() => {});
    valAudio.playSelect();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const projectCount = `${persona.projects.length} ${
    persona.id === 'design-engineer' ? 'builds' : 'case studies'
  }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={scrollRef}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.2 } }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 overflow-y-auto val-scrollbar bg-[#0B131C] text-white font-val-body"
          role="dialog"
          aria-modal="true"
          aria-label={`${persona.shortLabel} full profile`}
        >
          <header className="sticky top-0 z-30 border-b border-white/15 bg-[#0B131C]/90 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
              <button
                ref={backRef}
                type="button"
                onClick={() => {
                  valAudio.playTabSwitch();
                  onClose();
                }}
                onMouseEnter={() => valAudio.playHover()}
                className="inline-flex items-center gap-2 px-3.5 h-11 border border-white/25 bg-white/5 hover:border-[#ECE8B1] hover:bg-white/10 text-white font-val-label text-[15px] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                <span className="sm:hidden">Back</span>
                <span className="hidden sm:inline">Back to agent select</span>
                <kbd className="hidden md:inline-flex items-center px-1.5 h-5 border border-white/25 font-val-label text-xs text-slate-300 not-italic">
                  Esc
                </kbd>
              </button>

              <Link
                to="/classic"
                onClick={() => valAudio.playSelect()}
                className="hidden md:inline-flex items-center px-3.5 h-11 font-val-label text-[15px] text-slate-200 hover:text-[#ECE8B1] transition-colors"
              >
                Classic site
              </Link>
            </div>
          </header>

          <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-16">
            {/* Hero */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.section
                key={persona.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-6 items-end border-b border-white/15"
              >
                <div className="lg:col-span-8 min-w-0 lg:pb-10">
                  <h2 className="font-val-display text-5xl sm:text-7xl font-bold tracking-[0.01em] uppercase text-white leading-[0.9]">
                    {persona.drawerHeadline}
                  </h2>
                  <p className="text-base sm:text-lg text-slate-300 mt-4 max-w-[52ch] leading-relaxed">
                    {persona.drawerSubhead}
                  </p>

                  <dl className="mt-8 grid grid-cols-3 gap-x-4 max-w-xl">
                    {persona.stats.map((stat) => (
                      <div key={stat.label} className="flex flex-col-reverse justify-end border-t border-white/15 pt-2">
                        <dt className="text-sm text-slate-300 leading-snug mt-1 text-balance">{stat.label}</dt>
                        <dd className="font-val-display text-3xl sm:text-4xl font-bold text-[#ECE8B1] leading-none">
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* The character stands on the hero's bottom rule. */}
                <div className="lg:col-span-4 flex justify-center lg:justify-end">
                  {persona.profileImage ? (
                    <img
                      src={persona.profileImage.src}
                      width={persona.profileImage.width}
                      height={persona.profileImage.height}
                      alt={`Tarun as the ${persona.shortLabel} agent`}
                      className="block h-[340px] sm:h-[420px] lg:h-[480px] w-auto drop-shadow-[0_18px_30px_rgba(0,0,0,0.5)]"
                      draggable={false}
                    />
                  ) : (
                    // No cut-out yet: the photo fades out at the top and sides
                    // (nested masks multiply) and sits on the rule at the bottom.
                    <div style={{ maskImage: TOP_FADE, WebkitMaskImage: TOP_FADE }}>
                      <img
                        src={persona.stageImage ?? persona.thumbnail}
                        alt={`Tarun, ${persona.shortLabel}`}
                        className="block h-[340px] sm:h-[420px] lg:h-[480px] aspect-[1090/1340] object-cover object-top"
                        style={{ maskImage: SIDE_FADE, WebkitMaskImage: SIDE_FADE }}
                        draggable={false}
                      />
                    </div>
                  )}
                </div>
              </motion.section>
            </AnimatePresence>

            {/* Projects */}
            <section>
              <SectionTitle title={persona.abilityLabels.PROJECTS.title} aside={projectCount} />
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {persona.projects.map((proj) => (
                  <ProjectActionShell
                    key={`${persona.id}-${proj.id}`}
                    action={proj.action}
                    onPlay={onPlay}
                    className={`group flex flex-col h-full border bg-[#0F1923] transition-colors duration-200 overflow-hidden ${
                      proj.action.kind === 'here'
                        ? 'border-[#ECE8B1]/40'
                        : 'border-white/20 hover:border-[#ECE8B1]'
                    }`}
                  >
                    <div className="relative h-44 overflow-hidden bg-[#080E14] border-b border-white/15">
                      <img src={proj.thumbnail} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="font-val-label text-sm text-slate-400">{proj.category}</p>
                        <h4 className="font-val-display text-[26px] font-bold tracking-[0.02em] text-white group-hover:text-[#ECE8B1] uppercase mt-1 leading-[1.05]">
                          {proj.title}
                        </h4>
                        <p className="font-val-label text-[15px] text-[#ECE8B1] mt-1.5">{proj.impactMetric}</p>
                        <p className="text-[15px] text-slate-300 mt-2 leading-relaxed">{proj.description}</p>
                      </div>

                      <ProjectActionLabel
                        action={proj.action}
                        className="pt-3 border-t border-white/10 font-val-label text-[15px] font-semibold text-white group-hover:text-[#ECE8B1]"
                      />
                    </div>
                  </ProjectActionShell>
                ))}
              </div>
            </section>

            {/* Experience & skills */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-14">
              <div className="lg:col-span-7">
                <SectionTitle title="Experience" />
                <ol className="space-y-8">
                  {persona.experience.map((exp) => (
                    <li key={exp.id} className="border-l-2 border-[#ECE8B1]/60 pl-5">
                      <h4 className="font-val-display text-2xl font-bold text-white uppercase leading-tight">
                        {exp.role}
                      </h4>
                      <p className="font-val-label text-[15px] text-slate-300 mt-0.5">
                        {exp.company}, <span className="text-[#ECE8B1]">{exp.period}</span>
                      </p>
                      <p className="text-[15px] text-slate-300 mt-2.5 leading-relaxed max-w-[62ch]">{exp.summary}</p>
                      <ul className="mt-2.5 space-y-1 text-[15px] text-slate-300 list-disc pl-5 marker:text-white/30">
                        {exp.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-5">
                <SectionTitle title={persona.abilityLabels.SKILLS.title} />
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {persona.toolkit.map((t) => (
                    <li key={t.name} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span className="font-val-display text-xl font-bold uppercase tracking-[0.02em] text-white leading-tight">
                        {t.name}
                      </span>
                      <span className="text-sm text-slate-400 text-right">{t.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Contact */}
            <section className="border-t-2 border-[#FF4655] pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6">
                <h3 className="font-val-display text-4xl sm:text-5xl font-bold uppercase tracking-[0.02em] text-white leading-[0.95]">
                  Hiring a {persona.shortLabel.toLowerCase()}?
                </h3>
                <p className="text-base sm:text-lg text-slate-300 mt-3 leading-relaxed max-w-[46ch]">
                  {profile.availability}
                </p>
              </div>
              <div className="lg:col-span-6 grid grid-cols-2 gap-2.5">
                <a
                  href={hireMailto(persona.shortLabel)}
                  onClick={() => valAudio.playLockIn()}
                  onMouseEnter={() => valAudio.playHover()}
                  className="val-lock-glint relative overflow-hidden col-span-2 flex items-center justify-between gap-3 px-5 h-14 bg-[#FF4655] hover:bg-[#ff5866] text-white transition-colors"
                >
                  <span className="flex items-center gap-2.5 font-val-display text-2xl font-bold tracking-[0.08em] uppercase">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                    Hire me
                  </span>
                  <span className="font-val-label text-sm truncate opacity-90">{profile.email}</span>
                </a>
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" onMouseEnter={() => valAudio.playHover()} className={secondaryLink}>
                  <FileText className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                  Resume (PDF)
                </a>
                <button type="button" onClick={copyEmail} onMouseEnter={() => valAudio.playHover()} className={`${secondaryLink} cursor-pointer`}>
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                  )}
                  <span aria-live="polite">{copied ? 'Email copied' : 'Copy email'}</span>
                </button>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" onMouseEnter={() => valAudio.playHover()} className={secondaryLink}>
                  <LinkedInIcon className="w-4 h-4 text-[#ECE8B1]" />
                  LinkedIn
                </a>
                <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" onMouseEnter={() => valAudio.playHover()} className={secondaryLink}>
                  <GitHubIcon className="w-4 h-4 text-[#ECE8B1]" />
                  GitHub
                </a>
              </div>
            </section>

            {/* Switch agent */}
            <section>
              <button
                type="button"
                onClick={() => {
                  valAudio.playSelect();
                  onSwitchPersona(otherPersona.id);
                }}
                onMouseEnter={() => valAudio.playHover()}
                className="group w-full flex items-center gap-4 p-3 sm:p-4 border border-white/20 bg-white/[0.03] hover:border-[#ECE8B1] hover:bg-white/[0.07] transition-colors text-left cursor-pointer"
              >
                <img
                  src={otherPersona.thumbnail}
                  alt=""
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-val-display text-2xl sm:text-3xl font-bold uppercase text-white group-hover:text-[#ECE8B1] leading-tight">
                    Switch to {otherPersona.shortLabel}
                  </span>
                  <span className="block text-[15px] text-slate-400">{otherPersona.drawerSubhead}</span>
                </span>
              </button>
              <p className="mt-8 text-center font-val-label text-sm text-slate-500">
                Designed and built by Tarun Madan, in React.
              </p>
            </section>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
