'use client';

import { ReactNode } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from '.';

// It is important to create the provider as a separate client component
// to ensure that the firebase instances are created only once.
// https://github.com/firebase/firebase-js-sdk/issues/7930
const firebase = initializeFirebase();

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
