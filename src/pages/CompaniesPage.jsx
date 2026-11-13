import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Globe, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Plus, 
  Search, 
  ShieldCheck,
  Edit,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function CompaniesPage() {
  const { role } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Add Company Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    name: '',
    industry: '',
    description: '',
    location: '',
    district: 'Colombo',
    website: '',
    recognitionStatus: 'UNKNOWN',
    verificationNotes: ''
  });
  const [savingCompany, setSavingCompany] = useState(false);

  // Update Recognition Modal (Coordinator/Admin)
  const [editingCompany, setEditingCompany] = useState(null);
  const [newStatus, setNewStatus] = useState('VERIFIED');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadCompanies();
  }, [query, statusFilter]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const params = { page: 0, size: 50 };
      if (query) params.query = query;
      if (statusFilter) params.status = statusFilter;
      const data = await api.getCompanies(params);
      setCompanies(data.content || []);
    } catch (err) {
      console.error(err);
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    try {
      await api.createCompany(companyForm);
      setShowAddModal(false);
      setCompanyForm({
        name: '',
        industry: '',
        description: '',
        location: '',
        district: 'Colombo',
        website: '',
        recognitionStatus: 'UNKNOWN',
        verificationNotes: ''
      });
      loadCompanies();
    } catch (err) {
      alert(err.message || 'Failed to create company');
    } finally {
      setSavingCompany(false);
    }
  };

  const handleUpdateRecognition = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await api.updateCompanyRecognition(editingCompany.id, newStatus, verificationNotes);
      setEditingCompany(null);
      loadCompanies();
    } catch (err) {
      alert(err.message || 'Failed to update recognition status');
    } finally {
      setUpdating(false);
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
    <div className="companies-page">
      {/* Top Bar */}
      <div className="page-actions-bar">
        <div className="search-filter-row">
          <div className="search-box">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search partner companies by name, industry, or location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select 
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Recognition Statuses</option>
            <option value="VERIFIED">Verified Partner</option>
            <option value="PENDING_VERIFICATION">Pending Verification</option>
            <option value="UNKNOWN">Unverified / Self-Registered</option>
          </select>
        </div>

        {(role === 'COORDINATOR' || role === 'ADMIN') && (
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={16} /> Register Partner Organization
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-state">Loading partner companies...</div>
      ) : companies.length === 0 ? (
        <div className="empty-state-card">
          <Building2 size={36} className="text-muted" />
          <h3>No companies found</h3>
          <p>No registered organizations match the current filter.</p>
        </div>
      ) : (
        <div className="companies-grid">
          {companies.map(c => (
            <div key={c.id} className="company-card">
              <div className="company-card-header">
                <div className="company-logo-avatar">
                  {c.name?.charAt(0) || 'C'}
                </div>
                <div>
                  <h3 className="company-title">{c.name}</h3>
                  <span className="company-industry">{c.industry || 'Technology'}</span>
                </div>
              </div>

              <div className="company-badge-row">
                {getRecognitionBadge(c.recognitionStatus)}
                <span className="district-pill"><MapPin size={12} /> {c.district || c.location || 'Sri Lanka'}</span>
              </div>

              <p className="company-desc">{c.description || 'Registered industrial training partner organization.'}</p>

              {c.verificationNotes && (
                <div className="verification-notes-pill">
                  <small><strong>Verification Notes:</strong> {c.verificationNotes}</small>
                </div>
              )}

              <div className="company-card-footer">
                {c.website ? (
                  <a href={c.website} target="_blank" rel="noreferrer" className="company-web-link">
                    <Globe size={13} /> {c.website.replace('https://', '')}
                  </a>
                ) : <span />}

                {(role === 'COORDINATOR' || role === 'ADMIN') && (
                  <button 
                    type="button" 
                    className="btn btn-secondary btn-xs"
                    onClick={() => {
                      setEditingCompany(c);
                      setNewStatus(c.recognitionStatus || 'VERIFIED');
                      setVerificationNotes(c.verificationNotes || '');
                    }}
                  >
                    <ShieldCheck size={13} /> Verify Partner
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Company Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Register Partner Organization</h3>
              <button type="button" className="btn-modal-close" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCompany}>
              <div className="modal-body modal-scrollable">
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required
                    placeholder="e.g. Lanka Cloud Innovations (Pvt) Ltd [Fictional]"
                    value={companyForm.name}
                    onChange={(e) => setCompanyForm({...companyForm, name: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Industry Domain</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Software & Cloud Engineering"
                      value={companyForm.industry}
                      onChange={(e) => setCompanyForm({...companyForm, industry: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">District</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Colombo, Kandy, Galle"
                      value={companyForm.district}
                      onChange={(e) => setCompanyForm({...companyForm, district: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Office Location Address</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Orion City, Colombo 09"
                    value={companyForm.location}
                    onChange={(e) => setCompanyForm({...companyForm, location: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Company Website</label>
                  <input 
                    type="url" 
                    className="form-input" 
                    placeholder="https://fictional-company.lk"
                    value={companyForm.website}
                    onChange={(e) => setCompanyForm({...companyForm, website: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description & Engineering Focus</label>
                  <textarea 
                    className="form-textarea"
                    rows={3}
                    placeholder="Briefly describe core technology stack, internship mentors, and facilities..."
                    value={companyForm.description}
                    onChange={(e) => setCompanyForm({...companyForm, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingCompany}>
                  {savingCompany ? 'Saving...' : 'Register Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Recognition Status Modal */}
      {editingCompany && (
        <div className="modal-overlay" onClick={() => setEditingCompany(null)}>
          <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Training Recognition Verification</h3>
              <button type="button" className="btn-modal-close" onClick={() => setEditingCompany(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateRecognition}>
              <div className="modal-body">
                <p className="modal-subtitle">
                  Verify standards for <strong>{editingCompany.name}</strong>
                </p>

                <div className="form-group">
                  <label className="form-label">Recognition Status *</label>
                  <select 
                    className="form-input"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="VERIFIED">Verified (Meets University Standards)</option>
                    <option value="PENDING_VERIFICATION">Pending Verification</option>
                    <option value="UNKNOWN">Unknown / Uninspected</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Verification Audit Notes *</label>
                  <textarea 
                    className="form-textarea"
                    rows={3}
                    required
                    placeholder="State audit findings, curriculum inspection date, or verification committee decisions..."
                    value={verificationNotes}
                    onChange={(e) => setVerificationNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingCompany(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={updating}>
                  {updating ? 'Saving...' : 'Save Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
