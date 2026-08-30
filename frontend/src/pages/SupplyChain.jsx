import React, { useState } from 'react';
import { Home, Compass, Package, MapPin, Search } from 'lucide-react';

const SupplyChain = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const facilities = [
    { id: "FAC-INDIA-HYD-API-01", name: "Hyderabad Cold-Chain API Hub", type: "COLD_CHAIN_HUB", country: "India", role: "Active Ingredient (API) Supply & Storage", status: "OPERATIONAL" },
    { id: "FAC-INDIA-DEL-HUB-01", name: "Delhi Transport Hub", type: "TRANSPORT_HUB", country: "India", role: "Cross-Border Logistical Clearance", status: "OPERATIONAL" },
    { id: "FAC-NEPAL-KTM-HUB-01", name: "Kathmandu Distribution DC", type: "DISTRIBUTION_CENTER", country: "Nepal", role: "End-Point Regional Patient Delivery", status: "EXPOSED_TO_FLOODING" },
    { id: "FAC-SG-HUB-01", name: "Singapore Port DCs", type: "PORT_HUB", country: "Singapore", role: "Sourcing Alternative Cold-Chain Supplies", status: "CONGESTED" }
  ];

  const filteredFacilities = facilities.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'OPERATIONAL': return 'var(--severity-low)';
      case 'EXPOSED_TO_FLOODING': return 'var(--severity-critical)';
      case 'CONGESTED': return 'var(--severity-medium)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
            Supply Chain Infrastructure
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Map and manage critical global facilities, warehouses, hubs, and inventory nodes.
          </p>
        </div>
      </div>

      {/* Facility Search */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search facilities by name, code, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 40px',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              fontSize: '0.9rem',
              backgroundColor: '#f8fafc',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Facilities Cards Grid */}
      <div className="grid grid-cols-2" style={{ gap: '20px' }}>
        {filteredFacilities.map(f => (
          <div key={f.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{f.id}</span>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '1.1rem', color: '#0f172a' }}>{f.name}</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700 }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: getStatusColor(f.status) 
                }}></span>
                <span style={{ color: getStatusColor(f.status) }}>{f.status.replace(/_/g, ' ')}</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                <Compass size={16} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-secondary)' }}>Type:</span>
                <strong style={{ color: 'var(--text-primary)', marginLeft: 'auto' }}>{f.type.replace(/_/g, ' ')}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                <MapPin size={16} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-secondary)' }}>Region:</span>
                <strong style={{ color: 'var(--text-primary)', marginLeft: 'auto' }}>{f.country}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                <Package size={16} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-secondary)' }}>Role:</span>
                <strong style={{ color: 'var(--text-primary)', marginLeft: 'auto', textAlign: 'right', maxWidth: '200px' }}>{f.role}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupplyChain;
