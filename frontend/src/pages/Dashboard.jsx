import React from 'react';
import { 
  AlertTriangle, Truck, DollarSign, ShieldCheck, 
  Bell, User, ChevronDown, Clock, Shield, Lock, CheckCircle2, MoreHorizontal
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const UnifiedDashboard = () => {
  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>
          UNIFIED RESILIENCE DASHBOARD
        </h1>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Time Range:</span>
            <div style={{ 
              display: 'flex', alignItems: 'center', gap: '8px', 
              padding: '6px 12px', border: '1px solid var(--glass-border)', 
              borderRadius: '6px', backgroundColor: 'white', cursor: 'pointer',
              fontSize: '0.85rem', fontWeight: 500
            }}>
              Last 7 Days <ChevronDown size={14} />
            </div>
          </div>
          
          <div style={{ position: 'relative', cursor: 'pointer' }}>
            <Bell size={20} color="var(--text-secondary)" />
            <div style={{ 
              position: 'absolute', top: '-4px', right: '-4px', 
              backgroundColor: 'var(--severity-critical)', color: 'white', 
              fontSize: '0.6rem', fontWeight: 700, width: '14px', height: '14px', 
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' 
            }}>3</div>
          </div>
          
          <div style={{ 
            width: '32px', height: '32px', borderRadius: '50%', 
            backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer'
          }}>
            <User size={16} color="var(--text-secondary)" />
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-4 mb-xl" style={{ marginBottom: '24px' }}>
        <KpiCard 
          title="Active Disruptions" 
          value="23" 
          trend="- 15% vs yesterday" 
          trendColor="var(--severity-critical)"
          icon={<AlertTriangle size={24} color="var(--severity-critical)" />}
          iconBg="#fee2e2"
        />
        <KpiCard 
          title="At Risk Shipments" 
          value="128" 
          trend="+ 7% vs yesterday" 
          trendColor="var(--accent-blue)"
          icon={<Truck size={24} color="var(--accent-blue)" />}
          iconBg="#eff6ff"
        />
        <KpiCard 
          title="Potential Impact" 
          value="$2.45M" 
          trend="+ 12% vs yesterday" 
          trendColor="var(--accent-blue)"
          valueColor="var(--accent-blue)"
          icon={<DollarSign size={24} color="var(--accent-blue)" />}
          iconBg="#eff6ff"
        />
        <KpiCard 
          title="Recovery Actions" 
          value="37" 
          trend="In Progress" 
          trendColor="var(--text-secondary)"
          valueColor="var(--severity-low)"
          icon={<ShieldCheck size={24} color="var(--severity-low)" />}
          iconBg="#dcfce7"
          isNeutral={true}
        />
      </div>

      {/* Charts 2x2 Grid */}
      <div className="grid grid-cols-2" style={{ gap: '24px', marginBottom: '24px' }}>
        
        {/* Risk Heatmap (Simulated via styled map placeholder for exact matching) */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '320px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1rem' }}>Risk Heatmap</h3>
            <MoreHorizontal size={18} color="var(--text-muted)" />
          </div>
          <div style={{ flex: 1, position: 'relative', backgroundImage: 'url(https://raw.githubusercontent.com/d3/d3-geo/master/img/equirectangular.png)', backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.8, borderRadius: '8px', overflow: 'hidden' }}>
             {/* Overlay to make it look like the specific map in image */}
             <div style={{ position: 'absolute', inset: 0, backgroundColor: '#f8fafc', opacity: 0.7 }}></div>
             
             {/* Simulated heat spots */}
             <div style={{ position: 'absolute', top: '40%', left: '20%', width: '30px', height: '30px', background: 'radial-gradient(circle, rgba(239,68,68,0.8) 0%, rgba(239,68,68,0) 70%)' }}></div>
             <div style={{ position: 'absolute', top: '30%', left: '45%', width: '40px', height: '40px', background: 'radial-gradient(circle, rgba(245,158,11,0.8) 0%, rgba(245,158,11,0) 70%)' }}></div>
             <div style={{ position: 'absolute', top: '35%', left: '75%', width: '60px', height: '60px', background: 'radial-gradient(circle, rgba(239,68,68,0.9) 0%, rgba(245,158,11,0) 70%)' }}></div>
             <div style={{ position: 'absolute', top: '65%', left: '30%', width: '25px', height: '25px', background: 'radial-gradient(circle, rgba(245,158,11,0.8) 0%, rgba(245,158,11,0) 70%)' }}></div>
             
             {/* Map Legend */}
             <div style={{ position: 'absolute', bottom: '16px', left: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', fontWeight: 500, backgroundColor: 'rgba(255,255,255,0.9)', padding: '8px 12px', borderRadius: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--severity-critical)' }}></div> High</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--severity-medium)' }}></div> Medium</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--severity-low)' }}></div> Low</div>
             </div>
          </div>
        </div>

        {/* Disruption Trend */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '320px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1rem' }}>Disruption Trend</h3>
            <MoreHorizontal size={18} color="var(--text-muted)" />
          </div>
          <div style={{ flex: 1, marginLeft: '-16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dx={-10} domain={[0, 80]} />
                <RechartsTooltip cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="value" stroke="var(--accent-blue)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: 'white', stroke: 'var(--accent-blue)' }} activeDot={{ r: 6, strokeWidth: 0, fill: 'var(--accent-blue)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Disruption Types */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '280px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1rem' }}>Top Disruption Types</h3>
            <MoreHorizontal size={18} color="var(--text-muted)" />
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '200px', height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeData} innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" stroke="none">
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '16px' }}>
              {typeData.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }}></div>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.name}</span>
                  </div>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recovery Status */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '280px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1rem' }}>Recovery Status</h3>
            <MoreHorizontal size={18} color="var(--text-muted)" />
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '200px', height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={recoveryData} innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" stroke="none">
                    {recoveryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '16px' }}>
              {recoveryData.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }}></div>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.name}</span>
                  </div>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px', marginTop: '32px', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <ShieldCheck size={16} />
            Data Provenance: <span style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>Synthetic Enterprise Data</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <Clock size={16} />
            Last Updated: <span style={{ color: 'var(--accent-blue)', fontWeight: 500 }}>30 Aug 2026 10:24 AM IST</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Lock size={14} /> Secure</div>
          <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#cbd5e1' }}></div>
          <div>Compliant</div>
          <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#cbd5e1' }}></div>
          <div>Trusted</div>
        </div>
      </div>

    </div>
  );
};

