import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from 'recharts';
import { BarChart3, TrendingUp, ShieldAlert, Award } from 'lucide-react';

const Analytics = () => {
  const complianceHistory = [
    { month: 'Jan', score: 88, risk: 12 },
    { month: 'Feb', score: 92, risk: 8 },
    { month: 'Mar', score: 90, risk: 10 },
    { month: 'Apr', score: 95, risk: 5 },
    { month: 'May', score: 94, risk: 6 },
    { month: 'Jun', score: 98, risk: 2 }
  ];

  const recoveryCosts = [
    { category: 'Air Freight', budgeted: 150000, actual: 185000 },
    { category: 'Inventory Holding', budgeted: 65000, actual: 60000 },
    { category: 'Production Resched', budgeted: 90000, actual: 110000 },
    { category: 'Tariff Penalty', budgeted: 20000, actual: 15000 }
  ];

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
            System Analytics & Metrics
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Comprehensive reporting on logistics performance, compliance, and cost variance.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3" style={{ gap: '20px', marginBottom: '24px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#eff6ff' }}>
            <TrendingUp size={24} color="var(--accent-blue)" />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Logistical Efficiency</div>
            <strong style={{ fontSize: '1.4rem', color: '#0f172a' }}>94.2%</strong>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#dcfce7' }}>
            <Award size={24} color="var(--severity-low)" />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Compliance Score</div>
            <strong style={{ fontSize: '1.4rem', color: '#0f172a' }}>98.5%</strong>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#fee2e2' }}>
            <ShieldAlert size={24} color="var(--severity-critical)" />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Mean Recovery Time</div>
            <strong style={{ fontSize: '1.4rem', color: '#0f172a' }}>4.2 Hours</strong>
          </div>
        </div>
      </div>

      {/* Charts Layout */}
      <div className="grid grid-cols-2" style={{ gap: '24px' }}>
        {/* Compliance History Chart */}
        <div className="glass-panel" style={{ padding: '20px', height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem' }}>Historical Compliance & Risk Scores</h3>
          <div style={{ flex: 1, marginLeft: '-20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={complianceHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="var(--severity-low)" fill="#dcfce7" strokeWidth={2} />
                <Area type="monotone" dataKey="risk" stroke="var(--severity-critical)" fill="#fee2e2" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost Budget vs Actual Chart */}
        <div className="glass-panel" style={{ padding: '20px', height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem' }}>Recovery cost: Budget vs Actual</h3>
          <div style={{ flex: 1, marginLeft: '-20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recoveryCosts}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="category" tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="budgeted" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Budgeted" />
                <Bar dataKey="actual" fill="var(--accent-blue)" radius={[4, 4, 0, 0]} name="Actual" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
