/**
 * Marks a project as new, like an unopened item in a game's collection: a gold
 * plate with a slanted end, flush with the top left corner of the thumbnail.
 * The navy edge keeps it clear of any image. Its parent must be positioned.
 */
export default function NewTag({ large = false }: { large?: boolean }) {
  const slant = '[clip-path:polygon(0_0,100%_0,calc(100%-9px)_100%,0_100%)]';
  return (
    <span className={`absolute left-0 top-0 z-10 bg-[#0F1923] pr-[3px] pb-[2px] ${slant}`}>
      <span
        className={`flex items-center bg-[#F5C451] font-val-display font-bold uppercase leading-none tracking-[0.06em] text-[#0F1923] ${slant} ${
          large ? 'h-7 pl-3 pr-5 text-[18px]' : 'h-5 pl-1.5 pr-3 text-[14px]'
        }`}
      >
        New
      </span>
    </span>
  );
}
