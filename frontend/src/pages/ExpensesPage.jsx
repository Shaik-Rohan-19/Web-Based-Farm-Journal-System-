import { useState, useEffect, useRef, useMemo } from 'react';
import API from '../utils/api';
import { toast } from '../components/Toast';

const EXPENSE_CATEGORIES = ['Seeds', 'Fertilizer', 'Pesticide', 'Labor', 'Equipment', 'Irrigation', 'Other'];
const INCOME_CATEGORIES = ['Harvest Sale', 'Other'];

const EMPTY_FORM = {
  type: 'expense', cropId: '', category: 'Seeds',
  amount: '', date: new Date().toISOString().split('T')[0], description: ''
};

function ExpenseModal({ item, crops, onClose, onSave }) {
  const [form, setForm] = useState(item ? {
    ...item,
    cropId: item.cropId?._id || item.cropId || '',
    date: item.date?.split('T')[0],
    amount: item.amount ?? ''
  } : EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'type' ? { category: value === 'income' ? 'Harvest Sale' : 'Seeds' } : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.amount) return setError('Amount is required');
    if (parseFloat(form.amount) <= 0) return setError('Amount must be greater than 0');
    if (!form.category) return setError('Category is required');
    if (!form.date) return setError('Date is required');

    setLoading(true);
    try {
      let savedRecord;
      if (item) {
        const { data } = await API.put(`/expenses/${item._id}`, form);
        savedRecord = data.data;
        toast(`${form.type === 'income' ? 'Income' : 'Expense'} record updated! 💰`, 'success');
      } else {
        const { data } = await API.post('/expenses', form);
        savedRecord = data.data;
        toast(`${form.type === 'income' ? 'Income' : 'Expense'} added! ✅`, 'success');
      }
      setSaved(true);
      setTimeout(() => onSave(savedRecord, item ? 'update' : 'create'), 300);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save record');
      toast('Failed to save record', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cats = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
        <div className="flex items-center justify-between p-6 border-b border-farm-100">
          <h2 className="font-display text-xl font-bold text-farm-900">
            {item ? '✏️ Edit Record' : form.type === 'income' ? '💰 Add Income' : '💸 Add Expense'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-farm-100 text-farm-400 hover:text-farm-700 text-xl transition-all">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Type toggle */}
          <div className="flex rounded-xl overflow-hidden border border-farm-200 bg-farm-50">
            {['expense', 'income'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setForm(prev => ({
                  ...prev,
                  type: t,
                  category: t === 'income' ? 'Harvest Sale' : 'Seeds'
                }))}
                className={`flex-1 py-2.5 text-sm font-semibold transition-all ${
                  form.type === t
                    ? t === 'income'
                      ? 'bg-farm-600 text-white shadow-sm'
                      : 'bg-red-500 text-white shadow-sm'
                    : 'text-farm-500 hover:text-farm-700'
                }`}
              >
                {t === 'income' ? '💰 Income' : '💸 Expense'}
              </button>
            ))}
          </div>

          <div>
            <label className="label">Category *</label>
            <select name="category" className="input" value={form.category} onChange={handleChange}>
              {cats.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Link to Crop (optional)</label>
            <select name="cropId" className="input" value={form.cropId} onChange={handleChange}>
              <option value="">No specific crop</option>
              {crops.map(c => <option key={c._id} value={c._id}>{c.cropName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹) *</label>
              <input
                type="number"
                name="amount"
                className="input"
                placeholder="0"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">Date *</label>
              <input type="date" name="date" className="input" value={form.date} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <input name="description" className="input" placeholder="Brief description..." value={form.description} onChange={handleChange} />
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
              {saved ? '✅ Saved!' : loading ? '⏳ Saving...' : item ? 'Update Record' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [highlightId, setHighlightId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Compute totals in real-time from local state — no API round-trip needed
  const totals = useMemo(() => {
    const base = expenses.reduce(
      (acc, e) => {
        if (e.type === 'income') acc.totalIncome += e.amount;
        else acc.totalExpenses += e.amount;
        return acc;
      },
      { totalIncome: 0, totalExpenses: 0 }
    );
    return { ...base, profit: base.totalIncome - base.totalExpenses };
  }, [expenses]);

  const fetchData = async () => {
    try {
      const params = filterType ? { type: filterType } : {};
      const [expRes, cropRes] = await Promise.all([
        API.get('/expenses', { params }),
        API.get('/crops')
      ]);
      setExpenses(expRes.data.data);
      setCrops(cropRes.data.data);
    } catch (err) {
      toast('Failed to load records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterType]);

  // Optimistic update + real-time profit recalc via useMemo above
  const handleSave = (savedRecord, mode) => {
    setShowModal(false);
    setEditItem(null);
    if (mode === 'update') {
      setExpenses(prev => prev.map(e => e._id === savedRecord._id ? savedRecord : e));
    } else {
      setExpenses(prev => [savedRecord, ...prev]);
    }
    setHighlightId(savedRecord._id);
    setTimeout(() => setHighlightId(null), 2200);
  };

  const handleDelete = async (id, type, amount) => {
    if (!confirm(`Delete this ₹${amount.toLocaleString()} ${type} record?`)) return;
    setDeletingId(id);
    try {
      await API.delete(`/expenses/${id}`);
      setExpenses(prev => prev.filter(e => e._id !== id));
      toast(`${type} record deleted`, 'info');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete', 'error');
      setDeletingId(null);
    }
  };

  // Filtered expenses for display
  const displayed = filterType ? expenses.filter(e => e.type === filterType) : expenses;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between fade-in">
        <div>
          <h1 className="font-display text-3xl font-bold text-farm-900">💰 Finances</h1>
          <p className="text-farm-500 mt-1">Track income & expenses</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowModal(true); }} className="btn-primary">
          + Add Record
        </button>
      </div>

      {/* Live Summary Cards — update instantly on every change */}
      <div className="grid grid-cols-3 gap-4 fade-in stagger-1">
        <div className="card bg-farm-50 border-farm-200 transition-all duration-300">
          <p className="text-farm-500 text-xs font-semibold uppercase tracking-wide">Total Income</p>
          <p className="text-2xl font-bold text-farm-700 mt-1.5 font-display transition-all">
            ₹{totals.totalIncome.toLocaleString()}
          </p>
        </div>
        <div className="card bg-red-50 border-red-100 transition-all duration-300">
          <p className="text-red-400 text-xs font-semibold uppercase tracking-wide">Total Expenses</p>
          <p className="text-2xl font-bold text-red-600 mt-1.5 font-display transition-all">
            ₹{totals.totalExpenses.toLocaleString()}
          </p>
        </div>
        <div className={`card transition-all duration-500 ${
          totals.profit >= 0 ? 'bg-farm-900 border-farm-800' : 'bg-red-900 border-red-800'
        }`}>
          <p className="text-farm-200 text-xs font-semibold uppercase tracking-wide">Net Profit</p>
          <p className={`text-2xl font-bold mt-1.5 font-display transition-all ${
            totals.profit >= 0 ? 'text-farm-300' : 'text-red-300'
          }`}>
            {totals.profit >= 0 ? '+' : ''}₹{totals.profit.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-3 fade-in stagger-2">
        {[{ v: '', l: 'All' }, { v: 'expense', l: '💸 Expenses' }, { v: 'income', l: '💰 Income' }].map(({ v, l }) => (
          <button key={v} onClick={() => setFilterType(v)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              filterType === v ? 'bg-farm-600 text-white border-farm-600' : 'bg-white text-farm-600 border-farm-200 hover:bg-farm-50'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Records Table */}
      {loading ? (
        <div className="text-center py-16">
          <span className="text-4xl animate-bounce block">💰</span>
          <p className="text-farm-400 mt-2">Loading records...</p>
        </div>
      ) : displayed.length === 0 ? (
        <div className="card text-center py-16">
          <span className="text-5xl block mb-3">💰</span>
          <p className="text-farm-500 text-lg">No records found</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4">Add First Record</button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0 fade-in stagger-3">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-farm-50 border-b border-farm-100">
                <tr>
                  {['Type', 'Category', 'Crop', 'Date', 'Description', 'Amount', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-semibold text-farm-700 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((e) => {
                  const highlighted = highlightId === e._id;
                  const deleting = deletingId === e._id;
                  return (
                    <tr
                      key={e._id}
                      className={`border-b border-farm-50 transition-all duration-500 ${
                        highlighted
                          ? e.type === 'income'
                            ? 'bg-farm-100 ring-1 ring-inset ring-farm-300'
                            : 'bg-red-50 ring-1 ring-inset ring-red-200'
                          : 'hover:bg-farm-50'
                      } ${deleting ? 'opacity-30' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          e.type === 'income'
                            ? 'bg-farm-100 text-farm-700'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {e.type === 'income' ? '↑' : '↓'} {e.type}
                        </span>
                        {highlighted && (
                          <span className="ml-2 text-xs text-farm-500 font-medium">✅ updated</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-farm-700 font-medium">{e.category}</td>
                      <td className="px-4 py-3 text-farm-500">{e.cropId?.cropName || '—'}</td>
                      <td className="px-4 py-3 text-farm-400">{new Date(e.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-farm-400 max-w-[180px]">
                        <span className="truncate block">{e.description || '—'}</span>
                      </td>
                      <td className={`px-4 py-3 font-bold text-base ${
                        e.type === 'income' ? 'text-farm-700' : 'text-red-600'
                      }`}>
                        {e.type === 'income' ? '+' : '-'}₹{e.amount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setEditItem(e); setShowModal(true); }}
                            className="text-farm-600 hover:text-farm-800 text-xs font-semibold px-3 py-1.5 rounded-lg bg-farm-50 hover:bg-farm-100 transition-colors border border-farm-200"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(e._id, e.type, e.amount)}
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
        <ExpenseModal
          item={editItem}
          crops={crops}
          onClose={() => { setShowModal(false); setEditItem(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
