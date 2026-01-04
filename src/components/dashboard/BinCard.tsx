'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import type { Bin } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { formatLastUpdated } from '@/lib/utils';
import { MapPin } from 'lucide-react';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


type BinCardProps = {
  bin: Bin;
};

const getStatusColor = (wasteLevel: number) => {
    if (wasteLevel > 80) return "bg-destructive text-destructive-foreground";
    if (wasteLevel > 50) return "bg-yellow-500 text-yellow-500-foreground";
    return "bg-primary text-primary-foreground";
}

export default function BinCard({ bin }: BinCardProps) {
  
  // This is a workaround for a known issue with react-leaflet and Next.js hot-reloading.
  useEffect(() => {
    const mapEl = L.DomUtil.get('map-preview-' + bin.id)
    if (mapEl) {
        (mapEl as any)._leaflet_id = null;
    }
  }, [bin.id]);

  const mapId = `map-preview-${bin.id}`;
  const position: L.LatLngExpression = [bin.location.lat, bin.location.lng];

  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
      <div className="h-40 w-full">
        <MapContainer
          id={mapId}
          center={position}
          zoom={15}
          scrollWheelZoom={false}
          dragging={false}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <Marker position={position} />
        </MapContainer>
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg">{bin.id}</h3>
            <Badge className={cn('text-xs', getStatusColor(bin.wasteLevel))}>
                {bin.wasteLevel}% Full
            </Badge>
        </div>
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>{bin.name || 'Unknown Location'}</span>
          </div>
          <p className="text-xs">
            Last Updated: {bin.lastUpdated ? formatLastUpdated(bin.lastUpdated.toDate()) : 'N/A'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
