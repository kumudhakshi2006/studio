'use client';

import { useFirestore, useCollection } from '@/firebase';
import BinList from '@/components/dashboard/BinList';
import { collection } from 'firebase/firestore';
import type { Bin } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import dynamic from 'next/dynamic';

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

  if (error) {
    return <div className="text-destructive mt-4">Error loading bins: {error.message}</div>;
  }
  
  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold mb-4 font-headline">Bin Status</h2>
          <div className="max-h-[600px] overflow-y-auto pr-2">
            {binsLoading ? <Skeleton className="h-96 w-full" /> : <BinList bins={bins || []} />}
          </div>
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4 font-headline">Bin Locations</h2>
          <div className="h-[400px] md:h-[600px] rounded-lg overflow-hidden shadow-md">
            <BinsMap bins={bins || []} />
          </div>
        </div>
      </div>
  );
}
