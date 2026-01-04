'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useMemo, memo, useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import type { LatLngExpression } from 'leaflet';
import type { Bin } from '@/lib/types';
import { useMap } from 'react-leaflet';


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


// This component will handle map view changes
function ChangeView({ center, zoom }: { center: LatLngExpression; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

interface BinsMapProps {
  bins: Bin[];
}

const BinsMapComponent = ({ bins }: BinsMapProps) => {
  const center = useMemo(() => {
    if (bins && bins.length > 0) {
      const { lat, lng } = bins[0].location;
      return { lat, lng };
    }
    // Default center if no bins
    return { lat: 20.5937, lng: 78.9629 };
  }, [bins]);
  
  useEffect(() => {
    // This is the suggested workaround to force re-initialization and prevent "Map already initialized" error
    const mapContainer = L.DomUtil.get('map');
    if (mapContainer != null) {
      (mapContainer as any)._leaflet_id = null;
    }
  }, []);


  return (
    <MapContainer id="map" center={[center.lat, center.lng]} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
      <ChangeView center={[center.lat, center.lng]} zoom={12} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {bins.map((bin) => (
        <Marker key={bin.id} position={[bin.location.lat, bin.location.lng]}>
          <Popup>
            <b>{bin.id}</b>
            <br />
            Status: {bin.status}
            <br />
            Waste Level: {bin.wasteLevel}%
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

// Memoize the component to prevent re-renders unless props change
const BinsMap = memo(BinsMapComponent);
BinsMap.displayName = 'BinsMap';

export default BinsMap;
