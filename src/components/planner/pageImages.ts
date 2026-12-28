import { PAGES } from '../../data/plannerCaseStudy';

const files = import.meta.glob<string>('../../assets/planner/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** The image on a face; undefined for the back cover and empty sides. */
export const imageOnFace = (face: number): string | undefined =>
  PAGES[face]?.file ? files[`../../assets/planner/${PAGES[face].file}.webp`] : undefined;

const requested = new Map<string, Promise<void>>();
const ready = new Set<string>();

/** Fetches and decodes a face's image ahead of time. Never rejects. */
export const warmFace = (face: number, priority: 'high' | 'low' = 'high'): Promise<void> => {
  const src = imageOnFace(face);
  if (!src) return Promise.resolve();
  let request = requested.get(src);
  if (!request) {
    const img = new Image();
    img.fetchPriority = priority;
    img.src = src;
    request = img
      .decode()
      .then(() => void ready.add(src))
      .catch(() => void requested.delete(src));
    requested.set(src, request);
  }
  return request;
};

export const isFaceReady = (face: number) => {
  const src = imageOnFace(face);
  return !src || ready.has(src);
};
