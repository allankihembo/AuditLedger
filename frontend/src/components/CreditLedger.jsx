import React, { useState, useEffect } from 'react';


const CreditLedger = () => {
  const [ledgerData, setLedgerData] = useState({ summary: { total_outstanding: 0, active_debtors: 0 }, debtors: [] });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerHistory, setCustomerHistory] = useState({ payment_history: [], purchase_history: [] });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  const [highlightedRow, setHighlightedRow] = useState(null);
  const [selectedInvoiceGroup, setSelectedInvoiceGroup] = useState(null); 
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentNote, setPaymentNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLedger = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/ledger/ledger-dashboard`);

      const data = await response.json();
      setLedgerData(data);
    } catch (error) { console.error("Fetch Error:", error); }
  };

  const fetchCustomerStatement = async (id) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/ledger/customer-statement/${id}`);

      const data = await response.json();
      setCustomerHistory(data);
    } catch (error) { console.error("Statement Error:", error); }
  };

  useEffect(() => { fetchLedger(); }, []);

  // --- REFINED GROUPING LOGIC ---
  const groupedPurchases = (customerHistory.purchase_history || []).reduce((acc, item) => {
    if (!acc[item.receipt_no]) {
      acc[item.receipt_no] = {
        receipt_no: item.receipt_no,
        sale_date: item.sale_date,
        items: [],
        subtotal: 0,
        amount_bf: item.amount_bf || 0, 
        status: item.status || "Pending" 
      };
    }
    acc[item.receipt_no].items.push(item);
    acc[item.receipt_no].subtotal += (item.total_amount || 0);
    return acc;
  }, {});

  const invoiceList = Object.values(groupedPurchases);

  const renderRiskPills = (days) => {
    if (days < 10) return <span className="bg-emerald-500/20 text-emerald-500 px-3 py-1 rounded-full text-[9px] font-black border border-emerald-500/30">LITE</span>;
    if (days >= 10 && days <= 19) return <span className="bg-orange-500/20 text-orange-500 px-3 py-1 rounded-full text-[9px] font-black border border-orange-500/30">STALE</span>;
    if (days >= 20 && days <= 29) return <span className="bg-red-500/20 text-red-500 px-3 py-1 rounded-full text-[9px] font-black border border-red-500/30">RISK</span>;
    const pillCount = Math.floor(days / 30);
    return (
      <div className="flex gap-1">
        {Array.from({ length: Math.min(pillCount, 3) }).map((_, i) => (
          <span key={i} className="bg-red-600 text-white px-2 py-1 rounded-full text-[8px] font-black animate-pulse">CRITICAL</span>
        ))}
      </div>
    );
  };

  const handleOpenDrawer = (customer) => {
    setSelectedCustomer(customer);
    fetchCustomerStatement(customer.id);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedCustomer(null);
    setSelectedInvoiceGroup(null);
  };
  
  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!paymentAmount || paymentAmount <= 0) return;
    setIsSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/ledger/process-payment`, {

        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: selectedCustomer.id,
          amount: parseFloat(paymentAmount),
          payment_method: paymentMethod,
          note: paymentNote
        }),
      });
      if (response.ok) {
        setHighlightedRow(selectedCustomer.id);
        setTimeout(() => {
          setIsDrawerOpen(false);
          fetchLedger();
          setPaymentAmount("");
        }, 1200);
      }
    } catch (error) { console.error(error); } 
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="relative bg-slate-950 min-h-screen text-slate-200 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 flex justify-between items-center">
          <h2 className="text-xl font-black text-white uppercase tracking-[0.2em]">
            Accounts receivable & debt recovery
          </h2>
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
             <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Total Outstanding</span>
             <div className="text-2xl font-black text-white">UGX {(ledgerData.summary?.total_outstanding || 0).toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-[10px] font-black uppercase text-slate-500 tracking-widest">
              <tr>
                <th className="px-8 py-5">Customer Profile</th>
                <th className="px-8 py-5">Aging Risk</th>
                <th className="px-8 py-5 text-right">Balance Owed</th>
                <th className="px-8 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {(ledgerData.debtors || []).filter(d => d.full_name?.toLowerCase().includes(searchTerm.toLowerCase())).map(debtor => (
                <tr key={debtor.id} className={`transition-all duration-700 ${highlightedRow === debtor.id ? 'bg-emerald-500/20' : 'hover:bg-slate-800/30'}`}>
                  <td className="px-8 py-6">
                    <div className="font-bold text-white uppercase text-sm">{debtor.full_name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{debtor.phone_number}</div>
                  </td>
                  <td className="px-8 py-6">
                    {renderRiskPills(debtor.debt_age_days || 0)}
                  </td>
                  <td className="px-8 py-6 text-right font-black text-lg text-amber-500 font-mono">
                    {(debtor.current_debt || 0).toLocaleString()}
                  </td>
                  <td className="px-8 py-6 text-center">
                    <button onClick={() => handleOpenDrawer(debtor)} className="bg-slate-800 text-slate-300 px-6 py-2 rounded-xl text-[10px] font-black uppercase border border-slate-700">
                      Deep Dive
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-[150] flex justify-end">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={handleCloseDrawer}></div>
          
          <div className="relative w-full max-w-xl bg-slate-900 h-screen shadow-2xl border-l border-slate-800 flex flex-col animate-slide-in overflow-hidden">
            
            <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                <div>
                  <h2 className="text-xl font-black text-white uppercase">{selectedCustomer?.full_name}</h2>
                  <p className="text-lg font-black text-amber-500 font-mono">UGX {(selectedCustomer?.current_debt || 0).toLocaleString()}</p>
                </div>
                <button onClick={handleCloseDrawer} className="text-slate-500 hover:text-white text-2xl">×</button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-10">
                <section className="bg-slate-950 p-6 rounded-3xl border border-emerald-500/20">
                  <h3 className="text-[10px] font-black text-emerald-500 uppercase mb-4 tracking-widest">Confirm Payment</h3>
                  <form onSubmit={handleRecordPayment} className="space-y-4">
                      <input 
                        type="number" 
                        className="w-full bg-slate-900 border border-slate-800 p-4 rounded-xl text-xl font-black text-emerald-400 outline-none"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        placeholder="0.00"
                      />
                      <button disabled={isSubmitting} className="w-full bg-emerald-600 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-emerald-500 transition-all">
                        {isSubmitting ? "UPDATING LEDGER..." : "CONFIRM PAYMENT"}
                      </button>
                  </form>
                </section>

                <section>
                  <h3 className="text-[10px] font-black text-slate-500 uppercase mb-4 tracking-widest">— Credit Purchases</h3>
                  <div className="space-y-3">
                    {invoiceList.map((inv) => (
                       <div 
                        key={inv.receipt_no} 
                        onClick={() => setSelectedInvoiceGroup(inv)}
                        className="flex justify-between items-center bg-slate-950/50 p-5 rounded-2xl border border-slate-800 cursor-pointer hover:border-amber-500 transition-all group"
                       >
                          <div>
                             <div className="flex items-center gap-3">
                                <span className="text-sm font-black text-white group-hover:text-amber-500 transition-colors">#{inv.receipt_no}</span>
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${inv.status === 'Cleared' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'}`}>
                                   {inv.status}
                                </span>
                             </div>
                             <div className="text-[9px] text-slate-500 font-bold mt-1 uppercase">{inv.sale_date ? new Date(inv.sale_date).toLocaleDateString() : ""}</div>
                          </div>
                          <div className="text-right">
                             <div className="text-sm font-black text-slate-300">UGX {(inv.subtotal || 0).toLocaleString()}</div>
                          </div>
                       </div>
                    ))}
                  </div>
                </section>
            </div>

            {selectedInvoiceGroup && (
              <div className="absolute top-0 right-0 bottom-0 w-full z-[160] bg-slate-950 shadow-2xl border-l border-slate-800 flex flex-col animate-slide-in">
                <div className="p-8 border-b border-slate-800 flex items-center gap-4 bg-slate-900">
                  <button onClick={() => setSelectedInvoiceGroup(null)} className="text-slate-500 hover:text-white flex items-center gap-2 text-xs font-black uppercase">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                    Back
                  </button>
                  <h2 className="text-xs font-black text-white uppercase tracking-widest">Invoice Reconciliation</h2>
                </div>
                
                <div className="flex-1 overflow-y-auto p-10 space-y-8">
                   <div className="space-y-4 font-mono">
                      <div className="grid grid-cols-4 text-[9px] font-black text-slate-600 uppercase pb-2 border-b border-slate-800">
                         <div className="col-span-2">Product & Specs</div>
                         <div className="text-center">Qty / Price</div>
                         <div className="text-right">Amount</div>
                      </div>
                      
                      {selectedInvoiceGroup.items.map((item, i) => (
                        <div key={i} className="grid grid-cols-4 text-[11px] py-2 border-b border-slate-900/50">
                           <div className="col-span-2">
                              <div className="text-white font-black uppercase">{item.product_name || "Unknown"}</div>
                              <div className="text-[9px] text-amber-500 font-black italic">{item.product_specs || ""}</div>
                           </div>
                           <div className="text-center text-slate-400">
                              {(item.quantity || 0)} x {(item.unit_price || 0).toLocaleString()}
                           </div>
                           <div className="text-right text-white font-bold">
                              {(item.total_amount || 0).toLocaleString()}
                           </div>
                        </div>
                      ))}
                   </div>

                   <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 space-y-3">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-500">
                         <span>Subtotal</span>
                         <span className="text-white">UGX {(selectedInvoiceGroup.subtotal || 0).toLocaleString()}</span>
                      </div>
                      
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-emerald-500">
                         <span>Amount B/F (Credit)</span>
                         <span>- UGX {(selectedInvoiceGroup.amount_bf || 0).toLocaleString()}</span>
                      </div>

                      <div className="pt-4 border-t border-slate-800 flex justify-between items-end">
                         <div>
                            <span className="text-[10px] text-amber-500 font-black uppercase block">New Total</span>
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${selectedInvoiceGroup.status === 'Cleared' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-black'}`}>
                               {selectedInvoiceGroup.status}
                            </span>
                         </div>
                         <span className="text-2xl font-black text-white font-mono">
                            UGX {((selectedInvoiceGroup.subtotal || 0) - (selectedInvoiceGroup.amount_bf || 0)).toLocaleString()}
                         </span>
                      </div>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-in { animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
      `}</style>
    </div>
  );
};

export default CreditLedger;