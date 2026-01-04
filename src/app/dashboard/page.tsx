'use client';

import DashboardClient from '@/components/dashboard/DashboardClient';
import { useUser } from '@/firebase';
import { redirect } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';


export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  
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

      <DashboardClient />
    </div>
  );
}
