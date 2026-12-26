import React, { useState } from 'react';

const CloseShiftModal = ({ isOpen, activeShift, onCloseComplete, onCancel }) => {
  const [actualCash, setActualCash] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !activeShift) return null;

  const handleCloseShift = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Convert to number for the backend
    const closingAmount = parseFloat(actualCash);

    try {
      const response = await fetch('http://127.0.0.1:8000/shifts/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shift_id: activeShift.id,
          closing_cash: closingAmount || 0, // UPDATED KEY: matches shifts.py
        }),
      });

      if (response.ok) {
        const result = await response.json();
        onCloseComplete(result);
      } else {
        const errData = await response.json();
        setError(errData.detail || "Failed to close shift");
      }
    } catch (err) {
      setError("Connection error to server");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 p-10 rounded-[2.5rem] w-full max-w-lg shadow-2xl relative overflow-hidden">
        
        {/* Aesthetic Background Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-500/10 blur-[100px] rounded-full"></div>

        <div className="relative">
          <header className="mb-8">
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">
              End <span className="text-red-500">Shift</span>
            </h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
              Reconcile physical cash drawer
            </p>
          </header>

          <form onSubmit={handleCloseShift} className="space-y-6">
            <div className="bg-slate-950/50 border border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-xs uppercase font-bold tracking-widest">Opening Float</span>
                <span className="text-slate-200 font-mono">
                  {Number(activeShift.opening_cash).toLocaleString()} UGX
                </span>
              </div>
              <div className="h-[1px] bg-slate-800/50 w-full"></div>
              <p className="text-[10px] text-slate-500 italic uppercase">
                Note: The system will calculate sales automatically upon submission.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.2em] ml-2">
                Actual Cash in Drawer (UGX)
              </label>
              <input 
                autoFocus
                type="number"
                step="0.01"
                required
                placeholder="0"
                className="w-full bg-slate-950 border border-slate-800 p-5 rounded-2xl outline-none focus:border-red-500 text-2xl font-mono text-white transition-all placeholder:text-slate-800"
                value={actualCash}
                onChange={(e) => setActualCash(e.target.value)}
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <button 
                type="button"
                onClick={onCancel}
                className="flex-1 py-4 text-slate-500 font-bold uppercase text-xs tracking-widest hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl transition-all ${
                  isSubmitting 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-red-600 text-white hover:bg-red-500 active:scale-95 shadow-red-900/20'
                }`}
              >
                {isSubmitting ? 'Processing...' : 'Close & Audit'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CloseShiftModal;