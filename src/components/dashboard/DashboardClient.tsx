'use client';

import { useFirestore, useCollection } from '@/firebase';
import BinList from '@/components/dashboard/BinList';
import { collection } from 'firebase/firestore';
import type { Bin } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Timestamp } from 'firebase/firestore';

const BinsMap = dynamic(() => import('@/components/dashboard/BinsMap'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

const mockBins: Bin[] = [
    {
      id: 'mock-bin-001',
      location: { lat: 40.7128, lng: -74.0060 },
      wasteLevel: 95,
      status: 'Full',
      lastUpdated: Timestamp.now(),
    },
    {
      id: 'mock-bin-002',
      location: { lat: 40.7580, lng: -73.9855 },
      wasteLevel: 62,
      status: 'Half',
      lastUpdated: Timestamp.now(),
    },
    {
      id: 'mock-bin-003',
      location: { lat: 40.7484, lng: -73.9857 },
      wasteLevel: 23,
      status: 'Empty',
      lastUpdated: Timestamp.now(),
    },
     {
      id: 'mock-bin-004',
      location: { lat: 40.7061, lng: -73.9969 },
      wasteLevel: 81,
      status: 'Full',
      lastUpdated: Timestamp.now(),
    },
];


export default function DashboardClient() {
  const firestore = useFirestore();

  const binsCollection = useMemo(() => {
      if (!firestore) return null;
      return collection(firestore, 'bins');
  }, [firestore]);
  
  const { data: bins, loading: binsLoading, error } = useCollection<Bin>(binsCollection);

  const displayBins = binsLoading ? [] : (bins && bins.length > 0 ? bins : mockBins);

  if (error) {
    return <div className="text-destructive mt-4">Error loading bins: {error.message}</div>;
  }
  
  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold mb-4 font-headline">Bin Status</h2>
          <div className="max-h-[600px] overflow-y-auto pr-2">
            {binsLoading ? <Skeleton className="h-96 w-full" /> : <BinList bins={displayBins} />}
          </div>
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4 font-headline">Bin Locations</h2>
          <div className="h-[400px] md:h-[600px] rounded-lg overflow-hidden shadow-md">
            <BinsMap bins={displayBins} />
          </div>
        </div>
      </div>
  );
}
