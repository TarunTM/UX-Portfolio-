import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { personas, type PersonaData } from '../../data/portfolioData';
import { useIntroRevealed } from '../../lib/swordIntro';
import { ART_SIZES, HELIPAD, avifSet, characterArt, loadImage } from '../../lib/stageImages';

interface CharacterStageProps {
  activePersona: PersonaData;
}

/**
 * The picked agent's full-body character art. It holds still; switching agents
 * crossfades the two.
 */
const StageCharacter: React.FC<{ persona: PersonaData; className: string; sizes: string }> = ({
  persona,
  className,
  sizes,
}) => {
  const reduceMotion = useReducedMotion();
  const { character } = persona;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-0 flex items-end justify-center"
    >
      <picture className="contents">
        <source type="image/avif" srcSet={avifSet(characterArt(persona))} sizes={sizes} />
        <img
          {...characterArt(persona)}
          sizes={sizes}
          width={character.width}
          height={character.height}
          alt=""
          decoding="async"
          draggable={false}
          className={className}
        />
      </picture>
    </motion.div>
  );
};

export const CharacterStage: React.FC<CharacterStageProps> = ({ activePersona }) => {
  // The agent makes its entrance only once the sword-pull intro has revealed the page.
  const introRevealed = useIntroRevealed();

  // The first agent's art is fetched from the start (index.html) and the intro
  // waits for it (ValorantLanding). The other agent's art and the portraits
  // follow once the page has loaded and the browser is idle, which is still
  // during the intro, so a switch never waits on a download.
  const firstPersonaId = useRef(activePersona.id);
  useEffect(() => {
    let cancelled = false;
    const preload = () => {
      if (cancelled) return;
      Object.values(personas).forEach((p) => {
        if (p.id !== firstPersonaId.current) void loadImage(characterArt(p), { avif: true });
        const thumb = new Image();
        thumb.src = p.thumbnail;
      });
    };
    const whenIdle = () =>
      window.requestIdleCallback
        ? window.requestIdleCallback(preload, { timeout: 2000 })
        : window.setTimeout(preload, 300);
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', whenIdle);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden select-none pointer-events-none">
      {/* Painted helipad backdrop. It stays still. */}
      <img
        {...HELIPAD}
        width={1672}
        height={941}
        alt=""
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
      />

      {/* Side vignettes so the HUD panels stay legible over the art. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(11,19,28,0.58) 0%, rgba(11,19,28,0.16) 24%, transparent 42%, transparent 58%, rgba(11,19,28,0.2) 74%, rgba(11,19,28,0.68) 100%)',
        }}
      />

      {/* Framed big, like the in-game select: head near the top of the stage and
          legs running off the bottom. Sized from the stage's height, so it works
          for the full-screen desktop stage and the shorter phone one alike. */}
      <div className="absolute inset-x-0 top-[3%] max-sm:top-[96px] h-[150%] flex justify-center">
        <div className="relative w-full h-full flex items-end justify-center">
          {/* Ground contact shadow & aura */}
          <div
            className="absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[260px] sm:w-[400px] h-[44px] rounded-full blur-2xl opacity-70"
            style={{ background: 'rgba(10, 16, 24, 0.85)' }}
          />
          <div
            className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[260px] sm:w-[380px] h-[260px] sm:h-[380px] rounded-full blur-3xl opacity-35 transition-[background] duration-500"
            style={{
              background: `radial-gradient(circle, rgba(${activePersona.glowRgb},0.55) 0%, transparent 70%)`,
            }}
          />

          <AnimatePresence initial={false}>
            {introRevealed && (
              <StageCharacter
                key={activePersona.id}
                persona={activePersona}
                sizes={ART_SIZES}
                className="relative z-10 h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_24px_48px_rgba(8,14,22,0.55)]"
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-[18vh]"
        style={{
          background: 'linear-gradient(to top, rgba(10,16,24,0.72) 0%, transparent 100%)',
        }}
      />
    </div>
  );
};
