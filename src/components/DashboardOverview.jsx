import React from 'react';
import { Users, CheckCircle2, Clock, AlertCircle, BookOpen, MapPin, ArrowRight } from 'lucide-react';

export default function DashboardOverview({ students, setActiveTab, setSelectedStudent }) {
  // Calculations
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Active').length;
  const pendingStudents = students.filter(s => s.status === 'Pending').length;
  const inactiveStudents = students.filter(s => s.status === 'Inactive').length;

  // Course distribution
  const courseCounts = students.reduce((acc, curr) => {
    acc[curr.course] = (acc[curr.course] || 0) + 1;
    return acc;
  }, {});

  const courseList = Object.keys(courseCounts).map(course => ({
    name: course,
    count: courseCounts[course],
    percentage: totalStudents > 0 ? Math.round((courseCounts[course] / totalStudents) * 100) : 0
  })).sort((a, b) => b.count - a.count);

  // Province distribution
  const provinceCounts = students.reduce((acc, curr) => {
    acc[curr.province] = (acc[curr.province] || 0) + 1;
    return acc;
  }, {});

  const recentStudents = [...students].slice(-4).reverse();

  return (
    <div className="form-panel">
      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-info">
            <span className="stat-label">Total Registered</span>
            <span className="stat-value">{totalStudents}</span>
            <span className="stat-trend neutral">All enrolled students</span>
          </div>
          <div className="stat-icon-wrapper">
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-info">
            <span className="stat-label">Active</span>
            <span className="stat-value">{activeStudents}</span>
            <span className="stat-trend positive">Fully studying</span>
          </div>
          <div className="stat-icon-wrapper">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-info">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{pendingStudents}</span>
            <span className="stat-trend neutral">Verification needed</span>
          </div>
          <div className="stat-icon-wrapper">
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card info">
          <div className="stat-info">
            <span className="stat-label">Inactive</span>
            <span className="stat-value">{inactiveStudents}</span>
            <span className="stat-trend negative">Deferred / Suspended</span>
          </div>
          <div className="stat-icon-wrapper">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      {/* Grid for course stats and recent students */}
      <div className="dashboard-grid" style={{ marginTop: '24px' }}>
        {/* Left Side: Course Distributions */}
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <BookOpen size={18} />
              <span>Program Enrolments</span>
            </div>
            <span className="results-count">{courseList.length} Programs</span>
          </div>
          
          <div className="distribution-list">
            {courseList.length > 0 ? (
              courseList.map((course, idx) => (
                <div className="dist-item" key={idx}>
                  <div className="dist-meta">
                    <span className="dist-label">{course.name}</span>
                    <span className="dist-count">{course.count} ({course.percentage}%)</span>
                  </div>
                  <div className="dist-bar-bg">
                    <div 
                      className="dist-bar-fill" 
                      style={{ width: `${course.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                No program distributions available yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Recent Students & Regional Stats */}
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <Clock size={18} />
              <span>Recent Registrations</span>
            </div>
            <button 
              onClick={() => setActiveTab('students')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent)',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              View All <ArrowRight size={12} />
            </button>
          </div>

          <div className="recent-list">
            {recentStudents.length > 0 ? (
              recentStudents.map((student) => (
                <div key={student.id} className="recent-student-item">
                  <div className="recent-student-profile">
                    {student.avatar ? (
                      <img src={student.avatar} alt={student.name} className="student-avatar-small" />
                    ) : (
                      <div className="avatar-placeholder-small">
                        {student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="recent-student-details">
                      <span className="recent-student-name">{student.name}</span>
                      <span className="recent-student-course">{student.course}</span>
                    </div>
                  </div>
                  <span className={`recent-student-tag ${
                    student.status === 'Active' ? 'badge-active' : 
                    student.status === 'Pending' ? 'badge-pending' : 'badge-inactive'
                  }`}>
                    {student.status}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                No registered students.
              </div>
            )}
          </div>

          {/* Regional Summary snippet */}
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontWeight: '700', color: 'var(--text-primary)', fontSize: '13px' }}>
              <MapPin size={14} color="var(--accent)" />
              <span>Regional Distribution</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {Object.keys(provinceCounts).map(province => (
                <span 
                  key={province}
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: 'var(--text-secondary)'
                  }}
                >
                  {province}: {provinceCounts[province]}
                </span>
              ))}
              {Object.keys(provinceCounts).length === 0 && (
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No location logs.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
