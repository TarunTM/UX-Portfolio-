import React from 'react';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  personas,
  portfolioConfig,
  type PersonaId,
} from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { RoleIcon } from './RoleIcon';

interface LeftPersonaPanelProps {
  selectedPersona: PersonaId;
  onSelectPersona: (id: PersonaId) => void;
}

const personaList = [personas['product-designer'], personas['design-engineer']];

/** The banner's icon: two agents side by side. */
const TwoAgentsIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" strokeWidth="1.6" aria-hidden="true">
    <circle cx="11" cy="11" r="3.6" stroke="white" />
    <path d="M4 25C4 20.6 7.1 18 11 18C14.9 18 18 20.6 18 25" stroke="white" />
    <circle cx="21.5" cy="11" r="3.6" stroke="white" />
    <path d="M17.6 18.6C18.8 18.2 20.1 18 21.5 18C25.4 18 28.5 20.6 28.5 25" stroke="white" />
  </svg>
);

/** The "Pick an agent" card, styled like the game's map card. */
export const AgentBanner: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { profile } = portfolioConfig;
  return (
    <div
      className={`relative h-[74px] w-full overflow-hidden border border-white/25 bg-[#0F1923]/75 shadow-[0_12px_32px_rgba(0,0,0,0.38)] ${className}`}
    >
      {/* Map backdrop image */}
      <img
        src={profile.bannerImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center opacity-70 scale-105"
        draggable={false}
      />
      {/* Gradient scrim for readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(15,25,35,0.92) 0%, rgba(15,25,35,0.68) 55%, rgba(15,25,35,0.35) 100%)',
        }}
      />
      <div className="relative z-10 h-full px-4 flex items-center gap-4">
        <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-white/25 bg-[#0F1923]/75 backdrop-blur-sm">
          <TwoAgentsIcon />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-val-display text-[24px] font-bold tracking-[0.04em] text-white leading-none uppercase truncate">
            {profile.bannerTitle}
          </h2>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
            <span className="font-val-label text-[13px] text-slate-200 truncate">
              {profile.bannerSubtitle}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** The two agent portrait cards. The picked one gets the game's gold frame. */
export const AgentCards: React.FC<LeftPersonaPanelProps & { className?: string }> = ({
  selectedPersona,
  onSelectPersona,
  className = '',
}) => {
  return (
    <div className={`grid grid-cols-2 gap-2.5 ${className}`} role="group" aria-label="Agents" data-tour="agent-cards">
      {personaList.map((persona) => {
        const isSelected = selectedPersona === persona.id;
        return (
          <button
            key={persona.id}
            type="button"
            data-tour={`agent-${persona.id}`}
            onClick={() => {
              if (selectedPersona !== persona.id) {
                valAudio.playAgentSelect();
                onSelectPersona(persona.id);
              }
            }}
            onMouseEnter={() => valAudio.playAgentHover()}
            aria-pressed={isSelected}
            // Frosted glass, as in the game: the sky shows through, blurred. The picked
            // agent is marked by its gold frame, not by a different pane.
            className={`group relative aspect-square w-full overflow-hidden text-left backdrop-blur-md transition-colors duration-200 cursor-pointer ${
              isSelected
                ? 'border border-transparent bg-white/[0.14]'
                : 'border border-white/20 bg-white/[0.14] hover:bg-white/[0.22] hover:border-white/60'
            }`}
          >
            {/* Portrait (transparent background, so the glass shows around it) */}
            <img
              src={persona.thumbnail}
              alt=""
              className={`relative w-full h-full object-cover transition duration-300 ${
                isSelected
                  ? 'scale-[1.03]'
                  : 'opacity-85 grayscale-[25%] group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105'
              }`}
              draggable={false}
            />

            {/* Subtle bottom gradient for role label */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(10,16,24,0.85) 0%, rgba(10,16,24,0.2) 38%, transparent 62%)',
              }}
            />

            {/* Active Yellow Checkmark Badge (Top-Right) */}
            {isSelected && (
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#F5E27A] text-[#0F1923] flex items-center justify-center shadow-md"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </motion.div>
            )}

            {/* Role Label Strip */}
            <div className="absolute inset-x-0 bottom-0 px-2.5 py-2 flex items-center justify-between gap-1">
              <span
                className={`font-val-display text-[15px] max-sm:text-[13px] font-bold tracking-[0.06em] max-sm:tracking-[0.03em] uppercase leading-none whitespace-nowrap ${
                  isSelected ? 'text-[#ECE8B1]' : 'text-white'
                }`}
              >
                {persona.shortLabel}
              </span>
              <RoleIcon
                personaId={persona.id}
                className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                  isSelected ? 'text-[#F5E27A]' : 'text-white/60 group-hover:text-white'
                }`}
              />
            </div>

            {/* Picked frame, as in the game: a thin gold border that cuts across the
                top-left corner, with the cut-off corner filled the same gold. */}
            {isSelected && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <polygon points="0,0 19,0 0,19" fill="#F5C451" />
                <path
                  d="M23 1 H99 V99 H1 V23 Z"
                  fill="none"
                  stroke="#F5C451"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M25 3.5 H96.5 V96.5 H3.5 V25 Z"
                  fill="none"
                  stroke="rgba(11,19,28,0.45)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
};

/** Desktop: the banner with the agent cards under it, top left. */
export const LeftPersonaPanel: React.FC<LeftPersonaPanelProps> = ({
  selectedPersona,
  onSelectPersona,
}) => {
  return (
    <aside
      aria-label="Agents"
      className="relative z-20 flex flex-col gap-3 w-full max-w-[332px] pointer-events-auto"
    >
      <AgentBanner />
      <AgentCards
        selectedPersona={selectedPersona}
        onSelectPersona={onSelectPersona}
        className="pt-0.5"
      />
    </aside>
  );
};
