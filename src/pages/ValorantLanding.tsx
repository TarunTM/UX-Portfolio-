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
import { ProfileDrawer } from '../components/valorant/ProfileDrawer';
import { GameModal } from '../components/valorant/GameModal';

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
    Promise.all([loadImage(HELIPAD), loadImage(characterArt(personas['product-designer']))]).then(ready);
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
  }, [activeGame, profileOpen, handleOpenProfile]);

  const dossier = (
    <AgentDossierPanel
      persona={activePersonaData}
      activeAbility={activeAbility}
      onSelectAbility={handleSelectAbility}
      onPlay={setActiveGame}
      onOpenProfile={handleOpenProfile}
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

            <div className="flex items-end justify-between">
              <TeamChatBox roleLabel={activePersonaData.shortLabel} />
              <div className="space-y-1.5 select-none" aria-hidden="true">
                <KeyHint keys={['←', '→']}>Switch agent</KeyHint>
                <KeyHint keys={['C', 'Q', 'X']}>Sections</KeyHint>
                <KeyHint keys={['Enter']}>Full profile</KeyHint>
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

          <div className="px-4 pt-5 pb-4 flex-1 space-y-5">
            {dossier}
            <TeamChatBox roleLabel={activePersonaData.shortLabel} />
          </div>

          {/* Fixed, not sticky: #root's overflow-x: hidden makes it a scroll
              container, which stops sticky from pinning. */}
          <div className="fixed bottom-0 inset-x-0 z-30 pb-[env(safe-area-inset-bottom)] bg-[#0B131C]/80">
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
    </div>
  );
};

export default ValorantLanding;
