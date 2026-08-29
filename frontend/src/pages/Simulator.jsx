import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Play } from 'lucide-react';

const API_BASE = 'http://localhost:3000/api';

const Simulator = () => {
  const [types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [location, setLocation] = useState('Mumbai, India');
  const [severityHint, setSeverityHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/simulate/types`).then(res => {
      setTypes(res.data);
      if (res.data.length > 0) setSelectedType(res.data[0]);
    });
  }, []);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const payload = {
        type: selectedType,
        location: { country: 'India', city: location },
        severity_hint: severityHint
      };
      await axios.post(`${API_BASE}/simulate`, payload);
      setMessage({ type: 'success', text: `Simulated event for ${selectedType} generated successfully.` });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-xl">
      <div>
        <h2 style={{ marginBottom: '1rem' }}>Disruption Simulator</h2>
        <p className="text-secondary" style={{ marginBottom: '2rem' }}>
          Generate synthetic external signals to test the Disruption Agent's classification and severity logic.
          Events created here will be permanently marked with <span style={{color: '#8b5cf6'}}>SIMULATED</span> mode.
        </p>

        {message && (
          <div className="glass-panel" style={{ marginBottom: '1.5rem', borderColor: message.type === 'success' ? '#34d399' : '#ef4444' }}>
            <span style={{ color: message.type === 'success' ? '#34d399' : '#ef4444' }}>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSimulate} className="glass-panel flex-col gap-md flex">
          <div>
            <label className="text-sm text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Event Type</label>
            <select value={selectedType} onChange={e => setSelectedType(e.target.value)}>
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Location City</label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Mumbai" />
          </div>
          <div>
            <label className="text-sm text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Severity Hint (Optional)</label>
            <input type="text" value={severityHint} onChange={e => setSeverityHint(e.target.value)} placeholder="e.g. Critical pharmaceutical plant destroyed" />
          </div>
          
          <button type="submit" disabled={loading} className="btn btn-primary flex items-center justify-center gap-sm mt-md">
            <Play size={16} /> {loading ? 'Generating...' : 'Inject Simulated Signal'}
          </button>
        </form>
      </div>

      <div>
        <div className="glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Synthetic Enterprise Context</h3>
          <p className="text-secondary text-sm" style={{ marginBottom: '1rem' }}>
            ResiliChain operates on a synthetic pharmaceutical dataset. You can try simulating events affecting these entities:
          </p>
          <ul className="text-secondary text-sm" style={{ paddingLeft: '1.5rem', lineHeight: '1.8' }}>
            <li><strong>Suppliers:</strong> API Supplier A, Packaging Supplier A</li>
            <li><strong>Materials:</strong> API-001, EXC-001, PACK-001</li>
            <li><strong>Products:</strong> Critical-Medicine-001</li>
            <li><strong>Plants:</strong> Plant North, Plant West</li>
          </ul>
          <div className="mt-lg p-sm" style={{ borderLeft: '3px solid var(--accent-blue)', paddingLeft: '1rem' }}>
            <span className="text-xs text-muted">NOTICE</span>
            <p className="text-sm text-secondary" style={{ marginTop: '0.25rem' }}>
              Synthetic pharmaceutical enterprise data for prototype demonstration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulator;
