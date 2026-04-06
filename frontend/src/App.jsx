import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Explorer from './pages/Explorer';
import Search from './pages/Search';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'explorer': return <Explorer />;
      case 'search': return <Search />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      {/* Main content with top padding for fixed navbar */}
      <main style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '88px 24px 48px',
      }}>
        {renderPage()}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '20px 24px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: 13,
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span>📮 PincodeIQ — India Postal Intelligence Platform</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="pulse-dot" />
            Backend connected · Express + MongoDB
          </span>
        </div>
      </footer>
    </div>
  );
}
