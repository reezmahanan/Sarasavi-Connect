import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LocalStorageMigrator from './components/LocalStorageMigrator';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import ApplicationsPage from './pages/ApplicationsPage';
import PlacementsPage from './pages/PlacementsPage';
import TrainingDiaryPage from './pages/TrainingDiaryPage';
import AiCareerAssistantPage from './pages/AiCareerAssistantPage';
import CompaniesPage from './pages/CompaniesPage';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import './App.css';

function MainApp() {
  const { isAuthenticated, role, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [portalName] = useState('Sarasavi Connect');
  const [showAuthMode, setShowAuthMode] = useState('login'); // 'login' or 'register'
  const [showMigrator, setShowMigrator] = useState(false);
  const [hasLegacyData, setHasLegacyData] = useState(false);

  // Force clean default light theme and remove any old dark theme setting
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.removeItem('sarasavi_theme');
  }, []);

  // Check if legacy browser data exists
  useEffect(() => {
    try {
      const raw = localStorage.getItem('sarasavi_students');
      if (raw && JSON.parse(raw).length > 0) {
        setHasLegacyData(true);
      }
    } catch {
      setHasLegacyData(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="app-loader">
        <div className="spinner-large"></div>
        <p>Loading Sarasavi Connect Platform...</p>
      </div>
    );
  }

  // Not authenticated: Show Login or Student Registration
  if (!isAuthenticated) {
    return (
      <div className="auth-wrapper">
        {showAuthMode === 'login' ? (
          <LoginPage onSwitchToRegister={() => setShowAuthMode('register')} />
        ) : (
          <RegisterPage onSwitchToLogin={() => setShowAuthMode('login')} />
        )}
      </div>
    );
  }

  return (
    <div className="app-container" data-theme="light">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        portalName={portalName}
      />

      {/* Main Content Area */}
      <div className="content-layout">
        <Navbar 
          onOpenMigration={hasLegacyData ? () => setShowMigrator(true) : null}
        />

        <main className="main-content">
          {/* Header Banner */}
          <header className="page-header">
            <div className="header-title">
              <h1>
                {activeTab === 'dashboard' && "Dashboard Overview"}
                {activeTab === 'opportunities' && "Training & Internship Opportunities"}
                {activeTab === 'applications' && "Internship Applications Pipeline"}
                {activeTab === 'placement' && (role === 'STUDENT' ? "My Training Placement" : "Placements & Coordinator Approvals")}
                {activeTab === 'diaries' && "Weekly Industrial Training Diary"}
                {activeTab === 'ai-assistant' && "AI Career & Training Assistant"}
                {activeTab === 'companies' && "Partner Organizations & Industry Registry"}
                {activeTab === 'reports' && "Training Reports & Audit Records"}
                {activeTab === 'profile' && "Student Profile & CV Management"}
                {activeTab === 'admin' && "System Administration & Audit History"}
              </h1>
              <p>
                {activeTab === 'dashboard' && "High-level summary of placements, active trainees, and application progress."}
                {activeTab === 'opportunities' && "Browse verified employer opportunities or post new internship tracks."}
                {activeTab === 'applications' && "Track student lifecycle decisions from submission to placement offer acceptance."}
                {activeTab === 'placement' && "Manage formal institutional placement approvals, assigned mentors, and agreements."}
                {activeTab === 'diaries' && "Maintain logbook reflections, record tasks, and receive supervisor sign-offs."}
                {activeTab === 'ai-assistant' && "AI-powered CV match guidance and structured weekly training diary assistant."}
                {activeTab === 'companies' && "Directory of accredited employers and institutional training partners."}
                {activeTab === 'reports' && "Exportable cohort registries and official system-generated training summaries."}
                {activeTab === 'profile' && "Keep your competencies, preferred work arrangement, and CV up to date."}
                {activeTab === 'admin' && "System user roles, privileged account invitations, and tamper-resistant audit logs."}
              </p>
            </div>
          </header>

          {/* Dynamic Active View Panel */}
          <div className="page-body">
            {activeTab === 'dashboard' && <DashboardPage setActiveTab={setActiveTab} />}
            {activeTab === 'opportunities' && <OpportunitiesPage />}
            {activeTab === 'applications' && <ApplicationsPage />}
            {activeTab === 'placement' && <PlacementsPage />}
            {activeTab === 'diaries' && <TrainingDiaryPage />}
            {activeTab === 'ai-assistant' && <AiCareerAssistantPage setActiveTab={setActiveTab} />}
            {activeTab === 'companies' && <CompaniesPage />}
            {activeTab === 'reports' && <ReportsPage />}
            {activeTab === 'profile' && <ProfilePage />}
            {activeTab === 'admin' && <AdminPage />}
          </div>
        </main>
      </div>

      {/* Legacy Data Migration Modal */}
      {showMigrator && (
        <LocalStorageMigrator 
          isOpen={showMigrator}
          onClose={() => {
            setShowMigrator(false);
            setHasLegacyData(false);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
