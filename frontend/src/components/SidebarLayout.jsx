import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, Truck, Package, ShieldCheck, BarChart2, Settings, Hexagon, Play } from 'lucide-react';

const SidebarLayout = ({ children }) => {
  return (
    <div className="flex" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside 
        style={{
          width: '260px',
          minWidth: '260px',
          backgroundColor: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 16px',
          boxShadow: '4px 0 24px rgba(0,0,0,0.02)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', padding: '0 8px' }}>
          <div style={{ 
            backgroundColor: 'var(--accent-blue)', 
            color: 'white', 
            padding: '6px', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Hexagon size={24} fill="currentColor" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent-blue)', letterSpacing: '0.05em', lineHeight: 1.2 }}>RESILICHAIN</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 500 }}>AI-Powered Disruption-to-Recovery</div>
          </div>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          <NavLink 
            to="/command-center" 
            style={({ isActive }) => ({
              color: 'white',
              backgroundColor: isActive ? '#1d4ed8' : 'var(--accent-blue)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              fontWeight: 700,
              transition: 'all 0.2s ease',
              textDecoration: 'none',
              marginBottom: '12px',
              boxShadow: '0 4px 12px rgba(37,99,235,0.15)'
            })}
          >
            <Play size={18} fill="white" />
            <span style={{ fontSize: '0.95rem' }}>Command Center</span>
          </NavLink>
          
          <SidebarItem to="/" icon={<LayoutDashboard size={20} />} label="Overview" exact />
          <SidebarItem to="/disruptions" icon={<AlertTriangle size={20} />} label="Disruptions" />
          <SidebarItem to="/shipments" icon={<Truck size={20} />} label="Shipments" />
          <SidebarItem to="/supply-chain" icon={<Package size={20} />} label="Supply Chain" />
          <SidebarItem to="/recovery" icon={<ShieldCheck size={20} />} label="Recovery" />
          <SidebarItem to="/analytics" icon={<BarChart2 size={20} />} label="Analytics" />
          <div style={{ marginTop: '16px' }}></div>
          <SidebarItem to="/settings" icon={<Settings size={20} />} label="Settings" />
        </nav>
        
        <div style={{ 
          marginTop: 'auto', 
          border: '1px solid var(--glass-border)', 
          borderRadius: '8px', 
          padding: '16px',
          backgroundColor: '#f8fafc' 
        }}>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '4px' }}>SYSTEM STATUS</div>
          <div style={{ color: 'var(--severity-low)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '8px' }}>OPERATIONAL</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 500 }}>
            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--severity-low)', borderRadius: '50%' }}></div>
            All Systems Active
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ to, icon, label, exact }) => (
  <NavLink 
    to={to} 
    end={exact}
    style={({ isActive }) => ({
      color: isActive ? 'var(--accent-blue)' : 'var(--text-primary)',
      backgroundColor: isActive ? '#eff6ff' : 'transparent',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 16px',
      fontWeight: isActive ? 600 : 500,
      transition: 'all 0.2s ease',
      textDecoration: 'none'
    })}
  >
    {icon}
    <span style={{ fontSize: '0.95rem' }}>{label}</span>
  </NavLink>
);

export default SidebarLayout;

