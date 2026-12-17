import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  FolderKanban,
  Mail,
  Maximize2,
  Wrench,
} from 'lucide-react';
import {
  ABILITY_SLOTS,
  hireMailto,
  portfolioConfig,
  type AbilityKey,
  type GameId,
  type PersonaData,
} from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { ProjectActionLabel, ProjectActionShell } from './ProjectActionShell';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

interface AgentDossierPanelProps {
  persona: PersonaData;
  activeAbility: AbilityKey;
  onSelectAbility: (key: AbilityKey) => void;
  onPlay: (game: GameId) => void;
  onOpenProfile: () => void;
}

const AbilityIcon: React.FC<{ ability: AbilityKey; active: boolean }> = ({
  ability,
  active,
}) => {
  const color = active ? 'text-white' : 'text-white/80 group-hover:text-white';
  switch (ability) {
    case 'ABOUT':
      return (
        <svg viewBox="0 0 24 24" className={`w-5 h-5 ${color}`} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 9.5L12 16.5L16 9.5H8Z" fill="currentColor" />
        </svg>
      );
    case 'PROJECTS':
      return <FolderKanban className={`w-5 h-5 ${color}`} aria-hidden="true" />;
    case 'SKILLS':
      return <Wrench className={`w-5 h-5 ${color}`} aria-hidden="true" />;
    case 'CONTACT':
      return <Mail className={`w-5 h-5 ${color}`} aria-hidden="true" />;
  }
};

/** A keyboard key, shown only where there is a keyboard to press it. */
const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="hidden lg:inline-flex items-center justify-center min-w-5 h-5 px-1 border border-white/25 bg-white/5 font-val-label text-[11px] font-semibold text-slate-300 not-italic">
    {children}
  </kbd>
);

const linkRow =
  'flex items-center gap-2.5 px-3 h-11 border border-white/20 bg-white/[0.05] hover:border-[#ECE8B1] hover:bg-white/[0.09] text-white font-val-label text-sm transition-colors';

