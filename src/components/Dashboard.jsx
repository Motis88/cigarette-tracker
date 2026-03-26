import { useState } from 'react';
import { getTodayKey, getYesterdayKey, getDayKey, formatTime, calcSmartCostPerCig } from '../utils/dateUtils';

export default function Dashboard({ cigarettes, purchases, onLog }) {
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);

  const todayKey = getTodayKey();
  const yesterdayKey = getYesterdayKey();

  const todayCigs = cigarettes.filter(c => getDayKey(c.timestamp) === todayKey);
  const todayCount = todayCigs.length;
  const yesterdayCount = cigarettes.filter(c => getDayKey(c.timestamp) === yesterdayKey).length;

  const lastCigarette = cigarettes[0];

  // Smart cost: actual spend in last 30 days ÷ actual cigarettes smoked in last 30 days
  const costPerCig = calcSmartCostPerCig(purchases, cigarettes);

  const currentMonth = new Date().toLocaleDateString('sv-SE').slice(0, 7);
  const monthSpend = purchases
    .filter(p => p.date.startsWith(currentMonth))
    .reduce((sum, p) => sum + parseFloat(p.price) * parseInt(p.quantity), 0);

  const todayCost = todayCount * costPerCig;

  const timeSinceLast = lastCigarette
    ? (() => {
        const diff = Date.now() - new Date(lastCigarette.timestamp).getTime();
        const minutes = Math.floor(diff / 60000);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ${minutes % 60}m ago`;
        return `${Math.floor(hours / 24)}d ago`;
      })()
    : '—';

  const diff = todayCount - yesterdayCount;
  const diffStr = diff > 0 ? `+${diff}` : `${diff}`;
  const diffClass = diff > 0 ? 'worse' : diff < 0 ? 'better' : 'same';

  const handleLog = () => {
    onLog(note);
    setNote('');
    setShowNote(false);
  };

  return (
    <div className="dashboard">
      <div className="big-counter">
        <div className="counter-number">{todayCount}</div>
        <div className="counter-label">cigarettes today</div>
        {yesterdayCount > 0 && (
          <div className={`counter-diff ${diffClass}`}>
            {diffStr} vs yesterday ({yesterdayCount})
          </div>
        )}
      </div>

      {showNote ? (
        <div className="note-row">
          <input
            autoFocus
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLog()}
            placeholder="Add a note (optional)…"
            className="note-input"
          />
          <button className="smoke-btn-small" onClick={handleLog}>Log</button>
          <button className="btn-cancel" onClick={() => { setShowNote(false); setNote(''); }}>✕</button>
        </div>
      ) : (
        <button className="smoke-btn" onClick={() => onLog()}>
          🚬 Log Cigarette
        </button>
      )}

      {!showNote && (
        <button className="btn-note-toggle" onClick={() => setShowNote(true)}>
          + Add with note
        </button>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{timeSinceLast}</div>
          <div className="stat-label">Last cigarette</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {costPerCig > 0 ? `₪${todayCost.toFixed(2)}` : '—'}
          </div>
          <div className="stat-label">Spent today</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₪{monthSpend.toFixed(2)}</div>
          <div className="stat-label">This month</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {costPerCig > 0 ? `₪${costPerCig.toFixed(2)}` : '—'}
          </div>
          <div className="stat-label">Per cigarette</div>
        </div>
      </div>

      {todayCigs.length > 0 && (
        <div className="today-list">
          <div className="today-list-title">Today's log</div>
          {todayCigs
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5)
            .map(c => (
              <div key={c.id} className="today-item">
                <span className="cig-time">{formatTime(c.timestamp)}</span>
                {c.note && <span className="cig-note">{c.note}</span>}
              </div>
            ))}
          {todayCigs.length > 5 && (
            <div className="today-more">+{todayCigs.length - 5} more — see History</div>
          )}
        </div>
      )}
    </div>
  );
}
