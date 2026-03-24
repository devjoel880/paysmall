import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Building2, Users, Receipt, AlertCircle, Search, Plus, CreditCard, ChevronRight } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import CreateBillModal from '../components/CreateBillModal';
import MakePaymentModal from '../components/MakePaymentModal';
import PatientSlideOver from '../components/PatientSlideOver';

const formatNaira = (amount) => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};

export default function StaffDashboard() {
  const { logout } = useAuth();
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  const [showBillModal, setShowBillModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const loadData = async () => {
    const [pUrl, bUrl, payUrl] = await Promise.all([
      api.getPatients(),
      api.getBills(),
      api.getPayments()
    ]);
    setPatients(pUrl);
    setBills(bUrl);
    setPayments(payUrl);
  };

  useEffect(() => {
    loadData();
  }, []);

  const metrics = useMemo(() => {
    const activeBills = bills.filter(b => b.status === 'Active' && b.amount_paid < b.total_amount);
    const totalOutstanding = activeBills.reduce((acc, b) => acc + (b.total_amount - b.amount_paid), 0);
    const activeExposure = activeBills.filter(b => b.is_installment_allowed).reduce((acc, b) => acc + (b.total_amount - b.amount_paid), 0);
    const defaultRate = patients.length ? ((patients.filter(p => p.missed_payments > 0).length / patients.length) * 100).toFixed(1) : 0;
    const fullyPaid = bills.filter(b => b.status === 'Fully Paid' || b.amount_paid >= b.total_amount).length;
    return { totalOutstanding, activeExposure, defaultRate, fullyPaid };
  }, [bills, patients]);

  const filteredPatients = patients.filter(p => p.full_name.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-700">
             <Building2 className="w-6 h-6" />
             <span className="text-xl font-bold">PaySmall Staff</span>
          </div>
          <button onClick={logout} className="text-sm font-medium text-slate-500 hover:text-slate-700 transition">Logout</button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex gap-8">
        <div className="flex-1 space-y-8 overflow-hidden">
          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard title="Total Outstanding" value={formatNaira(metrics.totalOutstanding)} icon={<Receipt className="text-blue-500 w-5 h-5"/>} />
            <MetricCard title="Active Exposure" value={formatNaira(metrics.activeExposure)} icon={<AlertCircle className="text-amber-500 w-5 h-5"/>} />
            <MetricCard title="Default Rate" value={`${metrics.defaultRate}%`} icon={<Users className="text-red-500 w-5 h-5"/>} />
            <MetricCard title="Fully Paid Bills" value={metrics.fullyPaid} icon={<CreditCard className="text-brand-500 w-5 h-5"/>} />
          </div>

          {/* Recent Bills Engine */}
          <div className="card-premium">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-800">Recent Bills</h2>
              <div className="flex gap-2">
                <button onClick={() => setShowBillModal(true)} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-2 shadow-sm">
                  <Plus className="w-4 h-4" /> Create Bill
                </button>
                <button onClick={() => setShowPaymentModal(true)} className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-2 shadow-sm">
                  <CreditCard className="w-4 h-4" /> Receive Payment
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium">
                  <tr>
                     <th className="px-4 py-3 rounded-tl-lg">ID</th>
                     <th className="px-4 py-3">Patient ID</th>
                     <th className="px-4 py-3">Amount</th>
                     <th className="px-4 py-3">Paid</th>
                     <th className="px-4 py-3">Status</th>
                     <th className="px-4 py-3 rounded-tr-lg">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bills.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50 transition border-transparent border-l-2 hover:border-brand-500 cursor-default">
                      <td className="px-4 py-3 font-medium">#{b.id}</td>
                      <td className="px-4 py-3">{b.patient_id}</td>
                      <td className="px-4 py-3 text-slate-900">{formatNaira(b.total_amount)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatNaira(b.amount_paid)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${b.status === 'Fully Paid' || b.amount_paid >= b.total_amount ? 'bg-brand-100 text-brand-700' : 'bg-blue-100 text-blue-700'}`}>
                          {b.amount_paid >= b.total_amount ? 'Fully Paid' : b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{new Date(b.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {bills.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-slate-500">No bills found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Patient Management Sidebar */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-4">
          <div className="card-premium h-[calc(100vh-8rem)] flex flex-col p-4 sticky top-24">
             <h2 className="text-lg font-semibold text-slate-800 mb-4">Patients</h2>
             <div className="relative mb-4">
               <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <input 
                 type="text" 
                 placeholder="Search patients..." 
                 value={search}
                 onChange={e => setSearch(e.target.value)}
                 className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
               />
             </div>
             <div className="flex-1 overflow-y-auto space-y-2 pr-1">
               {filteredPatients.map(p => (
                 <button 
                   key={p.id}
                   onClick={() => setSelectedPatient(p)}
                   className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between group
                     ${selectedPatient?.id === p.id ? 'bg-brand-50 border-brand-200 shadow-sm' : 'hover:bg-slate-50 border-transparent'} border`}
                 >
                   <div>
                     <p className={`font-medium text-sm ${selectedPatient?.id === p.id ? 'text-brand-900' : 'text-slate-900'}`}>{p.full_name}</p>
                     <p className={`text-xs ${selectedPatient?.id === p.id ? 'text-brand-700' : 'text-slate-500'}`}>{p.phone}</p>
                   </div>
                   <ChevronRight className={`w-4 h-4 transition-transform ${selectedPatient?.id === p.id ? 'text-brand-500 translate-x-1' : 'text-slate-300 group-hover:text-slate-400 group-hover:translate-x-0.5'}`} />
                 </button>
               ))}
               {filteredPatients.length === 0 && <p className="text-sm text-center text-slate-500 py-4">No patients found</p>}
             </div>
          </div>
        </div>
      </main>

      {/* Slide-over Patient Details */}
      {selectedPatient && (
         <PatientSlideOver 
           patient={selectedPatient} 
           bills={bills.filter(b => b.patient_id === selectedPatient.id)} 
           payments={payments}
           onClose={() => setSelectedPatient(null)} 
         />
      )}

      {/* Modals */}
      {showBillModal && <CreateBillModal patients={patients} onClose={() => setShowBillModal(false)} onCreated={loadData} />}
      {showPaymentModal && <MakePaymentModal bills={bills.filter(b => b.status === 'Active' && b.amount_paid < b.total_amount)} onClose={() => setShowPaymentModal(false)} onCreated={loadData} />}
    </div>
  );
}
