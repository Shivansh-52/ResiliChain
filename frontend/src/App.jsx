import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SidebarLayout from './components/SidebarLayout';
import Dashboard from './pages/Dashboard';
import ResiliChainCommandCenter from './pages/ResiliChainCommandCenter';
import DisruptionDetail from './pages/DisruptionDetail';
import Simulator from './pages/Simulator';
import Integrations from './pages/Integrations';

function App() {
  return (
    <Router>
      <SidebarLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/command-center" element={<ResiliChainCommandCenter />} />
          <Route path="/disruption/:id" element={<DisruptionDetail />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/integrations" element={<Integrations />} />
          {/* Placeholder routes to avoid 404s when clicking sidebar icons */}
          <Route path="/disruptions" element={<div className="animate-fade-in"><h2>Disruptions</h2><p className="text-secondary">Active disruption events.</p></div>} />
          <Route path="/shipments" element={<div className="animate-fade-in"><h2>Shipments</h2><p className="text-secondary">Active shipments and routes.</p></div>} />
          <Route path="/supply-chain" element={<div className="animate-fade-in"><h2>Supply Chain</h2><p className="text-secondary">Network topology and nodes.</p></div>} />
          <Route path="/recovery" element={<div className="animate-fade-in"><h2>Recovery</h2><p className="text-secondary">Active recovery plans and executions.</p></div>} />
          <Route path="/analytics" element={<div className="animate-fade-in"><h2>Analytics</h2><p className="text-secondary">Performance reports.</p></div>} />
          <Route path="/settings" element={<div className="animate-fade-in"><h2>Settings</h2><p className="text-secondary">Configuration.</p></div>} />
        </Routes>
      </SidebarLayout>
    </Router>
  );
}

export default App;
