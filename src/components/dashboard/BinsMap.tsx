'use client';

import { Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import type { Bin } from '@/lib/types';
import { Trash2 } from 'lucide-react';
import { useMemo } from 'react';

type BinsMapProps = {
  bins: Bin[];
};

export default function BinsMap({ bins }: BinsMapProps) {
    
  const center = useMemo(() => {
    if (bins.length > 0) {
      const avgLat = bins.reduce((sum, bin) => sum + bin.location.lat, 0) / bins.length;
      const avgLng = bins.reduce((sum, bin) => sum + bin.location.lng, 0) / bins.length;
      return { lat: avgLat, lng: avgLng };
    }
    return { lat: 40.7128, lng: -74.006 }; // Default to NYC if no bins
  }, [bins]);

  return (
    <Map
      style={{ width: '100%', height: '100%' }}
      defaultCenter={center}
      defaultZoom={12}
      gestureHandling={'greedy'}
      disableDefaultUI={true}
      mapId="wastewise-map"
    >
      {bins.map((bin) => {
        const color = bin.status === 'Full' ? '#ef4444' : bin.status === 'Half' ? '#f59e0b' : '#388E3C';
        return (
          <AdvancedMarker key={bin.id} position={bin.location} title={`Bin ${bin.id}: ${bin.wasteLevel}%`}>
            <div className="p-1 rounded-full" style={{ background: color }}>
              <Trash2 className="h-5 w-5 text-white" />
            </div>
          </AdvancedMarker>
        );
      })}
    </Map>
  );
}
