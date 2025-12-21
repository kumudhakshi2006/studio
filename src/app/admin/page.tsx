'use client';

import { useUser, useFirestore, useCollection } from '@/firebase';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Loader2 } from 'lucide-react';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Bin, ContactMessage } from '@/lib/types';

export default function AdminPage() {
  const { userProfile, loading: userLoading } = useUser();
  const firestore = useFirestore();

  const binsCollection = collection(firestore, 'bins');
  const { data: bins, loading: binsLoading, error: binsError } = useCollection<Bin>(binsCollection);

  const messagesCollection = query(collection(firestore, 'contactMessages'), orderBy('createdAt', 'desc'));
  const { data: messages, loading: messagesLoading, error: messagesError } = useCollection<ContactMessage>(messagesCollection);

  const loading = userLoading || binsLoading || messagesLoading;
  const error = binsError || messagesError;

  if (loading) {
    return (
      <div className="container py-8 flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (userProfile?.role !== 'admin') {
    redirect('/login');
  }

  if (error) {
    return (
      <div className="container py-8">
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load admin data: {error.message}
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
      <AdminDashboard initialBins={bins || []} initialMessages={messages || []} />
    </div>
  );
}
