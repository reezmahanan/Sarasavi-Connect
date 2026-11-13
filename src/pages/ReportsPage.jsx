import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Award, 
  Users, 
  Building2, 
  CheckCircle2, 
  Printer,
  BarChart3
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../services/api';

export default function ReportsPage() {
  const [students, setStudents] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [stuRes, plRes, statsRes] = await Promise.all([
        api.searchStudents({ page: 0, size: 50 }),
        api.getPlacements({ page: 0, size: 50 }),
        api.getDashboardStats()
      ]);
      setStudents(stuRes.content || []);
      setPlacements(plRes.content || []);
      setStats(statsRes.metrics || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateDirectoryReport = () => {
    const doc = new jsPDF();
    
    // Header Sri Lankan color strips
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
    doc.text("STUDENT DIRECTORY & PLACEMENT STATUS REPORT", 15, 36);
    doc.line(15, 40, 195, 40);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.text("TRAINING COHORT REGISTRY", 15, 48);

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
    doc.text("Degree Program", 105, 65);
    doc.text("District", 165, 65);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    
    let y = 74;
    students.forEach((student, index) => {
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, y - 5, 180, 8, 'F');
      }

      doc.setFont("helvetica", "bold");
      doc.text(student.studentId || "N/A", 17, y);
      doc.setFont("helvetica", "normal");
      doc.text(student.fullName?.substring(0, 25) || "Student", 50, y);
      doc.text(student.program?.substring(0, 30) || "SE / IT", 105, y);
      doc.text(student.district || "Colombo", 165, y);

      y += 9;
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    });

    // Disclaimer footer
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("NOTICE: System-generated record from Sarasavi Connect Industrial Training Platform.", 15, 285);

    doc.save(`Sarasavi_Connect_Directory_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const generatePlacementsReport = () => {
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
    doc.text("INDUSTRIAL TRAINING PLACEMENTS & PROGRESS AUDIT", 15, 36);
    doc.line(15, 40, 195, 40);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.text("CONFIRMED PLACEMENTS SUMMARY", 15, 48);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Active / Total Placements: ${placements.length}`, 15, 54);
    doc.text(`Report Date: ${new Date().toLocaleDateString('en-US')}`, 150, 54);

    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(15, 60, 180, 8, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text("Trainee", 17, 65);
    doc.text("Host Organization", 65, 65);
    doc.text("Role", 120, 65);
    doc.text("Status", 170, 65);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    
    let y = 74;
    placements.forEach((p, index) => {
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, y - 5, 180, 8, 'F');
      }

      doc.setFont("helvetica", "bold");
      doc.text(p.studentName?.substring(0, 22) || "Trainee", 17, y);
      doc.setFont("helvetica", "normal");
      doc.text(p.companyName?.substring(0, 25) || "Partner", 65, y);
      doc.text(p.internshipTitle?.substring(0, 25) || "Role", 120, y);
      doc.text(p.status || "ACTIVE", 170, y);

      y += 9;
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    });

    // Disclaimer
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("NOTICE: System-generated record from Sarasavi Connect Industrial Training Platform.", 15, 285);

    doc.save(`Sarasavi_Connect_Placements_Audit_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="reports-page">
      <div className="reports-hero">
        <div>
          <h3>System Reports & Audited Records</h3>
          <p>Generate, inspect, and export industrial training cohort registries and placement summaries.</p>
        </div>
      </div>

      {/* Reports Export Cards */}
      <div className="reports-cards-grid">
        <div className="report-export-card">
          <div className="report-card-top">
            <Users size={24} className="text-primary" />
            <div>
              <h4>Student Directory Registry</h4>
              <p>Complete export of registered students, academic degrees, and home districts.</p>
            </div>
          </div>
          <div className="report-card-stats">
            <span>{students.length} Total Cohort Records</span>
          </div>
          <button 
            type="button" 
            className="btn btn-primary btn-sm"
            onClick={generateDirectoryReport}
            disabled={loading}
          >
            <Download size={14} /> Export Directory PDF
          </button>
        </div>

        <div className="report-export-card">
          <div className="report-card-top">
            <Award size={24} className="text-accent" />
            <div>
              <h4>Placements & Training Progress Audit</h4>
              <p>Summary of student allocations to partner employers with current placement states.</p>
            </div>
          </div>
          <div className="report-card-stats">
            <span>{placements.length} Confirmed Placements</span>
          </div>
          <button 
            type="button" 
            className="btn btn-accent btn-sm"
            onClick={generatePlacementsReport}
            disabled={loading}
          >
            <Download size={14} /> Export Placements PDF
          </button>
        </div>
      </div>

      {/* Cohort Statistics Preview */}
      <div className="card mt-4">
        <div className="card-header">
          <h3>Current Placement & Institutional Metrics</h3>
          <span className="badge badge-success"><CheckCircle2 size={12} /> Database Live</span>
        </div>
        <div className="metrics-preview-row">
          <div className="metric-box">
            <span className="metric-num">{students.length}</span>
            <span className="metric-desc">Registered Students</span>
          </div>
          <div className="metric-box">
            <span className="metric-num">{placements.filter(p => p.status === 'ACTIVE').length}</span>
            <span className="metric-desc">Active Industrial Placements</span>
          </div>
          <div className="metric-box">
            <span className="metric-num">{placements.filter(p => p.status === 'COMPLETED').length}</span>
            <span className="metric-desc">Completed Training Certifications</span>
          </div>
          <div className="metric-box">
            <span className="metric-num">{stats?.verifiedCompanies || 2}</span>
            <span className="metric-desc">Verified Partner Employers</span>
          </div>
        </div>
      </div>
    </div>
  );
}
