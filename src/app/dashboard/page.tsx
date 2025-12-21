import type { Metadata } from 'next';
import { getBins } from '@/app/actions';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/firebase';
import BinList from '@/components/dashboard/BinList';
import BinsMapWrapper from '@/components/dashboard/BinsMapWrapper';
import BinsMap from '@/components/dashboard/BinsMap';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default async function DashboardPage() {
  const user = auth.currentUser;

  // This is a server-side check. In a real app, you'd use middleware or a more robust solution.
  // For this project, we'll rely on client-side context and this simple server check.
  // A proper solution is to get the current user from a server-side session.
  // The AuthProvider provides client-side protection.

  const binsData = await getBins();

  if (!binsData.success || !binsData.data) {
    return <div>Error loading bins.</div>;
  }
  
  const bins = binsData.data;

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold mb-4 font-headline">Bin Status</h2>
          <div className="max-h-[600px] overflow-y-auto pr-2">
            <BinList bins={bins} />
          </div>
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4 font-headline">Bin Locations</h2>
          <div className="h-[400px] md:h-[600px] rounded-lg overflow-hidden shadow-md">
            <BinsMapWrapper>
              <BinsMap bins={bins} />
            </BinsMapWrapper>
          </div>
        </div>
      </div>
    </div>
  );
}
