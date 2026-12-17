import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  personas,
  type AgentVideo,
  type PersonaData,
  type PersonaId,
  type VideoMode,
} from '../../data/portfolioData';
import { useIntroRevealed } from '../../lib/swordIntro';

interface CharacterStageProps {
  activePersona: PersonaData;
  videoMode: VideoMode;
  isMuted: boolean;
  /** Phone layout: uses the 480p video files. */
  compact?: boolean;
}

/**
 * Stage for a persona without a character video: the portrait rendered as a
 * cyan hologram with scanlines and a sweeping scan beam, so the stage still
 * reads as an agent until a character video exists.
 */
const HologramFigure: React.FC<{ persona: PersonaData }> = ({ persona }) => {
  const reduce = useReducedMotion();
  const mask = 'radial-gradient(ellipse 44% 56% at 50% 40%, #000 46%, transparent 100%)';
  const edgeFade = 'linear-gradient(180deg, transparent 0%, #000 16%, #000 80%, transparent 100%)';

  return (
    <div className="relative z-10 h-[80%] sm:h-[78%] aspect-[1090/1340] max-w-[92vw]">
      {/* Nested masks multiply: a soft top/bottom fade around the radial one. */}
      <div className="absolute inset-0" style={{ maskImage: edgeFade, WebkitMaskImage: edgeFade }}>
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ maskImage: mask, WebkitMaskImage: mask, isolation: 'isolate' }}
      >
        <img
          src={persona.stageImage}
          alt={`${persona.shortLabel} portrait`}
          className="w-full h-full object-cover"
          style={{ filter: 'saturate(0.6) contrast(1.08)' }}
          draggable={false}
        />
        {/* Cyan tint */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(${persona.glowRgb},0.5) 0%, rgba(${persona.glowRgb},0.22) 55%, rgba(${persona.glowRgb},0.6) 100%)`,
            mixBlendMode: 'color',
          }}
        />
        {/* Scanlines */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(8,18,28,0.32) 0px, rgba(8,18,28,0.32) 1px, transparent 1px, transparent 4px)',
          }}
        />
        {/* Scan beam */}
        {!reduce && (
          <motion.div
            className="absolute inset-x-0 h-20"
            style={{
              background: `linear-gradient(180deg, transparent 0%, rgba(${persona.glowRgb},0.35) 50%, transparent 100%)`,
            }}
            initial={{ top: '-20%' }}
            animate={{ top: '110%' }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'linear', repeatDelay: 0.8 }}
          />
        )}
      </div>
      </div>

      {/* Targeting brackets */}
      {[
        'top-[8%] left-[18%] border-t-2 border-l-2',
        'top-[8%] right-[18%] border-t-2 border-r-2',
        'bottom-[16%] left-[18%] border-b-2 border-l-2',
        'bottom-[16%] right-[18%] border-b-2 border-r-2',
      ].map((pos) => (
        <span
          key={pos}
          className={`absolute w-6 h-6 ${pos}`}
          style={{ borderColor: `rgba(${persona.glowRgb},0.75)` }}
        />
      ))}


    </div>
  );
};

const preferMp4 =
  typeof navigator !== 'undefined' &&
  /AppleWebKit/.test(navigator.userAgent) &&
  !/Chrome|Chromium|Android/.test(navigator.userAgent);

const pickVideoSrc = (v: AgentVideo, small: boolean) =>
  preferMp4 ? (small && v.mp4Small) || v.mp4 : (small && v.webmSmall) || v.webm;

/** Visitors on Save-Data or a 2G/3G connection don't get the other agent's video in advance. */
const constrainedNetwork = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  return Boolean(c?.saveData || (c?.effectiveType && /(^|-)2g|3g/.test(c.effectiveType)));
};

interface StageVideoProps {
  src: string;
  active: boolean;
  /** Attach the source at all. Until then the element downloads nothing. */
  load: boolean;
  muted: boolean;
  className: string;
  /** After the clip ends, hold the last frame and sway gently, as if in wind. */
  swayWhenDone?: boolean;
  /** Fired once the whole file is buffered (not merely "can play"). */
  onFullyLoaded: () => void;
  onError: () => void;
}

/**
 * One persistent <video> per agent. Switching agents toggles which one plays
 * instead of mounting a new element, so each file is downloaded exactly once.
 */
const StageVideo: React.FC<StageVideoProps> = ({
  src,
  active,
  load,
  muted,
  className,
  swayWhenDone = false,
  onFullyLoaded,
  onError,
}) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  // The clip plays once (the entrance), then rests on its final frame.
  const [ended, setEnded] = useState(false);

  // canplaythrough fires on an estimate, long before the file has arrived, so
  // check the buffered range instead.
  const checkBuffered = () => {
    const v = ref.current;
    if (!v || !v.duration || !v.buffered.length) return;
    if (v.buffered.end(v.buffered.length - 1) >= v.duration - 0.1) onFullyLoaded();
  };

  // Restart from the top when this agent is picked; pause when it isn't.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!active) {
      v.pause();
      return;
    }
    v.currentTime = 0;
    v.play().catch(() => {
      // Autoplay with sound refused: fall back to muted playback.
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [active, load]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = muted || !active;
    if (active && !muted) {
      v.volume = 1;
      v.play().catch(() => {});
    }
  }, [muted, active]);

  return (
    <video
      ref={ref}
      src={load ? src : undefined}
      preload={load ? 'auto' : 'none'}
      muted
      playsInline
      onPlay={() => setEnded(false)}
      onEnded={() => setEnded(true)}
      aria-hidden={!active}
      onProgress={checkBuffered}
      onCanPlayThrough={checkBuffered}
      onError={load ? onError : undefined}
      className={`${className} ${swayWhenDone && ended ? 'val-wind-sway' : ''}`}
    />
  );
};

export const CharacterStage: React.FC<CharacterStageProps> = ({
  activePersona,
  videoMode,
  isMuted,
  compact = false,
}) => {
  const reduceMotion = useReducedMotion();
  // The agent makes its entrance only once the sword-pull intro has revealed the
  // page. Until then the video downloads but stays hidden and paused on frame 0.
  const introRevealed = useIntroRevealed();
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [videoErrors, setVideoErrors] = useState<Record<PersonaId, boolean>>({
    'product-designer': false,
    'design-engineer': false,
  });

  // Mouse parallax values for transparent mode
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 20 });

  const skyX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const skyY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const charX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const charY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const platformX = useTransform(smoothX, [-0.5, 0.5], [-26, 26]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      mouseX.set(nx);
      mouseY.set(ny);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  // Preload thumbnails for instant persona switching
  useEffect(() => {
    Object.values(personas).forEach((p) => {
      const img = new Image();
      img.src = p.thumbnail;
      const fallback = new Image();
      fallback.src = p.stageImage ?? p.fallbackCharacterImg;
    });
  }, []);

  // Track first user interaction so browser allows unmuted video audio
  useEffect(() => {
    const unlock = () => setHasUserInteracted(true);
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const shouldMute = isMuted || !hasUserInteracted;

  // Which agents' videos may download. The active one always; the others only
  // once the active one can play through, so they never compete with it.
  const [loadIds, setLoadIds] = useState<Set<PersonaId>>(() => new Set([activePersona.id]));
  const allow = useCallback((ids: PersonaId[]) => {
    setLoadIds((prev) => (ids.every((id) => prev.has(id)) ? prev : new Set([...prev, ...ids])));
  }, []);
  const videoPersonas = Object.values(personas).filter((p) => p.video);
  const preloadOthers = useCallback(() => {
    if (!constrainedNetwork()) allow(videoPersonas.map((p) => p.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allow]);

  // A newly picked agent's video may load right away (state adjusted during
  // render, React's pattern for reacting to a prop change).
  const [seenActive, setSeenActive] = useState(activePersona.id);
  if (seenActive !== activePersona.id) {
    setSeenActive(activePersona.id);
    if (!loadIds.has(activePersona.id)) setLoadIds(new Set([...loadIds, activePersona.id]));
  }

  const activeVideoUsable = Boolean(activePersona.video) && !videoErrors[activePersona.id];

  // An agent without a video (the hologram) has nothing to wait for, so warm
  // the others up after a short pause. With a video, this is only a fallback for
  // browsers that stop buffering before the end (the usual trigger is the
  // active video finishing its download).
  useEffect(() => {
    const t = window.setTimeout(preloadOthers, activeVideoUsable ? 12000 : 2500);
    return () => window.clearTimeout(t);
  }, [activeVideoUsable, preloadOthers]);

  const ease = [0.16, 1, 0.3, 1] as const;

  /** All agents' videos stacked; only the active one is visible and playing. */
  const renderVideos = (videoClass: string, layerClass: string, sway = false) =>
    videoPersonas.map((p) => {
      const isActive = introRevealed && p.id === activePersona.id && !videoErrors[p.id];
      return (
        <motion.div
          key={p.id}
          initial={false}
          animate={isActive ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
          transition={{ duration: reduceMotion ? 0 : 0.38, ease }}
          className={layerClass}
        >
          <StageVideo
            src={pickVideoSrc(p.video!, compact)}
            active={isActive}
            load={loadIds.has(p.id) && !videoErrors[p.id]}
            muted={shouldMute}
            className={videoClass}
            swayWhenDone={sway}
            onFullyLoaded={() => {
              if (p.id === activePersona.id) preloadOthers();
            }}
            onError={() => setVideoErrors((prev) => ({ ...prev, [p.id]: true }))}
          />
        </motion.div>
      );
    });

  return (
    <div className="absolute inset-0 overflow-hidden select-none pointer-events-none">
      {videoMode === 'transparent' ? (
        /* ── TRANSPARENT MODE: Stylized Valorant Sky + Tactical Platform Stage ── */
        <div className="absolute inset-0">
          {/* Sky Gradient Layer */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #1672BC 0%, #2B92D9 34%, #5AC0EE 64%, #9AE3FC 84%, #1A2634 85%)',
            }}
          />

          {/* Drifting Atmospheric Clouds + Horizon */}
          <motion.div
            style={{ x: skyX, y: skyY }}
            className="absolute inset-[-3%] pointer-events-none"
          >
            {/* Soft sunlit clouds */}
            <div
              className="absolute top-[16%] left-[12%] w-[42vw] h-[22vh] rounded-full blur-3xl opacity-55"
              style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.75) 0%, transparent 70%)' }}
            />
            <div
              className="absolute top-[28%] right-[10%] w-[38vw] h-[24vh] rounded-full blur-3xl opacity-50"
              style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.7) 0%, transparent 70%)' }}
            />
            <div
              className="absolute top-[52%] left-[25%] w-[55vw] h-[26vh] rounded-full blur-3xl opacity-45"
              style={{ background: 'radial-gradient(circle, rgba(224,247,255,0.85) 0%, transparent 72%)' }}
            />

            {/* Subtle tactical grid & crosshair lines in sky */}
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.35) 1px, transparent 1px)',
                backgroundSize: '84px 84px',
              }}
            />
          </motion.div>

          {/* Tactical Concrete Arena Platform (Matches Ascent Lobby Floor) */}
          <motion.div
            style={{ x: platformX }}
            className="absolute bottom-0 left-[-5%] right-[-5%] h-[28vh] min-h-[190px]"
          >
            {/* Distant parapet wall */}
            <div
              className="w-full h-10 border-t border-b border-white/20"
              style={{
                background:
                  'linear-gradient(180deg, rgba(164, 186, 206, 0.85) 0%, rgba(105, 126, 146, 0.92) 100%)',
              }}
            >
              <div
                className="w-full h-full opacity-35"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0px, transparent 48px, rgba(15,25,35,0.45) 48px, rgba(15,25,35,0.45) 56px)',
                }}
              />
            </div>

            {/* Arena concrete deck */}
            <div
              className="relative w-full h-full overflow-hidden"
              style={{
                background:
                  'radial-gradient(ellipse 75% 85% at 50% 10%, #525C68 0%, #313B47 48%, #161E29 100%)',
              }}
            >
              {/* Signature yellow circular tactical ring on platform */}
              <div
                className="absolute left-1/2 -translate-x-1/2 -top-10 w-[86vw] max-w-[1150px] h-[220px] rounded-[100%] border-2 border-[#E9C45A]/55"
                style={{
                  boxShadow: 'inset 0 0 40px rgba(233, 196, 90, 0.14)',
                }}
              />
              <div className="absolute left-1/2 -translate-x-1/2 top-2 w-[62vw] max-w-[820px] h-[145px] rounded-[100%] border border-white/15" />
            </div>
          </motion.div>

          {/* Subtle Side Vignettes behind character so HUD stays legible without dimming holograms */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(11,19,28,0.58) 0%, rgba(11,19,28,0.16) 24%, transparent 42%, transparent 58%, rgba(11,19,28,0.2) 74%, rgba(11,19,28,0.68) 100%)',
            }}
          />

          {/* Foreground Centered Character Video / Fallback */}
          <motion.div
            style={{ x: charX, y: charY }}
            className="absolute inset-0 flex items-end justify-center pb-[6vh] sm:pb-[4vh]"
          >
            <motion.div
              className="relative h-[95%] sm:h-[84vh] lg:h-[92vh] w-full flex items-end justify-center"
            >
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

              {renderVideos(
                'relative z-10 h-full w-auto max-w-[140vw] sm:max-w-none object-contain object-bottom drop-shadow-[0_24px_48px_rgba(8,14,22,0.55)]',
                'absolute inset-0 flex items-end justify-center',
                true
              )}

              {/* Agents without a (working) video */}
              <AnimatePresence mode="wait">
                {introRevealed && !activeVideoUsable && (
                  <motion.div
                    key={activePersona.id}
                    initial={{ opacity: 0, scale: 0.94, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.02, y: -8 }}
                    transition={{ duration: 0.38, ease }}
                    className="absolute inset-0 flex items-end justify-center"
                  >
                    {activePersona.stageImage ? (
                      <HologramFigure persona={activePersona} />
                    ) : (
                      /* Fallback portrait if the persona's video fails to load */
                      <div className="relative z-10 flex flex-col items-center justify-end h-[82%] pb-6">
                        <div className="relative w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] lg:w-[360px] lg:h-[360px] mb-6">
                          {/* Tactical framing rings */}
                          <div className="absolute -inset-4 rounded-full border border-[#ECE8B1]/30 animate-[spin_28s_linear_infinite]" />
                          <div className="absolute -inset-8 rounded-full border border-dashed border-white/20 animate-[spin_40s_linear_infinite_reverse]" />
                          <div
                            className="w-full h-full rounded-full overflow-hidden border-2 border-[#ECE8B1]/75 shadow-[0_25px_70px_rgba(15,25,35,0.65)] bg-[#0F1923]"
                          >
                            <img
                              src={activePersona.fallbackCharacterImg}
                              alt={activePersona.shortLabel}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          <div
            className="absolute inset-x-0 bottom-0 h-[18vh] pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(10,16,24,0.72) 0%, transparent 100%)',
            }}
          />
        </div>
      ) : (
        /* ── FULLBLEED MODE: Video fills background with edge vignettes ── */
        <div className="absolute inset-0 bg-[#0B121B]">
          <motion.div
            className="absolute inset-0"
          >
            {renderVideos('w-full h-full object-cover', 'absolute inset-0')}
            <AnimatePresence mode="wait">
              {introRevealed && !activeVideoUsable && (
                <motion.img
                  key={activePersona.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  src={activePersona.stageImage ?? activePersona.fallbackCharacterImg}
                  alt={activePersona.shortLabel}
                  className="absolute inset-0 w-full h-full object-cover blur-[2px] scale-105"
                />
              )}
            </AnimatePresence>
          </motion.div>

          {/* Left & Right Gradient Vignettes for HUD legibility */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(10,16,24,0.88) 0%, rgba(10,16,24,0.38) 32%, rgba(10,16,24,0.12) 50%, rgba(10,16,24,0.42) 68%, rgba(10,16,24,0.9) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[28vh] pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(10,16,24,0.92) 0%, transparent 100%)',
            }}
          />
        </div>
      )}

    </div>
  );
};
