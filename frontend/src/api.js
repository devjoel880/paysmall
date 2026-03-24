export const BASE_URL = 'http://localhost:8000/api';

const MOCK_DATA = {
  patients: [{ "id": 1, "full_name": "Chidi Okeke", "phone": "08012345678", "risk_score": 0.0, "missed_payments": 0 }],
  bills: [{ "id": 101, "patient_id": 1, "total_amount": 150000.0, "amount_paid": 60000.0, "is_installment_allowed": true, "status": "Active", "created_at": "2026-03-24T10:00:00Z" }],
  payments: [{ "id": 501, "bill_id": 101, "amount": 60000.0, "payment_date": "2026-03-24T10:05:00Z", "payment_type": "Deposit" }]
};

export const api = {
  async getPatients() {
    try {
      const res = await fetch(`${BASE_URL}/patients`);
      if (!res.ok) throw new Error('API Error');
      return await res.json();
    } catch (e) {
      console.warn("Falling back to mock patients data", e);
      return MOCK_DATA.patients;
    }
  },
  async getBills() {
    try {
      const res = await fetch(`${BASE_URL}/bills`);
      if (!res.ok) throw new Error('API Error');
      return await res.json();
    } catch (e) {
      console.warn("Falling back to mock bills data", e);
      return [...MOCK_DATA.bills];
    }
  },
  async getPayments() {
    try {
      const res = await fetch(`${BASE_URL}/payments`);
      if (!res.ok) throw new Error('API Error');
      return await res.json();
    } catch (e) {
      console.warn("Falling back to mock payments data", e);
      return [...MOCK_DATA.payments];
    }
  },
  async createBill(billData) {
    try {
      const res = await fetch(`${BASE_URL}/bills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billData)
      });
      if (!res.ok) throw new Error('API Error');
      return await res.json();
    } catch (e) {
      console.warn("Mock POST bill fallback", e);
      const newBill = { 
        id: Math.floor(Math.random() * 1000) + 200, 
        amount_paid: 0,
        status: 'Active', 
        created_at: new Date().toISOString(), 
        ...billData 
      };
      MOCK_DATA.bills.push(newBill);
      return newBill;
    }
  },
  async createPayment(paymentData) {
    try {
      const res = await fetch(`${BASE_URL}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      });
      if (!res.ok) throw new Error('API Error');
      return await res.json();
    } catch (e) {
      console.warn("Mock POST payment fallback", e);
      const newPayment = { id: Math.floor(Math.random() * 1000) + 600, payment_date: new Date().toISOString(), ...paymentData };
      MOCK_DATA.payments.push(newPayment);
      
      // Update mocked bill paid amount
      const bill = MOCK_DATA.bills.find(b => b.id === Number(paymentData.bill_id));
      if (bill) {
         bill.amount_paid += parseFloat(paymentData.amount);
         if (bill.amount_paid >= bill.total_amount) {
           bill.status = 'Fully Paid';
         }
      }
      return newPayment;
    }
  }
};
