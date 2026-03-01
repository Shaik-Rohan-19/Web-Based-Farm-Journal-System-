import { useState, useEffect, useRef } from 'react';
import API from '../utils/api';
import { toast } from '../components/Toast';

const ACTIVITY_ICONS = {
  Sowing: '🌱', Irrigation: '💧', Fertilizer: '🧪',
  Harvest: '🏆', Pesticide: '🛡️', Other: '📋'
};

const EMPTY_FORM = {
  cropId: '', type: 'Sowing', date: new Date().toISOString().split('T')[0],
  quantity: '', quantityUnit: '', cost: '', notes: ''
};

function ActivityModal({ activity, crops, onClose, onSave }) {
  const [form, setForm] = useState(activity ? {
    ...activity,
    cropId: activity.cropId?._id || activity.cropId,
    date: activity.date?.split('T')[0],
    cost: activity.cost ?? '',
    quantity: activity.quantity ?? ''
  } : EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const firstInput = useRef(null);

  useEffect(() => { firstInput.current?.focus(); }, []);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.cropId) return setError('Please select a crop');
    if (!form.type) return setError('Activity type is required');
    if (!form.date) return setError('Date is required');
    if (form.cost && parseFloat(form.cost) < 0) return setError('Cost cannot be negative');

    setLoading(true);
    try {
      const payload = { ...form, cost: form.cost || 0, quantity: form.quantity || undefined };
      let savedActivity;
      if (activity) {
        const { data } = await API.put(`/activities/${activity._id}`, payload);
        savedActivity = data.data;
        toast('Activity updated! 📋', 'success');
      } else {
        const { data } = await API.post('/activities', payload);
        savedActivity = data.data;
        toast('Activity logged! ✅', 'success');
      }
      setSaved(true);
      setTimeout(() => onSave(savedActivity, activity ? 'update' : 'create'), 300);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save activity');
      toast('Failed to save activity', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in">
        <div className="flex items-center justify-between p-6 border-b border-farm-100">
          <h2 className="font-display text-xl font-bold text-farm-900">
            {activity ? '✏️ Edit Activity' : '📋 Log Activity'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-farm-100 text-farm-400 hover:text-farm-700 text-xl transition-all">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          <div>
            <label className="label">Crop *</label>
            <select ref={firstInput} name="cropId" className="input" value={form.cropId} onChange={handleChange}>
              <option value="">— Select Crop —</option>
              {crops.map(c => (
                <option key={c._id} value={c._id}>{c.cropName} ({c.fieldLocation})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Activity Type *</label>
              <select name="type" className="input" value={form.type} onChange={handleChange}>
                {Object.entries(ACTIVITY_ICONS).map(([t, icon]) => (
                  <option key={t} value={t}>{icon} {t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date *</label>
              <input type="date" name="date" className="input" value={form.date} onChange={handleChange} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Quantity</label>
              <input type="number" name="quantity" className="input" placeholder="50" min="0" value={form.quantity} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Unit</label>
              <input name="quantityUnit" className="input" placeholder="kg, L, hrs" value={form.quantityUnit} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Cost (₹)</label>
              <input type="number" name="cost" className="input" placeholder="0" min="0" value={form.cost} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea name="notes" className="input h-20 resize-none" placeholder="Any observations..." value={form.notes} onChange={handleChange} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button
              type="submit"
              disabled={loading || saved}
              className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all disabled:cursor-not-allowed ${
                saved ? 'bg-farm-500 text-white' : loading ? 'bg-farm-400 text-white' : 'btn-primary'
              }`}
            >
              {saved ? '✅ Saved!' : loading ? '⏳ Saving...' : activity ? 'Update Activity' : 'Log Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [highlightId, setHighlightId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    try {
      const params = {};
      if (filterType) params.type = filterType;
      if (filterCrop) params.cropId = filterCrop;
      const [actRes, cropRes] = await Promise.all([
        API.get('/activities', { params }),
        API.get('/crops')
      ]);
      setActivities(actRes.data.data);
      setCrops(cropRes.data.data);
    } catch (err) {
      toast('Failed to load activities', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterType, filterCrop]);

  // Optimistic update — row updates instantly from API response data
  const handleSave = (savedActivity, mode) => {
    setShowModal(false);
    setEditItem(null);
    if (mode === 'update') {
      setActivities(prev => prev.map(a => a._id === savedActivity._id ? savedActivity : a));
    } else {
      setActivities(prev => [savedActivity, ...prev]);
    }
    setHighlightId(savedActivity._id);
    setTimeout(() => setHighlightId(null), 2200);
  };

  const handleDelete = async (id, type) => {
    if (!confirm(`Delete this ${type} activity?`)) return;
    setDeletingId(id);
    try {
      await API.delete(`/activities/${id}`);
      setActivities(prev => prev.filter(a => a._id !== id));
      toast(`${type} activity deleted`, 'info');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete', 'error');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between fade-in">
        <div>
          <h1 className="font-display text-3xl font-bold text-farm-900">📋 Activity Records</h1>
          <p className="text-farm-500 mt-1">{activities.length} records</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowModal(true); }} className="btn-primary">
          + Log Activity
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 fade-in stagger-1">
        <select className="input max-w-xs" value={filterCrop} onChange={e => setFilterCrop(e.target.value)}>
          <option value="">All Crops</option>
          {crops.map(c => <option key={c._id} value={c._id}>{c.cropName}</option>)}
        </select>
        <select className="input max-w-xs" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {Object.keys(ACTIVITY_ICONS).map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16">
          <span className="text-4xl animate-bounce block">📋</span>
          <p className="text-farm-400 mt-2">Loading activities...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="card text-center py-16">
          <span className="text-5xl block mb-3">📋</span>
          <p className="text-farm-500 text-lg">No activities found</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4">Log Your First Activity</button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0 fade-in stagger-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-farm-50 border-b border-farm-100">
                <tr>
                  {['Type', 'Crop', 'Date', 'Quantity', 'Cost', 'Notes', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-semibold text-farm-700 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activities.map((a) => {
                  const highlighted = highlightId === a._id;
                  const deleting = deletingId === a._id;
                  return (
                    <tr
                      key={a._id}
                      className={`border-b border-farm-50 transition-all duration-500 ${
                        highlighted ? 'bg-farm-100 ring-1 ring-inset ring-farm-300' : 'hover:bg-farm-50'
                      } ${deleting ? 'opacity-30' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2">
                          <span className="text-base">{ACTIVITY_ICONS[a.type]}</span>
                          <span className="font-medium text-farm-800">{a.type}</span>
                          {highlighted && <span className="text-xs text-farm-500 font-medium">✅ updated</span>}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-farm-600 font-medium">{a.cropId?.cropName || '—'}</td>
                      <td className="px-4 py-3 text-farm-500">{new Date(a.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-farm-600">
                        {a.quantity ? `${a.quantity} ${a.quantityUnit || ''}`.trim() : '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-farm-700">
                        {a.cost > 0 ? `₹${a.cost.toLocaleString()}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-farm-400 max-w-[180px]">
                        <span className="truncate block">{a.notes || '—'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setEditItem(a); setShowModal(true); }}
                            className="text-farm-600 hover:text-farm-800 text-xs font-semibold px-3 py-1.5 rounded-lg bg-farm-50 hover:bg-farm-100 transition-colors border border-farm-200"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(a._id, a.type)}
                            disabled={deleting}
                            className="text-red-500 hover:text-red-700 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 transition-colors border border-red-100 disabled:opacity-50"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <ActivityModal
          activity={editItem}
          crops={crops}
          onClose={() => { setShowModal(false); setEditItem(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
