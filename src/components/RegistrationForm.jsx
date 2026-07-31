import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle2, User, BookOpen, AlertCircle } from 'lucide-react';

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

export default function RegistrationForm({ addStudent }) {
  // Wizard steps: 1 = Personal Details, 2 = Academic details
  const [step, setStep] = useState(1);
  const [successMsg, setSuccessMsg] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    nic: '',
    province: '',
    district: '',
    course: '',
    semester: 'Year 1 - Semester 1',
    alStream: '',
    alIndex: '',
    zScore: '',
    status: 'Active',
    avatar: ''
  });

  // Validation States
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  // District options list depending on selected Province
  const [districtOptions, setDistrictOptions] = useState([]);

  useEffect(() => {
    if (formData.province) {
      setDistrictOptions(PROVINCES_AND_DISTRICTS[formData.province] || []);
      // reset district if province changed
      if (!PROVINCES_AND_DISTRICTS[formData.province].includes(formData.district)) {
        setFormData(prev => ({ ...prev, district: '' }));
      }
    } else {
      setDistrictOptions([]);
      setFormData(prev => ({ ...prev, district: '' }));
    }
  }, [formData.province]);

  // Validation Logic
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
        else if (!emailRegex.test(value)) error = 'Enter a valid email address';
        break;
      case 'phone':
        // Sri Lankan Phone check: starts with 07 followed by 8 digits (e.g. 0771234567) or +947 followed by 8 digits
        const lkPhoneRegex = /^(07[01245678][0-9]{7}|^\+947[01245678][0-9]{7})$/;
        if (!value) error = 'Mobile number is required';
        else if (!lkPhoneRegex.test(value)) error = 'Invalid phone format. Use 07XXXXXXXX or +947XXXXXXXX';
        break;
      case 'dob':
        if (!value) error = 'Date of birth is required';
        else {
          const age = new Date().getFullYear() - new Date(value).getFullYear();
          if (age < 16) error = 'Student must be at least 16 years old';
        }
        break;
      case 'nic':
        // Sri Lankan NIC check:
        // Old: 9 digits + V/X
        // New: 12 digits
        const oldNicRegex = /^[0-9]{9}[vVxX]$/;
        const newNicRegex = /^[0-9]{12}$/;
        if (!value) error = 'NIC number is required';
        else if (!oldNicRegex.test(value) && !newNicRegex.test(value)) {
          error = 'Invalid NIC. Use old format (e.g. 991234567V) or new format (e.g. 199912345678)';
        }
        break;
      case 'gender':
        if (!value) error = 'Please select a gender';
        break;
      case 'province':
        if (!value) error = 'Province selection is required';
        break;
      case 'district':
        if (!value) error = 'District selection is required';
        break;
      case 'course':
        if (!value) error = 'Course enrollment selection is required';
        break;
      case 'alStream':
        if (!value) error = 'A/L Stream is required';
        break;
      case 'alIndex':
        const indexRegex = /^[0-9]{7,8}$/;
        if (!value) error = 'A/L Index number is required';
        else if (!indexRegex.test(value)) error = 'Index number must be 7 or 8 digits';
        break;
      case 'zScore':
        const zScoreFloat = parseFloat(value);
        if (!value) error = 'Z-Score is required';
        else if (isNaN(zScoreFloat) || zScoreFloat < 0.0 || zScoreFloat > 4.0) {
          error = 'Enter a valid Z-Score between 0.0000 and 4.0000';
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

  // Convert uploaded image file to base64 string for storage
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        alert("Image size should be less than 1.5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Step 1 Validation before moving to Step 2
  const handleNextStep = () => {
    const personalFields = ['name', 'email', 'phone', 'dob', 'gender', 'nic', 'province', 'district'];
    const newErrors = {};
    const newTouched = {};

    personalFields.forEach(field => {
      newTouched[field] = true;
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    setTouched(prev => ({ ...prev, ...newTouched }));
    setErrors(prev => ({ ...prev, ...newErrors }));

    if (Object.keys(newErrors).length === 0) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const academicFields = ['course', 'alStream', 'alIndex', 'zScore'];
    const newErrors = {};
    const newTouched = {};

    academicFields.forEach(field => {
      newTouched[field] = true;
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    setTouched(prev => ({ ...prev, ...newTouched }));
    setErrors(prev => ({ ...prev, ...newErrors }));

    if (Object.keys(newErrors).length === 0) {
      addStudent(formData);
      setSuccessMsg(true);
      window.scrollTo(0, 0);

      // Reset Form State
      setFormData({
        name: '',
        email: '',
        phone: '',
        dob: '',
        gender: '',
        nic: '',
        province: '',
        district: '',
        course: '',
        semester: 'Year 1 - Semester 1',
        alStream: '',
        alIndex: '',
        zScore: '',
        status: 'Active',
        avatar: ''
      });
      setTouched({});
      setErrors({});
      setStep(1);

      setTimeout(() => {
        setSuccessMsg(false);
      }, 5000);
    }
  };

  // Dynamic visual feedback classes
  const getInputClass = (name) => {
    if (!touched[name]) return 'form-input';
    return errors[name] ? 'form-input invalid' : 'form-input valid';
  };

  return (
    <div className="form-container">
      {successMsg && (
        <div style={{
          backgroundColor: 'var(--success-bg)',
          color: 'var(--success)',
          padding: '16px 20px',
          borderRadius: '12px',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px',
          animation: 'slideIn 0.3s ease'
        }}>
          <CheckCircle2 size={24} />
          <div>
            <strong style={{ display: 'block', fontSize: '15px' }}>Student Registered Successfully!</strong>
            <span style={{ fontSize: '13px' }}>The student profile has been saved to the database.</span>
          </div>
        </div>
      )}

      {/* Progress Tracker */}
      <div className="form-steps">
        <button 
          className={`step-indicator ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}
          onClick={() => setStep(1)}
        >
          <div className="step-number">
            {step > 1 ? <CheckCircle2 size={18} /> : 1}
          </div>
          <span className="step-label">Personal details</span>
        </button>
        <button 
          className={`step-indicator ${step === 2 ? 'active' : ''}`}
          disabled={step === 1 && Object.keys(errors).length > 0}
          onClick={handleNextStep}
        >
          <div className="step-number">2</div>
          <span className="step-label">Academic Details</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* STEP 1: Personal Details */}
        {step === 1 && (
          <div className="form-panel">
            <h3 className="form-section-title">
              <User size={18} style={{ marginRight: '8px', verticalAlign: 'middle', display: 'inline' }} />
              Personal Details
            </h3>

            {/* Photo Uploader */}
            <div className="avatar-uploader-container">
              {formData.avatar ? (
                <img src={formData.avatar} alt="Preview" className="avatar-preview-large" />
              ) : (
                <div className="avatar-placeholder-large">
                  <Upload size={32} />
                </div>
              )}
              <div className="uploader-controls">
                <span className="uploader-title">Student Profile Photo</span>
                <span className="uploader-desc">Allowed JPG or PNG formats. Max file size: 1.5MB</span>
                <label className="upload-btn">
                  Choose Photo
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange}
                    className="file-input-hidden" 
                  />
                </label>
              </div>
            </div>

            <div className="form-grid">
              {/* Full Name */}
              <div className="form-group full-width">
                <label className="form-label">
                  Full Name <span className="required-star">*</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('name')}
                  placeholder="Enter full name (e.g. Priyantha Jayasuriya)"
                  required
                />
                {touched.name && errors.name && <span className="input-feedback error">{errors.name}</span>}
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">
                  Email Address <span className="required-star">*</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('email')}
                  placeholder="name@domain.com"
                  required
                />
                {touched.email && errors.email && <span className="input-feedback error">{errors.email}</span>}
              </div>

              {/* Phone */}
              <div className="form-group">
                <label className="form-label">
                  Mobile Number <span className="required-star">*</span>
                </label>
                <input 
                  type="text" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('phone')}
                  placeholder="07XXXXXXXX or +947XXXXXXXX"
                  required
                />
                {touched.phone && errors.phone && <span className="input-feedback error">{errors.phone}</span>}
              </div>

              {/* Date of Birth */}
              <div className="form-group">
                <label className="form-label">
                  Date of Birth <span className="required-star">*</span>
                </label>
                <input 
                  type="date" 
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('dob')}
                  required
                />
                {touched.dob && errors.dob && <span className="input-feedback error">{errors.dob}</span>}
              </div>

              {/* Gender */}
              <div className="form-group">
                <label className="form-label">
                  Gender <span className="required-star">*</span>
                </label>
                <select 
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('gender')}
                  required
                >
                  <option value="">-- Select Gender --</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {touched.gender && errors.gender && <span className="input-feedback error">{errors.gender}</span>}
              </div>

              {/* NIC Number */}
              <div className="form-group">
                <label className="form-label">
                  National Identity Card (NIC) <span className="required-star">*</span>
                </label>
                <input 
                  type="text" 
                  name="nic"
                  value={formData.nic}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('nic')}
                  placeholder="99XXXXXXXXV or 1999XXXXXXXX"
                  required
                />
                {touched.nic && errors.nic && <span className="input-feedback error">{errors.nic}</span>}
              </div>

              {/* Province Selection */}
              <div className="form-group">
                <label className="form-label">
                  Province <span className="required-star">*</span>
                </label>
                <select 
                  name="province"
                  value={formData.province}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('province')}
                  required
                >
                  <option value="">-- Select Province --</option>
                  {Object.keys(PROVINCES_AND_DISTRICTS).map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
                {touched.province && errors.province && <span className="input-feedback error">{errors.province}</span>}
              </div>

              {/* District Selection */}
              <div className="form-group">
                <label className="form-label">
                  District <span className="required-star">*</span>
                </label>
                <select 
                  name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('district')}
                  disabled={!formData.province}
                  required
                >
                  <option value="">-- Select District --</option>
                  {districtOptions.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
                {touched.district && errors.district && <span className="input-feedback error">{errors.district}</span>}
              </div>
            </div>

            <div className="form-actions">
              <div></div>
              <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                Next Step
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Academic Details */}
        {step === 2 && (
          <div className="form-panel">
            <h3 className="form-section-title">
              <BookOpen size={18} style={{ marginRight: '8px', verticalAlign: 'middle', display: 'inline' }} />
              Academic Details
            </h3>

            <div className="form-grid">
              {/* Program selection */}
              <div className="form-group full-width">
                <label className="form-label">
                  Select Program / Degree Course <span className="required-star">*</span>
                </label>
                <select 
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('course')}
                  required
                >
                  <option value="">-- Select Course --</option>
                  {COURSES.map(course => (
                    <option key={course} value={course}>{course}</option>
                  ))}
                </select>
                {touched.course && errors.course && <span className="input-feedback error">{errors.course}</span>}
              </div>

              {/* Current Semester */}
              <div className="form-group">
                <label className="form-label">
                  Current Semester <span className="required-star">*</span>
                </label>
                <select 
                  name="semester"
                  value={formData.semester}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('semester')}
                  required
                >
                  {SEMESTERS.map(semester => (
                    <option key={semester} value={semester}>{semester}</option>
                  ))}
                </select>
                {touched.semester && errors.semester && <span className="input-feedback error">{errors.semester}</span>}
              </div>

              {/* Enrollment Status */}
              <div className="form-group">
                <label className="form-label">
                  Enrollment Status <span className="required-star">*</span>
                </label>
                <select 
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('status')}
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Inactive">Inactive</option>
                </select>
                {touched.status && errors.status && <span className="input-feedback error">{errors.status}</span>}
              </div>

              {/* GCE A/L Stream */}
              <div className="form-group">
                <label className="form-label">
                  G.C.E. A/L Stream <span className="required-star">*</span>
                </label>
                <select 
                  name="alStream"
                  value={formData.alStream}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('alStream')}
                  required
                >
                  <option value="">-- Select Stream --</option>
                  {AL_STREAMS.map(stream => (
                    <option key={stream} value={stream}>{stream}</option>
                  ))}
                </select>
                {touched.alStream && errors.alStream && <span className="input-feedback error">{errors.alStream}</span>}
              </div>

              {/* A/L Index Number */}
              <div className="form-group">
                <label className="form-label">
                  G.C.E. A/L Index Number <span className="required-star">*</span>
                </label>
                <input 
                  type="text" 
                  name="alIndex"
                  value={formData.alIndex}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('alIndex')}
                  placeholder="Enter AL Index (e.g. 1827493)"
                  required
                />
                {touched.alIndex && errors.alIndex && <span className="input-feedback error">{errors.alIndex}</span>}
              </div>

              {/* Z-Score */}
              <div className="form-group">
                <label className="form-label">
                  Admissions Z-Score <span className="required-star">*</span>
                </label>
                <input 
                  type="number" 
                  step="0.0001"
                  name="zScore"
                  value={formData.zScore}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClass('zScore')}
                  placeholder="Enter Z-Score (e.g. 1.8542)"
                  required
                />
                {touched.zScore && errors.zScore && <span className="input-feedback error">{errors.zScore}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                Back
              </button>
              <button type="submit" className="btn btn-primary">
                Register Student
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
