import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { prefetchCaseStudy } from '../lib/caseStudyLoaders';

export interface ProjectCardProps {
  to: string;
  title: string;
  description: string;
  children: React.ReactNode;
  thumbBg?: string;
  className?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  to,
  title,
  description,
  children,
  thumbBg,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="w-full min-w-0"
    >
      <Link
        to={to}
        onPointerEnter={() => prefetchCaseStudy(to)}
        onFocus={() => prefetchCaseStudy(to)}
        onTouchStart={() => prefetchCaseStudy(to)}
        className={`group flex flex-col w-full min-w-0 text-inherit no-underline cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 dark:focus-visible:ring-white/20 rounded-2xl sm:rounded-3xl lg:rounded-[28px] ${className}`}
      >
        {/* ── Visual Media Banner ── */}
        <div
          className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl sm:rounded-3xl lg:rounded-[28px] overflow-hidden border border-black/[0.06] dark:border-transparent shadow-[0_4px_20px_rgba(18,24,32,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:shadow-[var(--card-shadow-hover)] group-hover:-translate-y-0.5"
          style={{
            background: thumbBg || 'var(--bg-surface, #141822)',
          }}
        >
          <div className="w-full h-full relative overflow-hidden flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
            {children}
          </div>
          {/* Subtle inner rim highlight */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl lg:rounded-[28px] ring-1 ring-inset ring-white/[0.08]" />
        </div>

        {/* ── Info Row: Title + Arrow & Description ── */}
        <div className="flex flex-col mt-3.5 sm:mt-4 px-0.5">
          {/* Title + Arrow */}
          <div className="flex items-center justify-between gap-4">
            <h3
              className="text-xl sm:text-2xl lg:text-[26px] font-semibold tracking-tight text-[var(--text-primary)] truncate"
              style={{ fontFamily: "'Hanken Grotesk', 'Satoshi', sans-serif" }}
            >
              {title}
            </h3>

            <ArrowUpRight
              className="w-5 h-5 text-[var(--text-muted)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
            />
          </div>

          {/* Subtitle / One-Liner Description */}
          <p className="text-sm sm:text-[15px] text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors duration-300 font-normal leading-relaxed mt-1 sm:mt-1.5 max-w-2xl line-clamp-2 m-0">
            {description}
          </p>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProjectCard;
