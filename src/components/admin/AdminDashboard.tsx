'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Bin, ContactMessage } from '@/lib/types';
import { useState } from 'react';
import BinManagement from './BinManagement';
import ContactMessages from './ContactMessages';
import Predictions from './Predictions';

interface AdminDashboardProps {
  initialBins: Bin[];
  initialMessages: ContactMessage[];
}

export default function AdminDashboard({ initialBins, initialMessages }: AdminDashboardProps) {
  const [bins, setBins] = useState<Bin[]>(initialBins);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);

  return (
    <Tabs defaultValue="bins" className="mt-6">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="bins">Bin Management</TabsTrigger>
        <TabsTrigger value="messages">Contact Messages</TabsTrigger>
        <TabsTrigger value="predictions">AI Predictions</TabsTrigger>
      </TabsList>
      <TabsContent value="bins">
        <BinManagement bins={bins} setBins={setBins} />
      </TabsContent>
      <TabsContent value="messages">
        <ContactMessages messages={messages} setMessages={setMessages} />
      </TabsContent>
      <TabsContent value="predictions">
        <Predictions bins={bins} />
      </TabsContent>
    </Tabs>
  );
}
