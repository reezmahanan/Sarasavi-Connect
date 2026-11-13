import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Briefcase, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Sparkles, 
  Plus, 
  X,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AiCvMatchModal from '../components/AiCvMatchModal';

export default function OpportunitiesPage() {
  const { role, currentUser } = useAuth();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [workArrangement, setWorkArrangement] = useState('');
  const [statusFilter, setStatusFilter] = useState('OPEN');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showAiMatchModal, setShowAiMatchModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Student profile state for CV matching & apply
  const [studentProfile, setStudentProfile] = useState(null);

  // Apply form state
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState(null);
  const [applySuccess, setApplySuccess] = useState(false);

  // Create Opportunity form state (for supervisors/admin)
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    requiredSkills: '',
    location: '',
    workArrangement: 'HYBRID',
    durationWeeks: 24,
    stipendMonthly: '',
    deadline: '',
    availablePositions: 1
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState(null);

  useEffect(() => {
    loadInternships();
    if (role === 'STUDENT') {
      api.getMyProfile().then(setStudentProfile).catch(() => {});
    }
  }, [query, workArrangement, statusFilter, page]);

  const loadInternships = async () => {
    setLoading(true);
    try {
      const params = { page, size: 9 };
      if (query) params.query = query;
      if (workArrangement) params.arrangement = workArrangement;
      if (statusFilter) params.status = statusFilter;

      const data = await api.getInternships(params);
      setInternships(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    setApplyError(null);
    try {
      await api.applyForInternship({
        internshipId: selectedInternship.id,
        coverNote,
        cvDocumentId: studentProfile?.cvDocumentId
      });
      setApplySuccess(true);
      setTimeout(() => {
        setApplySuccess(false);
        setShowApplyModal(false);
        setCoverNote('');
      }, 1500);
    } catch (err) {
      setApplyError(err.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleCreateOpportunity = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      await api.createInternship({
        ...createForm,
        stipendMonthly: createForm.stipendMonthly ? parseFloat(createForm.stipendMonthly) : null
      });
      setShowCreateModal(false);
      setCreateForm({
        title: '',
        description: '',
        requiredSkills: '',
        location: '',
        workArrangement: 'HYBRID',
        durationWeeks: 24,
        stipendMonthly: '',
        deadline: '',
        availablePositions: 1
      });
      loadInternships();
    } catch (err) {
      setCreateError(err.message || 'Failed to create internship listing');
    } finally {
      setCreating(false);
    }
  };

  const getRecognitionBadge = (status) => {
    switch (status) {
      case 'VERIFIED':
        return <span className="recognition-badge verified"><CheckCircle2 size={12} /> Verified Partner</span>;
      case 'PENDING_VERIFICATION':
        return <span className="recognition-badge pending"><Clock size={12} /> Verification Pending</span>;
      default:
        return <span className="recognition-badge unknown"><AlertCircle size={12} /> Unverified (Self-Registered)</span>;
    }
  };

  return (
    <div className="opportunities-page">
      {/* Top Action Bar */}
      <div className="page-actions-bar">
        <div className="search-filter-row">
          <div className="search-box">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search by role, required skills, or company..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            />
          </div>

          <div className="filter-select-group">
            <select 
              value={workArrangement} 
              onChange={(e) => { setWorkArrangement(e.target.value); setPage(0); }}
              className="filter-select"
            >
              <option value="">All Arrangements</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">Onsite</option>
            </select>

            <select 
              value={statusFilter} 
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              className="filter-select"
            >
              <option value="OPEN">Open Postings</option>
              <option value="CLOSED">Closed Postings</option>
              <option value="">All Statuses</option>
            </select>
          </div>
        </div>

        {(role === 'COMPANY_SUPERVISOR' || role === 'COORDINATOR' || role === 'ADMIN') && (
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} /> Post New Opportunity
          </button>
        )}
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="loading-state">Loading training opportunities...</div>
      ) : internships.length === 0 ? (
        <div className="empty-state-card">
          <Briefcase size={36} className="text-muted" />
          <h3>No matching internship listings</h3>
          <p>Try refining your search terms or clearing work arrangement filters.</p>
        </div>
      ) : (
        <div className="opportunities-grid">
          {internships.map(item => (
            <div key={item.id} className="opportunity-card">
              <div className="card-top">
                <div className="company-logo-placeholder">
                  {item.companyName?.charAt(0) || 'C'}
                </div>
                <div className="title-area">
                  <span className="company-name">{item.companyName}</span>
                  <h3 className="job-title">{item.title}</h3>
                </div>
              </div>

              <div className="badge-row">
                {getRecognitionBadge(item.companyRecognitionStatus)}
                <span className={`work-badge badge-${item.workArrangement?.toLowerCase()}`}>
                  {item.workArrangement}
                </span>
                {item.status === 'CLOSED' && (
                  <span className="badge badge-danger">Closed</span>
                )}
              </div>

              <p className="job-snippet">{item.description}</p>

              <div className="skills-tags-wrap">
                {item.requiredSkills?.split(',').map((skill, sIdx) => (
                  <span key={sIdx} className="skill-mini-tag">{skill.trim()}</span>
                ))}
              </div>

              <div className="card-meta-list">
                <div className="meta-item">
                  <MapPin size={14} /> <span>{item.location || item.companyDistrict || 'Sri Lanka'}</span>
                </div>
                {item.stipendMonthly && (
                  <div className="meta-item">
                    <DollarSign size={14} /> <span>LKR {Number(item.stipendMonthly).toLocaleString()}/mo</span>
                  </div>
                )}
                <div className="meta-item">
                  <Calendar size={14} /> <span>Deadline: {item.deadline}</span>
                </div>
              </div>

              <div className="card-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedInternship(item)}
                >
                  View Details
                </button>

                {role === 'STUDENT' && (
                  <>
                    <button 
                      type="button" 
                      className="btn btn-accent-outline btn-sm"
                      onClick={() => {
                        setSelectedInternship(item);
                        setShowAiMatchModal(true);
                      }}
                      title="Analyze your CV match with AI"
                    >
                      <Sparkles size={14} /> AI Match
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-primary btn-sm"
                      disabled={item.status === 'CLOSED'}
                      onClick={() => {
                        setSelectedInternship(item);
                        setShowApplyModal(true);
                      }}
                    >
                      Apply Now
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedInternship && !showApplyModal && !showAiMatchModal && (
        <div className="modal-overlay" onClick={() => setSelectedInternship(null)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{selectedInternship.title}</h3>
                <span className="text-muted">{selectedInternship.companyName} • {selectedInternship.location}</span>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setSelectedInternship(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body modal-scrollable">
              <div className="modal-detail-badges">
                {getRecognitionBadge(selectedInternship.companyRecognitionStatus)}
                <span className="badge badge-info">{selectedInternship.workArrangement}</span>
                <span className="badge badge-neutral">{selectedInternship.durationWeeks} Weeks</span>
                {selectedInternship.stipendMonthly && (
                  <span className="badge badge-success">LKR {Number(selectedInternship.stipendMonthly).toLocaleString()}/mo</span>
                )}
              </div>

              <div className="detail-section">
                <h4>Job Description</h4>
                <p className="detail-description">{selectedInternship.description}</p>
              </div>

              <div className="detail-section">
                <h4>Required Competencies & Skills</h4>
                <div className="skills-tags-wrap">
                  {selectedInternship.requiredSkills?.split(',').map((skill, idx) => (
                    <span key={idx} className="skill-tag">{skill.trim()}</span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h4>Placement Logistics</h4>
                <ul className="bullet-list">
                  <li><strong>Positions Available:</strong> {selectedInternship.availablePositions}</li>
                  <li><strong>Application Deadline:</strong> {selectedInternship.deadline}</li>
                  <li><strong>Training Arrangement:</strong> {selectedInternship.workArrangement}</li>
                </ul>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedInternship(null)}>
                Close
              </button>
              {role === 'STUDENT' && (
                <>
                  <button 
                    type="button" 
                    className="btn btn-accent"
                    onClick={() => setShowAiMatchModal(true)}
                  >
                    <Sparkles size={16} /> AI CV Match Analysis
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    disabled={selectedInternship.status === 'CLOSED'}
                    onClick={() => setShowApplyModal(true)}
                  >
                    Apply for Position
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && selectedInternship && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Apply for Internship</h3>
                <span className="text-muted">{selectedInternship.title} at {selectedInternship.companyName}</span>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setShowApplyModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleApply}>
              <div className="modal-body">
                {applyError && (
                  <div className="alert-banner alert-error">
                    <AlertCircle size={16} />
                    <span>{applyError}</span>
                  </div>
                )}
                {applySuccess && (
                  <div className="alert-banner alert-success">
                    <CheckCircle2 size={16} />
                    <span>Application submitted successfully!</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Applicant Name & Profile:</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    disabled 
                    value={`${currentUser?.fullName} (${studentProfile?.studentId || 'SAR-2026'})`}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Attached CV Document:</label>
                  <div className="attached-cv-pill">
                    <FileText size={16} />
                    <span>{studentProfile?.cvOriginalFilename || 'Profile CV attached'}</span>
                  </div>
                  {!studentProfile?.cvDocumentId && (
                    <small className="text-warning">
                      No CV document uploaded yet. You can still apply, but uploading a CV in your Profile page is strongly recommended.
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Cover Note / Expression of Interest (Optional):</label>
                  <textarea 
                    className="form-textarea"
                    rows={4}
                    placeholder="Briefly introduce your motivation, key technical projects, and career aspirations..."
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowApplyModal(false)}
                  disabled={applying}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={applying || applySuccess}
                >
                  {applying ? 'Submitting Application...' : 'Confirm & Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI CV Match Analysis Modal */}
      {showAiMatchModal && selectedInternship && (
        <AiCvMatchModal 
          isOpen={showAiMatchModal}
          onClose={() => setShowAiMatchModal(false)}
          internship={selectedInternship}
          studentProfile={studentProfile}
        />
      )}

      {/* Create Opportunity Modal (For Supervisors & Coordinators) */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Post New Training Opportunity</h3>
              <button type="button" className="btn-modal-close" onClick={() => setShowCreateModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateOpportunity}>
              <div className="modal-body modal-scrollable">
                {createError && (
                  <div className="alert-banner alert-error">
                    <AlertCircle size={16} />
                    <span>{createError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Position Title *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required
                    placeholder="e.g. Associate Full-Stack Trainee (Spring Boot & React)"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Job Description *</label>
                  <textarea 
                    className="form-textarea" 
                    rows={3}
                    required
                    placeholder="Describe industrial training responsibilities, learning roadmap, and team mentorship..."
                    value={createForm.description}
                    onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Required Skills (Comma-separated) *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required
                    placeholder="Java, Spring Boot, React, JavaScript, MySQL, Git"
                    value={createForm.requiredSkills}
                    onChange={(e) => setCreateForm({...createForm, requiredSkills: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Work Arrangement *</label>
                    <select 
                      className="form-input"
                      value={createForm.workArrangement}
                      onChange={(e) => setCreateForm({...createForm, workArrangement: e.target.value})}
                    >
                      <option value="HYBRID">Hybrid</option>
                      <option value="REMOTE">Remote</option>
                      <option value="ONSITE">Onsite</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location / City</label>
                    <input 
                      type="text" 
                      className="form-input"
                      placeholder="e.g. Colombo 09"
                      value={createForm.location}
                      onChange={(e) => setCreateForm({...createForm, location: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Monthly Stipend (LKR)</label>
                    <input 
                      type="number" 
                      className="form-input"
                      placeholder="e.g. 45000"
                      value={createForm.stipendMonthly}
                      onChange={(e) => setCreateForm({...createForm, stipendMonthly: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Application Deadline *</label>
                    <input 
                      type="date" 
                      className="form-input"
                      required
                      value={createForm.deadline}
                      onChange={(e) => setCreateForm({...createForm, deadline: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Publishing...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
