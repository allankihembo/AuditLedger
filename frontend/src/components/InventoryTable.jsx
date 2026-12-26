import React, { useState, useMemo, useEffect } from 'react';
import { Search, Archive, RotateCcw as Restore, Trash2 } from 'lucide-react';

const InventoryTable = ({ inventory, fetchInventory, handleRestock, searchTerm, setSearchTerm }) => {
  const [activeRestockId, setActiveRestockId] = useState(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [viewStatus, setViewStatus] = useState('active');

  // --- API HANDLERS ---
  const handleToggleArchive = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/products/toggle-archive/${id}`, {
        method: 'PUT',
      });
      if (response.ok) fetchInventory(viewStatus);
    } catch (error) {
      console.error("Failed to update status", error);
    }
  };

  const handleHardDelete = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/products/delete-product/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchInventory(viewStatus);
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  useEffect(() => {
    fetchInventory(viewStatus);
  }, [viewStatus]);

  // --- DEEP SEARCH LOGIC ---
  const filteredInventory = useMemo(() => {
    const lowSearch = searchTerm.toLowerCase();
    return inventory.filter(item => {
      const coreData = [
        item.name,
        item.category,
        item.barcode,
      ].some(val => val?.toString().toLowerCase().includes(lowSearch));

      let attrs = item.attributes;
      if (typeof attrs === 'string') try { attrs = JSON.parse(attrs); } catch { attrs = {}; }
      
      const attributeData = attrs && Object.values(attrs).some(val =>
        val?.toString().toLowerCase().includes(lowSearch)
      );

      return coreData || attributeData;
    });
  }, [searchTerm, inventory]);

  const submitRestock = (id) => {
    const qty = parseInt(restockAmount);
    if (!isNaN(qty) && qty !== 0) {
      handleRestock(id, qty);
    }
    setActiveRestockId(null);
    setRestockAmount('');
  };

  // --- SPECIFICATION BADGES ---
  const renderSpecBadges = (item) => {
    let attrs = item.attributes;
    if (typeof attrs === 'string') try { attrs = JSON.parse(attrs); } catch { attrs = {}; }
    attrs = attrs || {};
    
    const badgeStyle = "bg-slate-950 border border-slate-800 text-[9px] px-1.5 py-0.5 rounded text-slate-400 font-mono tracking-tighter uppercase";

    if (item.category === 'TYRE') {
      return (
        <div className="flex flex-wrap gap-1 mt-1">
          {attrs.width && attrs.profile && <span className={badgeStyle}>{attrs.width}/{attrs.profile}</span>}
          {attrs.rim && <span className={badgeStyle}>R{attrs.rim}</span>}
          {attrs.tread && <span className="bg-emerald-500/10 border border-emerald-500/20 text-[9px] px-1.5 py-0.5 rounded text-emerald-500 font-bold uppercase tracking-tighter">{attrs.tread}</span>}
        </div>
      );
    }
    if (item.category === 'BATTERY') {
      return (
        <div className="flex flex-wrap gap-1 mt-1">
          {attrs.size_code && <span className={badgeStyle}>{attrs.size_code}</span>}
          {attrs.ah && <span className={badgeStyle}>{attrs.ah}</span>}
          {attrs.voltage && <span className={badgeStyle}>{attrs.voltage}</span>}
        </div>
      );
    }
    return <span className="text-[10px] text-slate-600 italic">Standard Item</span>;
  };

  return (
    <section className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* HEADER SECTION */}
      <div className="p-6 border-b border-slate-800 bg-slate-900 flex flex-col lg:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${viewStatus === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
              {viewStatus === 'active' ? <Search size={20} /> : <Archive size={20} />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white whitespace-nowrap">
                {viewStatus === 'active' ? 'Live Inventory' : 'Archive'}
              </h2>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Stock Audit Console</p>
            </div>
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button onClick={() => setViewStatus('active')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewStatus === 'active' ? 'bg-emerald-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
              Live
            </button>
            <button onClick={() => setViewStatus('archived')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewStatus === 'archived' ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
              Archive
            </button>
          </div>

          <div className="relative w-full md:w-64 group">
            <input type="text" placeholder="Search by name, barcode, or spec..." 
              className="w-full bg-slate-950 border border-slate-800 p-2 px-4 pl-10 rounded-xl text-sm focus:border-emerald-500 outline-none transition-all text-emerald-400 font-mono placeholder:text-slate-600"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <Search className="absolute left-3 top-2.5 text-slate-700 group-focus-within:text-emerald-500" size={16} />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[10px] text-slate-500 font-bold uppercase whitespace-nowrap">
            {filteredInventory.length} Items Found
          </span>
          <button onClick={() => fetchInventory(viewStatus)} className="text-[10px] text-emerald-500 font-black hover:text-white transition-all uppercase tracking-widest border-2 border-emerald-500/20 px-4 py-2 rounded-xl hover:bg-emerald-500/10 active:scale-95">
            Sync
          </button>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950 text-slate-500 text-[10px] uppercase tracking-widest border-b border-slate-800">
              <th className="p-4 pl-6">Catalog Item</th>
              <th className="p-4">Classification</th>
              <th className="p-4">Technical Specs</th>
              <th className="p-4 text-right">Unit Price</th>
              <th className="p-4 text-center">Available</th>
              <th className="p-4 pr-6 text-right">Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filteredInventory.map((item) => (
              <tr key={item.id} className={`${(item.is_archived) ? 'opacity-80 bg-slate-900/40' : ''} hover:bg-emerald-500/5 transition-colors group`}>
                <td className="p-4 pl-6">
                  <div className="font-bold text-white group-hover:text-emerald-400 transition-colors uppercase tracking-tight text-sm">{item.name}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1 opacity-60">ID: {item.barcode}</div>
                </td>
                <td className="p-4">
                  <span className="bg-slate-800 text-slate-300 text-[9px] px-2 py-1 rounded-full uppercase font-black tracking-tighter border border-slate-700">{item.category}</span>
                </td>
                <td className="p-4">
                  <div className="text-[11px] text-slate-300 font-semibold mb-0.5">
                    {(() => {
                      let a = item.attributes;
                      if (typeof a === 'string') try { a = JSON.parse(a); } catch { a = {}; }
                      return a?.brand || 'Generic';
                    })()}
                  </div>
                  {renderSpecBadges(item)}
                </td>
                <td className="p-4 text-right">
                  <div className="text-emerald-400 font-mono font-black text-sm">{Number(item.selling_price).toLocaleString()}</div>
                  <div className="text-[9px] text-slate-600 uppercase font-bold tracking-tighter">UGX</div>
                </td>
                <td className="p-4 text-center">
                  <div className={`inline-block min-w-[50px] py-1 rounded-lg font-black text-sm ${item.stock_quantity < 5 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {item.stock_quantity}
                  </div>
                </td>
                <td className="p-4 pr-6 text-right">
                  <div className="flex justify-end gap-2 items-center">
                    {viewStatus === 'active' ? (
                      <div className="flex items-center gap-1">
                        {activeRestockId === item.id ? (
                          <div className="flex items-center gap-1 animate-in fade-in slide-in-from-right-2 duration-200">
                            <input autoFocus type="number" placeholder="0" className="w-16 bg-slate-950 border border-emerald-500 rounded-lg px-2 py-1 text-xs text-emerald-400 outline-none"
                              value={restockAmount} onChange={(e) => setRestockAmount(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && submitRestock(item.id)} />
                            <button onClick={() => submitRestock(item.id)} className="bg-emerald-500 text-slate-950 p-1.5 rounded-lg hover:bg-emerald-400">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => setActiveRestockId(item.id)} className="bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white border border-blue-500/30 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all active:scale-95 uppercase tracking-tighter">
                            Adjust Stock
                          </button>
                        )}

                        {/* REMOVED TRASH2 BUTTON FROM HERE */}
                        <button onClick={() => handleToggleArchive(item.id)} className="p-2 text-slate-600 hover:text-amber-500 hover:bg-amber-500/10 rounded-xl transition-all" title="Archive Item">
                          <Archive size={18} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleToggleArchive(item.id)} className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-slate-950 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all">
                          <Restore size={14} /> RESTORE
                        </button>
                        <button onClick={() => handleHardDelete(item.id)} className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-600/10 rounded-xl transition-all" title="Permanent Delete">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default InventoryTable;