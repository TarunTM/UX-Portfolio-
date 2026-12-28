import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { hireMailto } from '../../../data/portfolioData';
import { valAudio } from '../../../lib/valorantAudio';

/** The site's bar on every case study: back to the agent select, and Hire me. */
export const CaseStudyTopBar: React.FC<{
  title: string;
  roleLabel: string;
  /** No see-through blur, for pages that aren't navy underneath. */
  solid?: boolean;
  /** A second row, e.g. the phone tab strip. */
  children?: React.ReactNode;
}> = ({ title, roleLabel, solid = false, children }) => (
  <header
    className={`sticky top-0 z-40 border-b border-white/10 font-val-body text-white ${
      solid ? 'bg-[#0F1923]' : 'bg-[#0F1923]/85 backdrop-blur-md'
    }`}
  >
    <div className="mx-auto max-w-[1200px] h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
      <Link
        to="/"
        onClick={() => valAudio.playSelect()}
        className="group inline-flex items-center gap-2 min-h-11 font-val-display text-[15px] font-semibold tracking-[0.06em] uppercase text-slate-200 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
        Agent select
      </Link>

      <div className="hidden md:flex items-center gap-2 font-val-label text-sm text-slate-400 min-w-0">
        <span className="truncate">{roleLabel}</span>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#ECE8B1]">{title}</span>
      </div>

      <a
        href={hireMailto(roleLabel)}
        onClick={() => valAudio.playLockIn()}
        aria-label={`Hire me: email Tarun about the ${roleLabel} role`}
        className="val-lock-glint relative overflow-hidden inline-flex items-center gap-2 h-9 px-4 bg-[#FF4655] hover:bg-[#ff5866] font-val-display text-[17px] font-bold tracking-[0.08em] uppercase text-white transition-colors"
      >
        <Mail className="w-4 h-4" aria-hidden="true" />
        Hire me
      </a>
    </div>
    {children}
  </header>
);
