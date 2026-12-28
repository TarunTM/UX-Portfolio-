import React, { useRef, useState } from 'react';
import { SECTIONS, type SectionId } from '../../data/plannerCaseStudy';

/*
 * The sections of the book on a turning dial, like a speedometer: only its lines
 * and names show, and they move under a fixed pointer. The section in front of the reader is sharp and
 * the others blur with distance. Click a name, or drag the wheel round to it.
 *
 * Blurred words are hard to read, so the blur lifts while the wheel is pointed
 * at, held or tabbed into (see planner.css), and tabbing turns the wheel to
 * bring each name under the pointer.
 */

/** Degrees between two sections. */
const STEP = 12;
/** The outer end of the lines, and the circle the names sit on, in pixels. */
const RIM = 560;
const NAMES = 530;
const MINOR_TICKS = 5;
/** How far a finger moves the wheel by one section. */
const DRAG_STEP = NAMES * Math.sin((STEP * Math.PI) / 180);
/** Less movement than this is a click. */
const DRAG_START = 6;

const LAST = SECTIONS.length - 1;
const clamp = (at: number) => Math.min(LAST, Math.max(0, at));

const TICKS = Array.from({ length: LAST * MINOR_TICKS + 1 }, (_, i) => ({
  angle: (i / MINOR_TICKS) * STEP,
  major: i % MINOR_TICKS === 0,
}));
const onRim = (angle: number, radius: number) => {
  const a = (angle * Math.PI) / 180;
  return `${(Math.sin(a) * radius).toFixed(2)} ${(-Math.cos(a) * radius).toFixed(2)}`;
};

interface SectionWheelProps {
  current: SectionId;
  onGo: (id: SectionId) => void;
}

export const SectionWheel: React.FC<SectionWheelProps> = ({ current, onGo }) => {
  const index = SECTIONS.findIndex((s) => s.id === current);
  /** The section under the pointer while tabbing, or a point between two while dragging. */
  const [focused, setFocused] = useState<number | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const drag = useRef({ x: 0, from: 0, moved: false });
  const at = dragged ?? focused ?? index;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, from: at, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!(e.buttons & 1)) return;
    const { x, from, moved } = drag.current;
    if (!moved && Math.abs(e.clientX - x) < DRAG_START) return;
    if (!moved) e.currentTarget.setPointerCapture(e.pointerId);
    drag.current.moved = true;
    setDragged(clamp(from - (e.clientX - x) / DRAG_STEP));
  };
  const onPointerEnd = (e: React.PointerEvent) => {
    if (dragged === null) return;
    setDragged(null);
    setFocused(null);
    const to = Math.round(dragged);
    if (e.type === 'pointerup' && to !== index) onGo(SECTIONS[to].id);
  };

  return (
    <nav
      className="pl-wheel"
      aria-label="Sections of the book"
      data-dragging={dragged !== null || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      // The click that ends a drag belongs to the drag.
      onClickCapture={(e) => {
        if (!drag.current.moved) return;
        drag.current.moved = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onBlur={() => setFocused(null)}
    >
      <div className="pl-dial">
        <div className="pl-ring" style={{ transform: `rotate(${-at * STEP}deg)` }}>
          <svg aria-hidden="true">
            {TICKS.map(({ angle, major }) => (
              <path
                key={angle}
                className={major ? 'pl-tick-major' : undefined}
                d={`M${onRim(angle, RIM)}L${onRim(angle, RIM - (major ? 13 : 7))}`}
              />
            ))}
          </svg>
          {SECTIONS.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              draggable={false}
              aria-current={i === index ? 'true' : undefined}
              data-away={Math.min(3, Math.round(Math.abs(i - at)))}
              style={{ transform: `rotate(${i * STEP}deg) translateY(${-NAMES}px)` }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) setFocused(i);
              }}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setFocused(null);
                onGo(s.id);
              }}
            >
              <span>{s.label}</span>
            </a>
          ))}
        </div>
      </div>
      <svg className="pl-pointer" viewBox="0 0 16 11" aria-hidden="true">
        <path d="M1 0h14L8 11z" />
      </svg>
    </nav>
  );
};

export default SectionWheel;
