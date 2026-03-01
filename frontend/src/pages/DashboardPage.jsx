import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function StatCard({ icon, label, value, color, sub, delay }) {
  return (
    <div className={`card fade-in ${delay}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-farm-500 text-sm font-medium">{label}</p>
          <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
          {sub && <p className="text-xs text-farm-400 mt-1">{sub}</p>}
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await API.get('/reports/summary');
        setSummary(data.data);

        // Build monthly chart data
        const monthly = {};
        MONTH_NAMES.forEach((m, i) => {
          monthly[m] = { month: m, Activities: 0 };
        });

        // Get monthly activity stats
        const actRes = await API.get('/activities/stats/monthly');
        actRes.data.data.forEach(item => {
          const monthName = MONTH_NAMES[item._id.month - 1];
          if (monthly[monthName]) {
            monthly[monthName].Activities += item.count;
          }
        });

        setChartData(Object.values(monthly));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <span className="text-4xl animate-bounce block">🌱</span>
          <p className="text-farm-500 mt-3 font-body">Loading your farm data...</p>
        </div>
      </div>
    );
  }

  const { crops, finances, activityBreakdown, recentActivities } = summary || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="fade-in">
        <h1 className="font-display text-3xl font-bold text-farm-900">
          Good day, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-farm-500 mt-1">{user?.farmName} — Here's your farm overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🌾" label="Total Crops" value={crops?.total ?? 0} color="text-farm-700" delay="stagger-1" />
        <StatCard icon="🌱" label="Active Crops" value={crops?.active ?? 0} color="text-farm-600" delay="stagger-2" />
        <StatCard icon="🏆" label="Harvested" value={crops?.harvested ?? 0} color="text-earth-600" delay="stagger-3" />
        <StatCard
          icon="💹"
          label="Net Profit"
          value={`₹${(finances?.profit ?? 0).toLocaleString()}`}
          color={finances?.profit >= 0 ? 'text-farm-600' : 'text-red-500'}
          sub={`Income: ₹${(finances?.totalIncome ?? 0).toLocaleString()}`}
          delay="stagger-4"
        />
      </div>

      {/* Chart & Activity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Activity Bar Chart */}
        <div className="card lg:col-span-2 fade-in stagger-2">
          <h2 className="font-display text-xl font-bold text-farm-900 mb-6">Monthly Activity</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4ade80' }} />
              <YAxis tick={{ fontSize: 12, fill: '#4ade80' }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #bbf7d0', fontSize: '13px' }} />
              <Bar dataKey="Activities" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Breakdown */}
        <div className="card fade-in stagger-3">
          <h2 className="font-display text-xl font-bold text-farm-900 mb-4">Activity Types</h2>
          <div className="space-y-3">
            {Object.entries(activityBreakdown || {}).length === 0 ? (
              <p className="text-farm-400 text-sm text-center py-4">No activities yet</p>
            ) : (
              Object.entries(activityBreakdown || {}).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm text-farm-600 font-medium">{type}</span>
                  <span className="bg-farm-100 text-farm-700 text-xs font-bold px-2.5 py-1 rounded-full">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card fade-in stagger-3">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-farm-900">Recent Activities</h2>
          <Link to="/activities" className="text-farm-600 text-sm font-medium hover:text-farm-700">
            View all →
          </Link>
        </div>

        {recentActivities?.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl block mb-2">📋</span>
            <p className="text-farm-400">No activities recorded yet.</p>
            <Link to="/activities" className="btn-primary mt-4 inline-block text-sm">Log First Activity</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivities?.map((a) => (
              <div key={a._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-farm-50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-farm-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">
                    {a.type === 'Sowing' ? '🌱' : a.type === 'Irrigation' ? '💧' : a.type === 'Fertilizer' ? '🧪' : a.type === 'Harvest' ? '🏆' : '📋'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-farm-800 text-sm truncate">{a.type} — {a.cropId?.cropName}</p>
                  <p className="text-farm-400 text-xs">{new Date(a.date).toLocaleDateString()}</p>
                </div>
                {a.cost > 0 && (
                  <span className="text-sm font-semibold text-farm-700">₹{a.cost.toLocaleString()}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-4">
        <Link to="/crops" className="card hover:shadow-md transition-shadow text-center py-6 fade-in stagger-2">
          <span className="text-4xl block mb-2">🌾</span>
          <p className="font-semibold text-farm-800">Manage Crops</p>
        </Link>
        <Link to="/expenses" className="card hover:shadow-md transition-shadow text-center py-6 fade-in stagger-3">
          <span className="text-4xl block mb-2">💰</span>
          <p className="font-semibold text-farm-800">Track Finances</p>
        </Link>
      </div>
    </div>
  );
}
