import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AlertTriangle, Filter, Search, ArrowRight, Eye, ShieldAlert } from 'lucide-react';
import API_BASE from '../config';

const Disruptions = () => {
  const [disruptions, setDisruptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  useEffect(() => {
    axios.get(`${API_BASE}/disruptions`)
      .then(res => {
        setDisruptions(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch disruptions, fallback to demo data", err);
        // Fallback demo data
        setDisruptions([
          {
            event_id: "DIS-2026-3276",
            title: "Nepal Monsoon Flooding (Kathmandu Valley)",
            event_type: "WEATHER_WEATHER_FLOOD",
            severity: "CRITICAL",
            status: "ACTIVE",
            detected_at: new Date().toISOString(),
            location: { city: "Kathmandu", country: "Nepal" },
            description: "Severe flash floods in the Kathmandu Valley impacting logistical distribution hubs and cold-chain vaccine routes.",
            business_impact: { total_value_at_risk_usd: 1250000, shipments_delayed: 3 }
          },
          {
            event_id: "DIS-2026-0082",
            title: "Port of Singapore Congestion Delay",
            event_type: "LOGISTICS_PORT_CONGESTION",
            severity: "HIGH",
            status: "ACTIVE",
            detected_at: new Date(Date.now() - 86400000).toISOString(),
            location: { city: "Singapore", country: "Singapore" },
            description: "High vessel density causing delays of 48-72 hours in transshipment releases.",
            business_impact: { total_value_at_risk_usd: 480000, shipments_delayed: 8 }
          },
          {
            event_id: "DIS-2026-0041",
            title: "EU Customs Tariff Policy Adjustment",
            event_type: "POLICY_TARIFF_UPDATE",
            severity: "MEDIUM",
            status: "DEVELOPING",
            detected_at: new Date(Date.now() - 172800000).toISOString(),
            location: { region: "Western Europe", country: "EU" },
            description: "New trade regulations increasing processing time for incoming raw API materials.",
            business_impact: { total_value_at_risk_usd: 150000, shipments_delayed: 0 }
          }
        ]);
        setLoading(false);
      });
  }, []);

  const filteredDisruptions = disruptions.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.event_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.location?.country?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || d.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'CRITICAL': return { bg: '#fee2e2', text: '#ef4444', border: '#fca5a5' };
      case 'HIGH': return { bg: '#ffedd5', text: '#f97316', border: '#fed7aa' };
      case 'MEDIUM': return { bg: '#fef9c3', text: '#ca8a04', border: '#fef08a' };
      default: return { bg: '#f0fdf4', text: '#22c55e', border: '#bbf7d0' };
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
            Active Disruption Events
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Real-time sensing and exposure analysis of global supply chain disruptions.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search by ID, title, or country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 40px',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              fontSize: '0.9rem',
              backgroundColor: '#f8fafc',
              outline: 'none',
              transition: 'all 0.2s'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} color="var(--text-secondary)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Severity:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid var(--glass-border)',
                backgroundColor: severityFilter === sev ? 'var(--accent-blue)' : 'white',
                color: severityFilter === sev ? 'white' : 'var(--text-primary)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Disruptions */}
      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading disruptions...</div>
      ) : filteredDisruptions.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <ShieldAlert size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3>No disruptions found matching the criteria</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredDisruptions.map(d => {
            const sevColor = getSeverityColor(d.severity);
            return (
              <div 
                key={d.event_id} 
                className="glass-panel hover-card" 
                style={{ 
                  padding: '20px', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  borderLeft: `5px solid ${sevColor.text}` 
                }}
              >
                <div style={{ flex: 1, paddingRight: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{d.event_id}</span>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      backgroundColor: sevColor.bg, 
                      color: sevColor.text, 
                      border: `1px solid ${sevColor.border}`,
                      padding: '2px 8px', 
                      borderRadius: '4px' 
                    }}>
                      {d.severity}
                    </span>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      backgroundColor: '#f1f5f9', 
                      color: '#475569', 
                      padding: '2px 8px', 
                      borderRadius: '4px' 
                    }}>
                      {d.status}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#0f172a' }}>{d.title}</h3>
                  <p style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                    {d.description}
                  </p>
                  <div style={{ display: 'flex', gap: '24px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <div>Location: <strong style={{ color: 'var(--text-primary)' }}>{d.location?.city ? `${d.location.city}, ` : ''}{d.location?.country || 'Global'}</strong></div>
                    <div>Value at Risk: <strong style={{ color: 'var(--text-primary)' }}>${d.business_impact?.total_value_at_risk_usd?.toLocaleString() || 0}</strong></div>
                    <div>Impacted Shipments: <strong style={{ color: 'var(--text-primary)' }}>{d.business_impact?.shipments_delayed || 0}</strong></div>
                  </div>
                </div>

                <div>
                  <Link 
                    to={`/disruption/${d.event_id}`} 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      borderRadius: '6px',
                      backgroundColor: '#f1f5f9',
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      textDecoration: 'none',
                      transition: 'all 0.2s'
                    }}
                    className="hover-btn"
                  >
                    View Details <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Disruptions;
