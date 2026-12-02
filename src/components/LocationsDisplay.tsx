import { parsePipeDelimitedLocations } from '../services/casmuraApi.ts';

interface LocationsDisplayProps {
  /** Either an array of country/region names or a single string (pipe-delimited or street address). */
  locations: string | string[];
  align?: 'left' | 'center';
  size?: 'xs' | 'sm' | 'md';
  tone?: 'navy' | 'slate';
}

/**
 * Renders international service regions / countries in a clean, zero-pill editorial wrap
 * with subtle static champagne-gold dividers—eliminating awkward orphan trailing `|` pipes
 * when lines wrap across viewports.
 */
export function LocationsDisplay({
  locations,
  align = 'left',
  size = 'sm',
  tone = 'slate',
}: LocationsDisplayProps) {
  const items = Array.isArray(locations)
    ? locations.map((s) => s.trim()).filter(Boolean)
    : parsePipeDelimitedLocations(locations);

  const sizeClass =
    size === 'md'
      ? 'text-sm sm:text-[15px] font-semibold'
      : size === 'xs'
      ? 'text-xs'
      : 'text-[13px]';
  const toneClass = tone === 'navy' ? 'text-[#00214A]' : 'text-slate-600';

  if (!items || items.length <= 1) {
    const singleText = Array.isArray(locations) ? locations.join(', ') : locations;
    return <p className={`${sizeClass} ${toneClass} leading-relaxed`}>{singleText}</p>;
  }

  if (align === 'center') {
    return (
      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        {items.map((place) => (
          <li
            key={place}
            className={`inline-flex items-center gap-2 whitespace-nowrap ${sizeClass} ${toneClass}`}
          >
            <span
              aria-hidden="true"
              className="w-1 h-1 rounded-full bg-[#C5A15B] shrink-0"
            />
            <span>{place}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-[repeat(5,max-content)] md:grid-cols-[repeat(5,max-content)] gap-x-3.5 gap-y-2 items-center">
      {items.map((place) => (
        <li
          key={place}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap ${sizeClass} ${toneClass}`}
        >
          <span
            aria-hidden="true"
            className="w-1 h-1 rounded-full bg-[#C5A15B] shrink-0"
          />
          <span>{place}</span>
        </li>
      ))}
    </ul>
  );
}
