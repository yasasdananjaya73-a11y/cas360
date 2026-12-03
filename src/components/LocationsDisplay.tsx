import { parsePipeDelimitedLocations } from '../services/casmuraApi.ts';

interface LocationsDisplayProps {
  /** Either an array of country/region names or a single string (pipe-delimited or street address). */
  locations: string | string[];
  align?: 'left' | 'center';
  size?: 'xs' | 'sm' | 'md';
  tone?: 'navy' | 'slate';
  /** Controls grid column density so narrow sidebar cards never clip or overflow */
  columns?: 'sidebar' | 'standard';
}

/**
 * Renders international service regions / countries in a clean, zero-pill editorial grid
 * with crisp vertical column alignment and zero horizontal clipping across all viewports.
 */
export function LocationsDisplay({
  locations,
  align = 'left',
  size = 'sm',
  tone = 'slate',
  columns = 'standard',
}: LocationsDisplayProps) {
  const items = Array.isArray(locations)
    ? locations.map((s) => s.trim()).filter(Boolean)
    : parsePipeDelimitedLocations(locations);

  const sizeClass =
    size === 'md'
      ? 'text-[13px] sm:text-[15px] font-semibold'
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
      <ul className="flex flex-wrap items-center justify-center gap-x-3.5 sm:gap-x-4 gap-y-1.5">
        {items.map((place) => (
          <li
            key={place}
            className={`inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap ${sizeClass} ${toneClass}`}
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

  const gridClass =
    columns === 'sidebar'
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-3';

  return (
    <ul className={`w-full max-w-full grid ${gridClass} gap-x-4 gap-y-2 items-center`}>
      {items.map((place) => (
        <li
          key={place}
          className={`min-w-0 inline-flex items-center gap-1.5 ${sizeClass} ${toneClass}`}
        >
          <span
            aria-hidden="true"
            className="w-1 h-1 rounded-full bg-[#C5A15B] shrink-0"
          />
          <span className="truncate">{place}</span>
        </li>
      ))}
    </ul>
  );
}
