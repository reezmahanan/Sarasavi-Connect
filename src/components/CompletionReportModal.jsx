import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Download, 
  Star, 
  CheckCircle2, 
  FileText, 
  X, 
  Building2, 
  User, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

export default function CompletionReportModal({ isOpen, onClose, placement }) {
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && placement?.id) {
      loadEvaluation();
    }
  }, [isOpen, placement]);

  const loadEvaluation = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getEvaluation(placement.id);
      setEvaluation(data);
    } catch (err) {
      setError(err.message || 'No evaluation found for this placement');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const blob = await api.downloadSummaryPdf(placement.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sarasavi_Connect_Training_Record_PL${placement.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download PDF summary: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  if (!isOpen || !placement) return null;

  const renderStars = (rating) => {
    return (
      <div className="stars-row">
        {[1, 2, 3, 4, 5].map((val) => (
          <Star 
            key={val} 
            size={16} 
            className={val <= rating ? 'star-filled' : 'star-empty'} 
          />
        ))}
        <span className="rating-val">({rating}/5)</span>
      </div>
    );
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-with-icon">
            <Award className="text-success" size={24} />
            <div>
              <h3>Industrial Training Summary & Evaluation</h3>
              <p className="modal-subtitle">{placement.studentName} ({placement.studentSystemId})</p>
            </div>
          </div>
          <button type="button" className="btn-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scrollable">
          {/* Disclaimer Banner */}
          <div className="notice-banner-gold">
            <div className="notice-banner-title">
              <CheckCircle2 size={16} /> Official System Record Notice
            </div>
            <p>
              This is an authenticated system-generated record of industrial training participation 
              and supervisor evaluation from Sarasavi Connect. This document is not an official 
              degree or diploma certificate issued by the university.
            </p>
          </div>

          {/* Placement Details Card */}
          <div className="summary-details-grid">
            <div className="detail-item">
              <span className="detail-label"><Building2 size={14} /> Organization:</span>
              <span className="detail-value">{placement.companyName}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label"><FileText size={14} /> Position:</span>
              <span className="detail-value">{placement.internshipTitle}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label"><Calendar size={14} /> Training Period:</span>
              <span className="detail-value">{placement.startDate} to {placement.endDate}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label"><User size={14} /> Supervisor:</span>
              <span className="detail-value">{placement.companySupervisorName || 'Assigned Mentor'}</span>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Loading supervisor performance evaluation...</div>
          ) : error ? (
            <div className="alert-banner alert-warning">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          ) : evaluation ? (
            <div className="eval-results-container">
              <h4 className="section-title">Performance Dimension Ratings</h4>
              
              <div className="ratings-grid">
                <div className="rating-card">
                  <span className="rating-title">Technical Competence</span>
                  {renderStars(evaluation.technicalRating)}
                </div>
                <div className="rating-card">
                  <span className="rating-title">Communication & Reporting</span>
                  {renderStars(evaluation.communicationRating)}
                </div>
                <div className="rating-card">
                  <span className="rating-title">Teamwork & Collaboration</span>
                  {renderStars(evaluation.teamworkRating)}
                </div>
                <div className="rating-card">
                  <span className="rating-title">Professionalism & Punctuality</span>
                  {renderStars(evaluation.professionalismRating)}
                </div>
                <div className="rating-card">
                  <span className="rating-title">Learning Agility</span>
                  {renderStars(evaluation.learningRating)}
                </div>
                <div className="rating-card highlight-avg">
                  <span className="rating-title">Overall Score</span>
                  <div className="overall-score-pill">
                    {evaluation.averageRating} / 5.00
                  </div>
                </div>
              </div>

              {evaluation.feedback && (
                <div className="supervisor-feedback-box">
                  <h5>Supervisor Written Feedback:</h5>
                  <p>"{evaluation.feedback}"</p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={handleDownloadPdf}
            disabled={downloading}
          >
            <Download size={16} />
            {downloading ? 'Generating PDF...' : 'Download Official PDF Summary'}
          </button>
        </div>
      </div>
    </div>
  );
}
