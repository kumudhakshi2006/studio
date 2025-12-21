import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getBins, getContactMessages, getCurrentUser } from '@/app/actions';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Admin Panel',
};

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (user?.role !== 'admin') {
    redirect('/login');
  }

  const [binsResult, messagesResult] = await Promise.all([
    getBins(),
    getContactMessages(),
  ]);

  if (!binsResult.success || !messagesResult.success) {
    return (
      <div className="container py-8">
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load admin data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <div className="flex flex-col items-start justify-between space-y-2 pb-6 border-b">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline text-primary">
          Admin Panel
        </h1>
        <p className="text-muted-foreground">
          Manage bins, view messages, and run predictions.
        </p>
      </div>
      <AdminDashboard initialBins={binsResult.data || []} initialMessages={messagesResult.data || []} />
    </div>
  );
}
