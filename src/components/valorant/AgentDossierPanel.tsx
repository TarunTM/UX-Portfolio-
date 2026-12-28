import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Copy,
  FileText,
  FolderKanban,
  Mail,
  Wrench,
} from 'lucide-react';
import {
  ABILITY_SLOTS,
  portfolioConfig,
  type AbilityKey,
  type GameId,
  type PersonaData,
} from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { companyDuration, formatMonth, formatSpan, monthsBetween } from '../../lib/experience';
import { ProjectActionLabel, ProjectActionShell } from './ProjectActionShell';
import { LinkedInIcon } from './BrandIcons';
import { SkillGroups } from './SkillGroups';
import { Credentials } from './Credentials';
import NewTag from './NewTag';
import ProjectThumb from './ProjectThumb';

interface AgentDossierPanelProps {
  persona: PersonaData;
  activeAbility: AbilityKey;
  onSelectAbility: (key: AbilityKey) => void;
  onPlay: (game: GameId) => void;
  /** Show stills instead of videos, e.g. while the full profile covers the panel. */
  mediaPaused?: boolean;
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
    case 'EXPERIENCE':
      return <BriefcaseBusiness className={`w-5 h-5 ${color}`} aria-hidden="true" />;
    case 'CONTACT':
      return <Mail className={`w-5 h-5 ${color}`} aria-hidden="true" />;
  }
};

const linkRow =
  'flex items-center gap-2.5 px-3 h-11 border border-white/20 bg-white/[0.05] hover:border-[#ECE8B1] hover:bg-white/[0.09] text-white font-val-label text-sm transition-colors';

