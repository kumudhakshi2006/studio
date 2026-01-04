'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { Bin } from '@/lib/types';
import { useMemo, useEffect, memo } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet icon path issue with webpack
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const defaultIcon = L.icon({
  iconRetinaUrl: iconRetinaUrl.src,
  iconUrl: iconUrl.src,
  shadowUrl: shadowUrl.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

type BinsMapProps = {
  bins: Bin[];
};

// This component will update the map's view when the center prop changes.
function ChangeView({ center, zoom }: { center: L.LatLngExpression, zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const BinsMapComponent = ({ bins }: BinsMapProps) => {
    
  const center = useMemo(() => {
    if (bins.length > 0) {
      const avgLat = bins.reduce((sum, bin) => sum + bin.location.lat, 0) / bins.length;
      const avgLng = bins.reduce((sum, bin) => sum + bin.location.lng, 0) / bins.length;
      return { lat: avgLat, lng: avgLng };
    }
    return { lat: 40.7128, lng: -74.006 }; // Default to NYC if no bins
  }, [bins]);
  
  return (
    <MapContainer center={[center.lat, center.lng]} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
      <ChangeView center={[center.lat, center.lng]} zoom={12} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {bins.map((bin) => {
        // You can create custom icons based on bin status here if needed
        return (
          <Marker key={bin.id} position={[bin.location.lat, bin.location.lng]}>
            <Popup>
              <b>Bin ID:</b> {bin.id}<br/>
              <b>Status:</b> {bin.status}<br/>
              <b>Fill Level:</b> {bin.wasteLevel}%
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

// Memoize the component to prevent re-renders unless props change
const BinsMap = memo(BinsMapComponent);
BinsMap.displayName = 'BinsMap';

export default BinsMap;
