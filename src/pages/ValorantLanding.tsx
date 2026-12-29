import React, { useCallback, useEffect, useState } from 'react';
import {
  ABILITY_SLOTS,
  personas,
  type AbilityKey,
  type GameId,
  type PersonaId,
} from '../data/portfolioData';
import { valAudio } from '../lib/valorantAudio';
import { signalAppReady } from '../lib/swordIntro';
import { HELIPAD, characterArt, loadImage } from '../lib/stageImages';
import { CharacterStage } from '../components/valorant/CharacterStage';
import { AgentBanner, AgentCards, LeftPersonaPanel } from '../components/valorant/LeftPersonaPanel';
import { AgentDossierPanel } from '../components/valorant/AgentDossierPanel';
import { LockInControls } from '../components/valorant/LockInControls';
import { TeamChatBox } from '../components/valorant/TeamChatBox';
import { TestimonialDialog } from '../components/valorant/TestimonialDialog';
import { ProfileDrawer } from '../components/valorant/ProfileDrawer';
import { GameModal } from '../components/valorant/GameModal';
import { GuidedTour } from '../components/valorant/GuidedTour';
import { useIntroRevealed } from '../lib/swordIntro';

const otherPersonaId = (id: PersonaId): PersonaId =>
  id === 'product-designer' ? 'design-engineer' : 'product-designer';

const KeyHint: React.FC<{ keys: string[]; children: React.ReactNode }> = ({ keys, children }) => (
  <div className="flex items-center justify-end gap-2">
    <span className="flex gap-1">
      {keys.map((k) => (
        <kbd
          key={k}
          className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 border border-white/25 bg-[#0F1923]/60 font-val-label text-xs font-semibold text-slate-200 not-italic"
        >
          {k}
        </kbd>
      ))}
    </span>
    <span className="font-val-label text-[13px] text-slate-300">{children}</span>
  </div>
);

/** Valorant's HUD panels cut two opposite corners; the tour button does too. */
const CHAMFER = '[clip-path:polygon(0_0,calc(100%-10px)_0,100%_10px,100%_100%,10px_100%,0_calc(100%-10px))]';

/** A waypoint diamond, the game's mark for "go here". */
const WaypointIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M10 1.5L18.5 10L10 18.5L1.5 10Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 6.5L13.5 10L10 13.5L6.5 10Z" fill="currentColor" />
  </svg>
);

/**
 * Opens the guided tour. Desktop: a chamfered HUD panel on top of the key
 * hints. Phone: a small chamfered icon button above the Hire me bar. The ?
 * key opens it too.
 */
