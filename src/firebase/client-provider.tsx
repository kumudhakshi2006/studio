
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider, type FirebaseServices } from './provider';
import { initializeFirebase } from '.';

// This component ensures Firebase is initialized once on the client
// and provides the singleton instance to all child components.
export function FirebaseClientProvider({ children, fallback }: { children: ReactNode, fallback: ReactNode }) {
  const [firebase, setFirebase] = useState<FirebaseServices | null>(null);

  useEffect(() => {
    // initializeFirebase() checks if `window` is defined,
    // so this is safe to call and will only run on the client.
    const services = initializeFirebase();
    setFirebase(services);
  }, []);

  if (!firebase) {
    return <>{fallback}</>;
  }

  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
