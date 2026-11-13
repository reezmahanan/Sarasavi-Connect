import React, { useState, useEffect } from 'react';
import { Database, CheckCircle2, AlertTriangle, X, Upload, Trash2 } from 'lucide-react';
import { api } from '../services/api';

export default function LocalStorageMigrator({ isOpen, onClose }) {
  const [legacyStudents, setLegacyStudents] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [importing, setImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    if (isOpen) {
      try {
        const raw = localStorage.getItem('sarasavi_students');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setLegacyStudents(parsed);
            setSelectedIndices(parsed.map((_, i) => i)); // select all by default
          }
        }
      } catch (e) {
        console.error('Failed to parse legacy localStorage records', e);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleSelect = (index) => {
    setSelectedIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleImport = async () => {
    if (selectedIndices.length === 0) return;
    setImporting(true);
    setStatusMessage(null);

    let successCount = 0;
    let failCount = 0;

    for (const index of selectedIndices) {
      const legacy = legacyStudents[index];
      try {
        await api.register({
          fullName: legacy.name || 'Legacy Student',
          email: legacy.email || `legacy.${legacy.id?.toLowerCase()}@sarasavi.lk`,
          password: 'Password123!',
          studentId: legacy.id,
          phone: legacy.phone,
          nic: legacy.nic,
          institute: 'Migrated Intake Institute',
          program: legacy.course || 'Undergraduate Degree',
          studyYear: legacy.semester || 'Year 1',
          district: legacy.district || 'Colombo',
          province: legacy.province || 'Western'
        });
        successCount++;
      } catch (err) {
        console.warn(`Migration skipped or failed for ${legacy.name}:`, err.message);
        failCount++;
      }
    }

    setStatusMessage({
      type: successCount > 0 ? 'success' : 'error',
      text: `Import completed: ${successCount} profile(s) migrated to backend database. ${failCount > 0 ? `(${failCount} skipped/duplicate)` : ''}`
    });
    setImporting(false);
  };

  const handleClearLegacy = () => {
    if (window.confirm("Are you sure you want to clear old browser localStorage data? Modern platform records in MySQL will NOT be affected.")) {
      localStorage.removeItem('sarasavi_students');
      localStorage.removeItem('sarasavi_payments');
      localStorage.removeItem('sarasavi_courses');
      setLegacyStudents([]);
      setStatusMessage({
        type: 'success',
        text: 'Legacy browser records cleared.'
      });
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-with-icon">
            <Database className="text-accent" size={20} />
            <div>
              <h3>Legacy Data Migration Utility</h3>
              <p className="modal-subtitle">Explicit import from browser localStorage to backend MySQL</p>
            </div>
          </div>
          <button type="button" className="btn-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scrollable">
          <div className="notice-banner-gold">
            <AlertTriangle size={16} />
            <p>
              In compliance with architectural data integrity guidelines, legacy browser records 
              are not silently uploaded. You may inspect, validate, and explicitly map legacy 
              intake records to modern student profiles in the relational database.
            </p>
          </div>

          {statusMessage && (
            <div className={`alert-banner ${statusMessage.type === 'success' ? 'alert-success' : 'alert-error'}`}>
              <CheckCircle2 size={16} />
              <span>{statusMessage.text}</span>
            </div>
          )}

          {legacyStudents.length === 0 ? (
            <div className="empty-legacy-box">
              <CheckCircle2 size={32} className="text-success" />
              <h4>No Legacy Browser Records Found</h4>
              <p>Your browser localStorage is clean. All active records are managed via secure backend APIs and MySQL.</p>
            </div>
          ) : (
            <div>
              <div className="migration-table-header">
                <span>{legacyStudents.length} legacy student record(s) detected in browser:</span>
                <button type="button" className="btn-text-danger-sm" onClick={handleClearLegacy}>
                  <Trash2 size={14} /> Clear Browser Storage
                </button>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th width="40">Select</th>
                      <th>Legacy ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Program / Degree</th>
                      <th>District</th>
                    </tr>
                  </thead>
                  <tbody>
                    {legacyStudents.map((s, idx) => (
                      <tr key={idx}>
                        <td>
                          <input 
                            type="checkbox" 
                            checked={selectedIndices.includes(idx)}
                            onChange={() => toggleSelect(idx)}
                          />
                        </td>
                        <td><strong>{s.id}</strong></td>
                        <td>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{s.course}</td>
                        <td>{s.district}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {legacyStudents.length > 0 && (
            <button 
              type="button" 
              className="btn btn-primary"
              disabled={importing || selectedIndices.length === 0}
              onClick={handleImport}
            >
              <Upload size={16} />
              {importing ? 'Migrating Records...' : `Import ${selectedIndices.length} Selected Record(s)`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
