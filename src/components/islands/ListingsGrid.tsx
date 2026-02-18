import { useState, useEffect, useRef, useCallback } from 'react';
import type { BusinessParsed, City, Industry, ListingsResponse } from '../../types';
import { INDUSTRY_LABELS } from '../../types';

interface ListingsGridProps {
  initialListings: BusinessParsed[];
  initialCursor: string | null;
  city: City;
  industry: Industry;
  total: number;
}

export default function ListingsGrid({
  initialListings,
  initialCursor,
  city,
  industry,
  total,
}: ListingsGridProps) {
  const [listings, setListings] = useState<BusinessParsed[]>(initialListings);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (!cursor || loading) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        city,
        industry,
        cursor,
        limit: '20',
      });

      const response = await fetch(`/api/listings?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to load more listings');
      }

      const data: ListingsResponse = await response.json();
      
      setListings(prev => [...prev, ...data.businesses]);
      setCursor(data.nextCursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [cursor, loading, city, industry]);

  useEffect(() => {
    if (!loadMoreRef.current) return;

    observerRef.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && cursor && !loading) {
          loadMore();
        }
      },
      { rootMargin: '200px' }
    );

    observerRef.current.observe(loadMoreRef.current);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [cursor, loading, loadMore]);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map(business => (
          <a
            key={business.id}
            href={`/business/${business.id}`}
            className="group block bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors text-lg leading-tight">
                  {business.name}
                </h3>
                <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                  {INDUSTRY_LABELS[business.industry] ?? business.industry}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-gray-600">
                {business.address && (
                  <div className="flex items-start gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5 text-gray-400">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span>{business.address}, {business.city}</span>
                  </div>
                )}
                {business.phone && (
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-gray-400">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                    <span className="font-medium">{business.phone}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-1">
                <span className="text-xs text-gray-400">
                  {business.city}, {business.state}
                </span>
                <span className="text-xs text-blue-600 font-medium group-hover:underline">
                  View details →
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      <div ref={loadMoreRef} className="py-8">
        {loading && (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}
        
        {error && (
          <div className="text-center text-red-600">
            <p>{error}</p>
            <button 
              onClick={loadMore}
              className="mt-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Try again
            </button>
          </div>
        )}
        
        {!cursor && listings.length > 0 && (
          <p className="text-center text-gray-500 text-sm">
            Showing all {listings.length} of {total.toLocaleString()} businesses
          </p>
        )}
      </div>

      {listings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No businesses found</p>
          <p className="text-gray-400 text-sm mt-1">
            Try browsing a different city or industry
          </p>
        </div>
      )}
    </div>
  );
}
