import React from 'react';
import { Mail, Volume2, VolumeX } from 'lucide-react';
import { hireMailto, portfolioConfig, type PersonaData } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';

interface LockInControlsProps {
  persona: PersonaData;
  isMuted: boolean;
  onToggleMute: () => void;
  compactMobile?: boolean;
}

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
            src={profile.avatar}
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
      <div className="p-1 border border-white/25 bg-[#0F1923]/30 backdrop-blur-sm">
        <a
          href={href}
          onClick={() => valAudio.playLockIn()}
          onMouseEnter={() => valAudio.playHover()}
          aria-label={hireLabel}
          className="val-lock-glint relative overflow-hidden w-[256px] xl:w-[286px] h-[56px] bg-[#FF4655] hover:bg-[#ff5866] active:scale-[0.98] transition-colors duration-150 flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(255,70,85,0.42)]"
        >
          <Mail className="w-5 h-5 text-white" aria-hidden="true" />
          <span className="font-val-display text-[28px] font-bold tracking-[0.08em] text-white uppercase leading-none">
            Hire me
          </span>
        </a>
      </div>

      {/* Player card: in the game it shows the agent you picked. */}
      <div className="mt-2.5 w-[140px] val-hud-panel overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
        <div className="p-2 pb-1.5 flex flex-col items-center">
          <div className="w-[74px] h-[74px] overflow-hidden border border-white/25 bg-[#0A1118]">
            <img
              src={profile.avatar}
              alt=""
              className="w-full h-full object-cover"
              draggable={false}
            />
          </div>
          <span className="mt-1.5 font-val-label text-[13px] font-semibold text-[#ECE8B1]">
            {profile.handle}
          </span>
          <span className="font-val-label text-xs leading-tight mt-0.5 text-slate-300">
            {persona.shortLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          onMouseEnter={() => valAudio.playHover()}
          className="w-full h-8 border-t border-white/15 bg-black/30 hover:bg-white/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          )}
          <span className={`font-val-label text-xs ${isMuted ? 'text-slate-400' : 'text-slate-200'}`}>
            {isMuted ? 'Sound off' : 'Sound on'}
          </span>
        </button>
      </div>
    </div>
  );
};
