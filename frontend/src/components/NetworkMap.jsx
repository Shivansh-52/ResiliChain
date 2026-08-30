import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Tooltip, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Create SVG strings for icons
const airIconSvg = `<svg xmlns="http://www.开展w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 5.5-4 4-2.5-.5L1.5 18l4.5 1.5 1.5 4.5.8-1-1.2-2.8 4-4 5.5 6l1.2-.8c.4-.2.7-.6.6-1.1z"/></svg>`;
const roadIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 19h8"/><path d="M2 9v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-4H6L3.5 7H2a2 2 0 0 0-2 2z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>`;

const createFacilityIcon = (color) => {
  return new L.DivIcon({
    className: 'custom-icon',
    html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.3);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

const createTransportIcon = (svg, bgColor) => {
  return new L.DivIcon({
    className: 'custom-icon',
    html: `<div style="background-color: ${bgColor}; padding: 4px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center;">${svg}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
};

const icons = {
  MANUFACTURING: createFacilityIcon('#2563eb'), // blue
  SUPPLIER: createFacilityIcon('#7c3aed'), // purple
  LOGISTICS: createFacilityIcon('#d97706'), // orange
  CORPORATE: createFacilityIcon('#059669'), // green
  DEFAULT: createFacilityIcon('#94a3b8'), // gray
  AIR: createTransportIcon(airIconSvg, '#dbeafe'),
  ROAD: createTransportIcon(roadIconSvg, '#fef3c7')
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
      const mumbaiBranch = facilities.find(f => f.city === 'Mumbai');
      if (mumbaiBranch) {
        map.setView([mumbaiBranch.latitude, mumbaiBranch.longitude], 5);
      }
    }
  }, [facilities, map]);
  return null;
};

const NetworkMap = ({ facilities = [], disruptions = [], routes = [], shipments = [] }) => {
  // Compute polyline data for shipments/routes
  const routeLines = routes.map(route => {
    const origin = facilities.find(f => f.facility_id === route.origin_facility_id);
    const dest = facilities.find(f => f.facility_id === route.destination_facility_id);
    if (!origin || !dest) return null;
    return {
      ...route,
      positions: [
        [origin.latitude, origin.longitude],
        [dest.latitude, dest.longitude]
      ]
    };
  }).filter(Boolean);

  // Compute midpoints for active shipments
  const shipmentMarkers = shipments.map(shp => {
    const route = routeLines.find(r => r.route_id === shp.route_id);
    if (!route) return null;
    
    // Simple midpoint calculation for visualization
    const midLat = (route.positions[0][0] + route.positions[1][0]) / 2;
    const midLng = (route.positions[0][1] + route.positions[1][1]) / 2;
    
    // Add some random offset to avoid exact overlap if multiple shipments
    const offsetLat = midLat + (Math.random() - 0.5) * 0.5;
    const offsetLng = midLng + (Math.random() - 0.5) * 0.5;

    return {
      ...shp,
      position: [offsetLat, offsetLng],
      mode: route.transport_mode
    };
  }).filter(Boolean);

  return (
    <div style={{ height: '100%', width: '100%', overflow: 'hidden' }}>
      <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%', background: '#f8fafc' }}>
        <MapUpdater facilities={facilities} />
        {/* Light theme enterprise map */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OSM</a> &copy; <a href='https://carto.com/attributions'>CARTO</a>"
        />
        
        {/* Render Routes */}
        {routeLines.map((r, i) => (
          <Polyline 
            key={i} 
            positions={r.positions} 
            pathOptions={{ 
              color: r.transport_mode === 'AIR' ? '#3b82f6' : '#d97706', 
              weight: r.transport_mode === 'AIR' ? 2 : 3,
              opacity: 0.4,
              dashArray: r.transport_mode === 'AIR' ? '5, 5' : null
            }} 
          />
        ))}

        {/* Render Facilities */}
        {facilities.map((facility) => (
          <Marker 
            key={facility.facility_id} 
            position={[facility.latitude, facility.longitude]}
            icon={getIconForType(facility.type)}
          >
            <Popup>
              <div style={{ padding: '4px' }}>
                <h3 style={{ fontWeight: 700, fontSize: '0.85rem', margin: '0 0 4px 0' }}>{facility.name}</h3>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0 0 4px 0' }}>{facility.type.replace(/_/g, ' ')}</p>
                <p style={{ fontSize: '0.75rem', margin: '0 0 8px 0' }}>{facility.city}, {facility.country}</p>
                <div style={{ fontSize: '0.65rem', fontWeight: 600, padding: '2px 6px', background: '#f1f5f9', borderRadius: '4px', display: 'inline-block' }}>
                  {facility.data_mode}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Shipments */}
        {shipmentMarkers.map((shp, i) => (
          <Marker
            key={i}
            position={shp.position}
            icon={shp.mode === 'AIR' ? icons.AIR : icons.ROAD}
          >
            <Tooltip direction="top" opacity={1}>
              <div style={{ fontWeight: 700 }}>{shp.shipment_id}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{shp.status}</div>
            </Tooltip>
          </Marker>
        ))}

        {/* Render Active Disruptions */}
        {disruptions.filter(d => d.location && d.location.latitude).map(disruption => {
          let radiusMeters = 50000;
          if (disruption.event_type === 'EARTHQUAKE' && disruption.raw_data?.properties?.mag) {
             const mag = disruption.raw_data.properties.mag;
             radiusMeters = mag >= 7 ? 250000 : (mag >= 6 ? 100000 : 50000);
          } else if (disruption.event_type === 'FLOOD') {
             radiusMeters = 150000;
          }

          return (
            <React.Fragment key={disruption.event_id}>
              <Circle 
                center={[disruption.location.latitude, disruption.location.longitude]}
                radius={radiusMeters}
                pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.15, weight: 1 }}
              >
                <Tooltip direction="top" opacity={1}>
                  <div style={{ fontWeight: 700, color: '#dc2626' }}>{disruption.title}</div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px' }}>REAL-TIME EXTERNAL EVENT</div>
                </Tooltip>
              </Circle>
              <Circle 
                center={[disruption.location.latitude, disruption.location.longitude]}
                radius={2000}
                pathOptions={{ color: '#b91c1c', fillColor: '#b91c1c', fillOpacity: 1 }}
              />
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default NetworkMap;
