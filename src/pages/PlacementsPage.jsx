import React, { useState, useEffect } from 'react';
import { 
  Award, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle, 
  Building2, 
  Calendar, 
  UserCheck, 
  Download, 
  Star, 
  FileText,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import CompletionReportModal from '../components/CompletionReportModal';

export default function PlacementsPage() {
  const { role, currentUser } = useAuth();
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  // Approval Modal (Coordinator)
  const [approvalPlacement, setApprovalPlacement] = useState(null);
  const [approvedDecision, setApprovedDecision] = useState(true);
  const [supervisorId, setSupervisorId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [trainingObjectives, setTrainingObjectives] = useState('');
  const [reason, setReason] = useState('');
  const [supervisorsList, setSupervisorsList] = useState([]);
  const [processingApproval, setProcessingApproval] = useState(false);

  // Evaluation Modal (Supervisor)
  const [evalPlacement, setEvalPlacement] = useState(null);
  const [evalForm, setEvalForm] = useState({
    technicalRating: 5,
    communicationRating: 4,
    teamworkRating: 5,
    professionalismRating: 5,
    learningRating: 5,
    feedback: ''
  });
  const [submittingEval, setSubmittingEval] = useState(false);

  // Completion Report View/Download Modal
  const [reportPlacement, setReportPlacement] = useState(null);

  useEffect(() => {
    loadPlacements();
    if (role === 'COORDINATOR' || role === 'ADMIN') {
      api.listUsers('COMPANY_SUPERVISOR').then(setSupervisorsList).catch(() => {});
    }
  }, [statusFilter, page]);

  const loadPlacements = async () => {
    setLoading(true);
    try {
      const params = { page, size: 20 };
      if (statusFilter) params.status = statusFilter;
      const data = await api.getPlacements(params);
      setPlacements(data.content || []);
    } catch (err) {
      console.error(err);
      setPlacements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenApproval = (placement) => {
    setApprovalPlacement(placement);
    setApprovedDecision(true);
    setStartDate(placement.startDate || '');
    setEndDate(placement.endDate || '');
    setTrainingObjectives(placement.trainingObjectives || '');
    setReason('');
    setSupervisorId(placement.companySupervisorId || '');
  };

  const handleSubmitApproval = async (e) => {
    e.preventDefault();
    setProcessingApproval(true);
    try {
      await api.approvePlacement(approvalPlacement.id, {
        approved: approvedDecision,
        companySupervisorId: supervisorId ? parseInt(supervisorId, 10) : null,
        startDate: startDate || null,
        endDate: endDate || null,
        trainingObjectives,
        reason
      });
      setApprovalPlacement(null);
      loadPlacements();
    } catch (err) {
      alert(err.message || 'Approval decision failed');
    } finally {
      setProcessingApproval(false);
    }
  };

  const handleCompletePlacement = async (placementId) => {
    if (window.confirm("Mark this placement training as COMPLETED? Verify that supervisor evaluation has been logged.")) {
      try {
        await api.completePlacement(placementId);
        loadPlacements();
      } catch (err) {
        alert(err.message || 'Completion sign-off failed');
      }
    }
  };

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    setSubmittingEval(true);
    try {
      await api.submitEvaluation(evalPlacement.id, evalForm);
      setEvalPlacement(null);
      alert('Supervisor evaluation successfully recorded!');
      loadPlacements();
    } catch (err) {
      alert(err.message || 'Failed to submit evaluation');
    } finally {
      setSubmittingEval(false);
    }
  };

  const getPlacementBadge = (status) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return <span className="status-badge status-pending"><Clock size={12} /> Pending Coordinator Approval</span>;
      case 'ACTIVE':
        return <span className="status-badge status-active"><CheckCircle2 size={12} /> Active Training</span>;
      case 'COMPLETED':
        return <span className="status-badge status-completed"><Award size={12} /> Training Completed</span>;
      case 'REJECTED':
        return <span className="status-badge status-rejected"><XCircle size={12} /> Rejected</span>;
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  return (
    <div className="placements-page">
      {/* Top Filter Bar */}
      <div className="page-actions-bar">
        <div className="tabs-pill-row">
          {['', 'PENDING_APPROVAL', 'ACTIVE', 'COMPLETED', 'REJECTED'].map((s) => (
            <button
              key={s}
              type="button"
              className={`pill-tab ${statusFilter === s ? 'active' : ''}`}
              onClick={() => { setStatusFilter(s); setPage(0); }}
            >
              {s ? s.replace('_', ' ') : 'All Placements'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading placement records...</div>
      ) : placements.length === 0 ? (
        <div className="empty-state-card">
          <Award size={36} className="text-muted" />
          <h3>No placements found</h3>
          <p>
            {role === 'STUDENT' 
              ? "You don't have an active placement yet. Accept an internship offer on the Applications page to initiate approval!" 
              : "No student placement requests currently match this filter."}
          </p>
        </div>
      ) : (
        <div className="placements-list-grid">
          {placements.map(p => (
            <div key={p.id} className="placement-card">
              <div className="placement-card-header">
                <div>
                  <h3 className="placement-title">{p.internshipTitle}</h3>
                  <span className="placement-company">{p.companyName}</span>
                </div>
                {getPlacementBadge(p.status)}
              </div>

              <div className="placement-card-body">
                <div className="placement-meta-item">
                  <UserCheck size={14} /> 
                  <span><strong>Trainee:</strong> {p.studentName} ({p.studentSystemId})</span>
                </div>
                <div className="placement-meta-item">
                  <Calendar size={14} /> 
                  <span><strong>Duration:</strong> {p.startDate || 'TBD'} to {p.endDate || 'TBD'}</span>
                </div>
                <div className="placement-meta-item">
                  <Building2 size={14} /> 
                  <span><strong>Supervisor:</strong> {p.companySupervisorName || 'Pending Assignment'}</span>
                </div>
                <div className="placement-meta-item">
                  <Award size={14} /> 
                  <span><strong>Coordinator:</strong> {p.coordinatorName || 'Assigned Liaison'}</span>
                </div>

                {p.approvalNotes && (
                  <div className="approval-notes-box">
                    <small>Coordinator Notes: {p.approvalNotes}</small>
                  </div>
                )}
              </div>

              <div className="placement-card-footer">
                {/* Coordinator Approval Action */}
                {(role === 'COORDINATOR' || role === 'ADMIN') && p.status === 'PENDING_APPROVAL' && (
                  <button 
                    type="button" 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleOpenApproval(p)}
                  >
                    Review Approval Request
                  </button>
                )}

                {/* Supervisor Evaluation Action */}
                {(role === 'COMPANY_SUPERVISOR' || role === 'COORDINATOR' || role === 'ADMIN') && p.status === 'ACTIVE' && (
                  <button 
                    type="button" 
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEvalPlacement(p);
                      setEvalForm({
                        technicalRating: 5,
                        communicationRating: 4,
                        teamworkRating: 5,
                        professionalismRating: 5,
                        learningRating: 5,
                        feedback: ''
                      });
                    }}
                  >
                    <Star size={14} /> Submit Evaluation
                  </button>
                )}

                {/* Coordinator Mark Complete */}
                {(role === 'COORDINATOR' || role === 'ADMIN') && p.status === 'ACTIVE' && (
                  <button 
                    type="button" 
                    className="btn btn-success btn-sm"
                    onClick={() => handleCompletePlacement(p.id)}
                  >
                    Mark Complete
                  </button>
                )}

                {/* View / Download Summary PDF Record */}
                {(p.status === 'ACTIVE' || p.status === 'COMPLETED') && (
                  <button 
                    type="button" 
                    className="btn btn-accent-outline btn-sm"
                    onClick={() => setReportPlacement(p)}
                  >
                    <Download size={14} /> Training Record PDF
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Coordinator Approval Modal */}
      {approvalPlacement && (
        <div className="modal-overlay" onClick={() => setApprovalPlacement(null)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Coordinator Placement Approval</h3>
              <button type="button" className="btn-modal-close" onClick={() => setApprovalPlacement(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitApproval}>
              <div className="modal-body modal-scrollable">
                <p className="modal-subtitle">
                  Student: <strong>{approvalPlacement.studentName}</strong> • {approvalPlacement.internshipTitle} at {approvalPlacement.companyName}
                </p>

                <div className="form-group">
                  <label className="form-label">Decision *</label>
                  <div className="radio-group-row">
                    <label className="radio-label">
                      <input 
                        type="radio" 
                        name="approvedDecision" 
                        checked={approvedDecision} 
                        onChange={() => setApprovedDecision(true)} 
                      />
                      <span>Approve Placement</span>
                    </label>
                    <label className="radio-label">
                      <input 
                        type="radio" 
                        name="approvedDecision" 
                        checked={!approvedDecision} 
                        onChange={() => setApprovedDecision(false)} 
                      />
                      <span>Reject Placement</span>
                    </label>
                  </div>
                </div>

                {approvedDecision && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Assign Company Supervisor</label>
                      <select 
                        className="form-input"
                        value={supervisorId}
                        onChange={(e) => setSupervisorId(e.target.value)}
                      >
                        <option value="">Select Company Mentor / Supervisor</option>
                        {supervisorsList.map(s => (
                          <option key={s.id} value={s.id}>{s.fullName} ({s.email})</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Start Date *</label>
                        <input 
                          type="date" 
                          className="form-input" 
                          required={approvedDecision}
                          value={startDate} 
                          onChange={(e) => setStartDate(e.target.value)} 
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">End Date *</label>
                        <input 
                          type="date" 
                          className="form-input" 
                          required={approvedDecision}
                          value={endDate} 
                          onChange={(e) => setEndDate(e.target.value)} 
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Approved Training Objectives</label>
                      <textarea 
                        className="form-textarea" 
                        rows={2}
                        value={trainingObjectives}
                        onChange={(e) => setTrainingObjectives(e.target.value)}
                      />
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label className="form-label">Coordinator Notes / Reason *</label>
                  <textarea 
                    className="form-textarea" 
                    rows={2}
                    required
                    placeholder="Enter approval details, supervisor assignment notes, or rejection rationale..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setApprovalPlacement(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processingApproval}>
                  {processingApproval ? 'Saving...' : 'Submit Coordinator Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supervisor Evaluation Modal */}
      {evalPlacement && (
        <div className="modal-overlay" onClick={() => setEvalPlacement(null)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Supervisor Performance Evaluation</h3>
                <span className="text-muted">{evalPlacement.studentName} • {evalPlacement.companyName}</span>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setEvalPlacement(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitEvaluation}>
              <div className="modal-body modal-scrollable">
                <p className="modal-subtitle">
                  Rate trainee performance across the 5 core industrial competencies (1 to 5 scale):
                </p>

                <div className="eval-rating-input-row">
                  <label>1. Technical Competence & Implementation (1-5):</label>
                  <select 
                    className="form-input form-input-sm"
                    value={evalForm.technicalRating}
                    onChange={(e) => setEvalForm({...evalForm, technicalRating: parseInt(e.target.value, 10)})}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div className="eval-rating-input-row">
                  <label>2. Communication & Reporting (1-5):</label>
                  <select 
                    className="form-input form-input-sm"
                    value={evalForm.communicationRating}
                    onChange={(e) => setEvalForm({...evalForm, communicationRating: parseInt(e.target.value, 10)})}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div className="eval-rating-input-row">
                  <label>3. Teamwork & Collaboration (1-5):</label>
                  <select 
                    className="form-input form-input-sm"
                    value={evalForm.teamworkRating}
                    onChange={(e) => setEvalForm({...evalForm, teamworkRating: parseInt(e.target.value, 10)})}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div className="eval-rating-input-row">
                  <label>4. Professionalism & Punctuality (1-5):</label>
                  <select 
                    className="form-input form-input-sm"
                    value={evalForm.professionalismRating}
                    onChange={(e) => setEvalForm({...evalForm, professionalismRating: parseInt(e.target.value, 10)})}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div className="eval-rating-input-row">
                  <label>5. Learning Agility & Adaptability (1-5):</label>
                  <select 
                    className="form-input form-input-sm"
                    value={evalForm.learningRating}
                    onChange={(e) => setEvalForm({...evalForm, learningRating: parseInt(e.target.value, 10)})}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div className="form-group mt-3">
                  <label className="form-label">Written Feedback & Mentor Remarks *</label>
                  <textarea 
                    className="form-textarea"
                    rows={3}
                    required
                    placeholder="Provide constructive feedback on achievements, technical growth, and recommendations..."
                    value={evalForm.feedback}
                    onChange={(e) => setEvalForm({...evalForm, feedback: e.target.value})}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEvalPlacement(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingEval}>
                  {submittingEval ? 'Saving...' : 'Submit Official Evaluation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Completion Record Summary PDF Modal */}
      {reportPlacement && (
        <CompletionReportModal 
          isOpen={!!reportPlacement}
          onClose={() => setReportPlacement(null)}
          placement={reportPlacement}
        />
      )}
    </div>
  );
}