const TourButton: React.FC<{ onClick: () => void; compact?: boolean }> = ({ onClick, compact }) => {
  const press = () => {
    valAudio.playSelect();
    onClick();
  };
  if (compact) {
    return (
      <button
        type="button"
        onClick={press}
        aria-label="Take a tour of this portfolio"
        className={`block p-px bg-[#ECE8B1]/55 shadow-[0_8px_24px_rgba(0,0,0,0.35)] cursor-pointer ${CHAMFER}`}
      >
        <span className={`w-11 h-11 flex items-center justify-center bg-[#0F1923]/92 text-[#ECE8B1] ${CHAMFER}`}>
          <WaypointIcon className="w-5 h-5" />
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={press}
      onMouseEnter={() => valAudio.playHover()}
      aria-keyshortcuts="?"
      // The 1px cream frame is the outer layer showing around the inner panel,
      // so it follows the cut corners (a CSS border would be clipped off them).
      className={`group block p-px bg-[#ECE8B1]/45 hover:bg-[#ECE8B1] transition-colors duration-200 pointer-events-auto cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ECE8B1] ${CHAMFER}`}
    >
      <span
        className={`val-lock-glint relative overflow-hidden flex items-center gap-3 pl-3.5 pr-5 py-3 bg-[#0F1923]/88 group-hover:bg-[#15212D]/92 backdrop-blur-md transition-colors duration-200 ${CHAMFER}`}
      >
        <WaypointIcon className="w-5 h-5 shrink-0 text-[#ECE8B1]" />
        <span className="font-val-display text-[19px] font-bold uppercase tracking-[0.08em] leading-none text-white">
          Take a tour
        </span>
      </span>
    </button>
  );
};

export const ValorantLanding: React.FC = () => {
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>('product-designer');

  // The sword-pull intro keeps playing until the page says it is ready. Say so
  // once the helipad and the first agent have loaded, so the page appears
  // whole instead of the character popping in after the reveal. A slow
  // connection waits at most 5 s; the intro needs about 2 s anyway.
  useEffect(() => {
    let sent = false;
    const ready = () => {
      if (sent) return;
      sent = true;
      signalAppReady();
    };
    const cap = window.setTimeout(ready, 5000);
    Promise.all([loadImage(HELIPAD), loadImage(characterArt(personas['product-designer']), { avif: true })]).then(ready);
    return () => window.clearTimeout(cap);
  }, []);
  const [activeAbility, setActiveAbility] = useState<AbilityKey>('ABOUT');

  // Switching agent (card, ←/→, or the full profile's switch card) always
  // lands on About. Adjusted during render so the old tab never flashes.
  const [shownPersona, setShownPersona] = useState(selectedPersona);
  if (shownPersona !== selectedPersona) {
    setShownPersona(selectedPersona);
    setActiveAbility('ABOUT');
  }
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [testimonialOpen, setTestimonialOpen] = useState(false);
  const openTestimonial = useCallback(() => setTestimonialOpen(true), []);
  const closeTestimonial = useCallback(() => setTestimonialOpen(false), []);
  const [testimonialCount, setTestimonialCount] = useState(0);
  const countTestimonial = useCallback(() => setTestimonialCount((n) => n + 1), []);
  const [isMuted, setIsMuted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // While this page is open the document behind it is navy, with no bounce
  // past the top or bottom (that bounce showed the classic site's light
  // background as white bands), and on desktop it does not scroll at all.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('val-page');
    return () => root.classList.remove('val-page');
  }, []);

  const activePersonaData = personas[selectedPersona];

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      valAudio.setMuted(next);
      if (!next) valAudio.playSelect();
      return next;
    });
  }, []);

  const handleSelectPersona = useCallback((id: PersonaId) => setSelectedPersona(id), []);

  const handleOpenProfile = useCallback(() => {
    valAudio.playSelect();
    setProfileOpen(true);
  }, []);

  const handleCloseProfile = useCallback(() => setProfileOpen(false), []);

  const handleSelectAbility = useCallback((key: AbilityKey) => setActiveAbility(key), []);

  // The guided tour: the agents, the tabs, the chat, then Hire me. It
  // starts on the Product Designer, returns the visitor to where they were
  // when it closes, plays once on a first visit (after the intro), and Take a
  // tour (or ?) replays it anytime.
  const [tourOpen, setTourOpen] = useState(false);
  const startTour = useCallback(() => {
    setProfileOpen(false);
    setActiveGame(null);
    setTestimonialOpen(false);
    setTourOpen(true);
  }, []);
  const closeTour = useCallback(() => setTourOpen(false), []);

  const introRevealed = useIntroRevealed();
  const [tourSeen, setTourSeen] = useState(() => {
    try {
      return window.localStorage.getItem('val-tour-seen') === '1';
    } catch {
      return true; // private mode: don't risk replaying it on every visit
    }
  });
  useEffect(() => {
    if (!introRevealed || tourSeen) return;
    const id = window.setTimeout(() => {
      try {
        window.localStorage.setItem('val-tour-seen', '1');
      } catch {
        // ignore
      }
      // Once per visit: a replayed intro (Play now) reveals the page again.
      setTourSeen(true);
      startTour();
    }, 700);
    return () => window.clearTimeout(id);
  }, [introRevealed, tourSeen, startTour]);

  // Keyboard: ←/→ switch agent, C/Q/X or 1–4 pick a section, Enter opens the
  // full profile, Esc backs out of whatever is on top (game → profile).
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (testimonialOpen) return; // the form closes itself on Esc
      if (activeGame) {
        if (e.key === 'Escape') setActiveGame(null);
        return; // everything else belongs to the game
      }
      if (profileOpen) {
        if (e.key === 'Escape') {
          valAudio.playTabSwitch();
          setProfileOpen(false);
        }
        return;
      }
      if (window.__swordIntro?.active && !window.__swordIntro.revealed) return;
      if (tourOpen) return; // the guide has its own keys (Esc closes it)

      if (e.key === '?') {
        e.preventDefault();
        valAudio.playSelect();
        startTour();
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        valAudio.playAgentSelect();
        setSelectedPersona(otherPersonaId);
        return;
      }

      const keyUpper = e.key.toUpperCase();
      const slot =
        ABILITY_SLOTS.find((s) => s.key === keyUpper) ?? ABILITY_SLOTS[Number(e.key) - 1];
      if (slot) {
        e.preventDefault();
        valAudio.playAbilitySelect();
        setActiveAbility(slot.id);
        return;
      }

      // Enter on a focused control activates that control instead.
      const onControl = target?.closest('button, a, [role="tab"]');
      if (e.key === 'Enter' && !onControl) {
        e.preventDefault();
        handleOpenProfile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeGame, testimonialOpen, profileOpen, handleOpenProfile, tourOpen, startTour]);

  const dossier = (
    <AgentDossierPanel
      persona={activePersonaData}
      activeAbility={activeAbility}
      onSelectAbility={handleSelectAbility}
      onPlay={setActiveGame}
      mediaPaused={profileOpen}
    />
  );

  return (
    <div className="relative min-h-screen lg:h-screen w-full overflow-x-clip lg:overflow-hidden bg-[#0B131C] text-white font-val-body">
      {/* Only one layout is mounted, so the stage (and its video) exists once. */}
      {isDesktop ? (
        <div className="relative w-full h-full">
          <CharacterStage
            activePersona={activePersonaData}
          />

          <div className="relative z-20 h-full w-full p-6 xl:p-8 flex flex-col justify-between pointer-events-none">
            <div className="flex items-start justify-between gap-8">
              <LeftPersonaPanel selectedPersona={selectedPersona} onSelectPersona={handleSelectPersona} />
              {dossier}
            </div>

            {/* Pinned to the corner, so a full chat never pushes the row off a short screen.
                As wide as the info panel opposite (415px, then 445px), or as wide as it can
                be and still clear Hire me by 24px. */}
            <div className="absolute left-6 bottom-6 xl:left-8 xl:bottom-8 w-[clamp(350px,calc(50vw-181px),415px)] xl:w-[min(445px,calc(50vw-204px))]">
              <TeamChatBox refreshKey={testimonialCount} onAddTestimonial={openTestimonial} />
            </div>

            <div className="flex items-end justify-end">
              <div className="flex flex-col items-end gap-3">
                <TourButton onClick={startTour} />
                <div className="space-y-1.5 select-none" aria-hidden="true">
                  <KeyHint keys={['←', '→']}>Switch agent</KeyHint>
                  <KeyHint keys={['C', 'Q', 'E', 'X']}>Sections</KeyHint>
                  <KeyHint keys={['Enter']}>Full profile</KeyHint>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 bottom-5 xl:bottom-7 z-30 pointer-events-none">
            <LockInControls persona={activePersonaData} isMuted={isMuted} onToggleMute={handleToggleMute} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col min-h-screen pb-[84px]">
          {/* The stage, as on desktop but stacked: big agent, banner top left,
              the agent cards over the lower body. Everything else follows below
              it and scrolls. */}
          <div className="relative h-[min(80svh,175vw)] min-h-[460px] w-full overflow-hidden border-b border-white/15">
            <CharacterStage activePersona={activePersonaData} />

            <div className="absolute top-4 left-4 z-20 w-[min(332px,calc(100%-32px))]">
              <AgentBanner />
            </div>

            <div className="absolute inset-x-0 bottom-4 z-20 px-4 flex justify-center">
              <AgentCards
                selectedPersona={selectedPersona}
                onSelectPersona={handleSelectPersona}
                className="w-[290px] sm:w-[370px]"
              />
            </div>
          </div>

          {/* Room at the end for the floating tour button, so it never covers the chat. */}
          <div className="px-4 pt-5 pb-[72px] flex-1 space-y-5">
            {dossier}
            <TeamChatBox refreshKey={testimonialCount} onAddTestimonial={openTestimonial} />
          </div>

          {!tourOpen && (
            <div className="fixed right-4 bottom-[calc(84px+12px+env(safe-area-inset-bottom))] z-30">
              <TourButton onClick={startTour} compact />
            </div>
          )}

          {/* Fixed, not sticky: #root's overflow-x: hidden makes it a scroll
              container, which stops sticky from pinning. */}
          <div data-tour="phone-bar" className="fixed bottom-0 inset-x-0 z-30 pb-[env(safe-area-inset-bottom)] bg-[#0B131C]/80">
            <LockInControls
              persona={activePersonaData}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
              compactMobile
            />
          </div>
        </div>
      )}

      <ProfileDrawer
        isOpen={profileOpen}
        persona={activePersonaData}
        otherPersona={personas[otherPersonaId(selectedPersona)]}
        onClose={handleCloseProfile}
        onSwitchPersona={setSelectedPersona}
        onPlay={setActiveGame}
      />
      <GameModal game={activeGame} onClose={() => setActiveGame(null)} />
      {testimonialOpen && <TestimonialDialog onSent={countTestimonial} onClose={closeTestimonial} />}
      {tourOpen && (
        <GuidedTour
          startAbility={activeAbility}
          startPersona={selectedPersona}
          formOpen={testimonialOpen}
          onSelectAbility={handleSelectAbility}
          onSelectPersona={handleSelectPersona}
          onClose={closeTour}
        />
      )}
    </div>
  );
};

export default ValorantLanding;
