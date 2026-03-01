import { useState, useEffect, useRef } from 'react';
import API from '../utils/api';
import { toast } from '../components/Toast';

const STATUS_COLORS = {
  Sown: 'badge-sown',
  Growing: 'badge-growing',
  Harvested: 'badge-harvested',
};

const EMPTY_FORM = {
  cropName: '', variety: '', fieldLocation: '',
  sowingDate: '', expectedHarvestDate: '', status: 'Sown', notes: ''
};

function CropModal({ crop, onClose, onSave }) {
  const [form, setForm] = useState(crop ? {
    ...crop,
    sowingDate: crop.sowingDate?.split('T')[0],
    expectedHarvestDate: crop.expectedHarvestDate?.split('T')[0],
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
    if (!form.cropName?.trim()) return setError('Crop name is required');
    if (!form.fieldLocation?.trim()) return setError('Field location is required');
    if (!form.sowingDate) return setError('Sowing date is required');
    if (!form.expectedHarvestDate) return setError('Expected harvest date is required');
    if (new Date(form.expectedHarvestDate) <= new Date(form.sowingDate))
      return setError('Harvest date must be after sowing date');

    setLoading(true);
    try {
      let savedCrop;
      if (crop) {
        const { data } = await API.put(`/crops/${crop._id}`, form);
        savedCrop = data.data;
        toast('Crop updated successfully! 🌾', 'success');
      } else {
        const { data } = await API.post('/crops', form);
        savedCrop = data.data;
        toast('New crop added! 🌱', 'success');
      }
      setSaved(true);
      setTimeout(() => onSave(savedCrop, crop ? 'update' : 'create'), 300);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save crop');
      toast('Failed to save crop', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in">
        <div className="flex items-center justify-between p-6 border-b border-farm-100">
          <h2 className="font-display text-xl font-bold text-farm-900">
            {crop ? '✏️ Edit Crop' : '🌱 Add New Crop'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-farm-100 text-farm-400 hover:text-farm-700 text-xl transition-all">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Crop Name *</label>
              <input ref={firstInput} name="cropName" className="input" placeholder="Wheat, Rice..." value={form.cropName} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Variety</label>
              <input name="variety" className="input" placeholder="HD-2967..." value={form.variety} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="label">Field Location *</label>
            <input name="fieldLocation" className="input" placeholder="North Field, Plot A..." value={form.fieldLocation} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Sowing Date *</label>
              <input type="date" name="sowingDate" className="input" value={form.sowingDate} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Expected Harvest *</label>
              <input type="date" name="expectedHarvestDate" className="input" value={form.expectedHarvestDate} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" className="input" value={form.status} onChange={handleChange}>
              <option value="Sown">🌱 Sown</option>
              <option value="Growing">🌿 Growing</option>
              <option value="Harvested">🏆 Harvested</option>
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea name="notes" className="input h-20 resize-none" placeholder="Additional notes..." value={form.notes} onChange={handleChange} />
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
              {saved ? '✅ Saved!' : loading ? '⏳ Saving...' : crop ? 'Update Crop' : 'Add Crop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CropsPage() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCrop, setEditCrop] = useState(null);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [highlightId, setHighlightId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCrops = async () => {
    try {
      const params = {};
      if (filter) params.status = filter;
      if (search) params.search = search;
      const { data } = await API.get('/crops', { params });
      setCrops(data.data);
    } catch (err) {
      toast('Failed to load crops', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCrops(); }, [filter, search]);

  // Optimistic update: no refetch needed, use data returned from API directly
  const handleSave = (savedCrop, mode) => {
    setShowModal(false);
    setEditCrop(null);
    if (mode === 'update') {
      setCrops(prev => prev.map(c => c._id === savedCrop._id ? savedCrop : c));
    } else {
      setCrops(prev => [savedCrop, ...prev]);
    }
    setHighlightId(savedCrop._id);
    setTimeout(() => setHighlightId(null), 2200);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await API.delete(`/crops/${id}`);
      setCrops(prev => prev.filter(c => c._id !== id));
      toast(`"${name}" deleted`, 'info');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete', 'error');
      setDeletingId(null);
    }
  };

  const daysUntilHarvest = (date) => {
    const diff = new Date(date) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return { label: 'Overdue', cls: 'text-red-500 font-semibold' };
    if (days === 0) return { label: 'Today!', cls: 'text-earth-600 font-bold' };
    if (days <= 7) return { label: `${days}d`, cls: 'text-orange-500 font-semibold' };
    return { label: `${days}d`, cls: 'text-farm-700 font-semibold' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between fade-in">
        <div>
          <h1 className="font-display text-3xl font-bold text-farm-900">🌾 Crop Management</h1>
          <p className="text-farm-500 mt-1">{crops.length} crops tracked</p>
        </div>
        <button onClick={() => { setEditCrop(null); setShowModal(true); }} className="btn-primary">
          + Add Crop
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 fade-in stagger-1">
        <input
          className="input max-w-xs"
          placeholder="🔍 Search crops..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {['', 'Sown', 'Growing', 'Harvested'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              filter === s ? 'bg-farm-600 text-white border-farm-600' : 'bg-white text-farm-600 border-farm-200 hover:bg-farm-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Crops Grid */}
      {loading ? (
        <div className="text-center py-16">
          <span className="text-4xl animate-bounce block">🌾</span>
          <p className="text-farm-400 mt-2">Loading crops...</p>
        </div>
      ) : crops.length === 0 ? (
        <div className="card text-center py-16">
          <span className="text-5xl block mb-3">🌱</span>
          <p className="text-farm-500 text-lg">No crops found</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4">Plant Your First Crop</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {crops.map((crop, i) => {
            const harvest = daysUntilHarvest(crop.expectedHarvestDate);
            const highlighted = highlightId === crop._id;
            const deleting = deletingId === crop._id;
            return (
              <div
                key={crop._id}
                className={`card transition-all duration-500 fade-in stagger-${Math.min(i + 1, 4)}
                  ${highlighted ? 'ring-2 ring-farm-400 shadow-lg scale-[1.01]' : 'hover:shadow-md'}
                  ${deleting ? 'opacity-30 scale-95 pointer-events-none' : ''}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1 mr-2">
                    <h3 className="font-display font-bold text-farm-900 text-lg truncate">{crop.cropName}</h3>
                    {crop.variety && <p className="text-farm-400 text-sm">{crop.variety}</p>}
                  </div>
                  <span className={`${STATUS_COLORS[crop.status]} flex-shrink-0`}>{crop.status}</span>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2 text-farm-600">
                    <span>📍</span><span className="truncate">{crop.fieldLocation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-farm-600">
                    <span>📅</span><span>Sown: {new Date(crop.sowingDate).toLocaleDateString()}</span>
                  </div>
                  {crop.status !== 'Harvested' ? (
                    <div className="flex items-center gap-2 text-farm-600">
                      <span>🏁</span>
                      <span>Harvest in: <span className={harvest.cls}>{harvest.label}</span></span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-earth-600">
                      <span>✅</span><span>Harvested</span>
                    </div>
                  )}
                </div>

                {crop.notes && (
                  <p className="mt-3 text-xs text-farm-400 italic bg-farm-50 rounded-lg px-3 py-2 line-clamp-2">
                    {crop.notes}
                  </p>
                )}

                {highlighted && (
                  <p className="text-xs text-farm-500 font-medium mt-2 flex items-center gap-1">
                    <span>✅</span> Updated just now
                  </p>
                )}

                <div className="flex gap-2 mt-4 pt-3 border-t border-farm-50">
                  <button
                    onClick={() => { setEditCrop(crop); setShowModal(true); }}
                    className="btn-secondary flex-1 text-sm py-1.5"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(crop._id, crop.cropName)}
                    disabled={deleting}
                    className="btn-danger flex-1 text-sm py-1.5 disabled:opacity-50"
                  >
                    {deleting ? '⏳' : '🗑️'} Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <CropModal
          crop={editCrop}
          onClose={() => { setShowModal(false); setEditCrop(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
