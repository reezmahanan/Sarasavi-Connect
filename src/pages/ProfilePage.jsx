import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Briefcase, 
  MapPin, 
  Calendar, 
  Link as LinkIcon, 
  Save,
  Download
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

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

const DEGREES = [
  "BSc (Hons) in Software Engineering",
  "BSc (Hons) in Information Technology",
  "BSc (Hons) in Data Science",
  "BSc (Hons) in Cyber Security",
  "BSc (Hons) in Computer Systems & Network Engineering",
  "BM (Hons) in Business Management",
  "BEng (Hons) in Electronic & Telecommunication Engineering"
];

export default function ProfilePage() {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    nic: '',
    institute: '',
    program: '',
    studyYear: '',
    province: 'Western',
    district: 'Colombo',
    preferredRole: '',
    workArrangementPreference: 'HYBRID',
    availableDate: '',
    requiredDurationWeeks: 24,
    skills: '',
    portfolioLinks: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await api.getMyProfile();
      setProfile(data);
      setFormData({
        fullName: data.fullName || '',
        phone: data.phone || '',
        nic: data.nic || '',
        institute: data.institute || '',
        program: data.program || DEGREES[0],
        studyYear: data.studyYear || 'Year 3 - Semester 1',
        province: data.province || 'Western',
        district: data.district || 'Colombo',
        preferredRole: data.preferredRole || '',
        workArrangementPreference: data.workArrangementPreference || 'HYBRID',
        availableDate: data.availableDate || '',
        requiredDurationWeeks: data.requiredDurationWeeks || 24,
        skills: data.skills || '',
        portfolioLinks: data.portfolioLinks || ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProvinceChange = (e) => {
    const prov = e.target.value;
    const availableDistricts = PROVINCES_AND_DISTRICTS[prov] || [];
    setFormData({
      ...formData,
      province: prov,
      district: availableDistricts[0] || ''
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await api.updateMyProfile(formData);
      setProfile(updated);
      setMessage({ type: 'success', text: 'Student profile updated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'CV file size must be less than 5MB' });
      return;
    }

    setUploadingCv(true);
    setMessage(null);
    try {
      const doc = await api.uploadDocument(file, 'CV');
      // Refresh profile to reflect linked document
      await loadProfile();
      setMessage({ type: 'success', text: `CV "${doc.originalFilename}" uploaded and verified successfully!` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'CV upload failed. Only valid PDF and DOCX documents with proper file signatures are accepted.' });
    } finally {
      setUploadingCv(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return <div className="loading-state">Loading your student profile...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-header-card">
        <div className="profile-avatar-large">
          {profile?.fullName?.charAt(0) || 'S'}
        </div>
        <div className="profile-header-info">
          <h2>{profile?.fullName}</h2>
          <span className="profile-student-id">Student ID: {profile?.studentId}</span>
          <span className="profile-program-tag">{profile?.program || 'Undergraduate Degree'}</span>
        </div>
        <div className="profile-status-pill">
          {profile?.profileCompleted ? (
            <span className="badge badge-success"><CheckCircle2 size={13} /> Profile Complete</span>
          ) : (
            <span className="badge badge-warning"><AlertCircle size={13} /> Profile Incomplete</span>
          )}
        </div>
      </div>

      {message && (
        <div className={`alert-banner ${message.type === 'success' ? 'alert-success' : 'alert-error'} mt-3`}>
          {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* CV Document Box */}
      <div className="card mt-3">
        <div className="card-header">
          <h3>Curriculum Vitae (CV / Resume)</h3>
          <span className="text-muted">PDF or DOCX (Max 5MB)</span>
        </div>
        <div className="cv-upload-area">
          <div className="current-cv-status">
            <FileText size={24} className="text-primary" />
            <div>
              <strong>Current CV Document:</strong>
              <p>{profile?.cvOriginalFilename || 'No CV document attached yet.'}</p>
            </div>
          </div>

          <div className="cv-action-buttons">
            {profile?.cvDocumentId && (
              <a 
                href={api.getDownloadDocumentUrl(profile.cvDocumentId)} 
                target="_blank" 
                rel="noreferrer" 
                className="btn btn-secondary btn-sm"
              >
                <Download size={14} /> Download / View CV
              </a>
            )}

            <label className="btn btn-primary btn-sm btn-upload-label">
              <Upload size={14} />
              {uploadingCv ? 'Verifying File...' : profile?.cvDocumentId ? 'Replace CV' : 'Upload CV'}
              <input 
                type="file" 
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
                style={{ display: 'none' }}
                onChange={handleCvUpload}
                disabled={uploadingCv}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSaveProfile} className="card mt-3">
        <div className="card-header">
          <h3>Academic & Industrial Training Preferences</h3>
          <span className="badge badge-info">Curriculum Aligned</span>
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input 
                type="text" 
                className="form-input" 
                required
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">National Identity Card (NIC)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="200313501234 or 991234567V"
                value={formData.nic}
                onChange={(e) => setFormData({...formData, nic: e.target.value})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input 
                type="tel" 
                className="form-input" 
                placeholder="0771234567"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Higher Education Institute / University</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Faculty of Information Technology"
                value={formData.institute}
                onChange={(e) => setFormData({...formData, institute: e.target.value})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Degree Program *</label>
              <select 
                className="form-input"
                value={formData.program}
                onChange={(e) => setFormData({...formData, program: e.target.value})}
              >
                {DEGREES.map((d, i) => (
                  <option key={i} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Current Academic Semester / Year</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Year 3 - Semester 1"
                value={formData.studyYear}
                onChange={(e) => setFormData({...formData, studyYear: e.target.value})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Province *</label>
              <select 
                className="form-input"
                value={formData.province}
                onChange={handleProvinceChange}
              >
                {Object.keys(PROVINCES_AND_DISTRICTS).map(prov => (
                  <option key={prov} value={prov}>{prov} Province</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">District *</label>
              <select 
                className="form-input"
                value={formData.district}
                onChange={(e) => setFormData({...formData, district: e.target.value})}
              >
                {(PROVINCES_AND_DISTRICTS[formData.province] || []).map(dist => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Preferred Internship Role</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Associate Full-Stack Developer, DevOps Trainee"
                value={formData.preferredRole}
                onChange={(e) => setFormData({...formData, preferredRole: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Work Arrangement Preference</label>
              <select 
                className="form-input"
                value={formData.workArrangementPreference}
                onChange={(e) => setFormData({...formData, workArrangementPreference: e.target.value})}
              >
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
                <option value="ONSITE">Onsite</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Technical Skills (Comma-separated) *</label>
            <input 
              type="text" 
              className="form-input" 
              required
              placeholder="Java, Spring Boot, React, JavaScript, MySQL, Docker, REST APIs, Git"
              value={formData.skills}
              onChange={(e) => setFormData({...formData, skills: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Portfolio & Repository Links</label>
            <textarea 
              className="form-textarea"
              rows={2}
              placeholder="GitHub repositories, LinkedIn, personal website, or project demo links..."
              value={formData.portfolioLinks}
              onChange={(e) => setFormData({...formData, portfolioLinks: e.target.value})}
            />
          </div>
        </div>

        <div className="card-footer">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving Changes...' : 'Save Student Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
