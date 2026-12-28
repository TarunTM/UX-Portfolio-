import type { PersonaData } from '../data/portfolioData';

// The agent select's two big images, in one place, so the <img> tags, the
// early fetch in index.html and the intro's wait all ask for the same files
// (a mismatch in srcset or sizes would download a second copy).

/** Rendered width of the character art, for picking the image size. */
export const ART_SIZES = '(min-width: 1024px) 83vh, (min-width: 640px) 90vw, 124vw';

export const HELIPAD = {
  src: '/stage/helipad.webp',
  srcSet: '/stage/helipad-sm.webp 960w, /stage/helipad.webp 1672w',
  sizes: '100vw',
};

export const characterArt = ({ character }: PersonaData) => ({
  src: character.src,
  srcSet: `${character.srcSmall} ${character.smallWidth}w, ${character.src} ${character.width}w`,
  sizes: ART_SIZES,
});

/** The character art also comes as AVIF, about 40% smaller, for browsers that read it. */
export const avifSet = ({ srcSet }: { srcSet: string }) => srcSet.replaceAll('.webp', '.avif');

/** Fetches and decodes an image the way an <img> with these attributes would.
 *  Resolves either way: a failed image must not hold anything up. */
export function loadImage(
  { src, srcSet, sizes }: { src: string; srcSet: string; sizes: string },
  { avif = false } = {},
) {
  const img = new Image();
  if (avif) {
    const source = document.createElement('source');
    source.type = 'image/avif';
    source.sizes = sizes;
    source.srcset = avifSet({ srcSet });
    document.createElement('picture').append(source, img);
  }
  img.sizes = sizes;
  img.srcset = srcSet;
  img.src = src;
  return (img.decode ? img.decode() : Promise.resolve()).catch(() => {});
}
