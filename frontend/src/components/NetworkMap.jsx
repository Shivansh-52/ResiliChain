import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Factory, Warehouse, Plane, Ship, Building2, Beaker, Package } from 'lucide-react';

// Setup custom marker icons for different facility types
const createIcon = (color) => {
  return new L.DivIcon({
    className: 'custom-icon',
    html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

const icons = {
  MANUFACTURING: createIcon('#3b82f6'), // blue
  SUPPLIER: createIcon('#8b5cf6'), // purple
  LOGISTICS: createIcon('#f59e0b'), // orange
  CORPORATE: createIcon('#10b981'), // green
  DEFAULT: createIcon('#6b7280') // gray
};

const getIconForType = (type) => {
  if (type.includes('MANUFACTURING') || type === 'CONTRACT_MANUFACTURER') return icons.MANUFACTURING;
  if (type.includes('SUPPLIER')) return icons.SUPPLIER;
  if (['PORT', 'AIRPORT', 'TRANSPORT_HUB', 'LOGISTICS_PARTNER', 'DISTRIBUTION_CENTER', 'WAREHOUSE', 'COLD_CHAIN_HUB'].includes(type)) return icons.LOGISTICS;
  if (['CORPORATE_BRANCH', 'REGIONAL_OFFICE', 'R_AND_D'].includes(type)) return icons.CORPORATE;
  return icons.DEFAULT;
};

const MapUpdater = ({ facilities }) => {
  const map = useMap();
  useEffect(() => {
    if (facilities && facilities.length > 0) {
      // Find the main branch in Mumbai, India
      const mumbaiBranch = facilities.find(f => f.city === 'Mumbai');
      if (mumbaiBranch) {
        // Zoom in to level 6 centered on Mumbai
        map.setView([mumbaiBranch.latitude, mumbaiBranch.longitude], 6);
      }
    }
  }, [facilities, map]);
  return null;
};

const NetworkMap = ({ facilities = [], disruptions = [] }) => {
  return (
    <div style={{ height: '400px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }}>
        <MapUpdater facilities={facilities} />
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
        />
        
        {/* Render Facilities */}
        {facilities.map((facility) => (
          <Marker 
            key={facility.facility_id} 
            position={[facility.latitude, facility.longitude]}
            icon={getIconForType(facility.type)}
          >
            <Popup>
              <div className="p-1">
                <h3 className="font-bold text-sm">{facility.name}</h3>
                <p className="text-xs text-gray-500">{facility.type.replace(/_/g, ' ')}</p>
                <p className="text-xs mt-1">{facility.city}, {facility.country}</p>
                <div className="mt-2 text-xs font-semibold px-2 py-1 bg-gray-100 rounded inline-block">
                  {facility.data_mode}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Active Disruptions */}
        {disruptions.filter(d => d.location && d.location.latitude).map(disruption => {
          // Determine radius based on event type (using simple defaults for UI visualization)
          let radiusMeters = 50000; // default 50km
          if (disruption.event_type === 'EARTHQUAKE' && disruption.raw_data?.properties?.mag) {
             const mag = disruption.raw_data.properties.mag;
             radiusMeters = mag >= 7 ? 250000 : (mag >= 6 ? 100000 : 50000);
          } else if (disruption.event_type === 'FLOOD') {
             radiusMeters = 75000;
          }

          return (
            <React.Fragment key={disruption.event_id}>
              <Circle 
                center={[disruption.location.latitude, disruption.location.longitude]}
                radius={radiusMeters}
                pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.2 }}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                  <div className="font-bold text-red-600">{disruption.title}</div>
                  <div className="text-xs text-gray-700 mt-1">REAL-TIME EXTERNAL EVENT</div>
                </Tooltip>
              </Circle>
              {/* Optional: Add a distinct marker for the disruption epicenter itself */}
              <Circle 
                center={[disruption.location.latitude, disruption.location.longitude]}
                radius={1000}
                pathOptions={{ color: 'darkred', fillColor: 'darkred', fillOpacity: 1 }}
              />
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default NetworkMap;
