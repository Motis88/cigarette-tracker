import { useState } from 'react';
import { getDayKey, getTodayKey, formatDate, formatTime, groupByDay } from '../utils/dateUtils';

export default function History({ cigarettes, onLog, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [note, setNote] = useState('');
  const [customTime, setCustomTime] = useState('');

  const grouped = groupByDay(cigarettes);
  const sortedDays = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  const todayKey = getTodayKey();

  const handleSubmit = (e) => {
    e.preventDefault();
    const timestamp = customTime
      ? new Date(customTime).toISOString()
      : new Date().toISOString();
    onLog(note, timestamp);
    setNote('');
    setCustomTime('');
    setShowForm(false);
  };

  return (
    <div className="history">
      <div className="history-header">
        <h2>Cigarette Log</h2>
        <button className="btn-primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Add Entry'}
        </button>
      </div>

      {showForm && (
        <form className="log-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Note (optional)</label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="e.g. after lunch"
            />
          </div>
          <div className="form-group">
            <label>Time (optional, defaults to now)</label>
            <input
              type="datetime-local"
              value={customTime}
              onChange={e => setCustomTime(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary">Add</button>
        </form>
      )}

      {sortedDays.length === 0 && (
        <div className="empty-state">No cigarettes logged yet.</div>
      )}

      {sortedDays.map(day => (
        <div key={day} className="day-group">
          <div className="day-header">
            <span className="day-label">
              {day === todayKey ? 'Today' : formatDate(day + 'T12:00:00')}
            </span>
            <span className="day-count">{grouped[day].length} cigarettes</span>
          </div>
          <ul className="cig-list">
            {[...grouped[day]]
              .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
              .map(cig => (
                <li key={cig.id} className="cig-item">
                  <span className="cig-time">{formatTime(cig.timestamp)}</span>
                  {cig.note && <span className="cig-note">{cig.note}</span>}
                  <button
                    className="btn-delete"
                    onClick={() => onDelete(cig.id)}
                    title="Delete"
                  >
                    ×
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
