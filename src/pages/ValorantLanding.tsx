import React, { useCallback, useEffect, useState } from 'react';
import {
  ABILITY_SLOTS,
  personas,
  portfolioConfig,
  type AbilityKey,
  type GameId,
  type PersonaId,
} from '../data/portfolioData';
import { valAudio } from '../lib/valorantAudio';
import { CharacterStage } from '../components/valorant/CharacterStage';
import { LeftPersonaPanel } from '../components/valorant/LeftPersonaPanel';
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
  const [activeAbility, setActiveAbility] = useState<AbilityKey>('ABOUT');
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
        valAudio.playSelect();
        setSelectedPersona(otherPersonaId);
        return;
      }

      const keyUpper = e.key.toUpperCase();
      const slot =
        ABILITY_SLOTS.find((s) => s.key === keyUpper) ?? ABILITY_SLOTS[Number(e.key) - 1];
      if (slot) {
        e.preventDefault();
        valAudio.playTabSwitch();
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

  const personaList = [personas['product-designer'], personas['design-engineer']];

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
            videoMode={portfolioConfig.videoMode}
            isMuted={isMuted}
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
          <div className="relative h-[44vh] min-h-[290px] w-full overflow-hidden border-b border-white/15">
            <CharacterStage
              activePersona={activePersonaData}
              videoMode={portfolioConfig.videoMode}
              isMuted={isMuted}
              compact
            />

            <div className="relative z-20 p-4">
              <div className="relative inline-block overflow-hidden border border-white/25 bg-[#0F1923]/80 backdrop-blur-md px-3.5 py-2.5">
                <img
                  src={portfolioConfig.profile.bannerImage}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-40"
                />
                <div className="relative z-10">
                  <div className="font-val-display text-xl font-bold tracking-[0.04em] uppercase text-white leading-none">
                    {portfolioConfig.profile.bannerTitle}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    <span className="font-val-label text-xs text-slate-200">
                      {portfolioConfig.profile.bannerSubtitle}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 pt-4">
            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Agents">
              {personaList.map((p) => {
                const isSelected = selectedPersona === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      valAudio.playSelect();
                      handleSelectPersona(p.id);
                    }}
                    className={`relative flex items-center gap-2.5 p-2 min-h-14 border transition-colors text-left cursor-pointer ${
                      isSelected
                        ? 'border-[#ECE8B1] bg-[#1A2836]/90'
                        : 'border-white/20 bg-[#0F1923]/70'
                    }`}
                  >
                    <img
                      src={p.thumbnail}
                      alt=""
                      className="w-10 h-10 object-cover border border-white/20 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-val-display text-[17px] font-bold uppercase leading-[1.05] ${
                          isSelected ? 'text-[#ECE8B1]' : 'text-white'
                        }`}
                      >
                        {p.shortLabel}
                      </span>
                      <span className="block font-val-label text-xs text-slate-300">{p.roleClass}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-4 py-4 flex-1 space-y-5">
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
