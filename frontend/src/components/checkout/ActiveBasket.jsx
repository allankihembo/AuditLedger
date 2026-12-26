import React from 'react';

const ActiveBasket = ({ cart, onUpdateCart, grandTotal }) => {
  return (
    <div className="flex-1 bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex flex-col">
      {/* Header with Icon */}
      <div className="flex items-center gap-2 mb-4">
        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <h2 className="text-[10px] font-black uppercase tracking-widest text-blue-500">
          2. Active Basket
        </h2>
      </div>
      
      {/* Scrolling List of Items */}
      <div className="flex-1 overflow-y-auto space-y-3 min-h-[300px]">
        {cart.map(item => (
          <div key={item.id} className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800 flex justify-between items-center group">
            <div className="flex-1">
              <span className="text-xs font-bold uppercase text-white">{item.name}</span>
              <div className="text-[9px] text-slate-500 italic block">
                {item.attributes?.brand ? `${item.attributes.brand} ${item.attributes.width || ''}` : 'Standard'}
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-1">
                 {item.quantity} x {item.selling_price.toLocaleString()} = <span className="text-blue-400">{(item.selling_price * item.quantity).toLocaleString()}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1">
              <button onClick={() => onUpdateCart(item, 'subtract')} className="w-7 h-7 rounded-lg bg-slate-800 text-amber-500 hover:bg-slate-700">-</button>
              <span className="w-6 text-center text-xs text-white">{item.quantity}</span>
              <button onClick={() => onUpdateCart(item, 'add')} className="w-7 h-7 rounded-lg bg-slate-800 text-emerald-500 hover:bg-slate-700">+</button>
              <button onClick={() => onUpdateCart(item, 'delete')} className="ml-2 text-rose-500 hover:scale-110 transition-transform">×</button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer: Grand Total */}
      <div className="pt-4 border-t-2 border-dashed border-slate-800 text-right">
         <span className="text-[9px] font-black text-emerald-500 uppercase">Grand Total (UGX)</span>
         <div className="text-3xl font-black font-mono text-white tracking-tighter">
           {grandTotal.toLocaleString()}
         </div>
      </div>
    </div>
  );
};

export default ActiveBasket;
