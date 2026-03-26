import { useState } from 'react';
import Dashboard from './components/Dashboard';
import History from './components/History';
import Purchases from './components/Purchases';
import Statistics from './components/Statistics';
import { useLocalStorage } from './hooks/useLocalStorage';

const TABS = [
  { id: 'dashboard', label: '🏠', text: 'Dashboard' },
  { id: 'history',   label: '📋', text: 'History' },
  { id: 'purchases', label: '🛒', text: 'Purchases' },
  { id: 'statistics',label: '📊', text: 'Statistics' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [cigarettes, setCigarettes] = useLocalStorage('cig-tracker-cigarettes', []);
  const [purchases, setPurchases]   = useLocalStorage('cig-tracker-purchases', []);

  const logCigarette = (note = '', timestamp = new Date().toISOString()) => {
    setCigarettes(prev => [{ id: Date.now(), timestamp, note }, ...prev]);
  };

  const deleteCigarette = (id) => {
    setCigarettes(prev => prev.filter(c => c.id !== id));
  };

  const addPurchase = (purchase) => {
    setPurchases(prev => [{ ...purchase, id: Date.now() }, ...prev]);
  };

  const deletePurchase = (id) => {
    setPurchases(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚬 Cigarette Tracker</h1>
      </header>

      <nav className="tab-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.label}</span>
            <span className="tab-text">{tab.text}</span>
          </button>
        ))}
      </nav>

      <main className="app-main">
        {activeTab === 'dashboard'  && <Dashboard  cigarettes={cigarettes} purchases={purchases} onLog={logCigarette} />}
        {activeTab === 'history'    && <History    cigarettes={cigarettes} onLog={logCigarette} onDelete={deleteCigarette} />}
        {activeTab === 'purchases'  && <Purchases  purchases={purchases}   onAdd={addPurchase}  onDelete={deletePurchase} />}
        {activeTab === 'statistics' && <Statistics cigarettes={cigarettes} purchases={purchases} />}
      </main>
    </div>
  );
}
