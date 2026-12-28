import { PAGES } from '../../data/plannerCaseStudy';

const files = import.meta.glob<string>('../../assets/planner/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const imageOf = (file: string) => files[`../../assets/planner/${file}.webp`];

/** The image on a face; undefined for the back cover and empty sides. */
export const imageOnFace = (face: number): string | undefined =>
  PAGES[face]?.file ? imageOf(PAGES[face].file) : undefined;

/** The pages that only show while a run flips past. */
export const RUN_IMAGES = PAGES.flatMap((page) => page.run?.pages ?? []).map(imageOf);

const requested = new Map<string, Promise<void>>();
const ready = new Set<string>();

/** Fetches and decodes an image ahead of time. Never rejects. */
export const warmImage = (src: string | undefined, priority: 'high' | 'low' = 'high'): Promise<void> => {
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

export const warmFace = (face: number, priority?: 'high' | 'low') => warmImage(imageOnFace(face), priority);

export const isFaceReady = (face: number) => {
  const src = imageOnFace(face);
  return !src || ready.has(src);
};
