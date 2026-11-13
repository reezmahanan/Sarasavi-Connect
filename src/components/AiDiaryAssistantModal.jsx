import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Cpu, 
  FileEdit, 
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';

export default function AiDiaryAssistantModal({ 
  isOpen, 
  onClose, 
  placementId, 
  weekNumber, 
  onApplyDraft 
}) {
  const [rawNotes, setRawNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [draftResult, setDraftResult] = useState(null);
  const [error, setError] = useState(null);

  // Editable draft states
  const [tasksDraft, setTasksDraft] = useState('');
  const [skillsDraft, setSkillsDraft] = useState('');
  const [challengesDraft, setChallengesDraft] = useState('');
  const [goalsDraft, setGoalsDraft] = useState('');
  const [reflectionDraft, setReflectionDraft] = useState('');

  if (!isOpen) return null;

  const handleGenerateDraft = async () => {
    if (!rawNotes.trim()) {
      setError('Please enter your actual rough notes or bullet points from this week.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.draftWeeklyDiary(placementId, weekNumber, rawNotes);
      setDraftResult(res);
      setTasksDraft(res.tasksCompletedDraft || '');
      setSkillsDraft(res.skillsLearnedDraft || '');
      setChallengesDraft(res.challengesSolutionsDraft || '');
      setGoalsDraft(res.nextWeekGoalsDraft || '');
      setReflectionDraft(res.studentReflectionDraft || '');
    } catch (err) {
      setError(err.message || 'Failed to generate weekly diary draft');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    onApplyDraft({
      tasksCompleted: tasksDraft,
      skillsLearned: skillsDraft,
      challengesSolutions: challengesDraft,
      nextWeekGoals: goalsDraft,
      studentReflection: reflectionDraft
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-with-icon">
            <Sparkles className="text-accent" size={20} />
            <div>
              <h3>AI Weekly Training Diary Assistant</h3>
              <p className="modal-subtitle">Week {weekNumber} Professional Draft Organizer</p>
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

          {!draftResult ? (
            <div className="ai-diary-input-step">
              <div className="ai-instruction-box">
                <h4><FileEdit size={16} /> How it works:</h4>
                <p>
                  Paste your rough daily bullet notes below. The assistant will organize your factual work 
                  into professional industrial training sections (tasks, skills, challenges, next-week goals, and reflections).
                </p>
                <div className="ai-rules-pill">
                  <strong>Strict Accuracy Policy:</strong> The assistant uses <em>only</em> your supplied notes. 
                  It will not invent tasks, technologies, or supervisor feedback. Any missing detail is explicitly 
                  flagged as <span className="highlight-tag">[Needs your input]</span>.
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Your Raw Task Notes (Week {weekNumber}):
                </label>
                <textarea 
                  className="form-textarea"
                  rows={6}
                  placeholder="e.g.&#10;- Mon: Set up docker container for MySQL and verified port 3306&#10;- Tue: Built REST controller for student applications&#10;- Wed: Fixed validation error on phone number&#10;- Thu: Met with supervisor to review PR&#10;- Fri: Tested end-to-end flow"
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                />
              </div>

              <div className="modal-footer-plain">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-accent" 
                  disabled={loading || !rawNotes.trim()}
                  onClick={handleGenerateDraft}
                >
                  <Sparkles size={16} />
                  {loading ? 'Drafting with Sarasavi AI...' : 'Generate Structured Draft'}
                </button>
              </div>
            </div>
          ) : (
            <div className="ai-diary-preview-step">
              {/* Provider Badge */}
              <div className={`ai-provider-banner ${draftResult.mock ? 'banner-mock' : 'banner-live'}`}>
                <Cpu size={16} />
                <span>Engine: <strong>{draftResult.providerLabel}</strong></span>
                {draftResult.mock && (
                  <span className="badge-demo-note">Labelled Demonstration Provider</span>
                )}
              </div>

              {draftResult.itemsNeedingUserInput?.length > 0 && (
                <div className="needs-input-box">
                  <h5><HelpCircle size={16} /> Missing Information Needed from You:</h5>
                  <ul>
                    {draftResult.itemsNeedingUserInput.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="edit-draft-notice">
                Review and edit your draft sections below before applying them to your diary entry:
              </p>

              <div className="form-group">
                <label className="form-label">1. Actual Tasks Completed (Draft):</label>
                <textarea 
                  className="form-textarea"
                  rows={4}
                  value={tasksDraft}
                  onChange={(e) => setTasksDraft(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">2. Technical & Professional Skills Learned (Draft):</label>
                <textarea 
                  className="form-textarea"
                  rows={3}
                  value={skillsDraft}
                  onChange={(e) => setSkillsDraft(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">3. Challenges Faced & Solutions Applied (Draft):</label>
                <textarea 
                  className="form-textarea"
                  rows={3}
                  value={challengesDraft}
                  onChange={(e) => setChallengesDraft(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">4. Next-Week Goals (Draft):</label>
                <textarea 
                  className="form-textarea"
                  rows={2}
                  value={goalsDraft}
                  onChange={(e) => setGoalsDraft(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">5. Student Weekly Reflection (Draft):</label>
                <textarea 
                  className="form-textarea"
                  rows={2}
                  value={reflectionDraft}
                  onChange={(e) => setReflectionDraft(e.target.value)}
                />
              </div>

              <div className="modal-footer-plain">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setDraftResult(null)}
                >
                  Back to Raw Notes
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleApply}
                >
                  <CheckCircle2 size={16} />
                  Apply to Diary Form
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
