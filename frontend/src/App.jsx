import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AuditLog from './components/AuditLog';
import ProductForm from './components/ProductForm';
import InventoryTable from './components/InventoryTable';
import AnalyticsPulse from './components/AnalyticsPulse';
import CheckoutPage from './components/CheckoutPage';
import CreditLedger from './components/CreditLedger'; 
import OpenShiftModal from './components/OpenShiftModal'; 
import CloseShiftModal from './components/CloseShiftModal'; 
import ShiftHeader from './components/ShiftHeader'; 
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen'; // NEW IMPORT

function App() {
  const [inventory, setInventory] = useState([]);
  const [salesHistory, setSalesHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]); 
  const [activeShift, setActiveShift] = useState(null);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false); // NEW STATE
  
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('audit_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [product, setProduct] = useState({
    barcode: '',
    name: '',
    category: 'Spare Parts',
    cost_price: 0,
    selling_price: 0,
    stock_quantity: 0,
    attributes: { brand: '', model: '' } 
  });

  const handleLogout = () => {
    localStorage.removeItem('audit_user');
    setCurrentUser(null);
    setActiveShift(null);
  };

  const checkActiveShift = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch(`http://127.0.0.1:8000/shifts/active/${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.id) {
          setActiveShift(data);
        } else {
          setActiveShift(null);
        }
      } else {
        setActiveShift(null);
      }
    } catch (error) {
      console.error("Shift Sync Error:", error);
      setActiveShift(null);
    }
  };

  const handleShiftClose = (reconciliationData) => {
    setActiveShift(null);
    setShowCloseModal(false);
    fetchSalesHistory();
  };

  const fetchInventory = async (status = 'active') => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/products/inventory?status=${status}`);
      if (response.ok) {
        const data = await response.json();
        setInventory(data);
      }
    } catch (error) {
      console.error("Inventory Sync Error:", error);
    }
  };

  const fetchSalesHistory = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/sales/sales-history');
      if (response.ok) {
        const data = await response.json();
        setSalesHistory(data);
      }
    } catch (error) {
      console.error("Sales History Sync Error:", error);
    }
  };

  const handleRestock = async (productId, quantity) => {
    if (!quantity || quantity <= 0) return;
    try {
      const response = await fetch('http://127.0.0.1:8000/products/restock-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: quantity }), 
      });
      if (response.ok) fetchInventory();
    } catch (error) {
      console.error("Restock Error:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://127.0.0.1:8000/products/add-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (response.ok) {
        setProduct({
          barcode: '', name: '', category: 'Spare Parts',
          cost_price: 0, selling_price: 0, stock_quantity: 0,
          attributes: { brand: '', model: '' }
        });
        fetchInventory(); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (currentUser) {
      checkActiveShift();
      fetchInventory('active');
      fetchSalesHistory();
    }
  }, [currentUser]);

  // UPDATED CONDITIONAL RENDERING
  if (!currentUser) {
    return isRegistering ? (
      <RegisterScreen onBackToLogin={() => setIsRegistering(false)} />
    ) : (
      <LoginScreen 
        onLogin={(user) => {
          localStorage.setItem('audit_user', JSON.stringify(user));
          setCurrentUser(user);
        }} 
        onNavigateToRegister={() => setIsRegistering(true)}
      />
    );
  }

  return (
    <Router>
      <div className="relative min-h-screen bg-slate-950 text-slate-200 font-sans overflow-x-hidden">
        
        <OpenShiftModal 
          isOpen={!activeShift} 
          onOpenShift={(shiftData) => setActiveShift(shiftData)}
          currentUser={currentUser}
        />

        <CloseShiftModal 
            isOpen={showCloseModal} 
            activeShift={activeShift} 
            onCloseComplete={handleShiftClose} 
            onCancel={() => setShowCloseModal(false)}
        />

        <ShiftHeader 
          activeShift={activeShift} 
          onEndShift={() => setShowCloseModal(true)} 
        />

        <div className={`transition-all duration-1000 ease-in-out ${!activeShift ? 'blur-3xl grayscale scale-105' : 'blur-0 grayscale-0 scale-100'}`}>
          
          <header className="max-w-6xl mx-auto p-8 flex justify-between items-end border-b border-slate-900 mb-8 no-print">
            <div>
              <Link to="/" className="text-4xl font-black text-emerald-500 tracking-tighter hover:opacity-80 transition-opacity">
                AUDIT<span className="text-white">LEDGER</span>
              </Link>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-slate-500 text-[10px] uppercase tracking-[0.4em] font-bold italic">Retail Management Engine</p>
                <span className="text-slate-800 text-[10px]">|</span>
                <span className="text-emerald-500 text-[10px] font-black uppercase tracking-widest">{currentUser.username}</span>
              </div>
            </div>
            <nav className="flex gap-4 items-center">
              <Link to="/" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white px-4 py-2 transition-colors">Inventory</Link>
              <Link to="/ledger" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white px-4 py-2 transition-colors border-l border-slate-800">
                Credit
              </Link>
              <button 
                onClick={handleLogout}
                className="text-[10px] font-bold uppercase tracking-widest text-red-500 hover:text-red-400 px-4 py-2 border-l border-slate-800"
              >
                Exit
              </button>
              <Link to="/checkout" className="text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 px-4 py-2 rounded-full hover:bg-emerald-500 hover:text-white transition-all shadow-lg shadow-emerald-500/5 ml-2">
                + New Sale
              </Link>
            </nav>
          </header>

          <Routes>
            <Route path="/" element={
              <main className="max-w-6xl mx-auto px-8 space-y-12 pb-20">
                <AnalyticsPulse 
                  inventory={inventory} 
                  salesHistory={salesHistory} 
                  activeShift={activeShift} 
                />
                <ProductForm product={product} setProduct={setProduct} handleSubmit={handleSubmit} />
                <InventoryTable 
                  inventory={inventory} 
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  fetchInventory={fetchInventory} 
                  handleRestock={handleRestock} 
                />
                <AuditLog salesHistory={salesHistory} />
              </main>
            } />
            
            <Route path="/checkout" element={
              <div className="max-w-7xl mx-auto px-8">
                <CheckoutPage 
                  cart={cart} 
                  setCart={setCart} 
                  inventory={inventory}
                  activeShift={activeShift}
                  onSaleSuccess={() => {
                      fetchInventory();
                      fetchSalesHistory();
                  }}
                />
              </div>
            } />
            <Route path="/ledger" element={<CreditLedger />} />
          </Routes>

          <Link 
            to="/checkout" 
            className="fixed bottom-8 right-8 w-14 h-14 bg-emerald-600 rounded-full shadow-2xl shadow-emerald-900/40 flex items-center justify-center text-2xl font-bold hover:scale-110 active:scale-95 transition-all z-50 border border-emerald-400/30 no-print"
          >
            +
          </Link>
        </div>
      </div>
    </Router>
  )
}

export default App;