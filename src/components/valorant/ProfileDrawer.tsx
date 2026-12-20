import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, Copy, FileText, Mail } from 'lucide-react';
import {
  hireMailto,
  portfolioConfig,
  type ExperienceEntry,
  type GameId,
  type PersonaData,
  type PersonaId,
} from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { ProjectActionLabel, ProjectActionShell } from './ProjectActionShell';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { SkillGroups } from './SkillGroups';
import ProjectThumb from './ProjectThumb';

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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM' to a month count; no value means this month. */
const toMonthIndex = (ym?: string) => {
  if (!ym) {
    const now = new Date();
    return now.getFullYear() * 12 + now.getMonth();
  }
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

const formatMonth = (ym: string) => {
  const i = toMonthIndex(ym);
  return `${MONTHS[i % 12]} ${Math.floor(i / 12)}`;
};

/** Months from start to end, counting both, as LinkedIn does. */
const monthsBetween = (start: string, end?: string) => toMonthIndex(end) - toMonthIndex(start) + 1;

/** 22 to '1 yr 10 mos', 6 to '6 mos'. */
const formatSpan = (months: number) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? 'mo' : 'mos'}`);
  return parts.join(' ');
};

/** Total time at a company: its earliest start to its latest end (or now). */
const companyDuration = (company: ExperienceEntry) => {
  const starts = company.roles.map((r) => toMonthIndex(r.start));
  const ends = company.roles.map((r) => toMonthIndex(r.end));
  return formatSpan(Math.max(...ends) - Math.min(...starts) + 1);
};

const secondaryLink =
  'flex items-center gap-2.5 px-4 h-12 border border-white/25 bg-white/5 hover:border-[#ECE8B1] hover:bg-white/10 text-white font-val-label text-[15px] transition-colors';

/**
 * The profile opens on the same helipad as agent select, closer in: the agent
 * large on the right, the role set big in the landing's cream, and the way to
 * hire one click away. Switching agents swaps it in place.
 */
const ProfileHero: React.FC<{ persona: PersonaData }> = ({ persona }) => {
  const { profile } = portfolioConfig;
  const reduceMotion = useReducedMotion();
  const [first, ...rest] = persona.roleLabel.split(' ');

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.section
        key={persona.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="relative"
        aria-labelledby="profile-hero-title"
      >
        {/* The stage. Decorative: everything it says is in the text. */}
        <div className="relative h-[420px] sm:h-[520px] lg:h-[min(76vh,680px)] lg:min-h-[560px] overflow-hidden select-none pointer-events-none">
          <img
            src="/stage/helipad.webp"
            srcSet="/stage/helipad-sm.webp 960w, /stage/helipad.webp 1672w"
            sizes="100vw"
            width={1672}
            height={941}
            alt=""
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-[50%_80%]"
          />
          {/* Darkens the left, where the text sits on desktop. */}
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(90deg, rgba(11,19,28,0.9) 0%, rgba(11,19,28,0.72) 30%, rgba(11,19,28,0.2) 55%, transparent 70%)',
            }}
          />
          {/* The agent's own glow, behind the character. */}
          <div
            className="absolute left-1/2 lg:left-auto lg:right-[8%] top-[12%] w-[520px] h-[520px] -translate-x-1/2 lg:translate-x-0 rounded-full blur-3xl opacity-40"
            style={{ background: `radial-gradient(circle, rgba(${persona.glowRgb},0.55) 0%, transparent 65%)` }}
          />

          <div className="absolute inset-0 max-w-6xl mx-auto px-4 sm:px-8 flex justify-center lg:justify-end">
            <motion.img
              src={persona.character.src}
              srcSet={`${persona.character.srcSmall} ${persona.character.smallWidth}w, ${persona.character.src} ${persona.character.width}w`}
              sizes="(min-width: 1024px) 520px, 360px"
              width={persona.character.width}
              height={persona.character.height}
              alt=""
              draggable={false}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative mt-6 sm:mt-8 h-[165%] lg:h-[150%] w-auto max-w-none lg:mr-[2%] drop-shadow-[0_18px_30px_rgba(0,0,0,0.5)]"
            />
          </div>

          {/* Melts the stage into the page. */}
          <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-b from-transparent via-[#0B131C]/80 to-[#0B131C]" />
        </div>

        {/* Below lg the text follows the stage, its title overlapping the fade;
            on desktop it sits over the stage's darkened left. */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 -mt-28 sm:-mt-32 lg:mt-0 lg:absolute lg:inset-0 lg:flex lg:items-end lg:pb-14">
          <div className="max-w-[34rem]">
            <h2 id="profile-hero-title">
              <span className="block font-val-display text-lg sm:text-xl font-semibold tracking-[0.05em] uppercase text-white leading-none">
                {profile.name}
              </span>{' '}
              <span className="block mt-2 font-val-display font-bold uppercase text-[#ECE8B1] text-[clamp(64px,19vw,112px)] lg:text-[clamp(104px,9.5vw,140px)] leading-[0.82] tracking-[0.01em] drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                <span className="block">{first}</span>{' '}
                <span className="block">{rest.join(' ')}</span>
              </span>
            </h2>

            <p className="mt-5 text-base sm:text-[17px] text-white leading-[1.6] max-w-[52ch]">{persona.bio}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              {persona.stats.length > 0 && (
                <dl className="flex gap-6">
                  {persona.stats.map((stat) => (
                    <div key={stat.label} className="flex items-baseline gap-2">
                      <dt className="order-last font-val-body text-[15px] text-slate-200">{stat.label}</dt>
                      <dd className="font-val-display text-[32px] font-bold text-white leading-none">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={hireMailto(persona.shortLabel)}
                  onClick={() => valAudio.playLockIn()}
                  onMouseEnter={() => valAudio.playLockInHover()}
                  className="val-lock-glint relative overflow-hidden inline-flex items-center gap-2.5 px-5 h-12 bg-[#FF4655] hover:bg-[#ff5866] text-white transition-colors"
                >
                  <Mail className="w-5 h-5" aria-hidden="true" />
                  <span className="font-val-display text-xl font-bold tracking-[0.08em] uppercase">Hire me</span>
                </a>
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => valAudio.playHover()}
                  onClick={() => valAudio.playSelect()}
                  className="inline-flex items-center gap-2 px-4 h-12 border border-white/30 bg-[#0B131C]/40 hover:border-[#ECE8B1] hover:bg-white/10 text-white font-val-label text-[15px] transition-colors"
                >
                  <FileText className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                  Resume (PDF)
                  <ArrowUpRight className="w-4 h-4 text-slate-300" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
};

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

          <ProfileHero persona={persona} />

          <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-12 sm:pt-16 pb-8 sm:pb-12 space-y-16">
            {/* Projects */}
            <section>
              <SectionTitle title={persona.abilityLabels.PROJECTS.title} aside={projectCount} />
              <p className="-mt-2 mb-6 text-base sm:text-lg text-slate-300 max-w-[56ch] leading-relaxed">
                {persona.drawerSubhead}
              </p>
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
                      <ProjectThumb project={proj} />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        {proj.category && (
                          <p className="font-val-label text-sm text-slate-400">{proj.category}</p>
                        )}
                        <h4 className="font-val-display text-[26px] font-bold tracking-[0.02em] text-white group-hover:text-[#ECE8B1] uppercase mt-1 leading-[1.05]">
                          {proj.title}
                        </h4>
                        <p className="font-val-label text-[15px] text-[#ECE8B1] mt-1.5">{proj.subtitle}</p>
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
                <ol className="space-y-10">
                  {portfolioConfig.experience.map((company) => (
                    <li key={company.company}>
                      <h4 className="font-val-display text-2xl sm:text-[28px] font-bold text-white uppercase leading-tight">
                        {company.company}
                      </h4>
                      <p className="text-[15px] text-slate-200 mt-1">{companyDuration(company)}</p>
                      <p className="text-[15px] text-slate-300">
                        {company.location} ({company.workplace})
                      </p>

                      {/* Roles, newest first, joined by a line like a timeline. */}
                      <ol className="mt-5">
                        {company.roles.map((role, i) => (
                          <li key={role.title} className="relative pl-7 pb-6 last:pb-0">
                            <span
                              className="absolute left-0.5 top-[7px] w-2.5 h-2.5 rotate-45 bg-[#ECE8B1]"
                              aria-hidden="true"
                            />
                            {i < company.roles.length - 1 && (
                              <span className="absolute left-[6px] top-6 bottom-1 w-0.5 bg-white/15" aria-hidden="true" />
                            )}
                            <h5 className="font-val-display text-xl font-bold text-white uppercase leading-tight">
                              {role.title}
                            </h5>
                            <p className="text-[15px] text-slate-200 mt-0.5">{role.type}</p>
                            <p className="text-[15px] text-slate-300">
                              {formatMonth(role.start)} – {role.end ? formatMonth(role.end) : 'Present'} (
                              {formatSpan(monthsBetween(role.start, role.end))})
                            </p>
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-5">
                <SectionTitle title={persona.abilityLabels.SKILLS.title} />
                <SkillGroups groups={persona.skillGroups} size="page" />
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
                  onMouseEnter={() => valAudio.playLockInHover()}
                  className="val-lock-glint relative overflow-hidden col-span-2 flex items-center justify-between gap-3 px-5 h-14 bg-[#FF4655] hover:bg-[#ff5866] text-white transition-colors"
                >
                  <span className="flex items-center gap-2.5 font-val-display text-2xl font-bold tracking-[0.08em] uppercase">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                    Hire me
                  </span>
                  <span className="font-val-label text-sm truncate opacity-90">{profile.email}</span>
                </a>
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" onMouseEnter={() => valAudio.playHover()} onClick={() => valAudio.playSelect()} className={secondaryLink}>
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
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" onMouseEnter={() => valAudio.playHover()} onClick={() => valAudio.playSelect()} className={secondaryLink}>
                  <LinkedInIcon className="w-4 h-4 text-[#ECE8B1]" />
                  LinkedIn
                </a>
                <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" onMouseEnter={() => valAudio.playHover()} onClick={() => valAudio.playSelect()} className={secondaryLink}>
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
                  valAudio.playAgentSelect();
                  onSwitchPersona(otherPersona.id);
                }}
                onMouseEnter={() => valAudio.playAgentHover()}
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
