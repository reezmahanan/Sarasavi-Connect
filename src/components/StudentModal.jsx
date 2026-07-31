import React, { useState, useEffect } from 'react';
import { X, User, BookOpen, MapPin, Award, Phone, Mail, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';

const generateStudentPDF = (student) => {
  const doc = new jsPDF();
  
  // Outer Border Box
  doc.setDrawColor(226, 232, 240);
  doc.rect(10, 10, 190, 277);
  
  // Sri Lankan Flag Colors Stripe on Top
  // Gold, Teal, Saffron, Maroon
  doc.setFillColor(255, 190, 41); // Gold
  doc.rect(15, 15, 45, 4, 'F');
  doc.setFillColor(0, 127, 124); // Teal
  doc.rect(60, 15, 45, 4, 'F');
  doc.setFillColor(255, 107, 0); // Saffron
  doc.rect(105, 15, 45, 4, 'F');
  doc.setFillColor(138, 21, 56); // Maroon
  doc.rect(150, 15, 45, 4, 'F');

  // Header Typography
  doc.setTextColor(15, 23, 42); // Primary Slate-900
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("SARASAVI CONNECT", 15, 32);
  
  doc.setTextColor(100, 116, 139); // Secondary Slate-500
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("SRI LANKA STUDENT REGISTRATION SYSTEM", 15, 38);
  
  // Divider line
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 43, 195, 43);

  // Document Title
  doc.setTextColor(255, 107, 0); // Saffron
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("OFFICIAL STUDENT REGISTRATION REPORT", 15, 53);
  
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Registration ID: ${student.id}`, 15, 59);
  doc.text(`Generated On: ${new Date().toLocaleDateString('en-US')} ${new Date().toLocaleTimeString('en-US')}`, 130, 59);

  // SECTION 1: Personal Profile
  doc.setFillColor(248, 250, 252); // Light background for header block
  doc.rect(15, 67, 180, 8, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("1. PERSONAL DETAILS", 20, 72.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  
  // Grid layout for personal details
  doc.text("Full Name:", 20, 83);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(student.name, 55, 83);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Date of Birth:", 20, 91);
  doc.setTextColor(15, 23, 42);
  doc.text(student.dob, 55, 91);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Gender:", 115, 91);
  doc.setTextColor(15, 23, 42);
  doc.text(student.gender, 150, 91);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("NIC Number:", 20, 99);
  doc.setTextColor(15, 23, 42);
  doc.text(student.nic, 55, 99);

  // SECTION 2: Academic Registration details
  doc.setFillColor(248, 250, 252);
  doc.rect(15, 107, 180, 8, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("2. ACADEMIC ENROLMENT DETAILS", 20, 112.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  
  doc.text("Enrolled Course:", 20, 123);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(student.course, 55, 123);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Current Semester:", 20, 131);
  doc.setTextColor(15, 23, 42);
  doc.text(student.semester, 55, 131);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Enrollment Status:", 20, 139);
  doc.setTextColor(15, 23, 42);
  doc.text(student.status, 55, 139);

  // SECTION 3: Admissions Credentials
  doc.setFillColor(248, 250, 252);
  doc.rect(15, 147, 180, 8, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("3. ADMISSIONS & ENTRANCE QUALIFICATIONS", 20, 152.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  
  doc.text("G.C.E. A/L Stream:", 20, 163);
  doc.setTextColor(15, 23, 42);
  doc.text(student.alStream, 55, 163);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("A/L Index Number:", 20, 171);
  doc.setTextColor(15, 23, 42);
  doc.text(student.alIndex, 55, 171);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Admissions Z-Score:", 20, 179);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(student.zScore, 55, 179);

  // SECTION 4: Contact details
  doc.setFillColor(248, 250, 252);
  doc.rect(15, 187, 180, 8, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("4. CONTACT & GEOGRAPHICAL DETAILS", 20, 192.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  
  doc.text("Email Address:", 20, 203);
  doc.setTextColor(15, 23, 42);
  doc.text(student.email, 55, 203);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Mobile Number:", 20, 211);
  doc.setTextColor(15, 23, 42);
  doc.text(student.phone, 55, 211);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Province:", 20, 219);
  doc.setTextColor(15, 23, 42);
  doc.text(`${student.province} Province`, 55, 219);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("District:", 115, 219);
  doc.setTextColor(15, 23, 42);
  doc.text(student.district, 150, 219);

  // Signatures / Footer Disclaimer
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 240, 195, 240);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184); // Slate-400
  doc.text("Disclaimer: This is an official computer-generated student record report issued by the Sarasavi Connect portal.", 15, 248);
  doc.text("No signature is required for digital verification.", 15, 252);
  
  // Verification stamp space
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(135, 245, 50, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text("PORTAL VALIDATED", 143, 253);
  doc.setFont("helvetica", "normal");
  doc.text("SARASAVI SYSTEM STAMP", 138, 260);

  // Save the PDF
  doc.save(`${student.id}_Registration_Report.pdf`);
};

const PROVINCES_AND_DISTRICTS = {
  "Western": ["Colombo", "Gampaha", "Kalutara"],
  "Central": ["Kandy", "Matale", "Nuwara Eliya"],
  "Southern": ["Galle", "Matara", "Hambantota"],
  "Northern": ["Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu"],
  "Eastern": ["Batticaloa", "Ampara", "Trincomalee"],
  "North Western": ["Kurunegala", "Puttalam"],
  "North Central": ["Anuradhapura", "Polonnaruwa"],
  "Uva": ["Badulla", "Moneragala"],
  "Sabaragamuwa": ["Ratnapura", "Kegalle"]
};

const COURSES = [
  "BSc (Hons) in Software Engineering",
  "BSc (Hons) in Information Technology",
  "BSc (Hons) in Data Science",
  "BSc (Hons) in Cyber Security",
  "BSc (Hons) in Interactive Media",
  "BM (Hons) in Business Management",
  "BEng (Hons) in Electronic & Telecommunication Engineering"
];

const AL_STREAMS = [
  "Physical Science (Maths)",
  "Biological Science (Biology)",
  "Commerce",
  "Arts",
  "Technology",
  "Other"
];

const SEMESTERS = [
  "Year 1 - Semester 1",
  "Year 1 - Semester 2",
  "Year 2 - Semester 1",
  "Year 2 - Semester 2",
  "Year 3 - Semester 1",
  "Year 3 - Semester 2",
  "Year 4 - Semester 1",
  "Year 4 - Semester 2"
];

// 1. DETAIL MODAL
export function StudentDetailModal({ student, onClose }) {
  if (!student) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <User size={20} />
            <span>Student Registration Profile</span>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Header Profile Row */}
          <div className="student-detail-profile-row">
            {student.avatar ? (
              <img src={student.avatar} alt={student.name} className="student-detail-avatar" />
            ) : (
              <div className="student-detail-placeholder">
                {student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
            )}
            <div className="student-detail-header-info">
              <h2 className="student-detail-name">{student.name}</h2>
              <span className="student-card-id" style={{ fontSize: '14px' }}>{student.id}</span>
              <span style={{ marginTop: '4px' }} className={`recent-student-tag ${
                student.status === 'Active' ? 'badge-active' : 
                student.status === 'Pending' ? 'badge-pending' : 'badge-inactive'
              }`}>
                {student.status} Enrollment
              </span>
            </div>
          </div>

          {/* Grid fields layout */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Academic Block */}
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: '8px', marginBottom: '12px', fontSize: '14px', fontWeight: '700' }}>
                <BookOpen size={16} color="var(--accent)" />
                Academic Registration details
              </h4>
              <div className="student-detail-meta-row">
                <div className="detail-info-block">
                  <span className="detail-info-label">Degree Course</span>
                  <span className="detail-info-value">{student.course}</span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">Current Semester</span>
                  <span className="detail-info-value">{student.semester}</span>
                </div>
              </div>
            </div>

            {/* GCE AL Credentials */}
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: '8px', marginBottom: '12px', fontSize: '14px', fontWeight: '700' }}>
                <Award size={16} color="var(--accent)" />
                G.C.E. Advanced Level (A/L) Credentials
              </h4>
              <div className="student-detail-meta-row">
                <div className="detail-info-block">
                  <span className="detail-info-label">AL Stream</span>
                  <span className="detail-info-value">{student.alStream}</span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">Admissions Z-Score</span>
                  <span className="detail-info-value">{student.zScore}</span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">AL Index Number</span>
                  <span className="detail-info-value">{student.alIndex}</span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">National Identity Card (NIC)</span>
                  <span className="detail-info-value">{student.nic}</span>
                </div>
              </div>
            </div>

            {/* Personal Info & Location details */}
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: '8px', marginBottom: '12px', fontSize: '14px', fontWeight: '700' }}>
                <MapPin size={16} color="var(--accent)" />
                Personal Info & Contact details
              </h4>
              <div className="student-detail-meta-row">
                <div className="detail-info-block">
                  <span className="detail-info-label">Email Address</span>
                  <span className="detail-info-value" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={12} color="var(--text-muted)" />
                    {student.email}
                  </span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">Mobile Number</span>
                  <span className="detail-info-value" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={12} color="var(--text-muted)" />
                    {student.phone}
                  </span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">Location (District/Province)</span>
                  <span className="detail-info-value">{student.district}, {student.province} Province</span>
                </div>
                <div className="detail-info-block">
                  <span className="detail-info-label">Date of Birth / Gender</span>
                  <span className="detail-info-value">{student.dob} ({student.gender})</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={() => generateStudentPDF(student)}>
            <FileText size={16} />
            Download PDF Report
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. EDIT MODAL
export function StudentEditModal({ student, onClose, updateStudent }) {
  if (!student) return null;

  const [formData, setFormData] = useState({ ...student });
  const [districtOptions, setDistrictOptions] = useState([]);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (formData.province) {
      setDistrictOptions(PROVINCES_AND_DISTRICTS[formData.province] || []);
    } else {
      setDistrictOptions([]);
    }
  }, [formData.province]);

  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'name':
        if (!value.trim()) error = 'Full name is required';
        else if (value.trim().length < 3) error = 'Name must be at least 3 characters';
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) error = 'Email address is required';
        else if (!emailRegex.test(value)) error = 'Enter a valid email';
        break;
      case 'phone':
        const lkPhoneRegex = /^(07[01245678][0-9]{7}|^\+947[01245678][0-9]{7})$/;
        if (!value) error = 'Mobile number is required';
        else if (!lkPhoneRegex.test(value)) error = 'Use format 07XXXXXXXX or +947XXXXXXXX';
        break;
      case 'nic':
        const oldNicRegex = /^[0-9]{9}[vVxX]$/;
        const newNicRegex = /^[0-9]{12}$/;
        if (!value) error = 'NIC is required';
        else if (!oldNicRegex.test(value) && !newNicRegex.test(value)) {
          error = 'Invalid NIC format';
        }
        break;
      case 'alIndex':
        const indexRegex = /^[0-9]{7,8}$/;
        if (!value) error = 'AL Index is required';
        else if (!indexRegex.test(value)) error = 'Must be 7 or 8 digits';
        break;
      case 'zScore':
        const zScoreFloat = parseFloat(value);
        if (!value) error = 'Z-Score is required';
        else if (isNaN(zScoreFloat) || zScoreFloat < 0.0 || zScoreFloat > 4.0) {
          error = 'Z-Score must be between 0.0 and 4.0';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const requiredFields = ['name', 'email', 'phone', 'nic', 'province', 'district', 'course', 'alIndex', 'zScore'];
    const newErrors = {};
    const newTouched = {};

    requiredFields.forEach(field => {
      newTouched[field] = true;
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    setTouched(prev => ({ ...prev, ...newTouched }));
    setErrors(prev => ({ ...prev, ...newErrors }));

    if (Object.keys(newErrors).length === 0) {
      updateStudent(formData);
      onClose();
    }
  };

  const getInputClass = (name) => {
    if (!touched[name]) return 'form-input';
    return errors[name] ? 'form-input invalid' : 'form-input valid';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <BookOpen size={20} />
            <span>Edit Registration Details</span>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {/* Inline Avatar Uploader */}
            <div className="avatar-uploader-container" style={{ padding: '12px' }}>
              {formData.avatar ? (
                <img src={formData.avatar} alt="Preview" className="avatar-preview-large" style={{ width: '70px', height: '70px' }} />
              ) : (
                <div className="avatar-placeholder-large" style={{ width: '70px', height: '70px', fontSize: '20px' }}>
                  {formData.name[0]}
                </div>
              )}
              <div className="uploader-controls">
                <span className="uploader-title" style={{ fontSize: '13px' }}>Modify Avatar image</span>
                <label className="upload-btn" style={{ padding: '4px 10px', fontSize: '11px' }}>
                  Upload
                  <input type="file" accept="image/*" onChange={handleImageChange} className="file-input-hidden" />
                </label>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  onBlur={handleBlur} 
                  className={getInputClass('name')} 
                  required 
                />
                {touched.name && errors.name && <span className="input-feedback error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleInputChange} 
                  onBlur={handleBlur} 
                  className={getInputClass('email')} 
                  required 
                />
                {touched.email && errors.email && <span className="input-feedback error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input 
                  type="text" 
                  name="phone" 
                  value={formData.phone} 
                  onChange={handleInputChange} 
                  onBlur={handleBlur} 
                  className={getInputClass('phone')} 
                  required 
                />
                {touched.phone && errors.phone && <span className="input-feedback error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">NIC Number</label>
                <input 
                  type="text" 
                  name="nic" 
                  value={formData.nic} 
                  onChange={handleInputChange} 
                  onBlur={handleBlur} 
                  className={getInputClass('nic')} 
                  required 
                />
                {touched.nic && errors.nic && <span className="input-feedback error">{errors.nic}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Enrollment Status</label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="form-input">
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label className="form-label">Degree Course</label>
                <select name="course" value={formData.course} onChange={handleInputChange} className="form-input">
                  {COURSES.map(course => (
                    <option key={course} value={course}>{course}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Semester</label>
                <select name="semester" value={formData.semester} onChange={handleInputChange} className="form-input">
                  {SEMESTERS.map(sem => (
                    <option key={sem} value={sem}>{sem}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Province</label>
                <select name="province" value={formData.province} onChange={handleInputChange} className="form-input">
                  {Object.keys(PROVINCES_AND_DISTRICTS).map(prov => (
                    <option key={prov} value={prov}>{prov}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">District</label>
                <select name="district" value={formData.district} onChange={handleInputChange} className="form-input">
                  {districtOptions.map(dist => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Admissions Z-Score</label>
                <input 
                  type="number" 
                  step="0.0001" 
                  name="zScore" 
                  value={formData.zScore} 
                  onChange={handleInputChange} 
                  onBlur={handleBlur} 
                  className={getInputClass('zScore')} 
                  required 
                />
                {touched.zScore && errors.zScore && <span className="input-feedback error">{errors.zScore}</span>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
