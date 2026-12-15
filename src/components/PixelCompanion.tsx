import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PixelTarunCharacter from './PixelTarunCharacter';

interface Particle {
  id: number;
  text: string;
  x: number;
}

export const PixelCompanion: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isExcited, setIsExcited] = useState(false);
  const [hasHighFived, setHasHighFived] = useState<boolean>(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  const triggerExcitedWave = () => {
    setIsExcited(true);
    setTimeout(() => setIsExcited(false), 2400);
  };

  const particleTexts = ['+1', '🔥 FIRE!', '✨ VIBE!', '✋', 'BOOM!', 'VIBE CHECK ✅', '100% 🔥'];

  const handleHighFive = () => {
    triggerExcitedWave();
    setHasHighFived(true);

    const id = Date.now() + Math.random();
    const text = particleTexts[Math.floor(Math.random() * particleTexts.length)];
    const x = (Math.random() - 0.5) * 60;

    setParticles((prev) => [...prev.slice(-6), { id, text, x }]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 1200);
  };

  return (
    <div className="w-full max-w-[420px] flex flex-col items-center select-none relative z-20">
      {/* Front-View Pixel Character Display with Real-Time Animated Waving Arm */}
      <div
        onClick={handleHighFive}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative group cursor-pointer flex flex-col items-center"
        title="Give Tarun a high-five!"
      >
        {/* Floating Arcade High-Five Particles bursting from character */}
        <div className="pointer-events-none absolute inset-x-0 -top-6 flex justify-center z-50">
          <AnimatePresence>
            {particles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 1, y: 0, scale: 0.8, x: p.x }}
                animate={{ opacity: 0, y: -65, scale: 1.3, x: p.x + (p.x > 0 ? 16 : -16) }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="absolute text-[11px] sm:text-[13px] font-bold text-amber-300 select-none whitespace-nowrap bg-black px-2.5 py-1 border-2 border-amber-400 shadow-[2px_2px_0px_#000]"
                style={{ fontFamily: "'Press Start 2P', monospace" }}
              >
                {p.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Character Component */}
        <div className="relative transition-transform duration-200 group-hover:scale-105 active:scale-95 flex flex-col items-center">
          <div
            className={`absolute -top-3 right-2 sm:right-4 z-30 pointer-events-none animate-bounce px-2.5 py-0.5 border-2 border-black text-[8px] font-bold uppercase shadow-[2px_2px_0px_#000] flex items-center gap-1 whitespace-nowrap ${
              hasHighFived ? 'bg-[#C8FF3D] text-black' : 'bg-amber-400 text-black'
            }`}
            style={{ fontFamily: "'Press Start 2P', monospace" }}
          >
            <span>{hasHighFived ? '✨ VIBE CHECKED!' : '✋ TAP TO HI-FIVE'}</span>
          </div>

          <PixelTarunCharacter
            isHovered={isHovered}
            isExcited={isExcited}
            className="h-56 sm:h-64 w-auto drop-shadow-md"
          />
        </div>

        {/* Retro Tag underneath character */}
        <div className="flex items-center gap-1.5 mt-2 bg-black/80 dark:bg-white/10 px-2.5 py-0.5 border border-black/20 dark:border-white/20">
          <span className="w-1.5 h-1.5 bg-emerald-400 animate-pulse" />
          <span
            className="text-[8px] uppercase tracking-wider text-white font-bold opacity-80"
            style={{ fontFamily: "'Press Start 2P', monospace" }}
          >
            [TARUN'S PIXEL TWIN]
          </span>
        </div>
      </div>
    </div>
  );
};

export default PixelCompanion;
