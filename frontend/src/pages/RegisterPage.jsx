import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', farmName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password) return setError('Name, email and password are required');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');

    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.farmName || 'My Farm');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-farm-900 via-farm-800 to-farm-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 backdrop-blur mb-4">
            <span className="text-5xl">🌿</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Smart Farm Journal</h1>
          <p className="text-farm-300 mt-2">Start your farming journey</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 fade-in stagger-1">
          <h2 className="font-display text-2xl font-bold text-farm-900 mb-6">Create Account</h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input type="text" name="name" className="input" placeholder="John Farmer" value={form.name} onChange={handleChange} />
              </div>
              <div>
                <label className="label">Farm Name</label>
                <input type="text" name="farmName" className="input" placeholder="Green Valley Farm" value={form.farmName} onChange={handleChange} />
              </div>
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input type="email" name="email" className="input" placeholder="farmer@example.com" value={form.email} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Password *</label>
              <input type="password" name="password" className="input" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Confirm Password *</label>
              <input type="password" name="confirmPassword" className="input" placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? '🔄 Creating account...' : '🌱 Create Account'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-farm-500">
            Already have an account?{' '}
            <Link to="/login" className="text-farm-600 font-semibold hover:text-farm-700 underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
