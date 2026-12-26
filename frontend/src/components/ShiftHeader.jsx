import React from 'react';

const ShiftHeader = ({ activeShift, onEndShift }) => {
  if (!activeShift) return null;

  return (
    <div className="bg-emerald-500/5 border-b border-emerald-500/20 px-8 py-2 flex justify-between items-center no-print">
      <div className="flex items-center gap-6">
        <div className="flex flex-col">
          <span className="text-[8px] uppercase tracking-widest text-emerald-500 font-bold">Operator</span>
          <span className="text-xs font-medium text-slate-300">Najjuma Linda</span>
        </div>
        
        <div className="h-6 w-[1px] bg-slate-800"></div>

        <div className="flex flex-col">
          <span className="text-[8px] uppercase tracking-widest text-emerald-500 font-bold">Shift Started</span>
          <span className="text-xs font-medium text-slate-300">
            {new Date(activeShift.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className="h-6 w-[1px] bg-slate-800"></div>

        <div className="flex flex-col">
          <span className="text-[8px] uppercase tracking-widest text-emerald-500 font-bold">Opening Float</span>
          <span className="text-xs font-bold text-white">
            {Number(activeShift.opening_cash).toLocaleString()} UGX
          </span>
        </div>
      </div>

      <button 
        onClick={onEndShift}
        className="text-[10px] bg-red-500/10 hover:bg-red-500 border border-red-500/40 text-red-400 hover:text-white px-3 py-1 rounded-md transition-all font-bold uppercase tracking-tighter"
      >
        End Shift & Reconcile
      </button>
    </div>
  );
};

export default ShiftHeader;
