'use client';

import {
  onSnapshot,
  query,
  type CollectionReference,
  type Query,
  type DocumentData,
} from 'firebase/firestore';
import { useEffect, useState, useMemo } from 'react';

export function useCollection<T extends DocumentData>(
  ref: CollectionReference<T> | Query<T> | null
) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!ref) {
      setLoading(false);
      setData([]);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      ref,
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
  // We are intentionally not including ref in the dependency array.
  // The creator of the ref is responsible for memoizing it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  const value = useMemo(() => ({ data, loading, error }), [data, loading, error]);

  return value;
}
