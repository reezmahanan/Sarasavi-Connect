import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Cpu, 
  Trash2, 
  Calendar, 
  Briefcase, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AiCareerAssistantPage({ setActiveTab }) {
  const { currentUser } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getAiHistory();
      setHistory(data || []);
      if (data?.length > 0 && !selectedAnalysis) {
        setSelectedAnalysis(data[0]);
      }
    } catch (err) {
      console.warn(err);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnalysis = async (id) => {
    if (window.confirm("Delete this saved AI analysis record?")) {
      try {
        await api.deleteAiAnalysis(id);
        setHistory(prev => prev.filter(item => item.analysisId !== id));
        if (selectedAnalysis?.analysisId === id) {
          setSelectedAnalysis(null);
        }
      } catch (err) {
        alert(err.message || 'Failed to delete record');
      }
    }
  };

  const handleClearAll = async () => {
    if (window.confirm("Are you sure you want to delete ALL saved AI analyses?")) {
      try {
        await api.clearAllAiAnalyses();
        setHistory([]);
        setSelectedAnalysis(null);
      } catch (err) {
        alert(err.message || 'Failed to clear records');
      }
    }
  };

  return (
    <div className="ai-career-hub-page">
      {/* Privacy & Ethical AI Standards Header */}
      <div className="ai-standards-hero">
        <div className="standards-icon">
          <Sparkles size={28} />
        </div>
        <div className="standards-content">
          <h3>Sarasavi AI Career & Training Engine</h3>
          <p>
            An ethical, privacy-preserving AI assistant built specifically for Sri Lankan higher education students. 
            All processing enforces automated PII removal, deterministic skill grounding, and strict absence of hallucinated data.
          </p>
          <div className="standards-badges">
            <span className="standard-pill"><ShieldCheck size={14} /> PII Scrubbed (NIC, Phone, Email)</span>
            <span className="standard-pill"><CheckCircle2 size={14} /> No Arbitrary Match Percentages</span>
            <span className="standard-pill"><Cpu size={14} /> Labelled Demonstration Provider Support</span>
          </div>
        </div>
      </div>

      {/* Two Main Feature Cards */}
      <div className="ai-features-row">
        <div className="ai-feature-card">
          <div className="feature-card-header">
            <div className="feature-icon-circle">
              <Briefcase size={22} />
            </div>
            <div>
              <h4>Feature 1: CV–Internship Match Analysis</h4>
              <p className="feature-subtitle">Advisory Skill Gap & Preparation Engine</p>
            </div>
          </div>
          <p className="feature-desc">
            Compares your sanitized CV text against open internship requirements. Returns explicit 
            matches with CV quotes, identified growth areas, wording enhancements, and 3 practical prep tasks.
          </p>
          <button 
            type="button" 
            className="btn btn-accent btn-sm"
            onClick={() => setActiveTab('opportunities')}
          >
            Launch on Opportunities <ArrowRight size={14} />
          </button>
        </div>

        <div className="ai-feature-card">
          <div className="feature-card-header">
            <div className="feature-icon-circle">
              <BookOpen size={22} />
            </div>
            <div>
              <h4>Feature 2: Training Diary Assistant</h4>
              <p className="feature-subtitle">Weekly Activity Structurer</p>
            </div>
          </div>
          <p className="feature-desc">
            Enter your daily rough bullet notes. The engine organizes them into professional tasks, 
            skills, challenges, and reflection sections without inventing facts, clearly flagging items needing your input.
          </p>
          <button 
            type="button" 
            className="btn btn-primary btn-sm"
            onClick={() => setActiveTab('diaries')}
          >
            Launch in Training Diary <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Saved Analysis History */}
      <div className="ai-history-section">
        <div className="section-head-with-action">
          <h4>Your Saved AI Analysis History</h4>
          {history.length > 0 && (
            <button type="button" className="btn-text-danger-sm" onClick={handleClearAll}>
              <Trash2 size={14} /> Clear All Analyses
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-state">Loading your analysis records...</div>
        ) : history.length === 0 ? (
          <div className="empty-state-card">
            <Sparkles size={36} className="text-muted" />
            <h4>No saved analyses yet</h4>
            <p>Visit the Opportunities page and click "AI Match" on any position to generate an analysis.</p>
          </div>
        ) : (
          <div className="history-split-view">
            {/* Left: History items list */}
            <div className="history-list-sidebar">
              {history.map(item => (
                <div 
                  key={item.analysisId}
                  className={`history-card-item ${selectedAnalysis?.analysisId === item.analysisId ? 'active' : ''}`}
                  onClick={() => setSelectedAnalysis(item)}
                >
                  <div className="history-item-top">
                    <strong>{item.internshipTitle || 'Internship Position'}</strong>
                    <button 
                      type="button" 
                      className="btn-icon-trash"
                      title="Delete this analysis record"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAnalysis(item.analysisId);
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="history-item-meta">
                    <span className="history-provider-tag">{item.providerLabel || 'Engine'}</span>
                    <span className="history-time">{new Date(item.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Selected Analysis Detail View */}
            <div className="history-detail-panel">
              {selectedAnalysis ? (
                <div className="saved-analysis-display">
                  <div className="saved-head">
                    <h3>{selectedAnalysis.internshipTitle}</h3>
                    <div className="engine-badge-row">
                      <span className={`ai-provider-banner ${selectedAnalysis.mock ? 'banner-mock' : 'banner-live'}`}>
                        <Cpu size={14} /> {selectedAnalysis.providerLabel}
                      </span>
                      <span className="text-muted"><Calendar size={13} /> {new Date(selectedAnalysis.timestamp).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Matched skills */}
                  <div className="result-sec">
                    <h5 className="text-success"><CheckCircle2 size={16} /> Matched Skills with CV Quotes</h5>
                    <div className="skill-cards-grid">
                      {selectedAnalysis.matchedSkills?.map((m, idx) => (
                        <div key={idx} className="evidence-card evidence-match">
                          <span className="skill-tag skill-matched">{m.skill}</span>
                          <p className="evidence-snippet">{m.cvEvidence}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Missing skills note */}
                  <div className="result-sec">
                    <h5 className="text-warning"><AlertCircle size={16} /> Skills Missing Evidence in CV</h5>
                    <div className="skill-cards-grid">
                      {selectedAnalysis.missingSkills?.map((m, idx) => (
                        <div key={idx} className="evidence-card evidence-missing">
                          <span className="skill-tag skill-missing">{m.skill}</span>
                          <p className="evidence-snippet">{m.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Learning tasks */}
                  <div className="result-sec">
                    <h5>3 Practical Preparation Tasks</h5>
                    <div className="tasks-container">
                      {selectedAnalysis.learningTasks?.map((task, idx) => (
                        <div key={idx} className="learning-task-pill">{task}</div>
                      ))}
                    </div>
                  </div>

                  {/* Limitations */}
                  <div className="result-sec limitations-box">
                    <span className="limitations-title"><HelpCircle size={14} /> Limitations</span>
                    <ul className="limitations-list">
                      {selectedAnalysis.limitations?.map((l, idx) => (
                        <li key={idx}>{l}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="empty-state-card">Select an analysis on the left to inspect results.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
