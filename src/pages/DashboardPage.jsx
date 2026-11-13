import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  FileCheck, 
  Award, 
  BookOpen, 
  Sparkles, 
  Users, 
  Building2, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function DashboardPage({ setActiveTab }) {
  const { currentUser, role } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [role]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data.metrics || {});
    } catch (err) {
      console.warn('Failed to fetch dashboard stats', err);
      setStats({});
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-view">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-content">
          <h2>Welcome, {currentUser?.fullName || 'User'}!</h2>
          <p>
            {role === 'STUDENT' && "Track your internship applications, maintain weekly diaries, and leverage Sarasavi AI for match analysis."}
            {role === 'COORDINATOR' && "Review pending placement approvals, supervise student cohorts, and verify industry partner standards."}
            {role === 'COMPANY_SUPERVISOR' && "Review trainee applications, provide weekly training guidance, and log milestone evaluations."}
            {role === 'ADMIN' && "Oversee system-wide user roles, company verifications, institutional compliance, and audit trails."}
          </p>
        </div>
        <div className="welcome-action">
          {role === 'STUDENT' && (
            <button 
              type="button" 
              className="btn btn-accent"
              onClick={() => setActiveTab('ai-assistant')}
            >
              <Sparkles size={16} /> Open AI Career Hub
            </button>
          )}
          {role === 'COORDINATOR' && (
            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => setActiveTab('placement')}
            >
              <Award size={16} /> Review Pending Placements
            </button>
          )}
          {role === 'COMPANY_SUPERVISOR' && (
            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => setActiveTab('applications')}
            >
              <FileCheck size={16} /> Review Applicants
            </button>
          )}
          {role === 'ADMIN' && (
            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => setActiveTab('admin')}
            >
              <ShieldCheck size={16} /> Open Admin Hub
            </button>
          )}
        </div>
      </div>

      {/* Role Metrics Grid */}
      <div className="metrics-grid">
        {role === 'STUDENT' && (
          <>
            <div className="metric-card metric-primary" onClick={() => setActiveTab('applications')}>
              <div className="metric-icon-wrap">
                <FileCheck size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.totalApplications || 0}</h3>
                <p>Applications Submitted</p>
                <small className="metric-sub">{stats?.interviewApplications || 0} in interview, {stats?.offeredApplications || 0} offered</small>
              </div>
            </div>

            <div className="metric-card metric-success" onClick={() => setActiveTab('placement')}>
              <div className="metric-icon-wrap">
                <Award size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.hasActivePlacement ? 'Active' : 'Searching'}</h3>
                <p>Placement Status</p>
                <small className="metric-sub">{stats?.activePlacementCompany || 'Explore open opportunities'}</small>
              </div>
            </div>

            <div className="metric-card metric-accent" onClick={() => setActiveTab('diaries')}>
              <div className="metric-icon-wrap">
                <BookOpen size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.approvedDiaries || 0} / {stats?.totalDiaries || 0}</h3>
                <p>Approved Training Diaries</p>
                <small className="metric-sub">{stats?.pendingReviewDiaries || 0} awaiting supervisor review</small>
              </div>
            </div>

            <div className="metric-card metric-info" onClick={() => setActiveTab('opportunities')}>
              <div className="metric-icon-wrap">
                <Briefcase size={24} />
              </div>
              <div className="metric-info">
                <h3>Explore</h3>
                <p>Open Opportunities</p>
                <small className="metric-sub">Sri Lankan tech firms & industries</small>
              </div>
            </div>
          </>
        )}

        {role === 'COORDINATOR' && (
          <>
            <div className="metric-card metric-warning" onClick={() => setActiveTab('placement')}>
              <div className="metric-icon-wrap">
                <Clock size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.pendingApprovals || 0}</h3>
                <p>Pending Placement Approvals</p>
                <small className="metric-sub">Requires coordinator decision</small>
              </div>
            </div>

            <div className="metric-card metric-success" onClick={() => setActiveTab('placement')}>
              <div className="metric-icon-wrap">
                <Award size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.activePlacements || 0}</h3>
                <p>Active Trainee Placements</p>
                <small className="metric-sub">{stats?.completedPlacements || 0} marked completed</small>
              </div>
            </div>

            <div className="metric-card metric-primary" onClick={() => setActiveTab('reports')}>
              <div className="metric-icon-wrap">
                <Users size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.totalStudents || 0}</h3>
                <p>Registered Students</p>
                <small className="metric-sub">Across IT & Engineering degree paths</small>
              </div>
            </div>

            <div className="metric-card metric-accent" onClick={() => setActiveTab('companies')}>
              <div className="metric-icon-wrap">
                <Building2 size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.verifiedCompanies || 0} Verified</h3>
                <p>Partner Organizations</p>
                <small className="metric-sub">{stats?.pendingVerificationCompanies || 0} verification pending</small>
              </div>
            </div>
          </>
        )}

        {role === 'COMPANY_SUPERVISOR' && (
          <>
            <div className="metric-card metric-primary" onClick={() => setActiveTab('applications')}>
              <div className="metric-icon-wrap">
                <FileCheck size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.companyApplications || 0}</h3>
                <p>Applications Received</p>
                <small className="metric-sub">{stats?.pendingApplications || 0} pending review</small>
              </div>
            </div>

            <div className="metric-card metric-success" onClick={() => setActiveTab('placement')}>
              <div className="metric-icon-wrap">
                <Users size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.assignedTrainees || 0}</h3>
                <p>Assigned Trainees</p>
                <small className="metric-sub">Under your direct supervision</small>
              </div>
            </div>

            <div className="metric-card metric-warning" onClick={() => setActiveTab('diaries')}>
              <div className="metric-icon-wrap">
                <BookOpen size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.diariesAwaitingReview || 0}</h3>
                <p>Diaries Awaiting Review</p>
                <small className="metric-sub">Submit approval or change notes</small>
              </div>
            </div>

            <div className="metric-card metric-accent" onClick={() => setActiveTab('opportunities')}>
              <div className="metric-icon-wrap">
                <Briefcase size={24} />
              </div>
              <div className="metric-info">
                <h3>Manage</h3>
                <p>Company Opportunities</p>
                <small className="metric-sub">Post or close listings</small>
              </div>
            </div>
          </>
        )}

        {role === 'ADMIN' && (
          <>
            <div className="metric-card metric-primary" onClick={() => setActiveTab('admin')}>
              <div className="metric-icon-wrap">
                <Users size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.totalUsers || 0}</h3>
                <p>System Users</p>
                <small className="metric-sub">{stats?.totalStudents || 0} students registered</small>
              </div>
            </div>

            <div className="metric-card metric-accent" onClick={() => setActiveTab('companies')}>
              <div className="metric-icon-wrap">
                <Building2 size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.totalCompanies || 0}</h3>
                <p>Registered Companies</p>
                <small className="metric-sub">Partner network</small>
              </div>
            </div>

            <div className="metric-card metric-info" onClick={() => setActiveTab('opportunities')}>
              <div className="metric-icon-wrap">
                <Briefcase size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.totalInternships || 0}</h3>
                <p>Internship Postings</p>
                <small className="metric-sub">Across all partner employers</small>
              </div>
            </div>

            <div className="metric-card metric-success" onClick={() => setActiveTab('placement')}>
              <div className="metric-icon-wrap">
                <Award size={24} />
              </div>
              <div className="metric-info">
                <h3>{stats?.activePlacements || 0} Active</h3>
                <p>Placements Total: {stats?.totalPlacements || 0}</p>
                <small className="metric-sub">{stats?.completedPlacements || 0} completed certifications</small>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Workflow Navigation Cards */}
      <div className="dashboard-sections-row">
        <div className="card dashboard-card">
          <div className="card-header">
            <h3>Industrial Training Lifecycle</h3>
            <span className="badge badge-info">Standard Workflow</span>
          </div>
          <div className="workflow-steps-horizontal">
            <div className="workflow-step-item">
              <div className="step-num">1</div>
              <strong>Student Profile</strong>
              <small>CV & Skills</small>
            </div>
            <ArrowRight size={16} className="workflow-arrow" />
            <div className="workflow-step-item">
              <div className="step-num">2</div>
              <strong>Application</strong>
              <small>Browse & Apply</small>
            </div>
            <ArrowRight size={16} className="workflow-arrow" />
            <div className="workflow-step-item">
              <div className="step-num">3</div>
              <strong>Company Decision</strong>
              <small>Interview & Offer</small>
            </div>
            <ArrowRight size={16} className="workflow-arrow" />
            <div className="workflow-step-item">
              <div className="step-num">4</div>
              <strong>Placement Approval</strong>
              <small>Coordinator Sign-off</small>
            </div>
            <ArrowRight size={16} className="workflow-arrow" />
            <div className="workflow-step-item">
              <div className="step-num">5</div>
              <strong>Weekly Diary</strong>
              <small>AI-Assisted Logs</small>
            </div>
            <ArrowRight size={16} className="workflow-arrow" />
            <div className="workflow-step-item">
              <div className="step-num">6</div>
              <strong>Evaluation & Record</strong>
              <small>Official Summary</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
