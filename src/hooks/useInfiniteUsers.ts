// import { useEffect, useMemo, useRef, useState } from 'react';
// import { useQuery } from '@apollo/client';
// import { USERS_QUERY } from '../graphql/users';
// import type { Filters, User } from '../types';

// const PAGE_SIZE = 20;

// export function useInfiniteUsers(filters: Filters) {
//   const variables = useMemo(
//     () => ({
//       ...filters,
//       offset: 0,
//       limit: PAGE_SIZE,
//     }),
//     [filters]
//   );

//   const { data, loading, error, fetchMore, refetch } = useQuery<{ users: User[] }>(
//     USERS_QUERY,
//     { variables, notifyOnNetworkStatusChange: true }
//   );

//   const [items, setItems] = useState<User[]>([]);
//   const [offset, setOffset] = useState(0);
//   const endRef = useRef<HTMLDivElement | null>(null);
//   const [isFetchingMore, setIsFetchingMore] = useState(false);

//   // Сброс при изменении фильтров
//   useEffect(() => {
//     setOffset(0);
//     setItems([]);
//     refetch(variables).then(res => {
//       setItems(res.data?.users ?? []);
//     });
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [variables.name, variables.email, JSON.stringify(variables.country), variables.registeredFrom, variables.registeredTo]);

//   // Стартовая загрузка
//   useEffect(() => {
//     if (!loading && data?.users && offset === 0 && items.length === 0) {
//       setItems(data.users);
//     }
//   }, [loading, data, offset, items.length]);

//   // IntersectionObserver для подгрузки
//   useEffect(() => {
//     if (!endRef.current) return;
//     const io = new IntersectionObserver(async (entries) => {
//       const [entry] = entries;
//       if (entry.isIntersecting && !loading && !isFetchingMore) {
//         setIsFetchingMore(true);
//         const nextOffset = offset + PAGE_SIZE;
//         const res = await fetchMore({
//           variables: { ...variables, offset: nextOffset },
//         });
//         const next = res.data?.users ?? [];
//         if (next.length > 0) {
//           setItems(prev => [...prev, ...next]);
//           setOffset(nextOffset);
//         }
//         setIsFetchingMore(false);
//       }
//     }, { rootMargin: '200px' });

//     io.observe(endRef.current);
//     return () => io.disconnect();
//   }, [endRef, offset, loading, isFetchingMore, fetchMore, variables]);

//   return {
//     items,
//     loading,
//     error,
//     endRef,
//     isFetchingMore,
//     reload: () => refetch(variables),
//   };
// }


// src/hooks/useInfiniteUsers.ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { USERS_QUERY } from '../graphql/users';
import type { Filters, User } from '../types';

const PAGE_SIZE = 20;

export function useInfiniteUsers(filters: Filters) {
  const baseVars = useMemo(
    () => ({ ...filters, offset: 0, limit: PAGE_SIZE }),
    [filters?.name, filters?.email, JSON.stringify(filters?.country), filters?.registeredFrom, filters?.registeredTo]
  );

  const { data, loading, error, fetchMore, refetch, networkStatus } =
    useQuery<{ users: User[] }>(USERS_QUERY, {
      variables: baseVars,
      notifyOnNetworkStatusChange: true,
      fetchPolicy: 'network-only',
      nextFetchPolicy: 'cache-first',
    });

  const [items, setItems] = useState<User[]>([]);
  const [offset, setOffset] = useState(0);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const offsetRef = useRef(0);
  const hasMoreRef = useRef(true);
  const isFetchingMoreRef = useRef(false);

  offsetRef.current = offset;
  hasMoreRef.current = hasMore;
  isFetchingMoreRef.current = isFetchingMore;

  // Reset when filters change
  useEffect(() => {
    setItems([]);
    setOffset(0);
    setHasMore(true);
    refetch(baseVars).then(res => {
      const first = res.data?.users ?? [];
      setItems(first);
      setHasMore(first.length === PAGE_SIZE);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseVars]);

  // First fill
  useEffect(() => {
    if (!loading && data?.users && offset === 0 && items.length === 0) {
      setItems(data.users);
      setHasMore((data.users?.length ?? 0) === PAGE_SIZE);
    }
  }, [loading, data, offset, items.length]);

  const endRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (isFetchingMoreRef.current || !hasMoreRef.current) return;

    setIsFetchingMore(true);
    const nextOffset = offsetRef.current + PAGE_SIZE;

    const res = await fetchMore({
      variables: { ...baseVars, offset: nextOffset },
    });

    const next = res.data?.users ?? [];
    if (next.length > 0) {
      setItems(prev => [...prev, ...next]);
      setOffset(nextOffset);
    }
    if (next.length < PAGE_SIZE) setHasMore(false);
    setIsFetchingMore(false);
  }, [fetchMore, baseVars]);

  // IntersectionObserver (viewport scroll)
  useEffect(() => {
    const el = endRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const [e] = entries;
        if (e.isIntersecting) loadMore();
      },
      { root: null, rootMargin: '1000px', threshold: 0 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  // ⚠️ Fallback: window scroll (if IO doesn’t fire in your layout)
  useEffect(() => {
    const onScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 400;
      if (nearBottom) loadMore();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [loadMore]);

  return {
    items,
    loading: networkStatus === 1 || loading,
    error,
    endRef,
    isFetchingMore,
    hasMore,
    reload: () => refetch(baseVars),
  };
}
