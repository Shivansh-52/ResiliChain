import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import ResiliChainCommandCenter from './pages/ResiliChainCommandCenter';
import DisruptionDetail from './pages/DisruptionDetail';
import Simulator from './pages/Simulator';
import Integrations from './pages/Integrations';

function App() {
  return (
    <Router>
      <div className="container animate-fade-in">
        <header className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
          <div>
            <h1 style={{ color: 'var(--accent-blue)' }}>RESILICHAIN</h1>
            <p className="text-secondary">AI-Powered Disruption-to-Recovery</p>
          </div>
          <div className="text-right">
            <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-blue)' }}>
              PHARMA PROTOTYPE
            </span>
          </div>
        </header>

        <nav className="nav">
          <NavLink to="/" className={({isActive}) => isActive ? 'active' : ''}>Command Center</NavLink>
          <NavLink to="/simulator" className={({isActive}) => isActive ? 'active' : ''}>Simulator</NavLink>
          <NavLink to="/integrations" className={({isActive}) => isActive ? 'active' : ''}>Integrations</NavLink>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<ResiliChainCommandCenter />} />
            <Route path="/disruption/:id" element={<DisruptionDetail />} />
            <Route path="/simulator" element={<Simulator />} />
            <Route path="/integrations" element={<Integrations />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
