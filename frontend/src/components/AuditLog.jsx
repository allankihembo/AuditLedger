import React from 'react';

const AuditLog = ({ salesHistory }) => {
  return (
    <section className="bg-slate-900/30 rounded-3xl border border-slate-800/50 overflow-hidden shadow-xl mt-12">
      {/* HEADER WITH REVENUE CALCULATION */}
      <div className="p-6 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/20">
        <h2 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Transaction Audit Log</h2>
        <div className="text-emerald-400 font-mono text-sm bg-emerald-500/10 px-4 py-1 rounded-full border border-emerald-500/20">
          Total Revenue: {salesHistory.reduce((acc, curr) => acc + (curr.total_price || 0), 0).toLocaleString()} UGX
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/50 text-[9px] uppercase tracking-widest text-slate-600 border-b border-slate-800/50">
              <th className="p-4 font-black">Item</th>
              <th className="p-4 font-black">Specs</th>
              <th className="p-4 font-black text-center">Qty</th>
              <th className="p-4 text-right font-black">Amount</th>
              <th className="p-4 text-right font-black">Date & Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/30">
            {salesHistory.map((sale, index) => (
              <tr key={index} className="text-[11px] text-slate-400 hover:bg-slate-800/20 transition-colors">
                {/* ITEM COLUMN */}
                <td className="p-4 font-bold text-slate-200">
                  {sale.product_name || "Unknown Product"}
                </td>

                {/* SPECS COLUMN (BRAND | MODEL) */}
                <td className="p-4">
                  <span className="text-[10px] text-slate-500 uppercase">
                    {sale.attributes?.brand || 'N/A'} | {sale.attributes?.model || 'N/A'}
                  </span>
                </td>

                {/* QUANTITY COLUMN */}
                <td className="p-4 text-center">
                  <span className="bg-slate-800 px-2 py-0.5 rounded text-emerald-500 font-bold border border-slate-700">
                    x{sale.quantity}
                  </span>
                </td>

                {/* TOTAL PRICE COLUMN */}
                <td className="p-4 text-right font-mono text-emerald-500/70 font-bold text-xs">
                  +{Number(sale.total_price).toLocaleString()}
                </td>

                {/* DATE & RECEIPT COLUMN */}
                <td className="p-4 text-right">
                  <div className="text-[10px] text-slate-300 font-bold">
                    {new Date(sale.sale_date).toLocaleDateString()}
                  </div>
                  <div className="text-[9px] text-slate-600 italic font-mono uppercase">
                    RCPT: {sale.receipt_no || 'MANUAL'}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {salesHistory.length === 0 && (
          <div className="p-12 text-center text-slate-700 text-xs uppercase tracking-widest italic">
            No sales logged in this session.
          </div>
        )}
      </div>
    </section>
  );
};

export default AuditLog;