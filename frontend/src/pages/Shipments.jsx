import React, { useState } from 'react';
import { Truck, Search, Filter, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const Shipments = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const shipments = [
    { id: "SH-9082", product: "Critical Vaccines (Batch V-101)", origin: "Hyderabad, IN", destination: "Kathmandu, NP", carrier: "DHL Global Forwarding", status: "AT_RISK", deviation: "+4 Hours", eta: "Aug 30, 22:30 IST" },
    { id: "SH-9011", product: "Active Pharmaceutical Ingredients (API)", origin: "Mumbai, IN", destination: "Delhi Hub, IN", carrier: "Blue Dart", status: "IN_TRANSIT", deviation: "On Time", eta: "Aug 31, 08:00 IST" },
    { id: "SH-8842", product: "Cold-Chain Vials (Empty)", origin: "Singapore, SG", destination: "Kathmandu, NP", carrier: "FedEx Express", status: "DELAYED", deviation: "+48 Hours", eta: "Sep 02, 14:00 IST" },
    { id: "SH-8812", product: "Insulin Batches", origin: "Delhi Hub, IN", destination: "Kathmandu, NP", carrier: "Air India Cargo", status: "DELIVERED", deviation: "On Time", eta: "Aug 29, 16:45 IST" }
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'DELIVERED': return { bg: '#e0f2fe', text: '#0369a1', icon: <CheckCircle size={14} color="#0369a1" /> };
      case 'AT_RISK': return { bg: '#fee2e2', text: '#ef4444', icon: <AlertTriangle size={14} color="#ef4444" /> };
      case 'DELAYED': return { bg: '#ffedd5', text: '#f97316', icon: <Clock size={14} color="#f97316" /> };
      default: return { bg: '#f0fdf4', text: '#22c55e', icon: <Truck size={14} color="#22c55e" /> };
    }
  };

  const filteredShipments = shipments.filter(s => {
    const matchesSearch = s.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.destination.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
            Active Shipment Tracker
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Monitor cold-chain parameters, transit deviation, and exposure risk metrics.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search by Shipment ID, product, or destination..."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} color="var(--text-secondary)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Status:</span>
          {['ALL', 'IN_TRANSIT', 'AT_RISK', 'DELAYED', 'DELIVERED'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid var(--glass-border)',
                backgroundColor: statusFilter === st ? 'var(--accent-blue)' : 'white',
                color: statusFilter === st ? 'white' : 'var(--text-primary)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Shipments Table */}
      <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', backgroundColor: '#f8fafc' }}>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Shipment ID</th>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Product</th>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Route</th>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Carrier</th>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Deviation</th>
              <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>ETA</th>
            </tr>
          </thead>
          <tbody>
            {filteredShipments.map(s => {
              const statusStyle = getStatusStyle(s.status);
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'all 0.2s' }} className="hover-tr">
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{s.id}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>{s.product}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {s.origin} → {s.destination}
                  </td>
                  <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{s.carrier}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      backgroundColor: statusStyle.bg, 
                      color: statusStyle.text, 
                      padding: '4px 10px', 
                      borderRadius: '6px' 
                    }}>
                      {statusStyle.icon}
                      {s.status.replace('_', ' ')}
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px', fontSize: '0.85rem', fontWeight: 700, color: s.deviation !== 'On Time' ? 'var(--severity-critical)' : 'var(--severity-low)' }}>
                    {s.deviation}
                  </td>
                  <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500 }}>{s.eta}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Shipments;
