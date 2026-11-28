import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { RoutePath } from '../types/ledger';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/signin',
  '/signup',
  '/dashboard',
  '/operators',
  '/contributions',
  '/verify',
  '/reports',
  '/association',
  '/activity',
  '/settings',
];

function normalizePath(rawPath: string): RoutePath {
  const clean = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.includes(clean as RoutePath)) {
    return clean as RoutePath;
  }
  return '/dashboard';
}

interface RouterContextValue {
  pathname: RoutePath;
  queryParams: URLSearchParams;
  navigate: (to: RoutePath | string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationState, setLocationState] = useState(() => ({
    pathname: normalizePath(window.location.pathname),
    search: window.location.search,
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: normalizePath(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: RoutePath | string) => {
    const [pathPart, queryPart] = to.split('?');
    const normalized = normalizePath(pathPart);
    const search = queryPart ? `?${queryPart}` : '';
    const fullTarget = `${normalized}${search}`;

    if (window.location.pathname + window.location.search !== fullTarget) {
      window.history.pushState({}, '', fullTarget);
    }
    setLocationState({ pathname: normalized, search });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const value = useMemo(
    () => ({
      pathname: locationState.pathname,
      queryParams: new URLSearchParams(locationState.search),
      navigate,
    }),
    [locationState, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}
