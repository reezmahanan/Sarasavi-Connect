import React, { useState } from 'react';
import { CreditCard, Calendar, Plus, X, Search, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';

const INITIAL_PAYMENTS = [
  { id: "TXN-001", studentId: "SAR-2026-0001", name: "Nimal Silva", course: "BSc (Hons) in Software Engineering", date: "2026-07-20", amount: 125000, reference: "BANK-TRSF-84920", method: "Bank Transfer" },
  { id: "TXN-002", studentId: "SAR-2026-0002", name: "Sanduni Perera", course: "BSc (Hons) in Data Science", date: "2026-07-22", amount: 150000, reference: "CARD-PAY-03910", method: "Online Card" },
  { id: "TXN-003", studentId: "SAR-2026-0003", name: "Arshad Rahuman", course: "BM (Hons) in Business Management", date: "2026-07-25", amount: 95000, reference: "CASH-REC-10492", method: "Cash Office" }
];

export default function PaymentsPanel({ students }) {
  const [payments, setPayments] = useState(() => {
    const saved = localStorage.getItem('sarasavi_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [showPayModal, setShowPayModal] = useState(false);
  const [newPayment, setNewPayment] = useState({
    studentId: '',
    amount: '',
    reference: '',
    method: 'Bank Transfer'
  });

  const handleRecordPayment = (e) => {
    e.preventDefault();
    const student = students.find(s => s.id === newPayment.studentId);
    if (!student) return;

    const txnId = `TXN-${String(payments.length + 1).padStart(3, '0')}`;
    const paymentRecord = {
      id: txnId,
      studentId: student.id,
      name: student.name,
      course: student.course,
      date: new Date().toISOString().split('T')[0],
      amount: parseFloat(newPayment.amount),
      reference: newPayment.reference || "N/A",
      method: newPayment.method
    };

    const updated = [...payments, paymentRecord];
    setPayments(updated);
    localStorage.setItem('sarasavi_payments', JSON.stringify(updated));
    setShowPayModal(false);
    setNewPayment({ studentId: '', amount: '', reference: '', method: 'Bank Transfer' });
  };

  const downloadReceipt = (payment) => {
    const doc = new jsPDF();
    
    // Outer Border
    doc.setDrawColor(226, 232, 240);
    doc.rect(10, 10, 190, 277);
    
    // Top Flag Colored Strip
    doc.setFillColor(255, 190, 41); doc.rect(15, 15, 45, 4, 'F');
    doc.setFillColor(0, 127, 124); doc.rect(60, 15, 45, 4, 'F');
    doc.setFillColor(255, 107, 0); doc.rect(105, 15, 45, 4, 'F');
    doc.setFillColor(138, 21, 56); doc.rect(150, 15, 45, 4, 'F');

    // Header
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("SARASAVI CONNECT", 15, 32);
    
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.text("SRI LANKA STUDENT REGISTRATION SYSTEM - PAYMENTS", 15, 38);
    
    doc.line(15, 43, 195, 43);

    // Title
    doc.setTextColor(255, 107, 0);
    doc.setFontSize(14);
    doc.text("OFFICIAL TUITION PAYMENT RECEIPT", 15, 53);
    
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Receipt Reference: ${payment.id}`, 15, 59);
    doc.text(`Transaction Date: ${payment.date}`, 130, 59);

    // Details Grid
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 67, 180, 8, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("PAYEE DETAILS", 20, 72.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    
    doc.text("Student ID:", 20, 83);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(payment.studentId, 55, 83);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Student Name:", 20, 91);
    doc.setTextColor(15, 23, 42);
    doc.text(payment.name, 55, 91);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Enrolled Program:", 20, 99);
    doc.setTextColor(15, 23, 42);
    doc.text(payment.course, 55, 99);

    // Payment Info
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 112, 180, 8, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text("TRANSACTION DETAILS", 20, 117.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Payment Method:", 20, 128);
    doc.setTextColor(15, 23, 42);
    doc.text(payment.method, 55, 128);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Txn Reference No:", 20, 136);
    doc.setTextColor(15, 23, 42);
    doc.text(payment.reference, 55, 136);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Amount Paid:", 20, 144);
    doc.setTextColor(255, 107, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`LKR ${payment.amount.toLocaleString()}.00`, 55, 144);

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(15, 160, 195, 160);

    // Stamps
    doc.setFillColor(248, 250, 252);
    doc.rect(135, 170, 50, 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(16, 185, 129); // Green
    doc.text("PAYMENT RECEIVED", 140, 178);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184);
    doc.text("SARASAVI CONNECT PORTAL", 137, 185);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("This is an official computer-generated receipt. All amounts are in Sri Lankan Rupees (LKR).", 15, 198);

    doc.save(`${payment.id}_Receipt.pdf`);
  };

  const totalCollected = payments.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="form-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3 className="panel-title" style={{ margin: 0, fontSize: '20px' }}>
          <CreditCard size={22} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Tuition Fees & Payments
        </h3>
        <button className="btn btn-primary" onClick={() => setShowPayModal(true)}>
          <Plus size={16} /> Record Payment
        </button>
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card primary">
          <div className="stat-info">
            <span className="stat-label">Total Revenue Collected</span>
            <span className="stat-value" style={{ fontSize: '24px' }}>LKR {totalCollected.toLocaleString()}</span>
            <span className="stat-trend positive">From all course fees</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-info">
            <span className="stat-label">Transactions Logs</span>
            <span className="stat-value">{payments.length}</span>
            <span className="stat-trend neutral">Successful payments</span>
          </div>
        </div>
      </div>

      {/* Payments History Table */}
      <div className="table-responsive">
        <table className="student-table">
          <thead>
            <tr>
              <th>Txn ID</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Program</th>
              <th>Date</th>
              <th>Amount (LKR)</th>
              <th>Receipt</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(pay => (
              <tr key={pay.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: '700' }}>{pay.id}</td>
                <td style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: '700' }}>{pay.studentId}</td>
                <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{pay.name}</td>
                <td style={{ fontSize: '13px' }}>{pay.course}</td>
                <td>{pay.date}</td>
                <td style={{ fontWeight: '700', color: 'var(--success)' }}>{pay.amount.toLocaleString()}</td>
                <td>
                  <button className="icon-btn" onClick={() => downloadReceipt(pay)} title="Print Receipt">
                    <FileText size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Record Payment Modal */}
      {showPayModal && (
        <div className="modal-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <div className="modal-title">
                <CreditCard size={20} />
                <span>Record Tuition Payment</span>
              </div>
              <button className="modal-close-btn" onClick={() => setShowPayModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleRecordPayment}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Registered Student</label>
                  <select 
                    value={newPayment.studentId}
                    onChange={(e) => setNewPayment(prev => ({ ...prev, studentId: e.target.value }))}
                    className="form-input"
                    required
                  >
                    <option value="">-- Choose Student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount Paid (LKR)</label>
                  <input 
                    type="number"
                    placeholder="e.g. 125000"
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment(prev => ({ ...prev, amount: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select 
                    value={newPayment.method}
                    onChange={(e) => setNewPayment(prev => ({ ...prev, method: e.target.value }))}
                    className="form-input"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Online Card">Online Card</option>
                    <option value="Cash Office">Cash Office</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Txn Reference / Deposit Slip No.</label>
                  <input 
                    type="text"
                    placeholder="e.g. SLIP-10492"
                    value={newPayment.reference}
                    onChange={(e) => setNewPayment(prev => ({ ...prev, reference: e.target.value }))}
                    className="form-input"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPayModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Record Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
