import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const destination = location.state?.from?.pathname || '/admin';

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await adminService.login(form);
      login(response);
      navigate(destination, { replace: true });
    } catch (requestError) {
      if (!requestError.response) {
        setError(`Cannot reach backend API at ${apiBaseUrl}. Please start backend service and try again.`);
      } else {
        setError(requestError.response?.data?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-6 py-12">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-card">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Admin Access</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-ink">SIGN IN TO MANAGE E-CNC</h1>
        <div className="mt-8 space-y-5">
          <div>
            <label className="admin-label">Username</label>
            <input
              className="admin-input"
              value={form.username}
              placeholder="Enter username"
              autoComplete="username"
              onChange={(event) => setForm({ ...form, username: event.target.value })}
            />
          </div>
          <div>
            <label className="admin-label">Password</label>
            <input
              type="password"
              className="admin-input"
              value={form.password}
              placeholder="Enter password"
              autoComplete="current-password"
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="mt-8 w-full rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white">
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
