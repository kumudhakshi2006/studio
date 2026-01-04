'use client';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L, { LatLngExpression } from 'leaflet';
import type { Bin } from '@/lib/types';
import { useEffect, useState } from 'react';

// Manually import marker icons to fix a common issue with react-leaflet and bundlers
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

// This component recenters the map when the bin data changes
function ChangeView({ center, zoom }: { center: LatLngExpression; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

type BinsMapProps = {
  bins: Bin[];
};

export default function BinsMap({ bins }: BinsMapProps) {
    const [map, setMap] = useState<L.Map | null>(null);

    const center = { lat: 20.5937, lng: 78.9629 }; // Centered on India

    // This is the direct fix provided by the user.
    // It resets leaflet's internal ID for the map container if it already exists.
    // This forcefully allows Leaflet to re-initialize the map without errors during hot-reloads or re-renders.
    const mapContainer = document.getElementById('map');
    if (mapContainer && (mapContainer as any)._leaflet_id) {
        (mapContainer as any)._leaflet_id = null;
    }

    // Configure the default marker icon
    useEffect(() => {
        const icon = L.icon({
            iconRetinaUrl: iconRetinaUrl.src,
            iconUrl: iconUrl.src,
            shadowUrl: shadowUrl.src,
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41],
        });
        L.Marker.prototype.options.icon = icon;
    }, []);
    
    // Effect for proper map cleanup
    useEffect(() => {
        return () => {
            if (map) {
                map.remove();
            }
        };
    }, [map]);
    
  if (typeof window === 'undefined') {
    return null;
  }

  return (
    <MapContainer
      id="map"
      center={[center.lat, center.lng]}
      zoom={5}
      scrollWheelZoom={true}
      style={{ height: '100%', width: '100%' }}
      whenCreated={setMap}
    >
      <ChangeView center={[center.lat, center.lng]} zoom={5} />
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
}
