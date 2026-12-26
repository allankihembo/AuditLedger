import React from 'react';

const SettlementPanel = ({ 
  isCredit, 
  setIsCredit, 
  customerSearch, 
  handleCustomerSearch, 
  searchResults, 
  selectedCustomer, 
  setSelectedCustomer, 
  setShowAddCustomer,
  amountPaidNow,
  setAmountPaidNow,
  handleFinalize,
  cart,
  isProcessing
}) => {
  return (
    <div className="w-full xl:w-96 space-y-4">
      {/* 3. Settlement Terms Toggle */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl">
        <label className="text-[10px] font-black uppercase text-slate-500 mb-4 block">
          3. Settlement Terms
        </label>
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button 
            onClick={() => { setIsCredit(false); setSelectedCustomer(null); }} 
            className={`py-3 rounded-xl font-bold text-xs transition-all ${!isCredit ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}
          >
            CASH
          </button>
          <button 
            onClick={() => setIsCredit(true)} 
            className={`py-3 rounded-xl font-bold text-xs transition-all ${isCredit ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500'}`}
          >
            CREDIT
          </button>
        </div>
      </div>

      {/* Credit Details Section (Conditional) */}
      {isCredit && (
        <div className="bg-slate-900/40 border border-amber-500/20 p-6 rounded-3xl space-y-4 animate-in fade-in slide-in-from-top-1">
          <div className="flex justify-between items-center">
              <label className="text-[10px] font-black uppercase text-amber-500">Link Debtor Profile</label>
              <button 
                onClick={() => setShowAddCustomer(true)} 
                className="text-[9px] font-black bg-amber-500/10 text-amber-500 px-2 py-1 rounded-md border border-amber-500/20 hover:bg-amber-500/20"
              >
                + ADD NEW
              </button>
          </div>
          
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search Client Name..." 
              value={customerSearch} 
              onChange={(e) => handleCustomerSearch(e.target.value)} 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-amber-500 outline-none text-white" 
            />
            
            {searchResults.length > 0 && !selectedCustomer && (
              <div className="absolute z-30 w-full mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                {searchResults.map((c) => (
                  <div 
                    key={c.id} 
                    onClick={() => { setSelectedCustomer(c); handleCustomerSearch(""); }} 
                    className="p-3 hover:bg-amber-500/10 cursor-pointer border-b border-slate-800 flex justify-between"
                  >
                    <span className="text-xs font-bold uppercase text-slate-200">{c.full_name}</span>
                    <span className="text-[10px] text-amber-600 font-mono">BAL: {c.current_debt.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedCustomer && (
            <div className="mt-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex justify-between items-center text-[10px]">
              <span className="font-bold text-emerald-400 uppercase">Linked: {selectedCustomer.full_name}</span>
              <button onClick={() => setSelectedCustomer(null)} className="underline text-slate-400">Change</button>
            </div>
          )}

          <div>
            <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Partial Amount Paid</label>
            <input 
              type="number" 
              value={amountPaidNow} 
              onChange={(e) => setAmountPaidNow(Number(e.target.value))} 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xl font-mono text-emerald-400 outline-none" 
            />
          </div>
        </div>
      )}

      {/* Action Button */}
      <button 
        onClick={handleFinalize} 
        disabled={cart.length === 0 || (isCredit && !selectedCustomer) || isProcessing} 
        className={`w-full py-6 rounded-3xl font-black uppercase tracking-widest text-sm transition-all ${isCredit ? 'bg-amber-600' : 'bg-emerald-600'} disabled:opacity-20 text-white`}
      >
        {isProcessing ? "PROCESSING..." : "FINALIZE TRANSACTION"}
      </button>
    </div>
  );
};

export default SettlementPanel;
