import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  ShieldCheck, 
  Eye, 
  X, 
  Info, 
  ListOrdered, 
  TrendingUp,
  HelpCircle,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';

export default function AiCvMatchModal({ isOpen, onClose, internship, studentProfile }) {
  const [consentGiven, setConsentGiven] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen || !internship) return null;

  const handlePreviewRedacted = async () => {
    if (!studentProfile?.cvDocumentId) {
      setError('Please upload a PDF or DOCX CV on your Profile page first.');
      return;
    }
    setLoadingPreview(true);
    setError(null);
    try {
      const res = await api.previewRedactedCv(studentProfile.cvDocumentId);
      setPreviewText(res.sanitizedPreview);
      setShowPreview(true);
    } catch (err) {
      setError(err.message || 'Could not preview sanitized CV');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!consentGiven) {
      setError('Please provide explicit consent to process your CV text.');
      return;
    }
    if (!studentProfile?.cvDocumentId) {
      setError('Please upload a PDF or DOCX CV in your Profile page before analyzing.');
      return;
    }

    setAnalyzing(true);
    setError(null);
    try {
      const res = await api.analyzeCvMatch(internship.id, studentProfile.cvDocumentId, true);
      setAnalysisResult(res);
    } catch (err) {
      setError(err.message || 'Failed to complete AI CV match analysis');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-with-icon">
            <Sparkles className="text-accent" size={20} />
            <div>
              <h3>AI CV–Internship Match Analysis</h3>
              <p className="modal-subtitle">{internship.title} • {internship.companyName}</p>
            </div>
          </div>
          <button type="button" className="btn-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scrollable">
          {error && (
            <div className="alert-banner alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {!analysisResult ? (
            <div className="ai-consent-step">
              <div className="ai-privacy-box">
                <div className="privacy-header">
                  <ShieldCheck className="text-success" size={20} />
                  <h4>Data Privacy & Ethical AI Disclosure</h4>
                </div>
                <p>
                  Sarasavi Connect protects your privacy by stripping all personal identifiers 
                  (NIC, phone numbers, email addresses, and home addresses) before analysis. 
                  Only your technical skills, projects, and academic coursework are evaluated.
                </p>
                <div className="privacy-checks">
                  <div className="privacy-badge">
                    <CheckCircle2 size={14} /> PII Sanitization Enforced
                  </div>
                  <div className="privacy-badge">
                    <CheckCircle2 size={14} /> Deterministic Normalization
                  </div>
                  <div className="privacy-badge">
                    <CheckCircle2 size={14} /> No Automated Disqualification
                  </div>
                </div>
              </div>

              <div className="ai-action-row">
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm"
                  onClick={handlePreviewRedacted}
                  disabled={loadingPreview}
                >
                  <Eye size={16} />
                  {loadingPreview ? 'Extracting Preview...' : 'Preview Redacted CV Text'}
                </button>
              </div>

              {showPreview && (
                <div className="redacted-preview-panel">
                  <div className="preview-label">
                    <span>Sanitized Text Preview (Exactly what AI receives):</span>
                    <button type="button" className="btn-text-xs" onClick={() => setShowPreview(false)}>Hide</button>
                  </div>
                  <pre className="redacted-text-box">{previewText || 'No text extracted'}</pre>
                </div>
              )}

              <div className="consent-checkbox-row">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={consentGiven} 
                    onChange={(e) => setConsentGiven(e.target.checked)} 
                  />
                  <span>
                    I give explicit consent to analyze my sanitized CV against <strong>{internship.title}</strong> requirements. 
                    I understand this analysis is advisory and not an employment decision.
                  </span>
                </label>
              </div>

              <div className="modal-footer-plain">
                <button 
                  type="button" 
                  className="btn btn-accent" 
                  disabled={!consentGiven || analyzing}
                  onClick={handleRunAnalysis}
                >
                  <Sparkles size={16} />
                  {analyzing ? 'Analyzing with Sarasavi AI...' : 'Run CV Match Analysis'}
                </button>
              </div>
            </div>
          ) : (
            <div className="ai-results-view">
              {/* Provider Badge */}
              <div className={`ai-provider-banner ${analysisResult.mock ? 'banner-mock' : 'banner-live'}`}>
                <Cpu size={16} />
                <span>Engine: <strong>{analysisResult.providerLabel}</strong></span>
                {analysisResult.mock && (
                  <span className="badge-demo-note">Labelled Demonstration Provider</span>
                )}
              </div>

              {/* Matched Skills */}
              <div className="result-section">
                <h4 className="section-title text-success">
                  <CheckCircle2 size={18} /> Matched Skills with Supporting CV Evidence
                </h4>
                {analysisResult.matchedSkills?.length > 0 ? (
                  <div className="skill-cards-grid">
                    {analysisResult.matchedSkills.map((item, idx) => (
                      <div key={idx} className="evidence-card evidence-match">
                        <span className="skill-tag skill-matched">{item.skill}</span>
                        <p className="evidence-snippet">{item.cvEvidence}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">No direct skill matches detected in CV text.</p>
                )}
              </div>

              {/* Missing Skills / Growth Areas */}
              <div className="result-section">
                <h4 className="section-title text-warning">
                  <AlertCircle size={18} /> Required Skills Missing from CV or Lacking Evidence
                </h4>
                <div className="disclaimer-mini">
                  <Info size={14} /> Missing CV evidence is NOT proof that you lack the skill; it indicates areas where adding project or coursework evidence will strengthen your application.
                </div>
                {analysisResult.missingSkills?.length > 0 ? (
                  <div className="skill-cards-grid">
                    {analysisResult.missingSkills.map((item, idx) => (
                      <div key={idx} className="evidence-card evidence-missing">
                        <span className="skill-tag skill-missing">{item.skill}</span>
                        <p className="evidence-snippet">{item.note}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">All primary required skills are referenced in your CV.</p>
                )}
              </div>

              {/* Relevant Projects */}
              <div className="result-section">
                <h4 className="section-title">
                  <FileText size={18} /> Relevant Projects & Experience Grounded in CV
                </h4>
                <ul className="bullet-list">
                  {analysisResult.relevantProjectsAndExperience?.map((proj, idx) => (
                    <li key={idx}>{proj}</li>
                  ))}
                </ul>
              </div>

              {/* Grounded Improvements */}
              <div className="result-section">
                <h4 className="section-title">
                  <TrendingUp size={18} /> Suggested CV Wording Improvements
                </h4>
                <ul className="bullet-list">
                  {analysisResult.suggestedImprovements?.map((imp, idx) => (
                    <li key={idx}>{imp}</li>
                  ))}
                </ul>
              </div>

              {/* 3 Practical Learning Tasks */}
              <div className="result-section">
                <h4 className="section-title text-accent">
                  <ListOrdered size={18} /> Three Practical Preparation Tasks
                </h4>
                <div className="tasks-container">
                  {analysisResult.learningTasks?.map((task, idx) => (
                    <div key={idx} className="learning-task-pill">
                      <span>{task}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Limitations */}
              <div className="result-section limitations-box">
                <h5 className="limitations-title">
                  <HelpCircle size={16} /> Limitations of this Analysis:
                </h5>
                <ul className="limitations-list">
                  {analysisResult.limitations?.map((lim, idx) => (
                    <li key={idx}>{lim}</li>
                  ))}
                </ul>
              </div>

              <div className="modal-footer-plain">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setAnalysisResult(null)}
                >
                  Analyze Again
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={onClose}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
