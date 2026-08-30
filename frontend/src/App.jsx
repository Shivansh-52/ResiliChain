import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SidebarLayout from './components/SidebarLayout';
import Dashboard from './pages/Dashboard';
import ResiliChainCommandCenter from './pages/ResiliChainCommandCenter';
import DisruptionDetail from './pages/DisruptionDetail';
import Disruptions from './pages/Disruptions';
import Shipments from './pages/Shipments';
import SupplyChain from './pages/SupplyChain';
import Recovery from './pages/Recovery';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Simulator from './pages/Simulator';
import Integrations from './pages/Integrations';

function App() {
  return (
    <Router>
      <SidebarLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/command-center" element={<ResiliChainCommandCenter />} />
          <Route path="/disruptions" element={<Disruptions />} />
          <Route path="/disruption/:id" element={<DisruptionDetail />} />
          <Route path="/shipments" element={<Shipments />} />
          <Route path="/supply-chain" element={<SupplyChain />} />
          <Route path="/recovery" element={<Recovery />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/integrations" element={<Integrations />} />
        </Routes>
      </SidebarLayout>
    </Router>
  );
}

export default App;

