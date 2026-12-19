import React from 'react';
import { Mail, Volume2, VolumeX } from 'lucide-react';
import { hireMailto, portfolioConfig, type PersonaData, type PersonaId } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { RoleIcon } from './RoleIcon';

interface LockInControlsProps {
  persona: PersonaData;
  isMuted: boolean;
  onToggleMute: () => void;
  compactMobile?: boolean;
}

/** The hexagon badge that sits on the line under the portrait, with the role's icon. */
const RoleBadge: React.FC<{ personaId: PersonaId }> = ({ personaId }) => {
  return (
    <div
      className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-[58px] h-[24px] flex items-center justify-center"
      aria-hidden="true"
    >
      <svg viewBox="0 0 58 24" className="absolute inset-0 w-full h-full">
        <path d="M10 1.5H48L56 12L48 22.5H10L2 12Z" fill="#0F1923" stroke="#ECE8B1" strokeWidth="1.5" />
        <path d="M14 5H44L49 12L44 19H14L9 12Z" fill="none" stroke="#ECE8B1" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
      <RoleIcon personaId={personaId} className="relative w-3.5 h-3.5 text-[#ECE8B1]" />
    </div>
  );
};

/**
 * The big red Hire me button in its thin frame, where the game puts LOCK IN.
 * `className` sizes the button itself (desktop default: 256/286 x 56).
 */
export const HireMeButton: React.FC<{ persona: PersonaData; className?: string }> = ({
  persona,
  className = 'w-[256px] xl:w-[286px] h-[56px]',
}) => (
  <div className="p-1 border border-white/25 bg-[#0F1923]/30 backdrop-blur-sm pointer-events-auto">
    <a
      href={hireMailto(persona.shortLabel)}
      onClick={() => valAudio.playLockIn()}
      onMouseEnter={() => valAudio.playLockInHover()}
      aria-label={`Hire me: email Tarun about the ${persona.shortLabel} role`}
      className={`val-lock-glint relative overflow-hidden bg-[#FF4655] hover:bg-[#ff5866] active:scale-[0.98] transition-colors duration-150 flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(255,70,85,0.42)] ${className}`}
    >
      <Mail className="w-5 h-5 text-white" aria-hidden="true" />
      <span className="font-val-display text-[28px] font-bold tracking-[0.08em] text-white uppercase leading-none">
        Hire me
      </span>
    </a>
  </div>
);

/**
 * The bottom-centre slot where the game puts LOCK IN. Here it is the one
 * action that matters on the page: email Tarun about the role being viewed.
 */
export const LockInControls: React.FC<LockInControlsProps> = ({
  persona,
  isMuted,
  onToggleMute,
  compactMobile = false,
}) => {
  const { profile } = portfolioConfig;
  const href = hireMailto(persona.shortLabel);
  const hireLabel = `Hire me: email Tarun about the ${persona.shortLabel} role`;
  const muteLabel = isMuted ? 'Turn sound on' : 'Turn sound off';

  if (compactMobile) {
    return (
      <div className="w-full val-hud-panel-strong px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={persona.thumbnail}
            alt=""
            className="w-11 h-11 object-cover border border-white/25 shrink-0"
          />
          <div className="min-w-0">
            <div className="font-val-label text-sm font-semibold text-[#ECE8B1] truncate">
              {profile.handle}
            </div>
            <div className="font-val-label text-xs text-slate-300 truncate">{persona.shortLabel}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muteLabel}
            className="w-11 h-11 flex items-center justify-center border border-white/20 bg-white/5 text-white hover:border-[#ECE8B1] cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#ECE8B1]" />}
          </button>

          <a
            href={href}
            onClick={() => valAudio.playLockIn()}
            onMouseEnter={() => valAudio.playLockInHover()}
            aria-label={hireLabel}
            className="val-lock-glint relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 h-11 bg-[#FF4655] hover:bg-[#ff5664] active:scale-[0.98] text-white font-val-display text-xl font-bold tracking-[0.08em] uppercase transition-colors shadow-[0_6px_24px_rgba(255,70,85,0.45)]"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Hire me
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-20 flex flex-col items-center pointer-events-auto">
      <HireMeButton persona={persona} />

      {/* Player card: like the game, it shows the agent you picked. */}
      <div className="relative mt-2.5 w-[140px] xl:w-[150px] val-hud-panel shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
        <div className="relative">
          <div className="h-[118px] xl:h-[126px] overflow-hidden bg-[#0A1118] border-b border-[#ECE8B1]/60">
            <img
              key={persona.id}
              src={persona.thumbnail}
              alt=""
              className="val-card-portrait w-full h-full object-cover object-top"
              draggable={false}
            />
          </div>
          <RoleBadge personaId={persona.id} />
        </div>

        <div className="pt-4 pb-6 px-2 flex flex-col items-center text-center">
          <span className="font-val-display text-[17px] font-bold tracking-[0.04em] text-[#ECE8B1] leading-none">
            {profile.handle}
          </span>
          <span className="mt-1 font-val-label text-xs leading-tight text-slate-300">{persona.shortLabel}</span>
        </div>

        {/* Sits on the card's bottom edge, half outside, like the game's. */}
        <button
          type="button"
          onClick={onToggleMute}
          onMouseEnter={() => valAudio.playHover()}
          aria-label={muteLabel}
          title={muteLabel}
          className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-11 h-8 border border-white/30 bg-[#0F1923] hover:bg-[#1A2836] hover:border-white/55 flex items-center justify-center transition-colors cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 text-white" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};
