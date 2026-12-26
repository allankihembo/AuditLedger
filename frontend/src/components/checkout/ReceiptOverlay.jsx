import React from 'react';

const ReceiptOverlay = ({ 
  saleSuccess, 
  isCredit, 
  receiptDetails, 
  selectedCustomer, 
  cart, 
  grandTotal, 
  setCart 
}) => {
  if (!saleSuccess) return null;

  // --- AMOUNT IN WORDS UTILITY (Extracted from your original code) ---
  const numberToWords = (num) => {
    if (num === 0) return "Zero Shillings Only";
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const makeGroup = (n) => {
      if (n === 0) return '';
      if (n < 20) return a[n];
      let res = b[Math.floor(n / 10)];
      if (n % 10 > 0) res += '-' + a[n % 10];
      return res + ' ';
    };
    let words = '';
    const millions = Math.floor(num / 1000000);
    const thousands = Math.floor((num % 1000000) / 1000);
    const remainder = num % 1000;
    if (millions > 0) words += makeGroup(millions) + 'Million ';
    if (thousands > 0) words += makeGroup(thousands) + 'Thousand ';
    if (remainder > 0) words += makeGroup(remainder);
    return words.trim() + ' Shillings Only';
  };

  // --- ITEM DESCRIPTION RENDERER (Extracted from your original code) ---
  const renderItemDescription = (item) => {
    const isTyre = item.category?.toLowerCase().includes('tyre') || item.name?.toLowerCase().includes('tyre');
    const brand = item.attributes?.brand || item.brand || "";
    const width = item.attributes?.width || "";
    const profile = item.attributes?.profile || "";
    const rim = item.attributes?.rim || "";
    const texture = item.attributes?.texture || "";

    return (
      <div className="flex flex-col">
        <div className="flex items-baseline justify-start gap-2 text-left">
          <span className="font-bold uppercase">{item.name}</span>
          {brand && <span className="text-[9px] text-slate-500 uppercase font-medium">{brand}</span>}
        </div>
        <div className="text-[9px] text-slate-600 normal-case italic leading-tight text-left">
          {isTyre ? (
            <span>{width && `${width}/`}{profile && `${profile} `}{rim && `R${rim}`}{texture && ` • ${texture}`}</span>
          ) : (
            <span>{item.specs || 'Standard'}</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/98 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className={`bg-white text-slate-900 w-full ${isCredit ? 'max-w-2xl p-12' : 'max-w-sm p-8'} shadow-2xl font-mono border-t-8 ${isCredit ? 'border-amber-600' : 'border-emerald-500'} rounded-lg`}>
        
        {/* Header */}
        <div className="flex justify-between items-start mb-8 text-left">
            <div>
              <h2 className="font-black text-2xl tracking-tighter">GENUINE MECHANIC</h2>
              <p className="uppercase text-[10px] font-bold">Nansana, Wakiso - Kampala, Uganda</p>
              <p className="text-[10px]">Tel: +256 700 000 000</p>
            </div>
            <div className="text-right">
              <h3 className="text-xl font-black text-slate-300">{isCredit ? 'INVOICE' : 'RECEIPT'}</h3>
              <p className="font-bold text-sm">#{receiptDetails?.receipt_no}</p>
              <p className="text-[10px] text-slate-500">{receiptDetails?.date}</p>
            </div>
        </div>

        {isCredit && (
          <div className="bg-slate-50 p-4 rounded-lg mb-6 border-l-4 border-amber-500 text-left">
            <p className="text-[10px] uppercase text-slate-500 font-bold">Bill To:</p>
            <p className="font-black text-lg">{selectedCustomer?.full_name}</p>
            <p className="text-xs">{selectedCustomer?.phone_number}</p>
          </div>
        )}

        {/* Table */}
        <table className="w-full mb-8">
          <thead>
            <tr className="border-b-2 border-slate-900 text-left text-[10px] font-black uppercase">
              <th className="py-2">Description & Specs</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Unit Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="text-[11px]">
            {cart.map(item => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="py-3 uppercase">{renderItemDescription(item)}</td>
                <td className="py-3 text-center">{item.quantity}</td>
                <td className="py-3 text-right">{item.selling_price.toLocaleString()}</td>
                <td className="py-3 text-right">{(item.selling_price * item.quantity).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals Section */}
        <div className="flex flex-col items-end gap-2 mb-6">
            <div className="flex justify-between w-64 border-b pb-2">
              <span className="text-xs font-bold">SUBTOTAL:</span>
              <span className="text-xs font-mono">{grandTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between w-64 pt-2">
              <span className="text-sm font-black">TOTAL AMOUNT:</span>
              <span className="text-sm font-black">UGX {grandTotal.toLocaleString()}</span>
            </div>
        </div>

        <div className="w-full mb-8 p-3 bg-slate-50 rounded border border-slate-100 text-left">
          <span className="text-[10px] text-slate-500 uppercase block mb-1">Amount in words:</span>
          <span className="text-xs font-bold uppercase italic">{numberToWords(grandTotal)}</span>
        </div>

        {isCredit && (
          <div className="space-y-2 mb-10 border-y border-dashed border-slate-200 py-4 text-left">
            <div className="flex justify-between text-xs">
              <span className="font-bold">PARTIAL PAYMENT:</span>
              <span className="font-mono">
                {receiptDetails?.amount_paid > 0 ? `UGX ${receiptDetails.amount_paid.toLocaleString()}` : <span className="font-black text-rose-600">NIL</span>}
              </span>
            </div>
            <div className="flex justify-between text-xs text-amber-700">
              <span className="font-bold">BALANCE OWED:</span>
              <span className="font-mono font-bold">
                {receiptDetails?.balance > 0 ? `UGX ${receiptDetails.balance.toLocaleString()}` : 'NIL'}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 no-print">
          <button onClick={() => window.print()} className={`py-4 rounded-xl font-black uppercase tracking-widest text-white shadow-lg ${isCredit ? 'bg-amber-600' : 'bg-emerald-600'}`}>
            Print {isCredit ? 'Invoice' : 'Receipt'}
          </button>
          <button onClick={() => { setCart([]); window.location.reload(); }} className="bg-slate-100 text-slate-900 py-3 rounded-xl font-bold uppercase text-[10px]">
            Close & Return Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptOverlay;

