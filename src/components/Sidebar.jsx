import React from 'react';
import { 
  LayoutGrid, 
  Briefcase, 
  FileCheck, 
  Award, 
  BookOpen, 
  Sparkles, 
  Building2, 
  BarChart3, 
  UserCheck, 
  ShieldCheck,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ activeTab, setActiveTab, portalName }) {
  const { role } = useAuth();

  const nameParts = (portalName || 'Sarasavi Connect').split(' ');
  const mainName = nameParts[0] || 'Sarasavi';
  const subName = nameParts.slice(1).join(' ') || 'Connect';

  return (
    <aside className="sidebar">
      <div className="logo-section">
        <div className="logo-icon">
          <GraduationCap size={22} color="#ffffff" />
        </div>
        <div className="logo-text">
          <h2>{mainName}</h2>
          <span>{subName}</span>
        </div>
      </div>

      <div className="platform-tagline">
        <span>AI-Assisted Industrial Training</span>
      </div>

      <nav className="sidebar-nav">
        {/* 1. Dashboard Overview */}
        <button 
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
        >
          <LayoutGrid size={18} />
          <span>Dashboard</span>
          {activeTab === 'dashboard' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 2. Opportunities */}
        <button 
          type="button"
          onClick={() => setActiveTab('opportunities')}
          className={`nav-item ${activeTab === 'opportunities' ? 'active' : ''}`}
        >
          <Briefcase size={18} />
          <span>Opportunities</span>
          {activeTab === 'opportunities' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 3. Applications */}
        <button 
          type="button"
          onClick={() => setActiveTab('applications')}
          className={`nav-item ${activeTab === 'applications' ? 'active' : ''}`}
        >
          <FileCheck size={18} />
          <span>Applications</span>
          {activeTab === 'applications' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 4. Placements */}
        <button 
          type="button"
          onClick={() => setActiveTab('placement')}
          className={`nav-item ${activeTab === 'placement' ? 'active' : ''}`}
        >
          <Award size={18} />
          <span>{role === 'STUDENT' ? 'My Placement' : 'Placements & Approvals'}</span>
          {activeTab === 'placement' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 5. Training Diary */}
        <button 
          type="button"
          onClick={() => setActiveTab('diaries')}
          className={`nav-item ${activeTab === 'diaries' ? 'active' : ''}`}
        >
          <BookOpen size={18} />
          <span>Training Diary</span>
          {activeTab === 'diaries' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 6. AI Career Assistant */}
        <button 
          type="button"
          onClick={() => setActiveTab('ai-assistant')}
          className={`nav-item nav-item-ai ${activeTab === 'ai-assistant' ? 'active' : ''}`}
        >
          <Sparkles size={18} className="ai-sparkle-icon" />
          <span>AI Career Assistant</span>
          <span className="ai-pill-tag">AI</span>
        </button>

        {/* 7. Partner Companies */}
        <button 
          type="button"
          onClick={() => setActiveTab('companies')}
          className={`nav-item ${activeTab === 'companies' ? 'active' : ''}`}
        >
          <Building2 size={18} />
          <span>Companies</span>
          {activeTab === 'companies' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 8. Reports & Summaries */}
        <button 
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
        >
          <BarChart3 size={18} />
          <span>Reports & Records</span>
          {activeTab === 'reports' && <span className="nav-active-badge">Active</span>}
        </button>

        {/* 9. Student Profile & CV (Students) */}
        {role === 'STUDENT' && (
          <button 
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          >
            <UserCheck size={18} />
            <span>Profile & CV</span>
            {activeTab === 'profile' && <span className="nav-active-badge">Active</span>}
          </button>
        )}

        {/* 10. System Admin (Admin only) */}
        {role === 'ADMIN' && (
          <button 
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`nav-item ${activeTab === 'admin' ? 'active' : ''}`}
          >
            <ShieldCheck size={18} />
            <span>Admin & Audits</span>
            {activeTab === 'admin' && <span className="nav-active-badge">Active</span>}
          </button>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="footer-credits">
          <div className="footer-shield">
            <span className="shield-dot"></span>
            <strong>Sri Lanka Higher Education</strong>
          </div>
          <small>v2.0 • Industrial Training Unit</small>
        </div>
      </div>
    </aside>
  );
}
