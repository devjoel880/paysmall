import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { LogOut, Receipt, Calendar, CreditCard } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import MakePaymentModal from '../components/MakePaymentModal';

const formatNaira = (amount) => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const loadData = async () => {
    const [bUrl, payUrl] = await Promise.all([
      api.getBills(),
      api.getPayments()
    ]);
    // Filter for this patient
    const myBills = bUrl.filter(b => b.patient_id === user.patientId);
    setBills(myBills);
    
    // Filter payments for this patient's bills
    const myPayments = payUrl.filter(p => myBills.some(b => b.id === p.bill_id));
    setPayments(myPayments);
  };

  useEffect(() => {
    loadData();
  }, []);

  const metrics = useMemo(() => {
    const activeBills = bills.filter(b => b.status === 'Active' && b.amount_paid < b.total_amount);
    const totalOutstanding = activeBills.reduce((acc, b) => acc + (b.total_amount - b.amount_paid), 0);
    
    const nextPaymentDue = activeBills.reduce((acc, b) => {
       if (b.amount_paid === 0 && b.is_installment_allowed) return acc + (b.total_amount * 0.4);
       if (b.amount_paid > 0 && b.is_installment_allowed) return acc + ((b.total_amount - b.amount_paid) / 2);
       return acc + (b.total_amount - b.amount_paid);
    }, 0);

    return { totalOutstanding, nextPaymentDue };
  }, [bills]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-700">
             <div className="w-8 h-8 bg-brand-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                {user.name.charAt(0)}
             </div>
             <span className="text-xl font-bold">PaySmall</span>
          </div>
          <button onClick={logout} className="text-sm font-medium text-slate-500 hover:text-slate-700 transition flex items-center gap-2">
             <LogOut className="w-4 h-4"/> Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        <div className="flex items-center justify-between">
           <div>
              <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user.name.split(' ')[0]} 👋</h1>
              <p className="text-slate-500 mt-1">Here is the summary of your healthcare financing.</p>
           </div>
           <button onClick={() => setShowPaymentModal(true)} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl font-medium transition flex items-center gap-2 shadow-sm">
             <CreditCard className="w-4 h-4" /> Make a Payment
           </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MetricCard title="My Total Outstanding Balance" value={formatNaira(metrics.totalOutstanding)} icon={<Receipt className="text-blue-500 w-5 h-5"/>} />
          <MetricCard title="Next Payment Due" value={formatNaira(metrics.nextPaymentDue)} icon={<Calendar className="text-amber-500 w-5 h-5"/>} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Bills Table */}
          <div className="card-premium h-fit">
             <h2 className="text-lg font-semibold text-slate-800 mb-4">My Active Bills</h2>
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-slate-50 text-slate-500 font-medium">
                   <tr>
                      <th className="px-4 py-3 rounded-tl-lg">ID</th>
                      <th className="px-4 py-3">Total Amount</th>
                      <th className="px-4 py-3">Amount Owed</th>
                      <th className="px-4 py-3 rounded-tr-lg">Date</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {bills.filter(b => b.amount_paid < b.total_amount).map(b => (
                     <tr key={b.id} className="hover:bg-slate-50/50">
                       <td className="px-4 py-3 font-medium">#{b.id}</td>
                       <td className="px-4 py-3 text-slate-600">{formatNaira(b.total_amount)}</td>
                       <td className="px-4 py-3 font-bold text-slate-900">{formatNaira(b.total_amount - b.amount_paid)}</td>
                       <td className="px-4 py-3 text-slate-500">{new Date(b.created_at).toLocaleDateString()}</td>
                     </tr>
                   ))}
                   {bills.filter(b => b.amount_paid < b.total_amount).length === 0 && <tr><td colSpan="4" className="text-center py-8 text-slate-500">No active bills</td></tr>}
                 </tbody>
               </table>
             </div>
          </div>

          {/* Payment History Table */}
          <div className="card-premium h-fit">
             <h2 className="text-lg font-semibold text-slate-800 mb-4">My Payment History</h2>
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-slate-50 text-slate-500 font-medium">
                   <tr>
                      <th className="px-4 py-3 rounded-tl-lg">Receipt</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3 rounded-tr-lg">Date</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {payments.map(p => (
                     <tr key={p.id} className="hover:bg-slate-50/50">
                       <td className="px-4 py-3 font-medium">Bill #{p.bill_id}</td>
                       <td className="px-4 py-3 text-slate-600">{p.payment_type}</td>
                       <td className="px-4 py-3 font-bold text-brand-600">+{formatNaira(p.amount)}</td>
                       <td className="px-4 py-3 text-slate-500">{new Date(p.payment_date).toLocaleDateString()}</td>
                     </tr>
                   ))}
                   {payments.length === 0 && <tr><td colSpan="4" className="text-center py-8 text-slate-500">No payment history</td></tr>}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      {showPaymentModal && <MakePaymentModal bills={bills.filter(b => b.status === 'Active' && b.amount_paid < b.total_amount)} onClose={() => setShowPaymentModal(false)} onCreated={loadData} />}
    </div>
  );
}
