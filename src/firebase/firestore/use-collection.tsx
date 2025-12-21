'use client';

import {
  onSnapshot,
  query,
  type CollectionReference,
  type Query,
  type DocumentData,
} from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';

interface UseCollectionOptions {
  deps?: any[];
}

export function useCollection<T extends DocumentData>(
  ref: CollectionReference<T> | Query<T> | null,
  options: UseCollectionOptions = {}
) {
  const { deps = [] } = options;
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const memoizedRef = useMemo(() => ref, deps);

  useEffect(() => {
    if (!memoizedRef) {
      setLoading(false);
      setData([]);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      memoizedRef,
      (snapshot) => {
        const docs = snapshot.docs.map(
          (doc) => ({ ...doc.data(), id: doc.id } as T)
        );
        setData(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
        console.error(`Error fetching collection:`, err);
      }
    );

    return () => unsubscribe();
  }, [memoizedRef]);

  const value = useMemo(() => ({ data, loading, error }), [data, loading, error]);

  return value;
}
