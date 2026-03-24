import React from 'react';
import { X } from 'lucide-react';

export default function PatientSlideOver({ patient, bills, payments, onClose }) {
  const patientPayments = payments.filter(p => bills.some(b => b.id === p.bill_id));

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative z-50 w-full max-w-md bg-white h-full shadow-2xl flex flex-col transform transition-transform border-l border-slate-100">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
          <h2 className="text-xl font-semibold text-slate-800">Patient Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full shadow-sm">
            <X className="w-5 h-5"/>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Profile */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center text-brand-600">
               <span className="text-2xl font-bold">{patient.full_name.charAt(0)}</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">{patient.full_name}</h3>
              <p className="text-sm text-slate-500">{patient.phone}</p>
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
               <p className="text-xs text-slate-500 font-medium tracking-wide uppercase mb-1">Risk Score</p>
               <p className="text-xl font-bold text-slate-900">{patient.risk_score}</p>
            </div>
            <div className={`p-4 rounded-2xl border ${patient.missed_payments > 0 ? 'bg-red-50 border-red-100' : 'bg-brand-50 border-brand-100'}`}>
               <p className={`text-xs font-medium tracking-wide uppercase mb-1 ${patient.missed_payments > 0 ? 'text-red-500' : 'text-brand-600'}`}>Missed Pymts</p>
               <p className={`text-xl font-bold ${patient.missed_payments > 0 ? 'text-red-700' : 'text-brand-700'}`}>{patient.missed_payments}</p>
            </div>
          </div>
          
          {/* Active Bills */}
          <div>
            <h4 className="font-semibold text-slate-800 mb-4">Assigned Bills</h4>
            <div className="space-y-3">
              {bills.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4 bg-slate-50 rounded-xl">No bills found</p>
              ) : (
                bills.map(b => (
                  <div key={b.id} className="p-3 rounded-xl border border-slate-100 bg-white shadow-sm flex justify-between items-center">
                    <div>
                       <p className="font-medium text-slate-900">Bill #{b.id}</p>
                       <p className="text-xs text-slate-500">Status: {b.status}</p>
                    </div>
                    <div className="text-right">
                       <p className="font-bold text-slate-800">₦{Number(b.total_amount).toLocaleString()}</p>
                       <p className="text-xs text-brand-600">Paid: ₦{Number(b.amount_paid).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* History */}
          <div>
            <h4 className="font-semibold text-slate-800 mb-4">Payment History</h4>
            <div className="space-y-3">
              {patientPayments.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4 bg-slate-50 rounded-xl">No payments found</p>
              ) : (
                patientPayments.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-white">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{p.payment_type}</p>
                      <p className="text-xs text-slate-500">{new Date(p.payment_date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-brand-600">₦{Number(p.amount).toLocaleString()}</p>
                      <p className="text-xs text-slate-500">Bill #{p.bill_id}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
