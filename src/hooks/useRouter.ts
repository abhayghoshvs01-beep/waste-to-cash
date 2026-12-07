import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | '/'
  | '/sell'
  | '/prices'
  | '/track'
  | '/dashboard'
  | '/agent'
  | '/admin'
  | '/about';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/sell',
  '/prices',
  '/track',
  '/dashboard',
  '/agent',
  '/admin',
  '/about',
];

function parseLocation(): { path: AppRoute; search: URLSearchParams } {
  if (typeof window === 'undefined') {
    return { path: '/', search: new URLSearchParams() };
  }
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const matched = VALID_ROUTES.includes(rawPath as AppRoute) ? (rawPath as AppRoute) : '/';
  return {
    path: matched,
    search: new URLSearchParams(window.location.search),
  };
}

export function useAppRouter() {
  const [locationState, setLocationState] = useState<{ path: AppRoute; search: URLSearchParams }>(
    () => parseLocation()
  );

  useEffect(() => {
    const onPopState = () => {
      setLocationState(parseLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    const [pathPart, hashPart] = to.split('#');
    window.history.pushState({}, '', to);
    setLocationState(parseLocation());
    if (hashPart) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else if (pathPart) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return {
    pathname: locationState.path,
    searchParams: locationState.search,
    navigate,
  };
}
