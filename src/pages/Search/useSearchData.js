import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { trackSearch } from '../../services/analyticsService';

const SEARCH_CACHE_TTL = 5 * 60 * 1000;
const searchCache = new Map();

export function useSearchData() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [filterType, setFilterType] = useState('all'); // all, song, album, playlist, artist
  const [results, setResults] = useState({ songs: [], albums: [], playlists: [], artists: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ songs: [], albums: [], playlists: [], artists: [] });
      setLoading(false);
      return;
    }

    const cacheKey = `${filterType}:${trimmed.toLowerCase()}`;
    const cached = searchCache.get(cacheKey);
    if (cached && Date.now() - cached.time < SEARCH_CACHE_TTL) {
      setResults(cached.data);
      setError(null);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    api.search(trimmed, filterType, 24)
      .then(res => {
        if (isMounted) {
          searchCache.set(cacheKey, { time: Date.now(), data: res });
          if (searchCache.size > 40) {
            const oldest = searchCache.keys().next().value;
            if (oldest !== undefined) searchCache.delete(oldest);
          }
          setResults(res);
          setError(null);
          const total = (res.songs?.length || 0) + (res.albums?.length || 0) + (res.playlists?.length || 0) + (res.artists?.length || 0);
          trackSearch(trimmed, total);
        }
      })
      .catch(err => {
        if (isMounted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [query, filterType]);

  return { query, filterType, setFilterType, results, loading, error };
}
