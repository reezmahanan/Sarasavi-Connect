import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  UserPlus, 
  History, 
  Building2, 
  Lock, 
  Mail, 
  CheckCircle2, 
  AlertCircle,
  X
} from 'lucide-react';
import { api } from '../services/api';

export default function AdminPage() {
  const [activeSubTab, setActiveSubTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Invite Privileged User Modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    fullName: '',
    email: '',
    password: 'Password123!',
    role: 'COORDINATOR',
    companyId: ''
  });
  const [inviting, setInviting] = useState(false);
  const [inviteMessage, setInviteMessage] = useState(null);

  useEffect(() => {
    loadData();
  }, [activeSubTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeSubTab === 'users') {
        const uList = await api.listUsers();
        setUsers(uList || []);
        const cList = await api.getCompanies({ page: 0, size: 50 });
        setCompanies(cList.content || []);
      } else if (activeSubTab === 'audits') {
        const aList = await api.getAuditLogs(0, 50);
        setAuditLogs(aList.content || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteUser = async (e) => {
    e.preventDefault();
    setInviting(true);
    setInviteMessage(null);
    try {
      await api.inviteUser({
        ...inviteForm,
        companyId: inviteForm.companyId ? parseInt(inviteForm.companyId, 10) : null
      });
      setInviteMessage({ type: 'success', text: `Privileged account created successfully for ${inviteForm.email}` });
      setTimeout(() => {
        setShowInviteModal(false);
        setInviteMessage(null);
        setInviteForm({
          fullName: '',
          email: '',
          password: 'Password123!',
          role: 'COORDINATOR',
          companyId: ''
        });
        loadData();
      }, 1200);
    } catch (err) {
      setInviteMessage({ type: 'error', text: err.message || 'Failed to create user' });
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-actions-bar">
        <div className="tabs-pill-row">
          <button 
            type="button" 
            className={`pill-tab ${activeSubTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('users')}
          >
            <Users size={14} /> System Users Management
          </button>
          <button 
            type="button" 
            className={`pill-tab ${activeSubTab === 'audits' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('audits')}
          >
            <History size={14} /> Security & System Audit Logs
          </button>
        </div>

        {activeSubTab === 'users' && (
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={() => setShowInviteModal(true)}
          >
            <UserPlus size={16} /> Create Privileged Account
          </button>
        )}
      </div>

      {activeSubTab === 'users' ? (
        <div className="users-management-view">
          {loading ? (
            <div className="loading-state">Loading user registry...</div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>System Role</th>
                    <th>Assigned Company</th>
                    <th>Account Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td><strong>#{u.id}</strong></td>
                      <td>{u.fullName}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge badge-role-${u.role?.toLowerCase()}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        {u.companyId ? (
                          companies.find(c => c.id === u.companyId)?.name || `Company #${u.companyId}`
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                      <td>
                        <span className="badge badge-success">Active</span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="audit-logs-view">
          {loading ? (
            <div className="loading-state">Loading system audit records...</div>
          ) : auditLogs.length === 0 ? (
            <div className="empty-state-card">No audit logs recorded yet.</div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>User</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => (
                    <tr key={log.id}>
                      <td><small>{new Date(log.createdAt).toLocaleString()}</small></td>
                      <td><span className="action-tag">{log.action}</span></td>
                      <td>{log.entityType} #{log.entityId || ''}</td>
                      <td>{log.userEmail || 'System / Unauth'}</td>
                      <td>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Privileged Account</h3>
              <button type="button" className="btn-modal-close" onClick={() => setShowInviteModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleInviteUser}>
              <div className="modal-body modal-scrollable">
                <p className="modal-subtitle">
                  Public self-registration creates STUDENT accounts only. As an administrator, you may provision 
                  official COORDINATOR, COMPANY_SUPERVISOR, or ADMIN accounts.
                </p>

                {inviteMessage && (
                  <div className={`alert-banner ${inviteMessage.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                    {inviteMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{inviteMessage.text}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required
                    placeholder="e.g. Dr. Kasun Abeyratne"
                    value={inviteForm.fullName}
                    onChange={(e) => setInviteForm({...inviteForm, fullName: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    required
                    placeholder="e.g. kasun@university.lk"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({...inviteForm, email: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Initial Password *</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    required
                    value={inviteForm.password}
                    onChange={(e) => setInviteForm({...inviteForm, password: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">System Role *</label>
                  <select 
                    className="form-input"
                    value={inviteForm.role}
                    onChange={(e) => setInviteForm({...inviteForm, role: e.target.value})}
                  >
                    <option value="COORDINATOR">COORDINATOR (University Training Liaison)</option>
                    <option value="COMPANY_SUPERVISOR">COMPANY_SUPERVISOR (Employer Tech Lead / Mentor)</option>
                    <option value="ADMIN">ADMIN (Full System Administrator)</option>
                  </select>
                </div>

                {inviteForm.role === 'COMPANY_SUPERVISOR' && (
                  <div className="form-group">
                    <label className="form-label">Assign Host Company *</label>
                    <select 
                      className="form-input"
                      required
                      value={inviteForm.companyId}
                      onChange={(e) => setInviteForm({...inviteForm, companyId: e.target.value})}
                    >
                      <option value="">Select Employer Organization</option>
                      {companies.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowInviteModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={inviting}>
                  {inviting ? 'Creating Account...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
