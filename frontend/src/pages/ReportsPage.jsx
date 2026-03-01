import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import API from '../utils/api';

const COLORS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0', '#ca8a04'];

export default function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const { data } = await API.get('/reports/summary', { params });
      setSummary(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(); }, []);

  const activityPieData = summary
    ? Object.entries(summary.activityBreakdown || {}).map(([name, value]) => ({ name, value }))
    : [];

  const monthlyChartData = summary
    ? Object.entries(summary.monthlyData || {}).map(([month, vals]) => ({
        month,
        Income: vals.income || 0,
        Expense: vals.expense || 0,
        Profit: (vals.income || 0) - (vals.expense || 0)
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="fade-in">
        <h1 className="font-display text-3xl font-bold text-farm-900">📊 Reports</h1>
        <p className="text-farm-500 mt-1">Farm performance overview</p>
      </div>

      {/* Date Filter */}
      <div className="card fade-in stagger-1">
        <h2 className="font-display text-lg font-bold text-farm-900 mb-4">Filter by Date</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="label">Start Date</label>
            <input type="date" className="input" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="label">End Date</label>
            <input type="date" className="input" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <button onClick={fetchReport} className="btn-primary">Generate Report</button>
          <button onClick={() => { setStartDate(''); setEndDate(''); setTimeout(fetchReport, 100); }} className="btn-secondary">Reset</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16"><span className="text-4xl animate-bounce block">📊</span><p className="text-farm-400 mt-2">Generating report...</p></div>
      ) : !summary ? null : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 fade-in stagger-2">
            {[
              { label: 'Total Crops', value: summary.crops.total, icon: '🌾', color: 'text-farm-800' },
              { label: 'Active Crops', value: summary.crops.active, icon: '🌱', color: 'text-farm-600' },
              { label: 'Harvested', value: summary.crops.harvested, icon: '🏆', color: 'text-earth-600' },
              {
                label: 'Net Profit',
                value: `₹${summary.finances.profit.toLocaleString()}`,
                icon: '💹',
                color: summary.finances.profit >= 0 ? 'text-farm-700' : 'text-red-600'
              }
            ].map(({ label, value, icon, color }) => (
              <div key={label} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-farm-400 text-xs font-medium">{label}</p>
                    <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
                  </div>
                  <span className="text-3xl">{icon}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Finance Summary Row */}
          <div className="grid grid-cols-3 gap-4 fade-in stagger-2">
            <div className="card bg-farm-50">
              <p className="text-farm-500 text-sm font-medium">Total Income</p>
              <p className="text-xl font-bold text-farm-700 mt-1">₹{summary.finances.totalIncome.toLocaleString()}</p>
            </div>
            <div className="card bg-red-50">
              <p className="text-red-400 text-sm font-medium">Total Expenses</p>
              <p className="text-xl font-bold text-red-600 mt-1">₹{summary.finances.totalExpenses.toLocaleString()}</p>
            </div>
            <div className={`card ${summary.finances.profit >= 0 ? 'bg-farm-900' : 'bg-red-900'}`}>
              <p className="text-farm-200 text-sm font-medium">Profit / Loss</p>
              <p className={`text-xl font-bold mt-1 ${summary.finances.profit >= 0 ? 'text-farm-300' : 'text-red-300'}`}>
                {summary.finances.profit >= 0 ? '+' : ''}₹{summary.finances.profit.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in stagger-3">
            {/* Monthly Finance Chart */}
            <div className="card">
              <h2 className="font-display text-xl font-bold text-farm-900 mb-6">Monthly Finances</h2>
              {monthlyChartData.length === 0 ? (
                <p className="text-farm-400 text-center py-8">No financial data in range</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={monthlyChartData} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => `₹${val.toLocaleString()}`} contentStyle={{ borderRadius: '12px' }} />
                    <Legend />
                    <Bar dataKey="Income" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Activity Pie */}
            <div className="card">
              <h2 className="font-display text-xl font-bold text-farm-900 mb-6">Activity Distribution</h2>
              {activityPieData.length === 0 ? (
                <p className="text-farm-400 text-center py-8">No activity data in range</p>
              ) : (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={activityPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {activityPieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activities */}
          {summary.recentActivities?.length > 0 && (
            <div className="card fade-in stagger-4">
              <h2 className="font-display text-xl font-bold text-farm-900 mb-4">Recent Activities in Period</h2>
              <div className="space-y-2">
                {summary.recentActivities.map(a => (
                  <div key={a._id} className="flex items-center justify-between p-3 rounded-xl bg-farm-50">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{a.type === 'Irrigation' ? '💧' : a.type === 'Harvest' ? '🏆' : a.type === 'Sowing' ? '🌱' : '📋'}</span>
                      <div>
                        <p className="font-medium text-farm-800 text-sm">{a.type} — {a.cropId?.cropName}</p>
                        <p className="text-farm-400 text-xs">{new Date(a.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {a.cost > 0 && <span className="text-sm font-semibold text-farm-700">₹{a.cost.toLocaleString()}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
