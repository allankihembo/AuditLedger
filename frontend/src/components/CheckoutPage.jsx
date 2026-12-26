import React, { useState, useEffect } from 'react';
import ItemDiscovery from './checkout/ItemDiscovery';
import ActiveBasket from './checkout/ActiveBasket';
import SettlementPanel from './checkout/SettlementPanel';
import ReceiptOverlay from './checkout/ReceiptOverlay';

const CheckoutPage = ({ cart, setCart, inventory, activeShift }) => {
  const [isCredit, setIsCredit] = useState(false);
  const [amountPaidNow, setAmountPaidNow] = useState(0);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ full_name: '', phone_number: '' });
  const [saleSuccess, setSaleSuccess] = useState(false);
  const [receiptDetails, setReceiptDetails] = useState(null);

  const grandTotal = cart.reduce((acc, item) => acc + (item.selling_price * item.quantity), 0);

  useEffect(() => {
    if (!isCredit) { setAmountPaidNow(grandTotal); } 
    else { setAmountPaidNow(0); }
  }, [isCredit, grandTotal]);

  const updateCart = (product, action) => {
    const existing = cart.find(item => item.id === product.id);
    if (action === 'add') {
      if (existing) {
        setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      } else {
        setCart([...cart, { ...product, quantity: 1 }]);
      }
    } else if (action === 'subtract' && existing?.quantity > 1) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity - 1 } : item));
    } else if (action === 'delete') {
      setCart(cart.filter(item => item.id !== product.id));
    }
  };

  const handleCustomerSearch = async (searchTerm) => {
    setCustomerSearch(searchTerm);
    if (searchTerm.length > 1) {
      try {
        const response = await fetch(`http://localhost:8000/customers/search-customers?query=${searchTerm}`);
        const data = await response.json();
        setSearchResults(data);
      } catch (error) { console.error("Search error:", error); }
    } else { setSearchResults([]); }
  };

  const handleAddCustomer = async () => {
    try {
      const response = await fetch('http://localhost:8000/customers/add-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      });
      if (response.ok) {
        const result = await response.json();
        setSelectedCustomer({ id: result.customer_id, full_name: newCustomer.full_name, current_debt: 0 });
        setShowAddCustomer(false);
        setNewCustomer({ full_name: '', phone_number: '' });
      }
    } catch (error) { alert("Failed to add customer"); }
  };

  const handleFinalize = async () => {
    // BLOCKER: Prevent sales if no shift is active
    if (!activeShift?.id) {
      alert("No active shift found! Please open a shift before recording sales.");
      return;
    }

    setIsProcessing(true);
    
    const saleData = {
      items: cart.map(item => ({ product_id: item.id, quantity: item.quantity })),
      payment_type: isCredit ? 'credit' : 'cash',
      customer_id: selectedCustomer ? selectedCustomer.id : null,
      amount_paid: parseFloat(amountPaidNow) || 0,
      shift_id: activeShift.id, // Mandatory
      user_id: activeShift.user_id // Mandatory
    };

    try {
      const response = await fetch('http://localhost:8000/sales/record-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData),
      });
      
      if (response.ok) {
        const result = await response.json();
        setReceiptDetails(result);
        setSaleSuccess(true); 
      } else {
        const errorData = await response.json();
        alert(`Transaction failed: ${errorData.detail}`);
      }
    } catch (error) { 
      alert("Network error: Could not reach the server."); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  return (
    <div className="relative flex flex-col xl:flex-row gap-4 p-4 bg-slate-950 min-h-[85vh] text-slate-200">
      
      {/* SHIFT WARNING INDICATOR (Optional visual cue) */}
      {!activeShift?.id && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] bg-red-600 text-white px-6 py-2 rounded-full font-bold text-xs animate-pulse uppercase tracking-widest shadow-2xl">
          ⚠️ Shift is Closed. Please open a shift to trade.
        </div>
      )}

      {/* COLUMN 1: Item Discovery */}
      <ItemDiscovery 
        inventory={inventory} 
        onUpdateCart={updateCart} 
      />

      {/* COLUMN 2: Active Basket */}
      <ActiveBasket 
        cart={cart} 
        onUpdateCart={updateCart} 
        grandTotal={grandTotal} 
      />

      {/* COLUMN 3: Settlement */}
      <SettlementPanel 
        isCredit={isCredit}
        setIsCredit={setIsCredit}
        customerSearch={customerSearch}
        handleCustomerSearch={handleCustomerSearch}
        searchResults={searchResults}
        selectedCustomer={selectedCustomer}
        setSelectedCustomer={setSelectedCustomer}
        setShowAddCustomer={setShowAddCustomer}
        amountPaidNow={amountPaidNow}
        setAmountPaidNow={setAmountPaidNow}
        handleFinalize={handleFinalize}
        cart={cart}
        isProcessing={isProcessing}
        isDisabled={!activeShift?.id} // You can pass this to SettlementPanel to gray out buttons
      />

      {/* MODALS */}
      {showAddCustomer && (
         <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl w-full max-w-md shadow-2xl">
              <h3 className="text-xl font-bold text-white mb-2">New Debtor Profile</h3>
              <div className="space-y-4">
                <input type="text" placeholder="Full Name" className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl outline-none focus:border-amber-500 text-white" value={newCustomer.full_name} onChange={(e) => setNewCustomer({...newCustomer, full_name: e.target.value})} />
                <input type="text" placeholder="Phone Number" className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl outline-none focus:border-amber-500 text-white" value={newCustomer.phone_number} onChange={(e) => setNewCustomer({...newCustomer, phone_number: e.target.value})} />
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setShowAddCustomer(false)} className="flex-1 py-3 text-slate-400 font-bold uppercase text-[10px]">Cancel</button>
                  <button onClick={handleAddCustomer} className="flex-1 bg-amber-600 py-3 rounded-xl font-bold uppercase text-[10px] text-white">Create Profile</button>
                </div>
              </div>
            </div>
         </div>
      )}

      {/* SUCCESS OVERLAY */}
      <ReceiptOverlay 
        saleSuccess={saleSuccess}
        isCredit={isCredit}
        receiptDetails={receiptDetails}
        selectedCustomer={selectedCustomer}
        cart={cart}
        grandTotal={grandTotal}
        setCart={setCart}
        onClose={() => setSaleSuccess(false)} // Ensure you can clear the success state
      />

    </div>
  );
};

export default CheckoutPage;