import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import { getDayKey, getLast7Days, getLast30Days, calcSmartCostPerCig } from '../utils/dateUtils';

export default function Statistics({ cigarettes, purchases }) {
  const last7 = getLast7Days();
  const last30 = getLast30Days();

  const countByDay = {};
  cigarettes.forEach(c => {
    const k = getDayKey(c.timestamp);
    countByDay[k] = (countByDay[k] || 0) + 1;
  });

  const weekData = last7.map(day => ({
    day: day.slice(5),
    count: countByDay[day] || 0,
  }));

  const monthData = last30.map(day => ({
    day: day.slice(5),
    count: countByDay[day] || 0,
  }));

  // Smart cost: actual spend in last 30 days ÷ actual cigarettes smoked in last 30 days
  const costPerCig = calcSmartCostPerCig(purchases, cigarettes);
  // 7-day cost per cig for comparison
  const costPerCig7d = calcSmartCostPerCig(purchases, cigarettes, 7);

  const avgLast7 = weekData.reduce((s, d) => s + d.count, 0) / 7;
  const avgLast30 = monthData.reduce((s, d) => s + d.count, 0) / 30;
  const projectedMonthCost = avgLast30 * 30 * costPerCig;

  const tooltipStyle = { background: '#1e1e2e', border: '1px solid #45475a', borderRadius: 8 };

  return (
    <div className="statistics">
      <h2>Statistics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{avgLast7.toFixed(1)}</div>
          <div className="stat-label">Avg / day (7d)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{avgLast30.toFixed(1)}</div>
          <div className="stat-label">Avg / day (30d)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{costPerCig7d > 0 ? `₪${costPerCig7d.toFixed(2)}` : '—'}</div>
          <div className="stat-label">Cost / cig (7d)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{costPerCig > 0 ? `₪${costPerCig.toFixed(2)}` : '—'}</div>
          <div className="stat-label">Cost / cig (30d)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {projectedMonthCost > 0 ? `₪${Math.round(projectedMonthCost)}` : '—'}
          </div>
          <div className="stat-label">Projected / month</div>
        </div>
      </div>

      <div className="chart-section">
        <h3>Last 7 Days</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#313244" />
            <XAxis dataKey="day" stroke="#6c7086" tick={{ fontSize: 12 }} />
            <YAxis stroke="#6c7086" allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#313244' }} />
            <Bar dataKey="count" name="Cigarettes" fill="#cba6f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Last 30 Days (trend)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={monthData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#313244" />
            <XAxis
              dataKey="day"
              stroke="#6c7086"
              tick={{ fontSize: 10 }}
              interval={4}
            />
            <YAxis stroke="#6c7086" allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey="count"
              name="Cigarettes"
              stroke="#89b4fa"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
