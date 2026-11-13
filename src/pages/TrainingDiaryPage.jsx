import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Edit3, 
  Plus, 
  X, 
  MessageSquare, 
  Send,
  Calendar,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AiDiaryAssistantModal from '../components/AiDiaryAssistantModal';

export default function TrainingDiaryPage() {
  const { role, currentUser } = useAuth();
  const [activePlacement, setActivePlacement] = useState(null);
  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Diary Editor Modal
  const [showEditor, setShowEditor] = useState(false);
  const [editingDiary, setEditingDiary] = useState(null);
  const [formWeekNumber, setFormWeekNumber] = useState(1);
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [tasksCompleted, setTasksCompleted] = useState('');
  const [skillsLearned, setSkillsLearned] = useState('');
  const [challengesSolutions, setChallengesSolutions] = useState('');
  const [nextWeekGoals, setNextWeekGoals] = useState('');
  const [studentReflection, setStudentReflection] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // AI Assistant Modal
  const [showAiDraftModal, setShowAiDraftModal] = useState(false);

  // Supervisor Review Modal
  const [reviewDiaryItem, setReviewDiaryItem] = useState(null);
  const [reviewApproved, setReviewApproved] = useState(true);
  const [reviewComments, setReviewComments] = useState('');
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    loadActivePlacementAndDiaries();
  }, [role]);

  const loadActivePlacementAndDiaries = async () => {
    setLoading(true);
    try {
      if (role === 'STUDENT') {
        const placement = await api.getMyActivePlacement();
        setActivePlacement(placement);
        if (placement?.id) {
          const list = await api.getDiariesForPlacement(placement.id);
          setDiaries(list || []);
        }
      } else {
        // Supervisor / Coordinator view
        const paged = await api.filterDiaries({ page: 0, size: 50 });
        setDiaries(paged.content || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNewEntry = () => {
    const nextWeek = diaries.length + 1;
    setEditingDiary(null);
    setFormWeekNumber(nextWeek);
    const today = new Date();
    setFormStartDate(today.toISOString().split('T')[0]);
    const nextWeekDate = new Date();
    nextWeekDate.setDate(today.getDate() + 6);
    setFormEndDate(nextWeekDate.toISOString().split('T')[0]);
    setTasksCompleted('');
    setSkillsLearned('');
    setChallengesSolutions('');
    setNextWeekGoals('');
    setStudentReflection('');
    setSaveError(null);
    setShowEditor(true);
  };

  const handleOpenEditEntry = (diary) => {
    setEditingDiary(diary);
    setFormWeekNumber(diary.weekNumber);
    setFormStartDate(diary.startDate || '');
    setFormEndDate(diary.endDate || '');
    setTasksCompleted(diary.tasksCompleted || '');
    setSkillsLearned(diary.skillsLearned || '');
    setChallengesSolutions(diary.challengesSolutions || '');
    setNextWeekGoals(diary.nextWeekGoals || '');
    setStudentReflection(diary.studentReflection || '');
    setSaveError(null);
    setShowEditor(true);
  };

  const handleSaveDiary = async (submitNow) => {
    setSaving(true);
    setSaveError(null);
    try {
      const placementId = activePlacement?.id || editingDiary?.placementId;
      await api.saveDiary(placementId, {
        weekNumber: formWeekNumber,
        startDate: formStartDate,
        endDate: formEndDate,
        tasksCompleted,
        skillsLearned,
        challengesSolutions,
        nextWeekGoals,
        studentReflection,
        submitNow
      });
      setShowEditor(false);
      loadActivePlacementAndDiaries();
    } catch (err) {
      setSaveError(err.message || 'Failed to save diary entry');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewing(true);
    try {
      await api.reviewDiary(reviewDiaryItem.id, reviewApproved, reviewComments);
      setReviewDiaryItem(null);
      setReviewComments('');
      loadActivePlacementAndDiaries();
    } catch (err) {
      alert(err.message || 'Review submission failed');
    } finally {
      setReviewing(false);
    }
  };

  const handleApplyAiDraft = (draft) => {
    if (draft.tasksCompleted) setTasksCompleted(draft.tasksCompleted);
    if (draft.skillsLearned) setSkillsLearned(draft.skillsLearned);
    if (draft.challengesSolutions) setChallengesSolutions(draft.challengesSolutions);
    if (draft.nextWeekGoals) setNextWeekGoals(draft.nextWeekGoals);
    if (draft.studentReflection) setStudentReflection(draft.studentReflection);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return <span className="status-badge status-approved"><CheckCircle2 size={12} /> Approved</span>;
      case 'SUBMITTED':
        return <span className="status-badge status-submitted"><Clock size={12} /> Submitted for Review</span>;
      case 'CHANGES_REQUESTED':
        return <span className="status-badge status-changes-req"><AlertCircle size={12} /> Changes Requested</span>;
      default:
        return <span className="status-badge status-draft"><Edit3 size={12} /> Draft</span>;
    }
  };

  return (
    <div className="training-diaries-page">
      {/* Top Banner & Action */}
      <div className="page-actions-bar">
        <div>
          <h3>Weekly Industrial Training Diary</h3>
          <p className="page-header-sub">
            {role === 'STUDENT'
              ? activePlacement 
                ? `Logged for ${activePlacement.internshipTitle} at ${activePlacement.companyName}`
                : "Active training placement required to record weekly diaries."
              : "Review student submissions and provide constructive weekly feedback."}
          </p>
        </div>

        {role === 'STUDENT' && activePlacement?.status === 'ACTIVE' && (
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={handleOpenNewEntry}
          >
            <Plus size={16} /> New Weekly Log
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-state">Loading training diary entries...</div>
      ) : role === 'STUDENT' && !activePlacement ? (
        <div className="empty-state-card">
          <BookOpen size={36} className="text-muted" />
          <h3>No Active Training Placement</h3>
          <p>You can record weekly diaries once your training placement has been approved by the coordinator.</p>
        </div>
      ) : diaries.length === 0 ? (
        <div className="empty-state-card">
          <BookOpen size={36} className="text-muted" />
          <h3>No diary entries recorded yet</h3>
          <p>Click "New Weekly Log" to create Week 1 training notes and use the AI Diary Assistant to format them!</p>
        </div>
      ) : (
        <div className="diaries-list">
          {diaries.map(d => (
            <div key={d.id} className="diary-entry-card">
              <div className="diary-card-header">
                <div className="diary-week-badge">
                  <span className="week-label">Week {d.weekNumber}</span>
                  <span className="date-range-text">
                    <Calendar size={13} /> {d.startDate} — {d.endDate}
                  </span>
                </div>
                <div className="diary-card-status">
                  {getStatusBadge(d.status)}
                </div>
              </div>

              {d.studentName && role !== 'STUDENT' && (
                <div className="diary-student-author">
                  <span>Trainee: <strong>{d.studentName}</strong></span>
                </div>
              )}

              <div className="diary-sections-grid">
                <div className="diary-sec">
                  <h5>1. Tasks Completed:</h5>
                  <pre className="diary-text">{d.tasksCompleted || 'None recorded'}</pre>
                </div>

                <div className="diary-sec">
                  <h5>2. Technical Skills Learned:</h5>
                  <pre className="diary-text">{d.skillsLearned || 'None recorded'}</pre>
                </div>

                <div className="diary-sec">
                  <h5>3. Challenges Faced & Solutions:</h5>
                  <pre className="diary-text">{d.challengesSolutions || 'None recorded'}</pre>
                </div>

                <div className="diary-sec">
                  <h5>4. Next-Week Goals:</h5>
                  <pre className="diary-text">{d.nextWeekGoals || 'None recorded'}</pre>
                </div>

                {d.studentReflection && (
                  <div className="diary-sec diary-sec-full">
                    <h5>5. Student Reflection:</h5>
                    <p className="diary-reflection-text">"{d.studentReflection}"</p>
                  </div>
                )}
              </div>

              {/* Review History Notes Thread */}
              {d.reviews?.length > 0 && (
                <div className="diary-reviews-thread">
                  <h5><MessageSquare size={14} /> Supervisor Feedback History:</h5>
                  {d.reviews.map(rev => (
                    <div key={rev.id} className="review-comment-pill">
                      <div className="review-comment-head">
                        <strong>{rev.reviewerName}</strong>
                        <span className={`status-badge-mini ${rev.newStatus === 'APPROVED' ? 'approved' : 'changes'}`}>
                          {rev.newStatus}
                        </span>
                        <span className="review-time">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="review-comment-body">"{rev.comments}"</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="diary-card-actions">
                {/* Student Edit (Only allowed if DRAFT or CHANGES_REQUESTED; APPROVED is locked) */}
                {role === 'STUDENT' && (d.status === 'DRAFT' || d.status === 'CHANGES_REQUESTED') && (
                  <button 
                    type="button" 
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleOpenEditEntry(d)}
                  >
                    <Edit3 size={14} /> Edit & Resubmit
                  </button>
                )}

                {role === 'STUDENT' && d.status === 'APPROVED' && (
                  <span className="locked-notice">
                    <Lock size={13} /> Approved Record Locked
                  </span>
                )}

                {/* Supervisor Review Action */}
                {(role === 'COMPANY_SUPERVISOR' || role === 'COORDINATOR' || role === 'ADMIN') && d.status === 'SUBMITTED' && (
                  <button 
                    type="button" 
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setReviewDiaryItem(d);
                      setReviewApproved(true);
                      setReviewComments('');
                    }}
                  >
                    <CheckCircle2 size={14} /> Review & Approve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {showEditor && (
        <div className="modal-overlay" onClick={() => setShowEditor(false)}>
          <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-with-icon">
                <BookOpen size={20} className="text-primary" />
                <div>
                  <h3>{editingDiary ? `Edit Week ${formWeekNumber} Diary` : `New Log: Week ${formWeekNumber}`}</h3>
                  <span className="text-muted">Fill out your weekly activities and reflections</span>
                </div>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setShowEditor(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body modal-scrollable">
              {saveError && (
                <div className="alert-banner alert-error">
                  <AlertCircle size={16} />
                  <span>{saveError}</span>
                </div>
              )}

              {/* AI Assistant Quick Draft Button */}
              <div className="ai-assistant-banner">
                <div className="ai-banner-left">
                  <Sparkles className="text-accent" size={20} />
                  <div>
                    <strong>Need help structuring your notes?</strong>
                    <p>Enter your bullet points and let the AI Diary Assistant organize them into clear professional sections.</p>
                  </div>
                </div>
                <button 
                  type="button" 
                  className="btn btn-accent btn-sm"
                  onClick={() => setShowAiDraftModal(true)}
                >
                  <Sparkles size={14} /> Draft with AI Assistant
                </button>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Week Number *</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    min="1" 
                    max="52"
                    required
                    value={formWeekNumber}
                    onChange={(e) => setFormWeekNumber(parseInt(e.target.value, 10))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date *</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date *</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    required
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">1. Actual Tasks Completed *</label>
                <textarea 
                  className="form-textarea"
                  rows={4}
                  required
                  placeholder="• Developed REST endpoints for student records&#10;• Implemented JWT token verification filter&#10;• Attended sprint retrospective"
                  value={tasksCompleted}
                  onChange={(e) => setTasksCompleted(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">2. Technical & Professional Skills Learned</label>
                <textarea 
                  className="form-textarea"
                  rows={3}
                  placeholder="• Spring Security architecture and filter chains&#10;• Git collaborative branch workflows and pull requests"
                  value={skillsLearned}
                  onChange={(e) => setSkillsLearned(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">3. Challenges Encountered & Solutions Applied</label>
                <textarea 
                  className="form-textarea"
                  rows={3}
                  placeholder="• Faced local port conflict with database service. Resolved by rebinding internal docker port."
                  value={challengesSolutions}
                  onChange={(e) => setChallengesSolutions(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">4. Next-Week Goals</label>
                <textarea 
                  className="form-textarea"
                  rows={2}
                  placeholder="• Connect React frontend with backend REST endpoints&#10;• Implement responsive UI layout"
                  value={nextWeekGoals}
                  onChange={(e) => setNextWeekGoals(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">5. Personal Reflection</label>
                <textarea 
                  className="form-textarea"
                  rows={2}
                  placeholder="Briefly reflect on your personal progress and professional team engagement this week..."
                  value={studentReflection}
                  onChange={(e) => setStudentReflection(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setShowEditor(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                disabled={saving}
                onClick={() => handleSaveDiary(false)}
              >
                Save as Draft
              </button>
              <button 
                type="button" 
                className="btn btn-primary"
                disabled={saving || !tasksCompleted.trim()}
                onClick={() => handleSaveDiary(true)}
              >
                {saving ? 'Submitting...' : 'Submit to Supervisor'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supervisor Review Modal */}
      {reviewDiaryItem && (
        <div className="modal-overlay" onClick={() => setReviewDiaryItem(null)}>
          <div className="modal-card modal-card-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Supervisor Weekly Diary Review</h3>
                <span className="text-muted">Week {reviewDiaryItem.weekNumber} submission by {reviewDiaryItem.studentName}</span>
              </div>
              <button type="button" className="btn-modal-close" onClick={() => setReviewDiaryItem(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitReview}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Review Action *</label>
                  <div className="radio-group-row">
                    <label className="radio-label">
                      <input 
                        type="radio" 
                        name="reviewApproved" 
                        checked={reviewApproved} 
                        onChange={() => setReviewApproved(true)} 
                      />
                      <span>Approve Diary Entry</span>
                    </label>
                    <label className="radio-label">
                      <input 
                        type="radio" 
                        name="reviewApproved" 
                        checked={!reviewApproved} 
                        onChange={() => setReviewApproved(false)} 
                      />
                      <span>Request Revisions / Changes</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Supervisor Review Comments *</label>
                  <textarea 
                    className="form-textarea"
                    rows={4}
                    required
                    placeholder="Provide constructive feedback, verification notes, or details on what requires clarification..."
                    value={reviewComments}
                    onChange={(e) => setReviewComments(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setReviewDiaryItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={reviewing}>
                  {reviewing ? 'Recording...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Assistant Modal */}
      {showAiDraftModal && (
        <AiDiaryAssistantModal 
          isOpen={showAiDraftModal}
          onClose={() => setShowAiDraftModal(false)}
          placementId={activePlacement?.id || editingDiary?.placementId || 1}
          weekNumber={formWeekNumber}
          onApplyDraft={handleApplyAiDraft}
        />
      )}
    </div>
  );
}
