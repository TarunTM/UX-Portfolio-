import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Play } from 'lucide-react';
import type { GameId, ProjectAction } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';
import { replayIntro } from '../../lib/swordIntro';

interface ProjectActionShellProps {
  action: ProjectAction;
  onPlay: (game: GameId) => void;
  className: string;
  children: React.ReactNode;
}

/** Renders a project card as the right element for what clicking it does. */
export const ProjectActionShell: React.FC<ProjectActionShellProps> = ({
  action,
  onPlay,
  className,
  children,
}) => {
  const hover = () => valAudio.playHover();

  switch (action.kind) {
    case 'route':
      return (
        <Link
          to={action.to}
          onMouseEnter={hover}
          onClick={() => valAudio.playSelect()}
          className={className}
        >
          {children}
        </Link>
      );
    case 'reload':
      // Replays the intro over the page, so the visitor stays where they are.
      // Falls back to a full load (which also plays it) if that isn't possible.
      return (
        <a
          href={action.to}
          onMouseEnter={hover}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            valAudio.playSelect();
            if (replayIntro()) e.preventDefault();
          }}
          className={className}
        >
          {children}
        </a>
      );
    case 'play':
      return (
        <button
          type="button"
          onMouseEnter={hover}
          onClick={() => {
            valAudio.playSelect();
            onPlay(action.game);
          }}
          className={`${className} w-full text-left cursor-pointer`}
        >
          {children}
        </button>
      );
    case 'here':
      return <div className={className}>{children}</div>;
  }
};

/** The small label + icon that tells the visitor what the card does. */
export const ProjectActionLabel: React.FC<{ action: ProjectAction; className?: string }> = ({
  action,
  className = '',
}) => {
  // 'reload' replays the sword-pull intro, so it reads as play too.
  const Icon =
    action.kind === 'play' || action.kind === 'reload'
      ? Play
      : action.kind === 'here'
        ? MapPin
        : ArrowUpRight;
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {action.label}
      <Icon
        className={`w-3.5 h-3.5 shrink-0 ${
          action.kind === 'route'
            ? 'transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
            : ''
        }`}
      />
    </span>
  );
};
