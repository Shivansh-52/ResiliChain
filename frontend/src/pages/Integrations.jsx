import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const API_BASE = 'http://localhost:3000/api';

const Integrations = () => {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const res = await axios.get(`${API_BASE}/integrations/status`);
        setStatuses(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStatuses();
  }, []);

  if (loading) return <div>Loading integrations...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Source Integrations</h2>
      
      <div className="grid grid-cols-2">
        {statuses.map(integration => (
          <div key={integration.name} className="glass-panel flex justify-between items-center">
            <div>
              <h3>{integration.name}</h3>
              <div className="text-secondary text-sm">{integration.type} SOURCE</div>
            </div>
            <div className="flex items-center gap-sm">
              {integration.status === 'CONNECTED' && (
                <>
                  <CheckCircle size={18} color="#34d399" />
                  <span style={{ color: '#34d399', fontSize: '0.875rem' }}>Connected</span>
                </>
              )}
              {integration.status === 'NOT_CONFIGURED' && (
                <>
                  <AlertCircle size={18} color="#fbbf24" />
                  <span style={{ color: '#fbbf24', fontSize: '0.875rem' }}>Not Configured</span>
                </>
              )}
              {integration.status === 'ERROR' && (
                <>
                  <XCircle size={18} color="#ef4444" />
                  <span style={{ color: '#ef4444', fontSize: '0.875rem' }}>Error</span>
                </>
              )}
            </div>
          </div>
        ))}

        <div className="glass-panel flex justify-between items-center" style={{ opacity: 0.5 }}>
           <div>
              <h3>Future Port API</h3>
              <div className="text-secondary text-sm">LOGISTICS SOURCE</div>
            </div>
            <div className="flex items-center gap-sm">
               <AlertCircle size={18} color="#6b6d76" />
               <span style={{ color: '#6b6d76', fontSize: '0.875rem' }}>Coming Soon</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
