'use client';

import { useFirestore, useCollection } from '@/firebase';
import BinList from '@/components/dashboard/BinList';
import { collection, Timestamp } from 'firebase/firestore';
import type { Bin } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import dynamic from 'next/dynamic';

// Use mock data for a better initial experience if the database is empty.
const mockBins: Bin[] = [
    { id: 'bin-mock-001', location: { lat: 20.5937, lng: 78.9629 }, wasteLevel: 85, status: 'Full', lastUpdated: Timestamp.now() },
    { id: 'bin-mock-002', location: { lat: 21.1458, lng: 79.0882 }, wasteLevel: 50, status: 'Half', lastUpdated: Timestamp.now() },
    { id: 'bin-mock-003', location: { lat: 19.0760, lng: 72.8777 }, wasteLevel: 20, status: 'Empty', lastUpdated: Timestamp.now() },
    { id: 'bin-mock-004', location: { lat: 22.5726, lng: 88.3639 }, wasteLevel: 95, status: 'Full', lastUpdated: Timestamp.now() },
];

const BinsMap = dynamic(() => import('@/components/dashboard/BinsMap'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

export default function DashboardClient() {
  const firestore = useFirestore();

  const binsCollection = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'bins');
  }, [firestore]);

  const { data: bins, loading: binsLoading, error } = useCollection<Bin>(binsCollection);

  const displayBinsForList = useMemo(() => {
    if (binsLoading) return [];
    if (!bins || bins.length === 0) return mockBins;
    return bins;
  }, [bins, binsLoading]);

  // The map should only display real data to prevent re-renders from data source switches.
  const displayBinsForMap = useMemo(() => {
      if (binsLoading || !bins) return [];
      if (bins.length > 0) return bins;
      // Also show mock bins on map if firestore is empty
      return mockBins;
  }, [bins, binsLoading]);


  if (error) {
    return <div className="text-destructive mt-4">Error loading bins: {error.message}</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
      <div className="lg:col-span-1">
        <h2 className="text-2xl font-bold mb-4 font-headline">Bin Status</h2>
        <div className="max-h-[65vh] lg:max-h-[75vh] overflow-y-auto pr-2">
          {binsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <BinList bins={displayBinsForList} />
          )}
        </div>
      </div>
      <div className="lg:col-span-2 h-[400px] lg:h-auto lg:max-h-[85vh] rounded-lg overflow-hidden shadow-lg">
         <BinsMap bins={displayBinsForMap} />
      </div>
    </div>
  );
}
