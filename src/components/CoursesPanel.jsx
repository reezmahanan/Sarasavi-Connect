import React, { useState } from 'react';
import { BookOpen, Calendar, GraduationCap, Users, Plus, X } from 'lucide-react';

const INITIAL_COURSES = [
  { code: "SE-401", name: "BSc (Hons) in Software Engineering", duration: "4 Years", dept: "Computing", seats: 120, enrolled: 45 },
  { code: "IT-402", name: "BSc (Hons) in Information Technology", duration: "4 Years", dept: "Computing", seats: 150, enrolled: 52 },
  { code: "DS-403", name: "BSc (Hons) in Data Science", duration: "4 Years", dept: "Computing", seats: 80, enrolled: 22 },
  { code: "CS-404", name: "BSc (Hons) in Cyber Security", duration: "4 Years", dept: "Computing", seats: 90, enrolled: 18 },
  { code: "IM-405", name: "BSc (Hons) in Interactive Media", duration: "4 Years", dept: "Computing", seats: 60, enrolled: 12 },
  { code: "BM-501", name: "BM (Hons) in Business Management", duration: "3 Years", dept: "Business", seats: 200, enrolled: 65 },
  { code: "ET-601", name: "BEng (Hons) in Electronic & Telecommunication Engineering", duration: "4 Years", dept: "Engineering", seats: 75, enrolled: 30 }
];

export default function CoursesPanel({ students }) {
  const [courses, setCourses] = useState(() => {
    const saved = localStorage.getItem('sarasavi_courses');
    if (saved) return JSON.parse(saved);
    
    // Dynamically calculate enrolled students based on our main student state
    return INITIAL_COURSES.map(course => {
      const count = students.filter(s => s.course === course.name).length;
      return { ...course, enrolled: count || course.enrolled };
    });
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    duration: '4 Years',
    dept: 'Computing',
    seats: 100
  });

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourse.code || !newCourse.name) return;
    
    const updated = [...courses, { ...newCourse, enrolled: 0 }];
    setCourses(updated);
    localStorage.setItem('sarasavi_courses', JSON.stringify(updated));
    setShowAddModal(false);
    setNewCourse({ code: '', name: '', duration: '4 Years', dept: 'Computing', seats: 100 });
  };

  return (
    <div className="form-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 className="panel-title" style={{ margin: 0, fontSize: '20px' }}>
          <GraduationCap size={22} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Course Catalog & Intake
        </h3>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)} style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Add Program
        </button>
      </div>

      <div className="student-grid">
        {courses.map(course => {
          const enrollPercentage = Math.round((course.enrolled / course.seats) * 100);
          return (
            <div className="student-card" key={course.code} style={{ gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ 
                  backgroundColor: 'var(--accent-glow)', 
                  color: 'var(--accent)', 
                  fontWeight: '700', 
                  fontSize: '11px', 
                  padding: '4px 8px', 
                  borderRadius: '6px',
                  fontFamily: 'monospace'
                }}>
                  {course.code}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  {course.dept} Dept.
                </span>
              </div>
              
              <h4 style={{ 
                fontFamily: 'var(--font-heading)', 
                fontSize: '15px', 
                fontWeight: '700', 
                color: 'var(--text-primary)',
                minHeight: '44px',
                lineHeight: '1.4'
              }}>
                {course.name}
              </h4>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Duration:</span>
                <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{course.duration}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Enrolled:</span>
                <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                  {course.enrolled} / {course.seats} Students
                </span>
              </div>

              <div style={{ marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px', fontWeight: '600' }}>
                  <span>Fill Rate</span>
                  <span>{enrollPercentage}%</span>
                </div>
                <div className="dist-bar-bg" style={{ height: '6px' }}>
                  <div className="dist-bar-fill" style={{ 
                    width: `${Math.min(enrollPercentage, 100)}%`,
                    background: enrollPercentage > 85 ? 'var(--success)' : 'linear-gradient(90deg, var(--accent), var(--accent-secondary))'
                  }}></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Course Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <div className="modal-title">
                <BookOpen size={20} />
                <span>Add Academic Program</span>
              </div>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddCourse}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Course Code</label>
                  <input 
                    type="text" 
                    placeholder="e.g. SE-401" 
                    value={newCourse.code}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Program Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. BSc (Hons) in Software Engineering" 
                    value={newCourse.name}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, name: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select 
                    value={newCourse.dept}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, dept: e.target.value }))}
                    className="form-input"
                  >
                    <option value="Computing">Computing</option>
                    <option value="Business">Business</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Humanities">Humanities</option>
                  </select>
                </div>
                <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Duration</label>
                    <select 
                      value={newCourse.duration}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, duration: e.target.value }))}
                      className="form-input"
                    >
                      <option value="3 Years">3 Years</option>
                      <option value="4 Years">4 Years</option>
                      <option value="2 Years">2 Years</option>
                      <option value="1 Year">1 Year</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Intake Cap (Seats)</label>
                    <input 
                      type="number" 
                      value={newCourse.seats}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, seats: parseInt(e.target.value) || 0 }))}
                      className="form-input"
                      min="10"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
