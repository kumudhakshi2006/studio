'use client';

import {
  onSnapshot,
  type DocumentReference,
  type DocumentData,
} from 'firebase/firestore';
import { useEffect, useState, useMemo } from 'react';

export function useDoc<T extends DocumentData>(
  ref: DocumentReference<T> | null
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!ref) {
      setLoading(false);
      setData(null);
      return;
    }

    setLoading(true);
    
    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists()) {
          setData({ ...snapshot.data(), id: snapshot.id } as T);
        } else {
          setData(null);
        }
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
        console.error(`Error fetching document:`, err);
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
