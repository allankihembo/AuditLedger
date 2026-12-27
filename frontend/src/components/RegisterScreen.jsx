import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function RegisterScreen({ onBackToLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'staff'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          role: formData.role
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
      } else {
        setError(data.detail || "Registration failed");
      }
    } catch (err) {
      setError("Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl transition-all duration-500">
        
        {/* Header Section */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black text-emerald-500 tracking-tighter">
            AUDIT<span className="text-white">LEDGER</span>
          </h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em] font-bold mt-2">
            System Enrollment
          </p>
        </div>

        {!isSuccess ? (
          /* REGISTRATION FORM */
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-2 ml-2">Operator Identity</label>
              <input
                type="text"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-slate-200 focus:outline-none focus:border-emerald-500 transition-all"
                placeholder="Username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-2 ml-2">Clearance Level</label>
              <select
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-slate-200 focus:outline-none focus:border-emerald-500 appearance-none cursor-pointer"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="staff">Staff (Standard)</option>
                <option value="admin">Administrator (Full Access)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-2 ml-2">Access Key</label>
                <input
                  type="password"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-slate-200 focus:outline-none focus:border-emerald-500"
                  placeholder="••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-2 ml-2">Confirm Key</label>
                <input
                  type="password"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-slate-200 focus:outline-none focus:border-emerald-500"
                  placeholder="••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-[10px] p-3 rounded-xl text-center uppercase tracking-widest font-bold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-900/20 transition-all active:scale-[0.98] disabled:opacity-50 uppercase tracking-widest text-xs"
            >
              {loading ? "Processing..." : "Authorize New Account"}
            </button>

            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full mt-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-slate-300 transition-colors"
            >
              Cancel & Return to Login
            </button>
          </form>
        ) : (
          /* SUCCESS STATE UI */
          <div className="text-center py-6 space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-emerald-500/20 border border-emerald-500/50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/10">
              <span className="text-4xl text-emerald-500">✓</span>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-xl font-black text-white tracking-tight">ENROLLMENT COMPLETE</h2>
              <p className="text-slate-500 text-xs leading-relaxed px-4">
                Operator <span className="text-emerald-400 font-bold">{formData.username}</span> has been added to the Ledger.
              </p>
            </div>

            <button
              onClick={onBackToLogin}
              className="w-full bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold py-4 rounded-2xl transition-all uppercase tracking-widest text-xs border border-emerald-500/20"
            >
              Proceed to Login Terminal
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default RegisterScreen;
