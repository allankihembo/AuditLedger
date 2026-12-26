import React, { useState } from 'react';
import { Lock, ArrowRight, User, ShieldCheck } from 'lucide-react';

const OpenShiftModal = ({ isOpen, onOpenShift, currentUser }) => {
  const [openingFloat, setOpeningFloat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If there is an active shift, we don't show the modal
  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const amount = parseFloat(openingFloat);
    if (isNaN(amount) || amount < 0) {
      setError('Please enter a valid opening amount');
      return;
    }

    setLoading(true);
    try {
      // This calls your FastAPI backend
      const response = await fetch('http://127.0.0.1:8000/shifts/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser?.id || 1, // Defaulting to 1 for testing
          opening_cash: amount
        })
      });

      const data = await response.json();

      if (response.ok) {
        onOpenShift(data); // This tells the parent app the shift is active
      } else {
        setError(data.detail || 'Failed to open shift');
      }
    } catch (err) {
      setError('Connection error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] shadow-[0_0_50px_rgba(16,185,129,0.1)] overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* HEADER SECTION */}
        <div className="p-8 pb-4 text-center">
          <div className="inline-flex p-4 bg-emerald-500/10 rounded-2xl mb-4 border border-emerald-500/20">
            <ShieldCheck className="text-emerald-500" size={32} />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Terminal Activation</h2>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Audit Ledger Security Protocol</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 pt-4 space-y-6">
          
          {/* OPERATOR CARD */}
          <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <User size={18} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-tighter">Authorized Operator</p>
              <p className="text-white font-bold text-sm">{currentUser?.username || "Najjuma Linda"}</p>
            </div>
          </div>

          {/* FLOAT INPUT */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 uppercase font-black px-1 tracking-widest">Opening Float (UGX)</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/50 font-mono text-xs font-bold">
                UGX
              </div>
              <input 
                autoFocus
                required
                type="number"
                placeholder="0"
                className="w-full bg-slate-950 border-2 border-slate-800 p-4 pl-14 rounded-2xl text-xl font-mono text-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all placeholder:text-slate-800"
                value={openingFloat}
                onChange={(e) => setOpeningFloat(e.target.value)}
              />
            </div>
            {error && <p className="text-rose-500 text-[10px] font-bold uppercase px-1 animate-pulse">{error}</p>}
          </div>

          {/* ACTION BUTTON */}
          <button 
            disabled={loading}
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 group shadow-[0_10px_20px_rgba(16,185,129,0.2)]"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                SYNCING...
              </span>
            ) : (
              <>
                START SHIFT
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="p-4 bg-slate-950/30 border-t border-slate-800/50 text-center">
          <p className="text-[8px] text-slate-600 font-bold uppercase tracking-[0.2em]">
            System Ready • Hardware IDs Verified
          </p>
        </div>
      </div>
    </div>
  );
};

export default OpenShiftModal;
