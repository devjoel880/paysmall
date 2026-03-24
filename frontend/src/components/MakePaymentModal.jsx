import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api';

export default function MakePaymentModal({ bills, onClose, onCreated }) {
  const [billId, setBillId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentType, setPaymentType] = useState('Installment');
  const [error, setError] = useState('');
  
  const selectedBill = bills.find(b => b.id === Number(billId));
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!billId || !amount) return;
    
    const amountNum = Number(amount);
    
    if (paymentType === 'Deposit') {
      const minDeposit = selectedBill.total_amount * 0.4;
      if (amountNum < minDeposit) {
        setError(`Minimum deposit is 40% (₦${minDeposit.toLocaleString()})`);
        return;
      }
    }
    
    await api.createPayment({
      bill_id: Number(billId),
      amount: amountNum,
      payment_type: paymentType
    });
    
    onCreated();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">Receive Payment</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Bill</label>
            <select required value={billId} onChange={(e) => {
              setBillId(e.target.value);
              setAmount('');
              setError('');
            }} className="w-full px-4 py-2 border border-slate-300 rounded-xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500">
              <option value="">Select a bill...</option>
              {bills.map(b => (
                <option key={b.id} value={b.id}>
                  Bill #{b.id} - Owed: ₦{(b.total_amount - b.amount_paid).toLocaleString()}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Payment Type</label>
            <select value={paymentType} onChange={(e) => setPaymentType(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500">
              <option value="Deposit">Deposit</option>
              <option value="Installment">Installment</option>
              <option value="Full Payment">Full Payment</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₦)</label>
            <input required type="number" min="1" max={selectedBill ? selectedBill.total_amount - selectedBill.amount_paid : undefined} value={amount} onChange={(e) => {
              setAmount(e.target.value);
              setError('');
            }} className={`w-full px-4 py-2 border ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500'} rounded-xl outline-none focus:ring-1`} placeholder="60000" />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-slate-800 text-white font-medium hover:bg-slate-900 rounded-xl transition shadow-sm">Process Payment</button>
          </div>
        </form>
      </div>
    </div>
  );
}