export const AgentDossierPanel: React.FC<AgentDossierPanelProps> = ({
  persona,
  activeAbility,
  onSelectAbility,
  onPlay,
  mediaPaused = false,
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
      data-tour="dossier"
      className="relative z-20 flex flex-col w-full lg:w-[415px] xl:w-[445px] pointer-events-auto"
      aria-label={`${persona.shortLabel} profile`}
    >
      {/* ── NAME & ROLE ── one heading: the name small on top, the picked role big. */}
      <h1 className="mb-6 lg:mb-12">
        <span className="block font-val-display text-base sm:text-lg font-semibold tracking-[0.05em] text-white uppercase leading-none mb-1">
          {profile.name}
        </span>{' '}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={persona.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="block whitespace-nowrap font-val-display text-[min(64px,calc((100vw-32px)/7.4))] lg:text-[56px] xl:text-[60px] font-bold tracking-[0.02em] leading-[0.88] uppercase text-[#ECE8B1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.4)]"
          >
            {persona.roleLabel}
          </motion.span>
        </AnimatePresence>
      </h1>

      {/* ── ABILITY BAR ── */}
      <div className="grid grid-cols-5 gap-1.5 mb-3.5" role="tablist" aria-label="Profile sections" data-tour="tabs">
        {ABILITY_SLOTS.map(({ id, key }, index) => {
          const isActive = activeAbility === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={tabId(id)}
              data-tour={`tab-${id}`}
              aria-selected={isActive}
              aria-controls={panelId}
              aria-keyshortcuts={key ? `${key} ${index + 1}` : `${index + 1}`}
              onClick={() => {
                if (!isActive) valAudio.playAbilitySelect();
                onSelectAbility(id);
              }}
              onMouseEnter={() => valAudio.playAbilityHover()}
              // Colours from the game's ability bar: the picked tab is lit with
              // white (and a bright bar on top); the others only tint their label.
              className="group relative flex flex-col items-stretch cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECE8B1]"
            >
              <div
                className={`relative h-11 sm:h-12 flex items-center justify-center transition-colors duration-200 ${
                  isActive ? 'bg-[linear-gradient(180deg,rgba(255,255,255,0.34)_0%,rgba(255,255,255,0.1)_100%)]' : 'bg-transparent group-hover:bg-white/[0.12]'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-x-0 top-0 h-[3px] bg-[#E6EDEE]" aria-hidden="true" />
                )}
                <AbilityIcon ability={id} active={isActive} />
              </div>
              <div
                className={`py-1 px-0.5 text-center font-val-display text-[12px] sm:text-[13px] font-semibold tracking-[0.06em] uppercase truncate text-white transition-colors duration-200 ${
                  isActive ? 'bg-white/[0.23]' : 'bg-white/[0.08] group-hover:bg-white/[0.14]'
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
        data-tour="panel"
        aria-labelledby={tabId(activeAbility)}
        className="val-ability-box p-4 sm:p-5 lg:max-h-[min(52vh,460px)] overflow-y-auto val-scrollbar"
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
                <p className="font-val-body text-[15px] sm:text-base leading-[1.55] text-white max-w-[60ch]">
                  {persona.bio}
                </p>

                {/* Stats on the left, the resume on the right so it's on the
                    first screen; with several stats the link wraps under them. */}
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/15 pt-2.5">
                  {persona.stats.length > 0 && (
                    <dl className="flex divide-x divide-white/15">
                      {persona.stats.map((stat) => (
                        <div key={stat.label} className="flex flex-col-reverse justify-end px-3 first:pl-0">
                          <dt className="font-val-body text-[13px] leading-snug text-slate-200 mt-1">
                            {stat.label}
                          </dt>
                          <dd className="font-val-display text-[28px] font-bold text-white leading-none">
                            {stat.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => valAudio.playHover()}
                    onClick={() => valAudio.playSelect()}
                    // A text link, not a box: Hire me is the one button here, and
                    // this matches the other secondary links ("Read case study").
                    className="group/resume ml-auto inline-flex items-center gap-1.5 min-h-11 font-val-label text-sm font-semibold text-white hover:text-[#ECE8B1] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECE8B1]"
                  >
                    <FileText className="w-4 h-4 text-[#ECE8B1]" aria-hidden="true" />
                    <span className="underline decoration-white/35 underline-offset-[5px] group-hover/resume:decoration-[#ECE8B1]">
                      View resume
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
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
                    className={`group flex items-center gap-3.5 border bg-white/[0.04] transition-colors duration-200 p-2.5 ${
                      proj.action.kind === 'here'
                        ? 'border-[#ECE8B1]/40'
                        : 'border-white/20 hover:border-[#ECE8B1] hover:bg-white/[0.09]'
                    }`}
                  >
                    {/* The whole 16:9 frame, uncropped. The description lives in
                        the full profile; here it's title, one line and the action. */}
                    <div className="relative w-[136px] sm:w-[152px] xl:w-[168px] aspect-video shrink-0 overflow-hidden border border-white/15 bg-[#0A1118]">
                      <ProjectThumb project={proj} still={mediaPaused} />
                      {proj.isNew && <NewTag />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-val-display text-[19px] xl:text-[20px] font-bold tracking-[0.03em] text-white group-hover:text-[#ECE8B1] uppercase leading-[1.05] text-balance">
                        {proj.title}
                      </h3>
                      <p className="font-val-label text-[13px] xl:text-[14px] leading-snug text-[#ECE8B1] mt-1">{proj.subtitle}</p>
                      <ProjectActionLabel
                        action={proj.action}
                        className="mt-1.5 font-val-label text-[13px] xl:text-[14px] font-semibold text-white group-hover:text-[#ECE8B1]"
                      />
                    </div>
                  </ProjectActionShell>
                ))}
              </div>
            )}

            {activeAbility === 'SKILLS' && <SkillGroups groups={persona.skillGroups} />}

            {/* Work history, the same for both agents: the company and its
                total time, then each role newest first on a small timeline;
                education and certifications follow. */}
            {activeAbility === 'EXPERIENCE' && (
              <div className="space-y-6">
                <ol className="space-y-6">
                  {portfolioConfig.experience.map((company) => (
                    <li key={company.company}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <h3 className="font-val-display text-[22px] font-bold tracking-[0.03em] text-white uppercase leading-tight">
                          {company.company}
                        </h3>
                        <span className="font-val-label text-[13px] text-slate-300">{companyDuration(company)}</span>
                      </div>
                      <ol className="mt-3">
                        {company.roles.map((role, i) => (
                          <li key={role.title} className="relative pl-6 pb-4 last:pb-0">
                            <span
                              className="absolute left-0.5 top-[6px] w-2 h-2 rotate-45 bg-[#ECE8B1]"
                              aria-hidden="true"
                            />
                            {i < company.roles.length - 1 && (
                              <span className="absolute left-[5px] top-5 bottom-0.5 w-0.5 bg-white/15" aria-hidden="true" />
                            )}
                            <h4 className="font-val-display text-[17px] font-bold tracking-[0.03em] text-white uppercase leading-tight">
                              {role.title}
                            </h4>
                            <p className="font-val-label text-[13px] text-[#ECE8B1] mt-0.5">{role.type}</p>
                            <p className="font-val-label text-[13px] text-slate-300">
                              {formatMonth(role.start)} – {role.end ? formatMonth(role.end) : 'Present'} (
                              {formatSpan(monthsBetween(role.start, role.end))})
                            </p>
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>
                <div className="border-t border-white/15 pt-5">
                  <Credentials compact />
                </div>
              </div>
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
                      View resume
                    </span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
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
                    onClick={() => valAudio.playSelect()}
                    className={linkRow}
                  >
                    <LinkedInIcon className="w-4 h-4 text-[#ECE8B1]" />
                    LinkedIn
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
