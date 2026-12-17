import { useReducedMotion } from 'framer-motion';
import LazyVideo from '../LazyVideo';
import type { FeaturedProject } from '../../data/portfolioData';

/**
 * A project's tile media, the same as on the classic homepage: the looping
 * mockup video when there is one (loaded only near the viewport), else the
 * still. With reduced motion the still (the video's poster frame) is shown.
 */
export default function ProjectThumb({
  project,
  still = false,
}: {
  project: FeaturedProject;
  /** Force the still, e.g. while the thumbnail is covered. */
  still?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const className = 'w-full h-full object-cover';

  if (project.thumbnailVideo && !reduceMotion && !still) {
    return (
      <LazyVideo
        src={project.thumbnailVideo}
        poster={project.thumbnail}
        aria-hidden="true"
        tabIndex={-1}
        className={className}
      />
    );
  }
  return <img src={project.thumbnail} alt="" loading="lazy" decoding="async" className={className} />;
}
