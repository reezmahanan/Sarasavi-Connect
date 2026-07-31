import React, { useState } from 'react';
import { Search, Grid, List, Eye, Trash2, Edit3, Filter, MapPin, Award, Phone } from 'lucide-react';

const COURSES = [
  "BSc (Hons) in Software Engineering",
  "BSc (Hons) in Information Technology",
  "BSc (Hons) in Data Science",
  "BSc (Hons) in Cyber Security",
  "BSc (Hons) in Interactive Media",
  "BM (Hons) in Business Management",
  "BEng (Hons) in Electronic & Telecommunication Engineering"
];

export default function StudentDirectory({ students, deleteStudent, setEditingStudent, setSelectedStudent }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewType, setViewType] = useState('grid'); // 'grid' or 'table'

  // Filtering Logic
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.nic.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse = courseFilter ? student.course === courseFilter : true;
    const matchesStatus = statusFilter ? student.status === statusFilter : true;

    return matchesSearch && matchesCourse && matchesStatus;
  });

  return (
    <div className="form-panel">
      {/* Directory controls */}
      <div className="directory-controls">
        <div className="search-filter-row">
          {/* Search bar */}
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text"
              placeholder="Search by Name, Email, Student ID or NIC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input search-bar"
            />
          </div>

          {/* Program filter */}
          <select 
            className="form-input filter-select"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="">All Programs</option>
            {COURSES.map(course => (
              <option key={course} value={course}>{course}</option>
            ))}
          </select>

          {/* Status filter */}
          <select 
            className="form-input filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* View switcher and results count */}
        <div className="view-toggler-container">
          <span className="results-count">
            Found {filteredStudents.length} of {students.length} students
          </span>
          
          <div className="view-toggle-btns">
            <button 
              className={`view-btn ${viewType === 'grid' ? 'active' : ''}`}
              onClick={() => setViewType('grid')}
              title="Grid View"
            >
              <Grid size={18} />
            </button>
            <button 
              className={`view-btn ${viewType === 'table' ? 'active' : ''}`}
              onClick={() => setViewType('table')}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Directory results */}
      {filteredStudents.length > 0 ? (
        viewType === 'grid' ? (
          // GRID VIEW (Cards)
          <div className="student-grid">
            {filteredStudents.map(student => (
              <div className="student-card" key={student.id}>
                <div className="student-card-profile">
                  {student.avatar ? (
                    <img src={student.avatar} alt={student.name} className="student-card-avatar" />
                  ) : (
                    <div className="student-card-placeholder">
                      {student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="student-card-info">
                    <h3>{student.name}</h3>
                    <span className="student-card-id">{student.id}</span>
                  </div>
                </div>

                <div className="student-card-details">
                  <div className="student-card-detail-item">
                    <span className="detail-item-label">Degree Course</span>
                    <span className="detail-item-value" style={{ maxWidth: '160px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={student.course}>
                      {student.course}
                    </span>
                  </div>
                  <div className="student-card-detail-item">
                    <span className="detail-item-label">District</span>
                    <span className="detail-item-value">{student.district} ({student.province})</span>
                  </div>
                  <div className="student-card-detail-item">
                    <span className="detail-item-label">Z-Score</span>
                    <span className="detail-item-value">{student.zScore}</span>
                  </div>
                  <div className="student-card-detail-item">
                    <span className="detail-item-label">Status</span>
                    <span className={`recent-student-tag ${
                      student.status === 'Active' ? 'badge-active' : 
                      student.status === 'Pending' ? 'badge-pending' : 'badge-inactive'
                    }`}>
                      {student.status}
                    </span>
                  </div>
                </div>

                <div className="student-card-actions">
                  <button 
                    onClick={() => setSelectedStudent(student)} 
                    className="btn btn-secondary"
                    style={{ padding: '8px 12px', fontSize: '12px' }}
                    title="View Profile"
                  >
                    <Eye size={14} />
                    View
                  </button>
                  <button 
                    onClick={() => setEditingStudent(student)} 
                    className="btn btn-secondary"
                    style={{ padding: '8px 12px', fontSize: '12px' }}
                    title="Edit Student"
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                  <button 
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete ${student.name}'s registration?`)) {
                        deleteStudent(student.id);
                      }
                    }} 
                    className="btn btn-secondary"
                    style={{ padding: '8px 12px', fontSize: '12px', color: 'var(--error)' }}
                    title="Delete Student"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // TABLE VIEW (List)
          <div className="table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Program / Course</th>
                  <th>District</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => (
                  <tr key={student.id}>
                    <td>
                      <div className="table-student-cell">
                        {student.avatar ? (
                          <img src={student.avatar} alt={student.name} className="student-avatar-small" />
                        ) : (
                          <div className="avatar-placeholder-small" style={{ width: '36px', height: '36px', fontSize: '12px' }}>
                            {student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="table-student-name">{student.name}</div>
                          <div className="table-student-email">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontWeight: '700', color: 'var(--accent)' }}>
                      {student.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{student.course}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{student.semester}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{student.district}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{student.province} Province</div>
                    </td>
                    <td>
                      <span className={`recent-student-tag ${
                        student.status === 'Active' ? 'badge-active' : 
                        student.status === 'Pending' ? 'badge-pending' : 'badge-inactive'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button 
                          onClick={() => setSelectedStudent(student)} 
                          className="icon-btn" 
                          title="View Profile"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => setEditingStudent(student)} 
                          className="icon-btn" 
                          title="Edit Details"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete ${student.name}'s registration?`)) {
                              deleteStudent(student.id);
                            }
                          }} 
                          className="icon-btn danger" 
                          title="Delete Registration"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        // EMPTY STATE
        <div className="empty-state">
          <div className="empty-icon-wrapper">
            <Search size={36} />
          </div>
          <div className="empty-state-info">
            <h4 className="empty-state-title">No Students Found</h4>
            <p className="empty-state-desc">
              We couldn't find any student matches for your query. Try resetting your search terms or course filters.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
