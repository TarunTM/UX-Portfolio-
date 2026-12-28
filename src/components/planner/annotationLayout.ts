/*
 * The geometry of the design notes: where each note sits in its margin, and the
 * line that runs from it to the spot on the page. Pure numbers, no DOM.
 */

export interface Point {
  x: number;
  y: number;
}

/** +1 when an arrow travels right (its note is on the left), -1 when left. */
export type Direction = 1 | -1;

export interface StackItem {
  /** Where the note's top would ideally be; undefined to just follow the one above. */
  want?: number;
  height: number;
}

/**
 * Tops for a column of notes, in order: each as close as possible to where it
 * wants to be, never overlapping, and inside [min, max]. Notes that would
 * collide are grouped and share the difference (pool adjacent violators).
 */
export const stackNotes = (items: StackItem[], gap: number, min: number, max: number): number[] => {
  let used = 0;
  let previous = min;
  const groups: { sum: number; weight: number; count: number }[] = [];
  const offsets = items.map((item) => {
    const offset = used;
    used += item.height + gap;
    const weight = item.want === undefined ? 1e-6 : 1;
    previous = item.want ?? previous;
    groups.push({ sum: (previous - offset) * weight, weight, count: 1 });
    for (let b = groups.pop()!, a = groups.pop(); ; a = groups.pop()) {
      if (a && a.sum / a.weight > b.sum / b.weight) {
        b = { sum: a.sum + b.sum, weight: a.weight + b.weight, count: a.count + b.count };
        continue;
      }
      if (a) groups.push(a);
      groups.push(b);
      break;
    }
    return offset;
  });
  const highest = Math.max(min, max - (used - gap));
  const shifts = groups.flatMap((g) => Array<number>(g.count).fill(g.sum / g.weight));
  return offsets.map((offset, i) => offset + Math.min(highest, Math.max(min, shifts[i])));
};

const n = (value: number) => value.toFixed(1);

/**
 * From a note in the margin to its target: level out of the note, a soft bend
 * between `edge` and `edge + bend`, then level to the tip. Arrows of one column
 * share the same bend, so they can never cross each other.
 */
export const marginLine = (from: Point, edge: number, bend: number, to: Point, dir: Direction) => {
  const x = (share: number) => n(edge + dir * bend * share);
  return `M${n(from.x)} ${n(from.y)}H${n(edge)}C${x(0.55)} ${n(from.y)} ${x(0.45)} ${n(to.y)} ${x(1)} ${n(to.y)}H${n(to.x)}`;
};

/** From a note under the book: out to the desk beside the page, up, and in. */
export const laneLine = (from: Point, lane: number, to: Point, dir: Direction) => {
  const r = Math.min(12, Math.abs(from.x - lane), Math.abs(to.x - lane), Math.abs(from.y - to.y) / 2);
  const inner = n(lane + dir * r);
  return (
    `M${n(from.x)} ${n(from.y)}H${inner}Q${n(lane)} ${n(from.y)} ${n(lane)} ${n(from.y - r)}` +
    `V${n(to.y + r)}Q${n(lane)} ${n(to.y)} ${inner} ${n(to.y)}H${n(to.x)}`
  );
};

export const arrowHead = (tip: Point, dir: Direction, size = 9) =>
  `M${n(tip.x - dir * size)} ${n(tip.y - size * 0.62)}L${n(tip.x)} ${n(tip.y)}L${n(tip.x - dir * size)} ${n(tip.y + size * 0.62)}`;
