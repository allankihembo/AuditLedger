import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronUp, Search, Filter, RotateCcw } from 'lucide-react';

const ItemDiscovery = ({ inventory, onUpdateCart }) => {
  const [itemSearch, setItemSearch] = useState("");
  const [selectedSpecs, setSelectedSpecs] = useState({});
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // 1. Determine if the search matches a Category (Case-Insensitive)
  const activeCategory = useMemo(() => {
    if (!itemSearch) return null;
    const search = itemSearch.toUpperCase();
    const categories = ['TYRE', 'BATTERY', 'LUBRICANT', 'FILTERS'];
    return categories.find(cat => search.includes(cat)) || null;
  }, [itemSearch]);

  // 2. Extract Unique Specs from inventory dynamically based on the category
  const availableSpecs = useMemo(() => {
    if (!activeCategory) return {};
    
    const categoryItems = inventory.filter(item => 
      item.category?.toUpperCase() === activeCategory
    );
    
    const specs = {};
    categoryItems.forEach(item => {
      let attrs = item.attributes;
      if (typeof attrs === 'string') {
        try { attrs = JSON.parse(attrs); } catch (e) { attrs = null; }
      }

      if (attrs && typeof attrs === 'object') {
        Object.entries(attrs).forEach(([key, value]) => {
          if (!specs[key]) specs[key] = new Set();
          if (value) specs[key].add(value);
        });
      }
    });

    return Object.fromEntries(
      Object.entries(specs).map(([key, set]) => [key, Array.from(set).sort()])
    );
  }, [activeCategory, inventory]);

  useEffect(() => {
    if (activeCategory) setIsPanelOpen(true);
  }, [activeCategory]);

  // 3. OMNI-SEARCH FILTER LOGIC
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const searchLower = itemSearch.toLowerCase();
      
      // Parse attributes for deep searching
      let attrs = item.attributes;
      if (typeof attrs === 'string') {
        try { attrs = JSON.parse(attrs); } catch (e) { attrs = {}; }
      }

      // --- Omni-Search: Combine all possible searchable strings ---
      // includes Name, Barcode, Category, and EVERY value inside the attributes JSON
      const attributeValues = attrs ? Object.values(attrs).join(" ").toLowerCase() : "";
      const searchableString = `
        ${item.name || ""} 
        ${item.barcode || ""} 
        ${item.category || ""} 
        ${attributeValues}
      `.toLowerCase();

      const matchesText = searchableString.includes(searchLower);

      // --- Configurator Dropdown Filtering ---
      const matchesSpecs = Object.entries(selectedSpecs).every(([key, value]) => {
        return !value || attrs?.[key]?.toString() === value.toString();
      });

      // --- Category Lockdown (If a category is specifically detected in search) ---
      const itemCat = item.category?.toUpperCase();
      const matchesCategory = !activeCategory || itemCat === activeCategory;

      return matchesText && matchesSpecs && matchesCategory;
    }).slice(0, 8);
  }, [itemSearch, selectedSpecs, activeCategory, inventory]);

  const handleSpecChange = (key, value) => {
    setSelectedSpecs(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setSelectedSpecs({});
    setItemSearch("");
    setIsPanelOpen(false);
  };

  return (
    <div className="flex-1 bg-slate-900/40 border border-slate-800 rounded-3xl p-5 shadow-2xl backdrop-blur-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">
          1. Item Discovery
        </h2>
        {activeCategory && (
          <button 
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-emerald-500 transition-all bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700"
          >
            <Filter size={12} />
            {activeCategory} CONFIGURATOR {isPanelOpen ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
          </button>
        )}
      </div>
      
      <div className="relative mb-4 group">
        <input 
          type="text" 
          placeholder="Search brand, size, name or barcode..."
          value={itemSearch}
          onChange={(e) => setItemSearch(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3.5 pl-12 focus:border-emerald-500/50 outline-none text-sm font-mono text-white transition-all shadow-inner"
        />
        <Search className="absolute left-4 top-4 text-slate-700 group-focus-within:text-emerald-500 transition-colors" size={18} />
      </div>

      {/* SMART SLIDE-DOWN PANEL */}
      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isPanelOpen && activeCategory ? 'max-h-[500px] opacity-100 mb-6' : 'max-h-0 opacity-0'}`}>
        <div className="bg-slate-950/80 border border-slate-800/50 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-3 gap-3 shadow-2xl border-t-2 border-t-emerald-500/20">
          {Object.entries(availableSpecs).map(([specKey, values]) => (
            <div key={specKey} className="space-y-1">
              <label className="text-[9px] uppercase font-black text-slate-600 ml-1 tracking-tighter">
                {specKey.replace('_', ' ')}
              </label>
              <div className="relative">
                <select 
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] text-slate-300 outline-none focus:border-emerald-500/30 appearance-none cursor-pointer pr-8"
                  value={selectedSpecs[specKey] || ""}
                  onChange={(e) => handleSpecChange(specKey, e.target.value)}
                >
                  <option value="">All {specKey.replace('_', ' ')}s</option>
                  {values.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-2.5 text-slate-600 pointer-events-none" size={14} />
              </div>
            </div>
          ))}
          <button 
            onClick={clearFilters}
            className="col-span-full mt-2 text-[9px] font-bold text-rose-500/80 uppercase tracking-widest hover:text-rose-400 transition-colors py-2 border-t border-slate-800/30 flex items-center justify-center gap-2"
          >
            <RotateCcw size={12} /> Reset Discovery
          </button>
        </div>
      </div>

      {/* SEARCH RESULTS TABLE */}
      <div className="min-h-[200px] overflow-x-auto">
        <table className="w-full text-left text-xs border-separate border-spacing-y-2">
          <tbody>
            {filteredInventory.map(item => {
              let attrs = item.attributes;
              if (typeof attrs === 'string') {
                try { attrs = JSON.parse(attrs); } catch (e) { attrs = {}; }
              }

              return (
                <tr key={item.id} className="group bg-slate-950/20 hover:bg-emerald-500/[0.03] transition-all">
                  <td className="py-3 px-3 rounded-l-2xl border-y border-l border-slate-800/40 group-hover:border-emerald-500/20">
                    <div className="font-bold uppercase text-slate-200 tracking-tight">{item.name}</div>
                    <div className="text-[9px] text-slate-500 font-mono mt-0.5">{item.barcode}</div>
                  </td>
                  <td className="py-3 px-3 border-y border-slate-800/40 group-hover:border-emerald-500/20">
                    <div className="text-emerald-500/80 font-black uppercase text-[10px] tracking-tighter">
                      {attrs?.brand || 'Generic'}
                    </div>
                    <div className="text-slate-500 text-[10px] font-medium">
                      {item.category === 'TYRE' ? `${attrs?.width || '-'}/${attrs?.profile || '-'}-R${attrs?.rim || '-'}` : item.category}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-blue-400 font-bold border-y border-slate-800/40 group-hover:border-emerald-500/20">
                    {Number(item.selling_price).toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right rounded-r-2xl border-y border-r border-slate-800/40 group-hover:border-emerald-500/20">
                    <button 
                      onClick={() => onUpdateCart(item, 'add')} 
                      className="w-9 h-9 bg-slate-900 border border-slate-800 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-500 transition-all flex items-center justify-center active:scale-90 shadow-lg"
                    >
                      <span className="text-xl font-light">+</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {filteredInventory.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-slate-700 font-black uppercase text-[10px] tracking-[0.3em]">No items match your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemDiscovery;