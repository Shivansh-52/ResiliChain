import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PlayCircle, ShieldCheck, Clock, ExternalLink } from 'lucide-react';
import API_BASE from '../config';

const Recovery = () => {
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In actual app, we can fetch all runs
    axios.get(`${API_BASE}/pipeline/latest/context`)
      .then(res => {
        if (res.data.pipeline) {
          setPipelines([res.data.pipeline]);
        }
        setLoading(false);
      })
      .catch(() => {
        // Fallback mock history
        setPipelines([
          { pipeline_id: "PL-1788094275382", scenario: "NEPAL_FLOOD_CRITICAL_VACCINE", status: "COMPLETED", current_stage: "REPORT", created_at: new Date(Date.now() - 3600000).toISOString() },
          { pipeline_id: "PL-1788093128472", scenario: "NEPAL_FLOOD_CRITICAL_VACCINE", status: "HUMAN_REJECTED", current_stage: "HUMAN", created_at: new Date(Date.now() - 7200000).toISOString() }
        ]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
            Recovery & Execution Plans
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Track and audit continuous machine recommendations, agent validation, and executed outcomes.
          </p>
        </div>
      </div>

      {/* Active Pipeline Status */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Active Orchestration Cycles</h3>
        {loading ? (
          <div>Loading cycles...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {pipelines.map(p => (
              <div key={p.pipeline_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid var(--glass-border)', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{p.pipeline_id}</strong>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      backgroundColor: p.status === 'COMPLETED' ? '#dcfce7' : '#fee2e2', 
                      color: p.status === 'COMPLETED' ? '#15803d' : '#b91c1c', 
                      padding: '2px 8px', 
                      borderRadius: '4px' 
                    }}>
                      {p.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Scenario: <strong style={{ color: 'var(--text-primary)' }}>{p.scenario.replace(/_/g, ' ')}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', fontSize: '0.85rem' }}>
                  <div>
                    Stage: <strong style={{ color: 'var(--text-primary)' }}>{p.current_stage}</strong>
                  </div>
                  <a 
                    href="/command-center" 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: 'var(--accent-blue)',
                      fontWeight: 600,
                      textDecoration: 'none'
                    }}
                  >
                    Open Cycle <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Logs */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Historical Audit Log</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <AuditLogItem status="SUCCESS" time="Aug 30, 2026 12:44" message="Nepal Flood Critical Vaccine pipeline COMPLETED successfully. Alternative Delhi Air route executed." />
          <AuditLogItem status="REJECTED" time="Aug 30, 2026 11:15" message="Nepal Flood Critical Vaccine pipeline REJECTED by Human decision maker at PENDING_HUMAN_APPROVAL." />
          <AuditLogItem status="SUCCESS" time="Aug 29, 2026 18:20" message="Singapore Port Congestion pipeline COMPLETED. Supplier backup sourced." />
        </div>
      </div>
    </div>
  );
};

const AuditLogItem = ({ status, time, message }) => (
  <div style={{ display: 'flex', gap: '16px', padding: '12px 0', borderBottom: '1px solid var(--glass-border)' }}>
    <div style={{ 
      color: status === 'SUCCESS' ? 'var(--severity-low)' : 'var(--severity-critical)', 
      fontWeight: 700, 
      fontSize: '0.75rem',
      width: '80px',
      textTransform: 'uppercase'
    }}>
      {status}
    </div>
    <div style={{ flex: 1, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
      {message}
    </div>
    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
      {time}
    </div>
  </div>
);

export default Recovery;
