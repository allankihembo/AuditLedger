import React, { useState } from 'react';

const LoginScreen = ({ onLogin, onNavigateToRegister }) => { // ADDED PROP
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const userData = await response.json();
        // Save to localStorage so they stay logged in if they refresh
        localStorage.setItem('audit_user', JSON.stringify(userData));
        onLogin(userData);
      } else {
        setError('Invalid username or password. Please try again.');
      }
    } catch (err) {
      setError('Connection failed. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-emerald-500 tracking-tighter">
            AUDIT<span className="text-white">LEDGER</span>
          </h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.4em] mt-2 font-bold">
            Secure Terminal Access
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="text-[10px] uppercase font-black text-slate-500 ml-2 mb-2 block">Operator ID</label>
              <input
                type="text"
                name="username"
                required
                className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl outline-none focus:border-emerald-500 text-white transition-all"
                placeholder="Enter username"
                value={credentials.username}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-black text-slate-500 ml-2 mb-2 block">Access Key</label>
              <input
                type="password"
                name="password"
                required
                className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl outline-none focus:border-emerald-500 text-white transition-all"
                placeholder="••••••••"
                value={credentials.password}
                onChange={handleChange}
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 rounded-xl text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-900/20 transition-all uppercase tracking-widest text-sm flex items-center justify-center"
            >
              {isLoading ? "Authenticating..." : "Unlock Terminal"}
            </button>
          </form>

          {/* NEW: Register Navigation Button */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
             <button 
              onClick={onNavigateToRegister}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 hover:text-emerald-400 transition-colors"
            >
              Request New Operator Account
            </button>
          </div>
        </div>
        
        <p className="text-center text-slate-600 text-[10px] mt-8 uppercase tracking-widest">
          &copy; 2026 Audit Ledger Engine v1.0
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;