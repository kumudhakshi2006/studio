'use client';

import { useFirestore, useCollection } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';
import type { Bin } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import dynamic from 'next/dynamic';

// Use mock data for a better initial experience if the database is empty.
const mockBins: Bin[] = [
    { id: 'bin-mock-001', location: { lat: 20.5937, lng: 78.9629 }, wasteLevel: 85, status: 'Full', lastUpdated: Timestamp.now(), name: "MG Road, Bengaluru" },
    { id: 'bin-mock-002', location: { lat: 21.1458, lng: 79.0882 }, wasteLevel: 50, status: 'Half', lastUpdated: Timestamp.now(), name: "Koramangala, Bengaluru" },
    { id: 'bin-mock-003', location: { lat: 19.0760, lng: 72.8777 }, wasteLevel: 20, status: 'Empty', lastUpdated: Timestamp.now(), name: "Juhu Beach, Mumbai" },
    { id: 'bin-mock-004', location: { lat: 22.5726, lng: 88.3639 }, wasteLevel: 95, status: 'Full', lastUpdated: Timestamp.now(), name: "Park Street, Kolkata" },
];

const BinCard = dynamic(() => import('@/components/dashboard/BinCard'), {
  ssr: false,
  loading: () => <Skeleton className="h-48 w-full" />,
});


export default function DashboardClient() {
  const firestore = useFirestore();

  const binsCollection = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'bins');
  }, [firestore]);

  const { data: bins, loading: binsLoading, error } = useCollection<Bin>(binsCollection);

  const displayBins = useMemo(() => {
    if (binsLoading) return mockBins; // Use mocks while loading for better UX
    if (!bins || bins.length === 0) return mockBins;
    return bins;
  }, [bins, binsLoading]);


  if (error) {
    return <div className="text-destructive mt-4">Error loading bins: {error.message}</div>;
  }

  return (
    <div className="mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(binsLoading ? mockBins : displayBins).map((bin) => (
            <BinCard key={bin.id} bin={bin} />
          ))}
        </div>
    </div>
  );
}
