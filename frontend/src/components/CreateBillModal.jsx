import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api';

export default function CreateBillModal({ patients, onClose, onCreated }) {
  const [patientId, setPatientId] = useState('');
  const [amount, setAmount] = useState('');
  const [allowInstallment, setAllowInstallment] = useState(false);
  
  const selectedPatient = patients.find(p => p.id === Number(patientId));
  const canAllowInstallment = selectedPatient ? selectedPatient.missed_payments <= 2 : false;
  
  const minDeposit = Number(amount) * 0.4;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientId || !amount) return;
    
    await api.createBill({
      patient_id: Number(patientId),
      total_amount: Number(amount),
      is_installment_allowed: allowInstallment && canAllowInstallment
    });
    
    onCreated();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">Create Bill</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
            <select required value={patientId} onChange={(e) => {
              setPatientId(e.target.value);
              setAllowInstallment(false);
            }} className="w-full px-4 py-2 border border-slate-300 rounded-xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500">
              <option value="">Select a patient...</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.full_name} (ID: {p.id})</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Total Amount (₦)</label>
            <input required type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500" placeholder="150000" />
          </div>
          
          {selectedPatient && (
            <div className={`p-4 rounded-xl border ${canAllowInstallment ? 'border-brand-200 bg-brand-50' : 'border-red-200 bg-red-50'}`}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" disabled={!canAllowInstallment} checked={allowInstallment && canAllowInstallment} onChange={(e) => setAllowInstallment(e.target.checked)} className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500" />
                <span className={`text-sm font-medium ${canAllowInstallment ? 'text-brand-900' : 'text-red-900'}`}>Allow Installment Payment</span>
              </label>
              {!canAllowInstallment && (
                <p className="mt-2 text-xs text-red-700">Patient has {selectedPatient.missed_payments} missed payments. Installment not allowed.</p>
              )}
              {allowInstallment && canAllowInstallment && amount > 0 && (
                <p className="mt-2 text-xs text-brand-700 font-medium">Minimum deposit required: 40% (₦{minDeposit.toLocaleString()})</p>
              )}
            </div>
          )}
          
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-xl transition shadow-sm">Create Bill</button>
          </div>
        </form>
      </div>
    </div>
  );
}
