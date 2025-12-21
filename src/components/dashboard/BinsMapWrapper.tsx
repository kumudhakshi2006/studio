'use client';

import { APIProvider } from '@vis.gl/react-google-maps';
import { Skeleton } from '@/components/ui/skeleton';

export default function BinsMapWrapper({ children }: { children: React.ReactNode }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-lg bg-muted">
        <p className="text-center text-muted-foreground">
          Google Maps API key is missing. <br />
          Please add it to your .env.local file.
        </p>
      </div>
    );
  }

  return <APIProvider apiKey={apiKey} libraries={['marker']} fallback={<Skeleton className="h-full w-full" />}>{children}</APIProvider>;
}
