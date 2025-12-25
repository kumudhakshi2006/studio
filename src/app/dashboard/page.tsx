'use client';

import { useUser, useFirestore, useCollection } from '@/firebase';
import { redirect } from 'next/navigation';
import BinList from '@/components/dashboard/BinList';
import BinsMapWrapper from '@/components/dashboard/BinsMapWrapper';
import BinsMap from '@/components/dashboard/BinsMap';
import { collection } from 'firebase/firestore';
import type { Bin } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Timestamp } from 'firebase/firestore';
import { useMemo } from 'react';

const mockBins: Bin[] = [
  {
    id: 'bin-mock-001',
    location: { lat: 40.7128, lng: -74.006 },
    wasteLevel: 92,
    status: 'Full',
    lastUpdated: Timestamp.now(),
  },
  {
    id: 'bin-mock-002',
    location: { lat: 40.7228, lng: -74.016 },
    wasteLevel: 45,
    status: 'Half',
    lastUpdated: Timestamp.now(),
  },
  {
    id: 'bin-mock-003',
    location: { lat: 40.7028, lng: -73.996 },
    wasteLevel: 15,
    status: 'Empty',
    lastUpdated: Timestamp.now(),
  },
    {
    id: 'bin-mock-004',
    location: { lat: 40.7328, lng: -74.001 },
    wasteLevel: 78,
    status: 'Half',
    lastUpdated: Timestamp.now(),
  },
];


export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();

  const binsCollection = useMemo(() => {
      if (!firestore) return null;
      return collection(firestore, 'bins');
  }, [firestore]);
  
  const { data: bins, loading: binsLoading, error } = useCollection<Bin>(binsCollection);

  const displayBins = (!binsLoading && bins && bins.length > 0) ? bins : mockBins;

  if (userLoading) {
    return (
        <div className="container mx-auto px-4 md:px-6 py-8">
            <Skeleton className="h-10 w-64 mb-4" />
            <Skeleton className="h-6 w-96 mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                <div className="lg:col-span-1 space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
                <div className="lg:col-span-2">
                    <Skeleton className="h-[600px] w-full" />
                </div>
            </div>
        </div>
    );
  }

  if (!user) {
    redirect('/login');
  }
  
  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <div className="flex flex-col items-start justify-between space-y-2 pb-6 border-b">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline text-primary">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Real-time overview of all smart bins.
        </p>
      </div>

      {error && <div className="text-destructive mt-4">Error loading bins: {error.message}</div>}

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
            <BinsMapWrapper>
              {binsLoading ? <Skeleton className="h-full w-full" /> : <BinsMap bins={displayBins} />}
            </BinsMapWrapper>
          </div>
        </div>
      </div>
    </div>
  );
}
