import React from 'react';

const AnalyticsPulse = ({ inventory, salesHistory, activeShift }) => {
  // 1. Inventory Valuations
  const totalCostValue = inventory.reduce((acc, item) => acc + (Number(item.cost_price || 0) * Number(item.stock_quantity || 0)), 0);
  const totalRetailValue = inventory.reduce((acc, item) => acc + (Number(item.selling_price || 0) * Number(item.stock_quantity || 0)), 0);
  const potentialProfit = totalRetailValue - totalCostValue;

  // 2. Current Shift Logic (FIXED: Added String() conversion to match IDs correctly)
  const currentShiftSales = salesHistory.filter(sale => 
    String(sale.shift_id) === String(activeShift?.id)
  );
  
  // 3. Shift Revenue (FIXED: Case-insensitive check for 'cash')
  const shiftCashRevenue = currentShiftSales
    .filter(sale => sale.payment_method?.toLowerCase() === 'cash')
    .reduce((acc, sale) => acc + Number(sale.total_price || 0), 0);

  // 4. Live Audit: Opening Float + Cash Sales
  const expectedDrawerBalance = (Number(activeShift?.opening_cash) || 0) + shiftCashRevenue;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
      
      {/* CARD 1: LIVE SHIFT AUDIT */}
      <div className="bg-slate-900 border-2 border-emerald-500/20 p-6 rounded-[2rem] shadow-2xl relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/5 blur-3xl group-hover:bg-emerald-500/10 transition-all"></div>
        <span className="text-[10px] text-emerald-500 uppercase font-black tracking-widest block mb-2">Live Drawer Audit</span>
        <div className="text-2xl font-mono font-bold text-white">
          {expectedDrawerBalance.toLocaleString()} <span className="text-xs text-emerald-600">UGX</span>
        </div>
        <div className="mt-2 text-[10px] text-slate-500 font-medium uppercase tracking-tight">
          Float + Shift Cash Sales
        </div>
      </div>

      {/* CARD 2: SHIFT PERFORMANCE */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-[2rem] shadow-xl hover:border-slate-700 transition-all">
        <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest block mb-2">Shift Sales Count</span>
        <div className="text-2xl font-mono font-bold text-slate-200">
          {currentShiftSales.length} <span className="text-xs text-slate-600">Orders</span>
        </div>
        <div className="mt-2 text-[10px] text-slate-600 italic">Volume in current session</div>
      </div>

      {/* CARD 3: ASSET VALUE */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-[2rem] shadow-xl hover:border-blue-500/30 transition-all">
        <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest block mb-2">Inventory Value</span>
        <div className="text-2xl font-mono font-bold text-blue-400">
          {totalRetailValue.toLocaleString()} <span className="text-xs text-blue-600">UGX</span>
        </div>
        <div className="mt-2 text-[10px] text-slate-600 italic">Total retail value on shelf</div>
      </div>

      {/* CARD 4: PROJECTED MARGIN */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-[2rem] shadow-xl hover:border-purple-500/30 transition-all">
        <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest block mb-2">Potential Profit</span>
        <div className="text-2xl font-mono font-bold text-purple-400">
          {potentialProfit.toLocaleString()} <span className="text-xs text-purple-600">UGX</span>
        </div>
        <div className="mt-2 text-[10px] text-slate-600 italic">Upon full stock liquidation</div>
      </div>

    </div>
  );
};

export default AnalyticsPulse;