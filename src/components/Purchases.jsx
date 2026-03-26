import { useState } from 'react';
import { formatDate } from '../utils/dateUtils';

const defaultForm = {
  date: new Date().toLocaleDateString('sv-SE'),
  type: 'tobacco',       // 'tobacco' | 'pack'
  brand: '',
  quantity: '1',
  grams: '50',           // for tobacco
  price: '',
  cigarettesPerPack: '20', // for packs
};

function getPurchaseLabel(p) {
  if (p.type === 'tobacco') {
    return `${p.quantity} × ${p.grams}g`;
  }
  return `${p.quantity} pack${parseInt(p.quantity) !== 1 ? 's' : ''} · ${p.cigarettesPerPack} cigs/pack`;
}

export default function Purchases({ purchases, onAdd, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.price || !form.brand) return;
    onAdd(form);
    setForm({ ...defaultForm, date: new Date().toLocaleDateString('sv-SE') });
    setShowForm(false);
  };

  const totalSpent = purchases.reduce(
    (sum, p) => sum + parseFloat(p.price) * parseInt(p.quantity),
    0
  );

  const tobaccoTotal = purchases
    .filter(p => p.type === 'tobacco')
    .reduce((sum, p) => sum + parseInt(p.quantity) * parseFloat(p.grams || 0), 0);

  const sorted = [...purchases].sort((a, b) => b.date.localeCompare(a.date));
  const isTobacco = form.type === 'tobacco';

  return (
    <div className="purchases">
      <div className="history-header">
        <h2>Purchases</h2>
        <button className="btn-primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Add Purchase'}
        </button>
      </div>

      {showForm && (
        <form className="log-form" onSubmit={handleSubmit}>

          {/* Type toggle */}
          <div className="type-toggle">
            <button
              type="button"
              className={`type-btn ${isTobacco ? 'active' : ''}`}
              onClick={() => setForm(p => ({ ...p, type: 'tobacco' }))}
            >
              🌿 Tobacco
            </button>
            <button
              type="button"
              className={`type-btn ${!isTobacco ? 'active' : ''}`}
              onClick={() => setForm(p => ({ ...p, type: 'pack' }))}
            >
              🚬 Pack
            </button>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Brand</label>
              <input
                type="text"
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder={isTobacco ? 'e.g. Pueblo' : 'e.g. Marlboro'}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            {isTobacco ? (
              <div className="form-group">
                <label>Grams per pouch</label>
                <input
                  type="number"
                  name="grams"
                  value={form.grams}
                  onChange={handleChange}
                  min="1"
                  step="0.5"
                  placeholder="50"
                  required
                />
              </div>
            ) : (
              <div className="form-group">
                <label>Cigs/pack</label>
                <input
                  type="number"
                  name="cigarettesPerPack"
                  value={form.cigarettesPerPack}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Price {isTobacco ? '/pouch' : '/pack'} (₪)</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary">Add Purchase</button>
        </form>
      )}

      {purchases.length > 0 && (
        <div className="total-bar">
          Total spent: <strong>₪{totalSpent.toFixed(2)}</strong>
          {tobaccoTotal > 0 && <> · <span className="tobacco-total">{tobaccoTotal}g tobacco</span></>}
        </div>
      )}

      {purchases.length === 0 && !showForm && (
        <div className="empty-state">No purchases logged yet.</div>
      )}

      <ul className="purchase-list">
        {sorted.map(p => (
          <li key={p.id} className="purchase-item">
            <div className="purchase-info">
              <span className="purchase-brand">
                {p.type === 'tobacco' ? '🌿' : '🚬'} {p.brand}
              </span>
              <span className="purchase-meta">
                {formatDate(p.date + 'T12:00:00')} &middot; {getPurchaseLabel(p)} &middot; ₪{parseFloat(p.price).toFixed(2)}/{p.type === 'tobacco' ? 'pouch' : 'pack'}
              </span>
            </div>
            <div className="purchase-right">
              <span className="purchase-total">
                ₪{(parseFloat(p.price) * parseInt(p.quantity)).toFixed(2)}
              </span>
              <button className="btn-delete" onClick={() => onDelete(p.id)} title="Delete">×</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
