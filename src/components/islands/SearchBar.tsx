// ============================================================
// islands/SearchBar.tsx — React Island
// Debounced search → /api/search → dropdown results
// client:load — always hydrate (hero is above fold)
// ============================================================

import { useState, useEffect, useRef, useCallback } from 'react';
import type { SearchResponse } from '../../types';

// Inline type — narrowed from BusinessParsed for display
interface SearchResult {
  id: string;
  name: string;
  city: string;
  industry: string;
}

const INDUSTRY_LABELS: Record<string, string> = {
  'electricians':        'Electrician',
  'plumbers':            'Plumber',
  'roofers':             'Roofer',
  'general-contractors': 'General Contractor',
  'real-estate':         'Real Estate',
  'legal-services':      'Law Firm',
};

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function SearchBar() {
  const [query, setQuery]       = useState('');
  const [results, setResults]   = useState<SearchResult[]>([]);
  const [loading, setLoading]   = useState(false);
  const [open, setOpen]         = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Fetch results when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery.trim())}`)
      .then(r => r.json() as Promise<SearchResponse>)
      .then(data => {
        if (cancelled) return;
        setResults(data.results.map(b => ({
          id:       b.id,
          name:     b.name,
          city:     b.city,
          industry: b.industry,
        })));
        setOpen(data.results.length > 0);
        setActiveIdx(-1);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navigate = useCallback((id: string) => {
    window.location.href = `/business/${id}`;
  }, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      navigate(results[activeIdx].id);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (activeIdx >= 0 && results[activeIdx]) {
      navigate(results[activeIdx].id);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} role="search">
        <div className="relative flex items-center">
          {/* Search icon */}
          <svg
            className="absolute left-4 text-gray-400 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder="Search businesses, cities, or industries..."
            aria-label="Search businesses"
            aria-autocomplete="list"
            aria-expanded={open}
            autoComplete="off"
            className="
              w-full pl-12 pr-20 py-4
              text-gray-900 text-base
              bg-white rounded-xl
              border-2 border-transparent
              shadow-xl shadow-black/20
              focus:outline-none focus:border-green-500
              placeholder:text-gray-400
              transition-all duration-200
            "
          />

          {/* Spinner / Search button */}
          <div className="absolute right-2 flex items-center">
            {loading ? (
              <svg
                className="animate-spin text-green-500 mr-2"
                xmlns="http://www.w3.org/2000/svg"
                width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            ) : (
              <button
                type="submit"
                className="
                  bg-green-600 hover:bg-green-700 active:bg-green-800
                  text-white text-sm font-semibold
                  px-4 py-2 rounded-lg
                  transition-colors duration-150
                "
              >
                Search
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <ul
          role="listbox"
          className="
            absolute top-full left-0 right-0 mt-2 z-50
            bg-white rounded-xl shadow-2xl border border-gray-100
            overflow-hidden
          "
        >
          {results.map((result, idx) => (
            <li
              key={result.id}
              role="option"
              aria-selected={idx === activeIdx}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseDown={() => navigate(result.id)}
              className={`
                flex items-center justify-between
                px-4 py-3 cursor-pointer
                transition-colors duration-100
                ${idx === activeIdx ? 'bg-green-50' : 'hover:bg-gray-50'}
                ${idx !== results.length - 1 ? 'border-b border-gray-100' : ''}
              `}
            >
              <div className="flex items-center gap-3">
                <svg
                  className="text-gray-400 flex-shrink-0"
                  xmlns="http://www.w3.org/2000/svg"
                  width="16" height="16" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span className="font-medium text-gray-900 text-sm">{result.name}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 flex-shrink-0">
                <span>{result.city}</span>
                <span className="text-gray-300">·</span>
                <span className="text-green-700 font-medium">
                  {INDUSTRY_LABELS[result.industry] ?? result.industry}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
