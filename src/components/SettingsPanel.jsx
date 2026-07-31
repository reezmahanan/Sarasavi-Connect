import React, { useState } from 'react';
import { Settings, RefreshCw, Trash2, ShieldAlert } from 'lucide-react';

export default function SettingsPanel({ portalName, setPortalName, resetDatabase }) {
  const [nameInput, setNameInput] = useState(portalName);

  const handleSaveName = (e) => {
    e.preventDefault();
    if (nameInput.trim()) {
      setPortalName(nameInput.trim());
      alert(`Portal name updated to: ${nameInput.trim()}`);
    }
  };

  return (
    <div className="form-panel">
      <h3 className="panel-title" style={{ fontSize: '20px', marginBottom: '24px' }}>
        <Settings size={22} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
        Portal Settings & Configurations
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '600px' }}>
        {/* Name customizer */}
        <div style={{ padding: '20px', border: '1px solid var(--border)', borderRadius: '12px', backgroundColor: 'var(--bg-card)' }}>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px', fontWeight: '700', fontSize: '15px' }}>
            Portal Branding Name
          </h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Modify the default portal name globally across the sidebars, titles, and generated report templates.
          </p>
          <form onSubmit={handleSaveName} style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="form-input"
              style={{ flexGrow: 1 }}
              placeholder="e.g. Sarasavi Connect"
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}>
              Save Name
            </button>
          </form>
        </div>

        {/* Database warning box */}
        <div style={{ padding: '20px', border: '1px solid #fee2e2', borderRadius: '12px', backgroundColor: 'var(--error-bg)' }}>
          <h4 style={{ color: 'var(--error)', marginBottom: '8px', fontWeight: '700', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={18} />
            Danger Zone
          </h4>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.4' }}>
            Resetting the student registry database will clear all newly added students, customized records, and transaction logs, restoring the system back to the default pre-populated demo data profiles.
          </p>
          <button 
            type="button" 
            className="btn btn-danger" 
            onClick={() => {
              if (window.confirm("Are you sure you want to completely reset the portal database? This action is irreversible.")) {
                resetDatabase();
              }
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <RefreshCw size={14} /> Reset Database
          </button>
        </div>
      </div>
    </div>
  );
}
