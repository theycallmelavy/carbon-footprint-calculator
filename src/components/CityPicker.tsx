import { ChevronDown, MapPin, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GRID_FACTORS } from '../lib/carbonModel';
import { GLOBAL_CITIES, GlobalCity } from '../lib/globalCities';

interface CityPickerProps {
  currentZip: string;
  currentCountry: string;
  onSelectCity: (city: GlobalCity) => void;
}

export function CityPicker({ currentZip, currentCountry, onSelectCity }: CityPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEscape);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_CITIES;
    return GLOBAL_CITIES.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.regionLabel.toLowerCase().includes(q) ||
        c.gridRegion.toLowerCase().includes(q)
    );
  }, [query]);

  const matchedCity = GLOBAL_CITIES.find(
    (c) =>
      c.samplePostal === currentZip &&
      currentCountry.toLowerCase().includes(c.country.toLowerCase().slice(0, 4))
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex min-h-[40px] items-center justify-between gap-2.5 rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-subtle cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
          <span className="max-w-[160px] truncate">
            {matchedCity ? `${matchedCity.city}` : `Select City (${GLOBAL_CITIES.length})`}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Search global cities"
          className="absolute left-0 right-auto sm:left-auto sm:right-0 z-40 mt-2 w-[min(360px,calc(100vw-2.5rem))] rounded-xl border border-line bg-surface shadow-lg overflow-hidden"
        >
          <div className="border-b border-line p-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search London, NYC, Sydney, Mumbai..."
                className="w-full rounded-lg border border-line bg-canvas py-2 pl-8 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-forest focus:bg-surface focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="mt-1.5 px-1 text-[11px] text-ink-muted">
              Sets city, grid region, units (mi/km), and currency. You can override the exact grid factor below.
            </p>
          </div>

          <ul
            role="listbox"
            className="max-h-[300px] overflow-y-auto divide-y divide-line/50 py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-6 text-center text-xs text-ink-muted">
                No match for &ldquo;{query}&rdquo;. Type your country and custom grid factor directly in the form below.
              </li>
            ) : (
              filtered.map((item) => {
                const factor = GRID_FACTORS[item.gridRegion];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCity(item);
                        setOpen(false);
                        setQuery('');
                      }}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-forest-soft/70 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">
                          {item.city}, <span className="font-normal text-ink-secondary">{item.country}</span>
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          {item.gridRegion} · {item.unitSystem} · {item.currency}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-forest tabular-nums whitespace-nowrap shrink-0">
                        {factor} kg/kWh
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
