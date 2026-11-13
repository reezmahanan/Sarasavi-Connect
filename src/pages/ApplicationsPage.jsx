import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  History, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Filter,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ConfirmationModal from '../components/ConfirmationModal';

export default function ApplicationsPage() {
  const { role, currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  // Decision Modal (for Supervisor)
  const [decisionApp, setDecisionApp] = useState(null);
  const [decisionStatus, setDecisionStatus] = useState('INTERVIEW');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [processingDecision, setProcessingDecision] = useState(false);

  // History Timeline Modal
  const [historyApp, setHistoryApp] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Confirm Accept / Withdraw Modals
  const [acceptApp, setAcceptApp] = useState(null);
  const [withdrawApp, setWithdrawApp] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    loadApplications();
  }, [statusFilter, page]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const params = { page, size: 20 };
      if (statusFilter) params.status = statusFilter;
      const data = await api.getApplications(params);
      setApplications(data.content || []);
    } catch (err) {
      console.error(err);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenHistory = async (app) => {
    setHistoryApp(app);
    setLoadingHistory(true);
    try {
      const history = await api.getApplicationHistory(app.id);
      setHistoryList(history);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmitDecision = async (e) => {
    e.preventDefault();
    setProcessingDecision(true);
    try {
      await api.updateApplicationDecision(decisionApp.id, decisionStatus, decisionNotes);
      setDecisionApp(null);
      setDecisionNotes('');
      loadApplications();
    } catch (err) {
      alert(err.message || 'Decision update failed');
    } finally {
      setProcessingDecision(false);
    }
  };

  const handleConfirmAccept = async () => {
    setConfirmLoading(true);
    try {
      await api.acceptOffer(acceptApp.id);
      setAcceptApp(null);
      loadApplications();
    } catch (err) {
      alert(err.message || 'Accept offer failed');
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleConfirmWithdraw = async () => {
    setConfirmLoading(true);
    try {
      await api.withdrawApplication(withdrawApp.id, "Withdrawn by candidate");
      setWithdrawApp(null);
      loadApplications();
    } catch (err) {
      alert(err.message || 'Withdrawal failed');
    } finally {
      setConfirmLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SUBMITTED':
        return <span className="status-badge status-submitted"><Clock size={12} /> Submitted</span>;
      case 'UNDER_REVIEW':
        return <span className="status-badge status-under-review"><Clock size={12} /> Under Review</span>;
      case 'INTERVIEW':
        return <span className="status-badge status-interview"><CheckCircle2 size={12} /> Interview Scheduled</span>;
      case 'OFFERED':
        return <span className="status-badge status-offered"><CheckCircle2 size={12} /> Offer Extended</span>;
      case 'REJECTED':
        return <span className="status-badge status-rejected"><XCircle size={12} /> Rejected</span>;
      case 'WITHDRAWN':
        return <span className="status-badge status-withdrawn"><AlertCircle size={12} /> Withdrawn</span>;
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  return (
    <div className="applications-page">
      {/* Filters Bar */}
      <div className="page-actions-bar">
        <div className="tabs-pill-row">
          {['', 'SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW', 'OFFERED', 'REJECTED', 'WITHDRAWN'].map((s) => (
            <button
              key={s}
              type="button"
              className={`pill-tab ${statusFilter === s ? 'active' : ''}`}
              onClick={() => { setStatusFilter(s); setPage(0); }}
            >
              {s ? s.replace('_', ' ') : 'All Applications'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading application pipeline...</div>
      ) : applications.length === 0 ? (
        <div className="empty-state-card">
          <FileCheck size={36} className="text-muted" />
          <h3>No applications found in this view</h3>
          <p>
            {role === 'STUDENT' 
              ? "You haven't submitted any applications for this filter. Check the Opportunities page to apply!" 
              : "No candidate applications received under this status."}
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Opportunity / Organization</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th>CV Document</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map(app => (
                <tr key={app.id}>
                  <td>
                    <div className="applicant-cell">
                      <strong>{app.studentName}</strong>
                      <span className="text-muted">{app.studentSystemId}</span>
                    </div>
                  </td>
                  <td>
                    <div className="job-cell">
                      <strong>{app.internshipTitle}</strong>
                      <span className="text-muted">{app.companyName}</span>
                    </div>
                  </td>
                  <td>{getStatusBadge(app.status)}</td>
                  <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                  <td>
                    {app.cvDocumentId ? (
                      <a 
                        href={api.getDownloadDocumentUrl(app.cvDocumentId)} 
                        target="_blank" 
                        rel="noreferrer"
                        className="btn-download-link"
                      >
                        <FileText size={14} /> View CV
                      </a>
                    ) : (
                      <span className="text-muted">None attached</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons-cell">
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-xs"
                        onClick={() => handleOpenHistory(app)}
                        title="View status audit history"
                      >
                        <History size={13} /> Timeline
                      </button>

                      {/* Student Accept Offer */}
                      {role === 'STUDENT' && app.status === 'OFFERED' && (
                        <button 
                          type="button" 
                          className="btn btn-success btn-xs"
                          onClick={() => setAcceptApp(app)}
                        >
                          Accept Offer
                        </button>
                      )}

                      {/* Student Withdraw */}
                      {role === 'STUDENT' && app.status !== 'REJECTED' && app.status !== 'WITHDRAWN' && (
                        <button 
                          type="button" 
                          className="btn btn-danger-outline btn-xs"
                          onClick={() => setWithdrawApp(app)}
                        >
                          Withdraw
                        </button>
                      )}

                      {/* Supervisor Decision */}
                      {(role === 'COMPANY_SUPERVISOR' || role === 'COORDINATOR' || role === 'ADMIN') && 
                       app.status !== 'REJECTED' && app.status !== 'WITHDRAWN' && (
                        <button 
                          type="button" 
                          className="btn btn-primary btn-xs"
                          onClick={() => {
                            setDecisionApp(app);
                            setDecisionStatus('INTERVIEW');
                          }}
                        >
                          Decide
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Decision Modal (Supervisor / Coordinator) */}
      {decisionApp && (
        <div className="modal-overlay" onClick={() => setDecisionApp(null)}>
          <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Application Decision</h3>
              <button type="button" className="btn-modal-close" onClick={() => setDecisionApp(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitDecision}>
              <div className="modal-body">
                <p className="modal-subtitle">
                  Applicant: <strong>{decisionApp.studentName}</strong> for <em>{decisionApp.internshipTitle}</em>
                </p>

                <div className="form-group">
                  <label className="form-label">New Status *</label>
                  <select 
                    className="form-input"
                    value={decisionStatus}
                    onChange={(e) => setDecisionStatus(e.target.value)}
                  >
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="INTERVIEW">Interview Scheduled</option>
                    <option value="OFFERED">Extend Internship Offer</option>
                    <option value="REJECTED">Reject Application</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Decision Notes / Interview Details *</label>
                  <textarea 
                    className="form-textarea"
                    rows={3}
                    required
                    placeholder="Provide meeting link, interview instructions, or constructive feedback..."
                    value={decisionNotes}
                    onChange={(e) => setDecisionNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setDecisionApp(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processingDecision}>
                  {processingDecision ? 'Saving...' : 'Record Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Timeline Modal */}
      {historyApp && (
        <div className="modal-overlay" onClick={() => setHistoryApp(null)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-with-icon">
                <History className="text-primary" size={20} />
                <div>
                  <h3>Application Status Audit History</h3>
                  <p className="modal-subtitle">{historyApp.studentName} • {historyApp.internshipTitle}</p>
                </div>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setHistoryApp(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body modal-scrollable">
              {loadingHistory ? (
                <div className="loading-state">Loading timeline entries...</div>
              ) : historyList.length === 0 ? (
                <div className="empty-state-card">No status history records found.</div>
              ) : (
                <div className="timeline-container">
                  {historyList.map(item => (
                    <div key={item.id} className="timeline-item">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <span className="timeline-status-badge">{item.newStatus}</span>
                          <span className="timeline-date">{new Date(item.changedAt).toLocaleString()}</span>
                        </div>
                        <p className="timeline-notes">{item.notes || 'Status transition logged.'}</p>
                        <small className="timeline-actor">Updated by: {item.changedByName || 'System'}</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setHistoryApp(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modals */}
      <ConfirmationModal 
        isOpen={!!acceptApp}
        title="Accept Internship Offer"
        message={`Are you sure you want to accept the offer for ${acceptApp?.internshipTitle} at ${acceptApp?.companyName}? This will automatically create an official Placement Approval Request for your university training coordinator.`}
        confirmText="Confirm & Accept Offer"
        onConfirm={handleConfirmAccept}
        onCancel={() => setAcceptApp(null)}
        loading={confirmLoading}
      />

      <ConfirmationModal 
        isOpen={!!withdrawApp}
        title="Withdraw Application"
        message={`Are you sure you want to withdraw your application for ${withdrawApp?.internshipTitle}? This action cannot be undone.`}
        confirmText="Withdraw Application"
        isDanger={true}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => setWithdrawApp(null)}
        loading={confirmLoading}
      />
    </div>
  );
}
