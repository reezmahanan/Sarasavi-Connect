import React from 'react';
import { 
  LayoutGrid, 
  FileText, 
  BookOpen, 
  Users, 
  CreditCard, 
  Settings, 
  Sun, 
  Moon 
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, theme, setTheme, portalName }) {
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Split portal name into two words if possible, for display
  const nameParts = portalName.split(' ');
  const mainName = nameParts[0] || 'Sarasavi';
  const subName = nameParts.slice(1).join(' ') || 'Connect';

  return (
    <aside className="sidebar">
      <div className="logo-section">
        {/* Styled custom S-gradient logo */}
        <div className="logo-icon" style={{
          background: 'linear-gradient(135deg, #ff9f43, #ff5252)',
          boxShadow: '0 4px 10px rgba(255, 107, 0, 0.25)'
        }}>
          S
        </div>
        <div className="logo-text">
          <h2>{mainName}</h2>
          <span>{subName}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
        >
          <LayoutGrid size={18} />
          <span>Dashboard</span>
          {activeTab === 'dashboard' && <span className="nav-active-badge">Active</span>}
        </button>

        <button 
          onClick={() => setActiveTab('registration')}
          className={`nav-item ${activeTab === 'registration' ? 'active' : ''}`}
        >
          <FileText size={18} />
          <span>Registration</span>
          {activeTab === 'registration' && <span className="nav-active-badge">Active</span>}
        </button>

        <button 
          onClick={() => setActiveTab('courses')}
          className={`nav-item ${activeTab === 'courses' ? 'active' : ''}`}
        >
          <BookOpen size={18} />
          <span>Courses</span>
          {activeTab === 'courses' && <span className="nav-active-badge">Active</span>}
        </button>

        <button 
          onClick={() => setActiveTab('students')}
          className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
        >
          <Users size={18} />
          <span>Students</span>
          {activeTab === 'students' && <span className="nav-active-badge">Active</span>}
        </button>

        <button 
          onClick={() => setActiveTab('payments')}
          className={`nav-item ${activeTab === 'payments' ? 'active' : ''}`}
        >
          <CreditCard size={18} />
          <span>Payments</span>
          {activeTab === 'payments' && <span className="nav-active-badge">Active</span>}
        </button>

        <button 
          onClick={() => setActiveTab('reports')}
          className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
        >
          <FileText size={18} />
          <span>Reports</span>
          {activeTab === 'reports' && <span className="nav-active-badge">Active</span>}
        </button>

        <button 
          onClick={() => setActiveTab('settings')}
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
        >
          <Settings size={18} />
          <span>Settings</span>
          {activeTab === 'settings' && <span className="nav-active-badge">Active</span>}
        </button>
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle-btn" onClick={toggleTheme}>
          {theme === 'light' ? (
            <>
              <Moon size={16} />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun size={16} />
              <span>Light Mode</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
