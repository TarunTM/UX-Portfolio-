import React, { useState, useSyncExternalStore } from 'react';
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

// Pressing Hire me "locks in" the agent: the player card turns from a blue
// hologram into the clear portrait. Shared by every Hire me button, and kept
// for the rest of the visit.
let hireLocked = false;
const lockListeners = new Set<() => void>();
function lockHire() {
  if (hireLocked) return;
  hireLocked = true;
  lockListeners.forEach((listener) => listener());
}
function subscribeLock(listener: () => void) {
  lockListeners.add(listener);
  return () => {
    lockListeners.delete(listener);
  };
}
const useHireLocked = () => useSyncExternalStore(subscribeLock, () => hireLocked, () => false);

/**
 * The hologram's colours, measured from the game's "Picking..." card: each
 * brightness of the art maps to the colour at the same brightness rank in the
 * game's portrait (histogram matched), so the deep teal shadows, saturated
 * cyan skin and icy highlights land where they do in game. Used by .val-holo-img.
 */
const HoloColorMap: React.FC = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <filter id="val-holo-map" colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.032 0.052 0.084 0.136 0.213 0.255 0.279 0.302 0.311 0.325 0.343 0.366 0.415 0.483 0.543 0.592 0.639 0.672 0.686 0.692 0.696" />
        <feFuncG type="table" tableValues="0.097 0.156 0.248 0.338 0.453 0.552 0.624 0.683 0.721 0.742 0.771 0.812 0.842 0.86 0.875 0.888 0.904 0.919 0.926 0.93 0.932" />
        <feFuncB type="table" tableValues="0.153 0.229 0.354 0.473 0.613 0.729 0.802 0.86 0.907 0.932 0.95 0.969 0.978 0.981 0.982 0.981 0.981 0.985 0.989 0.991 0.991" />
      </feComponentTransfer>
    </filter>
  </svg>
);

/** The hexagon badge that sits on the line under a player card's portrait. */
export const HexBadge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-[58px] h-[24px] flex items-center justify-center"
      aria-hidden="true"
    >
      <svg viewBox="0 0 58 24" className="absolute inset-0 w-full h-full">
        <path d="M10 1.5H48L56 12L48 22.5H10L2 12Z" fill="#0F1923" stroke="#ECE8B1" strokeWidth="1.5" />
        <path d="M14 5H44L49 12L44 19H14L9 12Z" fill="none" stroke="#ECE8B1" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
      <span className="relative text-[#ECE8B1]">{children}</span>
    </div>
  );
};

const RoleBadge: React.FC<{ personaId: PersonaId }> = ({ personaId }) => (
  <HexBadge>
    <RoleIcon personaId={personaId} className="w-3.5 h-3.5" />
  </HexBadge>
);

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
      data-tour="hire"
      onClick={() => {
        valAudio.playLockIn();
        lockHire();
      }}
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

  // Already locked when this mounted (e.g. after a resize): just show it clear.
  const locked = useHireLocked();
  const [lockedAtMount] = useState(locked);
  const [hologramGone, setHologramGone] = useState(locked);
  const locking = locked && !lockedAtMount;
  const showHologram = !hologramGone;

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
            data-tour="hire"
            onClick={() => {
              valAudio.playLockIn();
              lockHire();
            }}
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
          <div className="relative h-[118px] xl:h-[126px] overflow-hidden border-b border-[#ECE8B1]/60">
            <img
              key={persona.id}
              src={persona.thumbnail}
              alt=""
              className={`val-card-portrait w-full h-full object-cover object-top ${locking ? 'val-card-clear-in' : ''}`}
              draggable={false}
            />
            {showHologram && <HoloColorMap />}
            {showHologram && (
              <div
                className={`val-holo ${locking ? 'is-locking' : ''}`}
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) setHologramGone(true);
                }}
                aria-hidden="true"
              >
                <img
                  key={persona.id}
                  src={persona.thumbnail}
                  alt=""
                  className="val-card-portrait val-holo-img w-full h-full object-cover object-top"
                  draggable={false}
                />
                <div className="val-holo-lines" />
                <div className="val-holo-lines-hi" />
                <div className="val-holo-band" />
                <div className="val-holo-glow" />
                <div className="val-holo-frame" />
              </div>
            )}
            {locking && !hologramGone && (
              <>
                <div className="val-holo-scan" aria-hidden="true" />
                <div className="val-holo-flash" aria-hidden="true" />
              </>
            )}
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
