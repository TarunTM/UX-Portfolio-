import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { GameId } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';

// Loaded only when a visitor actually opens a game.
const UXGame = lazy(() => import('../UXGame'));
const ValorantGame = lazy(() => import('../ValorantGame'));

const GAME_META: Record<GameId, { title: string; hint: string }> = {
  'ux-runner': { title: 'UX Runner', hint: 'Space or tap to jump' },
  'aim-trainer': { title: 'Spot the Clone', hint: 'Click or tap the real agent' },
};

interface GameModalProps {
  game: GameId | null;
  onClose: () => void;
}

export const GameModal: React.FC<GameModalProps> = ({ game, onClose }) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!game) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previouslyFocused?.focus?.();
  }, [game]);

  return (
    <AnimatePresence>
      {game && (
        <motion.div
          key="game-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-[#060B10]/85 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={GAME_META[game].title}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl border border-white/20 bg-[#0F1923] shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
          >
            <div className="h-1 bg-[#FF4655]" />
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-white/10">
              <div className="min-w-0">
                <h2 className="font-val-display text-2xl font-bold uppercase tracking-[0.04em] text-white leading-tight">
                  {GAME_META[game].title}
                </h2>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline font-val-label text-sm text-slate-400">
                  {GAME_META[game].hint}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => {
                    valAudio.playTabSwitch();
                    onClose();
                  }}
                  aria-label="Close game"
                  className="inline-flex items-center gap-1.5 h-11 px-3 border border-white/25 bg-white/5 hover:border-[#ECE8B1] text-white font-val-label text-sm cursor-pointer"
                >
                  <X className="w-4 h-4 text-[#ECE8B1]" />
                  <span className="hidden sm:inline">Esc</span>
                </button>
              </div>
            </div>

            {/* `.dark` swaps the games' theme tokens to their dark palette. */}
            <div className="dark p-3 sm:p-5" style={{ color: 'var(--text-primary)' }}>
              <Suspense
                fallback={
                  <div className="h-[300px] flex items-center justify-center font-val-label text-sm text-slate-400">
                    Loading game…
                  </div>
                }
              >
                {game === 'ux-runner' ? (
                  <div className="h-[260px]">
                    <UXGame />
                  </div>
                ) : (
                  <ValorantGame />
                )}
              </Suspense>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
