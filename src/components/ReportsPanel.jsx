import React from 'react';
import { FileText, Download, GraduationCap, DollarSign, Award, Users } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function ReportsPanel({ students }) {

  const generateDirectoryReport = () => {
    const doc = new jsPDF();
    
    // Header flags
    doc.setFillColor(255, 190, 41); doc.rect(15, 15, 45, 4, 'F');
    doc.setFillColor(0, 127, 124); doc.rect(60, 15, 45, 4, 'F');
    doc.setFillColor(255, 107, 0); doc.rect(105, 15, 45, 4, 'F');
    doc.setFillColor(138, 21, 56); doc.rect(150, 15, 45, 4, 'F');

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("SARASAVI CONNECT", 15, 30);
    
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.text("STUDENT DIRECTORY REPORT - REGISTERED INTAKE", 15, 36);
    doc.line(15, 40, 195, 40);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.text("CURRENT INTAKE REGISTRY LIST", 15, 48);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Total Records: ${students.length}`, 15, 54);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-US')}`, 150, 54);

    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(15, 60, 180, 8, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text("ID", 17, 65);
    doc.text("Student Name", 50, 65);
    doc.text("Degree Course / Program", 100, 65);
    doc.text("Status", 175, 65);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    
    let y = 74;
    students.forEach((student, index) => {
      // Row background zebra effect
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, y - 5, 180, 8, 'F');
      }

      doc.setFont("helvetica", "bold");
      doc.text(student.id, 17, y);
      doc.setFont("helvetica", "normal");
      doc.text(student.name, 50, y);
      
      const maxCourseLength = 35;
      const course = student.course.length > maxCourseLength ? student.course.substring(0, maxCourseLength) + "..." : student.course;
      doc.text(course, 100, y);
      
      doc.text(student.status, 175, y);

      // Horizontal line separator
      doc.setDrawColor(241, 245, 249);
      doc.line(15, y + 3, 195, y + 3);
      y += 8;

      // Handle page break if directory is very long
      if (y > 270) {
        doc.addPage();
        y = 25; // Reset y for next page
      }
    });

    doc.save("Student_Directory_Report.pdf");
  };

  const generateFinancialReport = () => {
    const savedPayments = localStorage.getItem('sarasavi_payments');
    const payments = savedPayments ? JSON.parse(savedPayments) : [];
    
    const doc = new jsPDF();
    
    // Header flags
    doc.setFillColor(255, 190, 41); doc.rect(15, 15, 45, 4, 'F');
    doc.setFillColor(0, 127, 124); doc.rect(60, 15, 45, 4, 'F');
    doc.setFillColor(255, 107, 0); doc.rect(105, 15, 45, 4, 'F');
    doc.setFillColor(138, 21, 56); doc.rect(150, 15, 45, 4, 'F');

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("SARASAVI CONNECT", 15, 30);
    
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.text("FINANCIAL REPORT - REVENUE TRANSACTION SUMMARY", 15, 36);
    doc.line(15, 40, 195, 40);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.text("FEE REVENUE LEDGER SUMMARY", 15, 48);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    const totalCollected = payments.reduce((acc, curr) => acc + curr.amount, 0);
    doc.text(`Total Transactions: ${payments.length}`, 15, 54);
    doc.text(`Total Revenue: LKR ${totalCollected.toLocaleString()}.00`, 15, 60);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-US')}`, 150, 54);

    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(15, 70, 180, 8, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text("Txn ID", 17, 75);
    doc.text("Student ID", 40, 75);
    doc.text("Student Name", 75, 75);
    doc.text("Amount (LKR)", 125, 75);
    doc.text("Method", 165, 75);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    
    let y = 84;
    payments.forEach((pay, index) => {
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, y - 5, 180, 8, 'F');
      }

      doc.setFont("helvetica", "bold");
      doc.text(pay.id, 17, y);
      doc.setFont("helvetica", "normal");
      doc.text(pay.studentId, 40, y);
      doc.text(pay.name, 75, y);
      doc.text(pay.amount.toLocaleString(), 125, y);
      doc.text(pay.method, 165, y);

      doc.setDrawColor(241, 245, 249);
      doc.line(15, y + 3, 195, y + 3);
      y += 8;

      if (y > 270) {
        doc.addPage();
        y = 25;
      }
    });

    doc.save("Revenue_Financial_Report.pdf");
  };

  return (
    <div className="form-panel">
      <h3 className="panel-title" style={{ fontSize: '20px', marginBottom: '24px' }}>
        <FileText size={22} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
        Portal Reports & Printouts
      </h3>

      <div className="student-grid">
        {/* Report card 1: Directory */}
        <div className="student-card" style={{ gap: '14px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)', borderRadius: '12px', width: '40px', height: '40px' }}>
              <GraduationCap size={20} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>
              Intake Student Directory
            </h4>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            Export the official list of all currently registered students, including IDs, courses, genders, and enrollment statuses.
          </p>
          <button className="btn btn-primary" onClick={generateDirectoryReport} style={{ width: '100%', marginTop: '8px' }}>
            <Download size={16} /> Download PDF Report
          </button>
        </div>

        {/* Report card 2: Financial */}
        <div className="student-card" style={{ gap: '14px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', borderRadius: '12px', width: '40px', height: '40px' }}>
              <DollarSign size={20} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>
              Financial Revenue Summary
            </h4>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            Export the payment history spreadsheet. Summarizes transaction logs, payment methods, and total tuition collection metrics.
          </p>
          <button className="btn btn-primary" onClick={generateFinancialReport} style={{ width: '100%', marginTop: '8px' }}>
            <Download size={16} /> Download PDF Report
          </button>
        </div>
      </div>
    </div>
  );
}