// Sub-components & Data

const KpiCard = ({ title, value, trend, icon, iconBg, trendColor, valueColor, isNeutral }) => (
  <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
    <div>
      <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
        {title}
      </div>
      <div style={{ fontSize: '2.25rem', fontWeight: 700, color: valueColor || 'var(--text-primary)', lineHeight: 1, marginBottom: '16px' }}>
        {value}
      </div>
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: trendColor, display: 'flex', alignItems: 'center', gap: '4px' }}>
        {trend.includes('-') ? (
          <span style={{ fontSize: '1.2rem', lineHeight: 0.8 }}>↓</span>
        ) : trend.includes('+') ? (
          <span style={{ fontSize: '1.2rem', lineHeight: 0.8 }}>↑</span>
        ) : null}
        {trend.replace(/[↓↑]/, '').trim()}
      </div>
    </div>
    <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </div>
  </div>
);

const trendData = [
  { name: 'May 10', value: 25 },
  { name: 'May 11', value: 31 },
  { name: 'May 12', value: 46 },
  { name: 'May 13', value: 44 },
  { name: 'May 14', value: 64 },
  { name: 'May 15', value: 51 },
  { name: 'May 16', value: 69 },
  { name: 'May 17', value: 54 },
  { name: 'May 18', value: 45 },
  { name: 'May 19', value: 53 },
];

const typeData = [
  { name: 'Weather', value: 38, color: 'var(--accent-blue)' },
  { name: 'Port Closure', value: 24, color: 'var(--severity-critical)' },
  { name: 'Supplier Delay', value: 20, color: 'var(--severity-medium)' },
  { name: 'Geopolitical', value: 12, color: '#14b8a6' },
  { name: 'Other', value: 6, color: '#8b5cf6' },
];

const recoveryData = [
  { name: 'Completed', value: 45, color: 'var(--severity-low)' },
  { name: 'In Progress', value: 32, color: 'var(--accent-blue)' },
  { name: 'Planned', value: 15, color: 'var(--severity-medium)' },
  { name: 'Pending', value: 8, color: 'var(--severity-critical)' },
];

export default UnifiedDashboard;
