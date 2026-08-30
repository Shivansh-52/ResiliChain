import React, { useState } from 'react';
import { Settings as SettingsIcon, Shield, Sliders, BellRing, Save } from 'lucide-react';

const Settings = () => {
  const [pipelineMode, setPipelineMode] = useState('SIMULATED');
  const [autoApproval, setAutoApproval] = useState(false);
  const [alertNotify, setAlertNotify] = useState(true);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
            System Settings
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Configure global agent rules, pipeline thresholds, thresholds, and notifications.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Settings Box 1 */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <Sliders size={20} color="var(--accent-blue)" />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Orchestration Pipeline Config</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>Data Execution Mode</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select default pipeline mode for newly ingested signals.</span>
              </div>
              <select 
                value={pipelineMode} 
                onChange={(e) => setPipelineMode(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)', outline: 'none' }}
              >
                <option value="SIMULATED">Simulated Mode</option>
                <option value="LIVE">Live Mode</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>Auto-Approve Recommendations</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Skip human decision step if Guardian validation passes.</span>
              </div>
              <input 
                type="checkbox" 
                checked={autoApproval}
                onChange={(e) => setAutoApproval(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>

        {/* Settings Box 2 */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <BellRing size={20} color="var(--accent-blue)" />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Alert Notifications</h3>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Enable Disruption Alerts</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Send dashboard alerts when new signals are sensed.</span>
            </div>
            <input 
              type="checkbox" 
              checked={alertNotify}
              onChange={(e) => setAlertNotify(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* Save Button */}
        <div>
          <button 
            onClick={() => alert("Settings saved successfully!")}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '8px',
              backgroundColor: 'var(--accent-blue)',
              color: 'white',
              fontWeight: 700,
              fontSize: '0.9rem',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37,99,235,0.2)'
            }}
          >
            <Save size={18} /> Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
