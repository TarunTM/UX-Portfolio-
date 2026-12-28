import React, { useEffect, useRef } from 'react';
import type { PageRun } from '../../data/plannerCaseStudy';
import { runMs } from './bookState';

/** How long the finished caption stays up after the last sheet has landed. */
const STAY_MS = 1600;
/** Where counting starts, so the unit is always right in the plural. */
const FROM = 2;

interface RunCaptionProps {
  run: PageRun;
  reducedMotion: boolean;
  onDone: () => void;
}

/** Counts up over the book while a run of repeated pages flips past. */
export const RunCaption: React.FC<RunCaptionProps> = ({ run, reducedMotion, onDone }) => {
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const counting = reducedMotion ? 0 : runMs(run);
    const timer = window.setTimeout(onDone, counting + (reducedMotion ? 2 : 1) * STAY_MS);
    if (!counting) return () => window.clearTimeout(timer);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const share = Math.min(1, Math.max(0, (now - start) / counting));
      if (count.current) count.current.textContent = String(Math.max(FROM, Math.round(share * run.count)));
      if (share < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [run, reducedMotion, onDone]);

  return (
    // Read out by the page's status line instead, without the counting.
    <div className="pl-run" aria-hidden="true">
      <p className="pl-run-count">
        <span ref={count}>{reducedMotion ? run.count : FROM}</span> {run.unit}
      </p>
      <p>{run.text}</p>
    </div>
  );
};

export default RunCaption;
