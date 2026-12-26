import React, { useEffect, useState } from 'react';

const ProductForm = ({ product, setProduct, handleSubmit }) => {
  // Local states for custom inputs to handle typing without immediate re-renders
  const [customBrand, setCustomBrand] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [isAddingCustomBrand, setIsAddingCustomBrand] = useState(false);
  const [isAddingCustomModel, setIsAddingCustomModel] = useState(false);

  // Dynamic Specs stored in state so "Custom" additions persist during the session
  const [dynamicSpecs, setDynamicSpecs] = useState({
    TYRE: {
      names: ['Tyre'],
      brands: ['Linglong', 'Michelin', 'Pirelli', 'Bridgestone', 'Dunlop', 'Yokohama', 'Triangle'],
      widths: [145, 155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 265, 275, 285],
      profiles: [45, 50, 55, 60, 65, 70, 75, 80, 85],
      rims: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
      treads: ['H/T (Highway)', 'A/T (All-Terrain)', 'M/T (Mud-Terrain)']
    },
    BATTERY: {
      names: ['Battery', 'Solar Battery'],
      brands: ['Exide', 'Lucas', 'Chloride Exide', 'Varta', 'Bosch', 'Korea', 'Panasonic', 'Solite'],
      sizes: ['NS40', 'NS45', 'NS60', 'N50', 'N50Z', 'N70', 'N70Z', 'N100', 'N120', 'N150', 'N200'],
      capacities: ['35Ah', '45Ah', '50Ah', '60Ah', '70Ah', '75Ah', '80Ah', '100Ah', '120Ah', '150Ah', '200Ah'],
      voltages: ['12V', '24V', '6V']
    },
    LUBRICANT: {
      names: ['Engine Oil', 'Gear Oil', 'Brake Fluid', 'ATF', 'Hydraulic Oil', 'Coolant'],
      brands: ['Shell', 'Total', 'Castrol', 'Mobil', 'Oryx', 'City Oil', 'Valvoline'],
      volumes: ['0.5L', '1L', '2L', '3L', '4L', '5L', '20L', '205L']
    },
    FILTERS: {
      names: ['Oil Filter', 'Fuel Filter', 'Air Filter', 'Cabin Filter', 'Hydraulic Filter'],
      brands: ['Genuine', 'Osaka', 'Toyota', 'Bosch', 'GUD', 'Sakura', 'Vic', 'Kyosan'],
      models: ['Premio NV', 'Fielder', 'RunX', 'Hiace KDH', 'Land Cruiser V8', 'Hilux Revo', 'Raum', 'Sienta', 'Harrier']
    }
  });

  useEffect(() => {
    if (product.category !== 'GENERAL' && !product.name) {
      setProduct(prev => ({ ...prev, name: dynamicSpecs[product.category]?.names[0] || product.category }));
    }
  }, [product.category]);

  const updateAttr = (key, value) => {
    setProduct(prev => ({
      ...prev,
      attributes: { ...prev.attributes, [key]: value }
    }));
  };

  const handleCategoryClick = (cat) => {
    setProduct({ 
      ...product, 
      category: cat, 
      attributes: {}, 
      name: cat === 'GENERAL' ? '' : (dynamicSpecs[cat]?.names[0] || cat) 
    });
    setCustomBrand('');
    setCustomModel('');
    setIsAddingCustomBrand(false);
    setIsAddingCustomModel(false);
  };

  const persistCustomValue = (type, key, value) => {
    if (!value.trim()) return;
    setDynamicSpecs(prev => ({
      ...prev,
      [product.category]: {
        ...prev[product.category],
        [type]: [...new Set([...prev[product.category][type], value.trim()])]
      }
    }));
    updateAttr(key, value.trim());
    if (key === 'brand') {
      setIsAddingCustomBrand(false);
      setCustomBrand('');
    } else {
      setIsAddingCustomModel(false);
      setCustomModel('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
      
      {/* COLUMN 1: CORE IDENTITY */}
      <div className="space-y-4 bg-slate-900/50 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex justify-between items-center">
          <h2 className="text-emerald-500 font-bold uppercase text-sm tracking-widest">Core Identity</h2>
          <span className="text-[10px] text-slate-500 font-mono italic uppercase">Audit Ledger v2.5</span>
        </div>

        <div className="flex flex-wrap gap-2 pb-2">
          {['GENERAL', 'TYRE', 'BATTERY', 'LUBRICANT', 'FILTERS'].map((cat) => (
            <button
              key={cat} type="button"
              onClick={() => handleCategoryClick(cat)}
              className={`px-3 py-2 rounded-xl text-[10px] font-black transition-all border ${
                product.category === cat 
                ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:border-slate-700 uppercase'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <label className="text-[10px] text-slate-500 uppercase font-bold">Product Type / Name</label>
          {product.category === 'GENERAL' ? (
            <input 
              type="text"
              placeholder="Enter item name..."
              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-white outline-none focus:border-emerald-500"
              value={product.name || ''}
              onChange={(e) => setProduct({...product, name: e.target.value})}
            />
          ) : (
            <select 
              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-white outline-none focus:border-emerald-500"
              value={product.name}
              onChange={(e) => setProduct({...product, name: e.target.value})}
            >
              {dynamicSpecs[product.category]?.names.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          )}
        </div>

        <input 
          placeholder="Barcode / SKU"
          className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg focus:border-emerald-500 outline-none text-sm font-mono uppercase"
          value={product.barcode || ''}
          onChange={(e) => setProduct({...product, barcode: e.target.value})}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
             <label className="text-[9px] text-slate-500 uppercase ml-1">Buying Price</label>
             <input type="number" placeholder="Cost" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg outline-none focus:border-emerald-500 text-sm font-mono text-emerald-500" value={product.cost_price || ''} onChange={(e) => setProduct({...product, cost_price: parseFloat(e.target.value) || 0})} />
          </div>
          <div className="space-y-1">
             <label className="text-[9px] text-slate-500 uppercase ml-1">Retail Price</label>
             <input type="number" placeholder="Selling" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg outline-none focus:border-emerald-500 text-sm font-mono text-emerald-400 font-bold" value={product.selling_price || ''} onChange={(e) => setProduct({...product, selling_price: parseFloat(e.target.value) || 0})} />
          </div>
        </div>
      </div>

      {/* COLUMN 2: SPECIFICATIONS */}
      <div className="space-y-4 bg-slate-900/50 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <h2 className="text-emerald-500 font-bold uppercase text-sm tracking-widest">Specifications</h2>
        
        {/* BRAND FIELD */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Manufacturer / Brand</label>
          {product.category === 'GENERAL' || isAddingCustomBrand ? (
            <div className="flex gap-2">
               <input 
                autoFocus={isAddingCustomBrand}
                placeholder="Enter Brand Name" 
                className="flex-1 bg-slate-950 border border-emerald-500/50 p-2 rounded text-xs outline-none text-white" 
                value={product.category === 'GENERAL' ? (product.attributes.brand || '') : customBrand} 
                onChange={(e) => {
                  if (product.category === 'GENERAL') updateAttr('brand', e.target.value);
                  else setCustomBrand(e.target.value);
                }} 
              />
              {isAddingCustomBrand && (
                <button 
                  type="button"
                  onClick={() => persistCustomValue('brands', 'brand', customBrand)}
                  className="bg-emerald-500 text-slate-950 px-3 rounded font-black text-[10px] uppercase"
                >Add</button>
              )}
            </div>
          ) : (
            <select 
              className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500"
              value={product.attributes.brand || ''}
              onChange={(e) => {
                if (e.target.value === 'OTHER') setIsAddingCustomBrand(true);
                else updateAttr('brand', e.target.value);
              }}
            >
              <option value="">Select Brand</option>
              {dynamicSpecs[product.category]?.brands?.map(b => <option key={b} value={b}>{b}</option>)}
              <option value="OTHER" className="text-emerald-500 font-bold">+ Custom Brand</option>
            </select>
          )}
        </div>

        {/* TYRE SPECIFIC FIELDS */}
        {product.category === 'TYRE' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="grid grid-cols-3 gap-2">
              <select className="bg-slate-950 border border-slate-800 p-2 rounded text-[10px]" onChange={(e) => updateAttr('width', e.target.value)}>
                <option>Width</option>{dynamicSpecs.TYRE.widths.map(w => <option key={w} value={w}>{w}</option>)}
              </select>
              <select className="bg-slate-950 border border-slate-800 p-2 rounded text-[10px]" onChange={(e) => updateAttr('profile', e.target.value)}>
                <option>Profile</option>{dynamicSpecs.TYRE.profiles.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <select className="bg-slate-950 border border-slate-800 p-2 rounded text-[10px]" onChange={(e) => updateAttr('rim', e.target.value)}>
                <option>Rim</option>{dynamicSpecs.TYRE.rims.map(r => <option key={r} value={r}>R{r}</option>)}
              </select>
            </div>
            <select className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs" onChange={(e) => updateAttr('tread', e.target.value)}>
               <option>Select Tread Pattern</option>
               {dynamicSpecs.TYRE.treads.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}

        {/* BATTERY SPECIFIC FIELDS */}
        {product.category === 'BATTERY' && (
          <div className="space-y-3 animate-in fade-in">
             <div className="grid grid-cols-2 gap-2">
               <select className="bg-slate-950 border border-slate-800 p-2 rounded text-xs" onChange={(e) => updateAttr('size_code', e.target.value)}>
                 <option>Size (NS40, etc)</option>{dynamicSpecs.BATTERY.sizes.map(s => <option key={s} value={s}>{s}</option>)}
               </select>
               <select className="bg-slate-950 border border-slate-800 p-2 rounded text-xs" onChange={(e) => updateAttr('ah', e.target.value)}>
                 <option>Amperage (Ah)</option>{dynamicSpecs.BATTERY.capacities.map(a => <option key={a} value={a}>{a}</option>)}
               </select>
             </div>
             <div className="grid grid-cols-2 gap-2 bg-slate-950 p-2 rounded border border-slate-800">
                <label className="flex items-center gap-2 text-[10px] text-slate-400">
                  <input type="checkbox" onChange={(e) => updateAttr('maintenance_free', e.target.checked)} /> Maint. Free
                </label>
                <select className="bg-slate-900 border-none text-[10px] text-emerald-500" onChange={(e) => updateAttr('polarity', e.target.value)}>
                  <option value="L">L (Left)</option><option value="R">R (Right)</option>
                </select>
             </div>
             <select className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs" onChange={(e) => updateAttr('voltage', e.target.value)}>
                {dynamicSpecs.BATTERY.voltages.map(v => <option key={v} value={v}>{v}</option>)}
             </select>
          </div>
        )}

        {/* LUBRICANT SPECIFIC FIELDS */}
        {product.category === 'LUBRICANT' && (
          <div className="space-y-3 animate-in fade-in">
            <input 
              placeholder="Sub-brand eg. Rubia XT" 
              className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500"
              onChange={(e) => updateAttr('sub_brand', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <select className="bg-slate-950 border border-slate-800 p-2 rounded text-xs" onChange={(e) => updateAttr('volume', e.target.value)}>
                <option>Volume</option>{dynamicSpecs.LUBRICANT.volumes.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
              <div className="flex items-center justify-around bg-slate-950 border border-slate-800 rounded p-1">
                <label className="text-[9px] flex items-center gap-1 text-slate-400"><input type="radio" name="fuel" onChange={() => updateAttr('engine_fuel', 'Petrol')} /> Petrol</label>
                <label className="text-[9px] flex items-center gap-1 text-slate-400"><input type="radio" name="fuel" onChange={() => updateAttr('engine_fuel', 'Diesel')} /> Diesel</label>
              </div>
            </div>
          </div>
        )}

        {/* FILTERS SPECIFIC FIELDS */}
        {product.category === 'FILTERS' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="flex gap-2">
              {isAddingCustomModel ? (
                <>
                  <input autoFocus placeholder="Enter Model" className="flex-1 bg-slate-950 border border-emerald-500/50 p-2 rounded text-xs" value={customModel} onChange={(e) => setCustomModel(e.target.value)} />
                  <button type="button" onClick={() => persistCustomValue('models', 'model_compatibility', customModel)} className="bg-emerald-500 text-slate-950 px-2 rounded text-[10px] font-bold">ADD</button>
                </>
              ) : (
                <select 
                  className="flex-1 bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500"
                  value={product.attributes.model_compatibility || ''}
                  onChange={(e) => e.target.value === 'OTHER' ? setIsAddingCustomModel(true) : updateAttr('model_compatibility', e.target.value)}
                >
                  <option value="">Model Compatibility</option>
                  {dynamicSpecs.FILTERS.models.map(m => <option key={m} value={m}>{m}</option>)}
                  <option value="OTHER" className="text-emerald-500 font-bold">+ Custom Model</option>
                </select>
              )}
            </div>
            <input 
              placeholder="Part Number (e.g. 90915-10001)" 
              className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500 font-mono uppercase" 
              onChange={(e) => updateAttr('part_number', e.target.value)} 
            />
          </div>
        )}

        {/* GENERAL FALLBACK */}
        {product.category === 'GENERAL' && (
          <div className="space-y-3 animate-in slide-in-from-top-2">
            <input placeholder="Model / Compatibility" className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500" onChange={(e) => updateAttr('model_compatibility', e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Size / Dimensions" className="bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500" onChange={(e) => updateAttr('size', e.target.value)} />
              <input placeholder="Part Number" className="bg-slate-950 border border-slate-800 p-2 rounded text-xs outline-none focus:border-emerald-500 uppercase font-mono" onChange={(e) => updateAttr('part_number', e.target.value)} />
            </div>
          </div>
        )}

        <div className="pt-2">
          <label className="text-[10px] text-slate-500 uppercase block mb-1 font-bold text-center">In-Stock Count</label>
          <input 
            type="number" className="w-full bg-emerald-500/5 border border-emerald-500/20 p-2 rounded-xl text-emerald-500 font-bold text-2xl text-center outline-none"
            value={product.stock_quantity || ''}
            onChange={(e) => setProduct({...product, stock_quantity: parseInt(e.target.value) || 0})}
          />
        </div>
      </div>

      <button type="submit" className="md:col-span-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-2xl transition-all shadow-lg uppercase tracking-widest active:scale-95">
        Commit Item to Audit Ledger
      </button>
    </form>
  );
};

export default ProductForm;