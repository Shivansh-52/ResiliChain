import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Activity, AlertTriangle, ShieldAlert, Wifi, Globe, MapPin, CheckCircle, XCircle } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';
import ModeBadge from '../components/ModeBadge';
import NetworkMap from '../components/NetworkMap';
import { formatDistanceToNow } from 'date-fns';

const API_BASE = 'http://localhost:3000/api';

const Dashboard = () => {
  const [events, setEvents] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);

  const fetchData = async () => {
    try {
      const [eventsRes, facilitiesRes, integrationsRes] = await Promise.all([
        axios.get(`${API_BASE}/disruptions`),
        axios.get(`${API_BASE}/facilities`),
        axios.get(`${API_BASE}/integrations/status`)
      ]);
      setEvents(eventsRes.data);
      setFacilities(facilitiesRes.data);
      setIntegrations(integrationsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const triggerPoll = async () => {
    setPolling(true);
    try {
      await axios.post(`${API_BASE}/integrations/poll`);
      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setPolling(false);
    }
  };

  const activeCount = events.filter(e => e.status === 'DEVELOPING' || e.status === 'ACTIVE').length;
  const criticalCount = events.filter(e => e.severity === 'CRITICAL').length;
  const exposedCount = events.reduce((acc, event) => acc + (event.affected_facilities?.length || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>Global Network Dashboard</h2>
          <p className="text-sm text-secondary font-bold">SYNTHETIC PHARMACEUTICAL SUPPLY-CHAIN NETWORK</p>
          <p className="text-xs text-muted">Enterprise relationships are synthetic; geographic locations represent real-world places.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-2">
            <button className="btn btn-primary flex items-center gap-sm bg-orange-600 hover:bg-orange-700" onClick={async () => {
              setPolling(true);
              try { await axios.post(`${API_BASE}/simulator/nepal-flood`); await fetchData(); } catch(e){} finally { setPolling(false); }
            }} disabled={polling}>
              Run Nepal Flood Demo
            </button>
            <button className="btn btn-primary flex items-center gap-sm" onClick={triggerPoll} disabled={polling}>
              <Wifi size={16} /> {polling ? 'Polling...' : 'Poll Live Sources'}
            </button>
          </div>
          <div className="flex gap-2 text-xs">
            {integrations.map(int => (
              <span key={int.name} className={`flex items-center gap-1 ${int.status === 'CONNECTED' ? 'text-green-500' : 'text-gray-400'}`}>
                {int.status === 'CONNECTED' ? <CheckCircle size={12}/> : <XCircle size={12}/>} {int.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel flex items-center gap-md">
          <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%', color: 'var(--accent-blue)' }}>
            <Globe size={24} />
          </div>
          <div>
            <div className="text-secondary text-sm">Total Facilities</div>
            <h3>{facilities.length}</h3>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-md">
          <div style={{ padding: '1rem', background: 'rgba(249, 115, 22, 0.1)', borderRadius: '50%', color: 'var(--severity-high)' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="text-secondary text-sm">Active Disruptions</div>
            <h3>{activeCount}</h3>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-md">
          <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '50%', color: 'var(--severity-critical)' }}>
            <MapPin size={24} />
          </div>
          <div>
            <div className="text-secondary text-sm">Potential Exposures</div>
            <h3>{exposedCount}</h3>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-md">
          <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '50%', color: 'var(--accent-purple)' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <div className="text-secondary text-sm">Total Suppliers</div>
            <h3>{facilities.filter(f => f.type.includes('SUPPLIER') || f.type === 'CONTRACT_MANUFACTURER').length}</h3>
          </div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Disruption Feed</h3>
      <div className="grid">
        {loading && events.length === 0 ? (
          <div className="text-secondary">Loading disruptions...</div>
        ) : events.length === 0 ? (
          <div className="glass-panel text-center text-secondary">
            No disruption events detected.
          </div>
        ) : (
          events.map(event => (
            <Link to={`/disruption/${event.event_id}`} key={event.event_id} style={{ textDecoration: 'none' }}>
              <div className="glass-panel" style={{ cursor: 'pointer', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-2px)' } }}>
                <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                  <div className="flex gap-sm">
                    <SeverityBadge severity={event.severity} />
                    <ModeBadge mode={event.data_mode} />
                  </div>
                  <span className="text-xs text-muted">
                    {formatDistanceToNow(new Date(event.detected_at), { addSuffix: true })}
                  </span>
                </div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{event.title}</h3>
                <p className="text-secondary text-sm" style={{ marginBottom: '1rem' }}>
                  {event.location?.country || 'Unknown Location'} • {event.event_type}
                </p>
                
                {event.affected_facilities && event.affected_facilities.length > 0 && (
                  <div className="mt-2 p-2 bg-red-900/20 border border-red-500/30 rounded">
                    <div className="text-xs font-bold text-red-500 mb-1 flex items-center gap-1">
                      <AlertTriangle size={12}/> {event.affected_facilities.length} Facilities Potentially Exposed
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {event.affected_facilities.map(f => (
                        <span key={f.facility_id} className="text-xs px-2 py-1 bg-red-950 text-red-200 rounded">
                          {f.facility_name} ({f.distance_km}km)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between items-center mt-3">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Evidence: {event.evidence_level?.replace(/_/g, ' ') || 'UNKNOWN'}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--accent-purple)' }}>
                    {event.status}
                  </span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      <div style={{ marginTop: '3rem', marginBottom: '1rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Global Supply Chain Map</h3>
        <NetworkMap facilities={facilities} disruptions={events.filter(e => e.status === 'DEVELOPING' || e.status === 'ACTIVE')} />
      </div>
    </div>
  );
};

export default Dashboard;