export const AgentDossierPanel: React.FC<AgentDossierPanelProps> = ({
  persona,
  activeAbility,
  onSelectAbility,
  onPlay,
  onOpenProfile,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  // useId keeps tab/panel ids unique if the panel is ever rendered twice.
  const uid = useId();
  const tabId = (key: AbilityKey) => `${uid}-tab-${key}`;
  const panelId = `${uid}-panel`;
  const { profile } = portfolioConfig;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email).catch(() => {});
    valAudio.playSelect();
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section
      className="relative z-20 flex flex-col w-full lg:w-[415px] xl:w-[445px] pointer-events-auto"
      aria-label={`${persona.shortLabel} profile`}
    >
      {/* ── ROLE & NAME ── */}
      <div className="mb-3.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={persona.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2 mb-1"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-[#ECE8B1] shrink-0" fill="none" aria-hidden="true">
              <path d="M8 1L14.5 8L8 15L1.5 8L8 1Z" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8" cy="8" r="2" fill="currentColor" />
            </svg>
            <span className="font-val-display text-base sm:text-lg font-semibold tracking-[0.12em] text-white uppercase leading-none">
              {persona.roleLabel}
            </span>
          </motion.div>
        </AnimatePresence>

        <h1 className="font-val-display text-[52px] sm:text-[64px] xl:text-[72px] font-bold tracking-[0.02em] leading-[0.88] uppercase text-[#ECE8B1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.4)]">
          {profile.name}
        </h1>
      </div>

      {/* ── ABILITY BAR ── */}
      <div className="grid grid-cols-4 gap-1.5 mb-3.5" role="tablist" aria-label="Profile sections">
        {ABILITY_SLOTS.map(({ id, key }, index) => {
          const isActive = activeAbility === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={tabId(id)}
              aria-selected={isActive}
              aria-controls={panelId}
              aria-keyshortcuts={key ? `${key} ${index + 1}` : `${index + 1}`}
              onClick={() => {
                valAudio.playTabSwitch();
                onSelectAbility(id);
              }}
              onMouseEnter={() => valAudio.playHover()}
              className={`group relative flex flex-col items-stretch overflow-hidden border transition-colors duration-200 cursor-pointer backdrop-blur-md ${
                isActive
                  ? 'border-[#ECE8B1] bg-white/20'
                  : 'border-white/20 bg-[#0F1923]/48 hover:bg-white/12 hover:border-white/45'
              }`}
            >
              <div className="h-11 sm:h-12 flex items-center justify-center">
                <AbilityIcon ability={id} active={isActive} />
              </div>
              <div
                className={`py-1 px-0.5 text-center font-val-display text-[12px] sm:text-[13px] font-semibold tracking-[0.06em] uppercase truncate transition-colors ${
                  isActive ? 'bg-[#ECE8B1] text-[#0F1923]' : 'bg-black/35 text-slate-200 group-hover:text-white'
                }`}
              >
                {persona.abilityLabels[id].label}
              </div>
            </button>
          );
        })}
      </div>

      {/* ── SECTION CONTENT ── */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(activeAbility)}
        className="val-hud-panel p-4 sm:p-5 lg:max-h-[min(45vh,420px)] overflow-y-auto val-scrollbar shadow-[0_16px_40px_rgba(0,0,0,0.38)]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${persona.id}-${activeAbility}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeAbility === 'ABOUT' && (
              <div className="space-y-4">
                <p className="font-val-body text-[15px] sm:text-base leading-[1.55] text-slate-100 max-w-[60ch]">
                  {persona.bio}
                </p>

                {/* Stats on the left, the way into the full profile on the right;
                    with several stats the link wraps under them. */}
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/15 pt-2.5">
                  <dl className="flex divide-x divide-white/15">
                    {persona.stats.map((stat) => (
                      <div key={stat.label} className="flex flex-col-reverse justify-end px-3 first:pl-0">
                        <dt className="font-val-body text-[13px] leading-snug text-slate-300 mt-1">
                          {stat.label}
                        </dt>
                        <dd className="font-val-display text-[28px] font-bold text-[#ECE8B1] leading-none">
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={onOpenProfile}
                    aria-keyshortcuts="Enter"
                    className="ml-auto inline-flex items-center gap-2 min-h-11 font-val-label text-sm text-[#ECE8B1] hover:text-white cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    Open full profile
                    <Kbd>Enter</Kbd>
                  </button>
                </div>
              </div>
            )}

            {activeAbility === 'PROJECTS' && (
              <div className="space-y-2.5">
                {persona.projects.map((proj) => (
                  <ProjectActionShell
                    key={proj.id}
                    action={proj.action}
                    onPlay={onPlay}
                    className={`group block border bg-white/[0.04] transition-colors duration-200 p-2.5 ${
                      proj.action.kind === 'here'
                        ? 'border-[#ECE8B1]/40'
                        : 'border-white/20 hover:border-[#ECE8B1] hover:bg-white/[0.09]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-14 shrink-0 overflow-hidden border border-white/15 bg-[#0A1118]">
                        <img src={proj.thumbnail} alt="" loading="lazy" className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-val-display text-[19px] font-bold tracking-[0.03em] text-white group-hover:text-[#ECE8B1] uppercase leading-tight truncate">
                          {proj.title}
                        </h3>
                        <p className="font-val-label text-[13px] text-[#ECE8B1] mt-0.5">{proj.impactMetric}</p>
                        <p className="font-val-body text-[13px] text-slate-300 line-clamp-2 mt-1 leading-snug">
                          {proj.description}
                        </p>
                        <ProjectActionLabel
                          action={proj.action}
                          className="mt-1.5 font-val-label text-[13px] font-semibold text-white group-hover:text-[#ECE8B1]"
                        />
                      </div>
                    </div>
                  </ProjectActionShell>
                ))}
              </div>
            )}

            {activeAbility === 'SKILLS' && (
              <ul className="grid grid-cols-2 gap-2">
                {persona.toolkit.map((tool) => (
                  <li key={tool.name} className="border border-white/20 bg-white/[0.05] px-3 py-2">
                    <span className="block font-val-display text-[17px] font-bold tracking-[0.03em] text-white uppercase leading-tight">
                      {tool.name}
                    </span>
                    <span className="block font-val-body text-[13px] text-slate-300 mt-0.5">{tool.detail}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeAbility === 'CONTACT' && (
              <div className="space-y-3">
                <p className="font-val-body text-[15px] text-slate-100 leading-relaxed">{profile.availability}</p>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => valAudio.playHover()}
                    onClick={() => valAudio.playSelect()}
                    className="col-span-2 flex items-center justify-between px-3.5 h-12 bg-[#FF4655] hover:bg-[#ff5a67] text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-val-display text-lg font-bold tracking-[0.08em] uppercase">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      View resume PDF
                    </span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a href={hireMailto(persona.shortLabel)} onMouseEnter={() => valAudio.playHover()} className={linkRow}>
                    <Mail className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                    Email
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    onMouseEnter={() => valAudio.playHover()}
                    className={`${linkRow} cursor-pointer`}
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{copiedEmail ? 'Email copied' : 'Copy email'}</span>
                  </button>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => valAudio.playHover()}
                    className={linkRow}
                  >
                    <LinkedInIcon className="w-4 h-4 text-[#ECE8B1]" />
                    LinkedIn
                  </a>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => valAudio.playHover()}
                    className={linkRow}
                  >
                    <GitHubIcon className="w-4 h-4 text-[#ECE8B1]" />
                    GitHub
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
