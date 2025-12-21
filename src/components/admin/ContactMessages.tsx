'use client';

import type { ContactMessage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';
import { summarizeContactMessages } from '@/app/actions';
import { Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ContactMessagesProps {
  messages: ContactMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ContactMessage[]>>;
}

export default function ContactMessages({ messages }: ContactMessagesProps) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSummarize = async () => {
    setIsLoading(true);
    setSummary('');
    const messageContents = messages.map((m) => `From: ${m.name} (${m.email})\nMessage: ${m.message}`);
    const result = await summarizeContactMessages(messageContents);
    if (result.success && result.summary) {
      setSummary(result.summary);
      toast({
        title: 'Summary Generated',
        description: 'AI has successfully summarized the messages.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Summarization Failed',
        description: result.error || 'Could not generate summary.',
      });
    }
    setIsLoading(false);
  };
  
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Contact Form Messages</CardTitle>
            <CardDescription>Messages submitted by users.</CardDescription>
          </div>
          <Button onClick={handleSummarize} disabled={isLoading || messages.length === 0}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Summarizing...
              </>
            ) : (
               <>
                <Wand2 className="mr-2 h-4 w-4" />
                Summarize with AI
               </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {summary && (
          <Alert className="bg-primary/10 border-primary/20">
            <Wand2 className="h-4 w-4 !text-primary" />
            <AlertTitle className="font-bold text-primary">AI Summary</AlertTitle>
            <AlertDescription className="text-primary/80 whitespace-pre-wrap">{summary}</AlertDescription>
          </Alert>
        )}
        <ScrollArea className="h-96 rounded-md border p-4">
          {messages.length > 0 ? (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div key={message.id}>
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{message.name} <span className="font-normal text-muted-foreground">&lt;{message.email}&gt;</span></p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(message.createdAt.toDate(), { addSuffix: true })}
                      </p>
                    </div>
                    <p className="text-sm text-foreground/80 mt-2">{message.message}</p>
                  </div>
                  {index < messages.length - 1 && <Separator className="my-4" />}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground">No messages yet.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
