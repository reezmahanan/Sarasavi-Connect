import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import RegistrationForm from './components/RegistrationForm';
import StudentDirectory from './components/StudentDirectory';
import { StudentDetailModal, StudentEditModal } from './components/StudentModal';
import CoursesPanel from './components/CoursesPanel';
import PaymentsPanel from './components/PaymentsPanel';
import ReportsPanel from './components/ReportsPanel';
import SettingsPanel from './components/SettingsPanel';

// Pre-populated Sri Lankan Demo Students
const INITIAL_STUDENTS = [
  {
    id: "SAR-2026-0001",
    name: "Nimal Silva",
    email: "nimal.silva@gmail.com",
    phone: "0771234567",
    dob: "2003-05-14",
    gender: "Male",
    nic: "200313501234",
    province: "Western",
    district: "Colombo",
    course: "BSc (Hons) in Software Engineering",
    semester: "Year 1 - Semester 1",
    alStream: "Physical Science (Maths)",
    alIndex: "1234567",
    zScore: "1.9542",
    status: "Active",
    avatar: ""
  },
  {
    id: "SAR-2026-0002",
    name: "Sanduni Perera",
    email: "sanduni.p@yahoo.com",
    phone: "0719876543",
    dob: "2004-09-22",
    gender: "Female",
    nic: "200458904321",
    province: "Central",
    district: "Kandy",
    course: "BSc (Hons) in Data Science",
    semester: "Year 1 - Semester 1",
    alStream: "Biological Science (Biology)",
    alIndex: "7654321",
    zScore: "2.1023",
    status: "Active",
    avatar: ""
  },
  {
    id: "SAR-2026-0003",
    name: "Arshad Rahuman",
    email: "arshad.rah@gmail.com",
    phone: "0764532109",
    dob: "2002-11-05",
    gender: "Male",
    nic: "200231209876",
    province: "Southern",
    district: "Galle",
    course: "BM (Hons) in Business Management",
    semester: "Year 2 - Semester 1",
    alStream: "Commerce",
    alIndex: "8472910",
    zScore: "1.6541",
    status: "Pending",
    avatar: ""
  },
  {
    id: "SAR-2026-0004",
    name: "Thilan Wijesinghe",
    email: "thilan.w@outlook.com",
    phone: "0751122334",
    dob: "2003-01-30",
    gender: "Male",
    nic: "200303004455",
    province: "North Western",
    district: "Kurunegala",
    course: "BSc (Hons) in Information Technology",
    semester: "Year 1 - Semester 2",
    alStream: "Technology",
    alIndex: "4920193",
    zScore: "1.8210",
    status: "Inactive",
    avatar: ""
  }
];

export default function App() {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem('sarasavi_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [portalName, setPortalName] = useState(() => {
    return localStorage.getItem('sarasavi_portal_name') || 'Sarasavi Connect';
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('sarasavi_theme') || 'light';
  });

  // Modals state
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('sarasavi_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('sarasavi_portal_name', portalName);
  }, [portalName]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sarasavi_theme', theme);
  }, [theme]);

  const resetDatabase = () => {
    localStorage.removeItem('sarasavi_students');
    localStorage.removeItem('sarasavi_payments');
    localStorage.removeItem('sarasavi_courses');
    localStorage.removeItem('sarasavi_portal_name');
    window.location.reload();
  };

  // CRUD handlers
  const addStudent = (studentData) => {
    // Generate Sri Lankan format Student ID: SAR-YYYY-XXXX
    const currentYear = new Date().getFullYear();
    
    // Find highest index suffix to prevent duplicate ID issues
    let nextNum = 1;
    if (students.length > 0) {
      const ids = students.map(s => {
        const parts = s.id.split('-');
        return parts.length === 3 ? parseInt(parts[2], 10) : 0;
      });
      nextNum = Math.max(...ids) + 1;
    }

    const generatedId = `SAR-${currentYear}-${String(nextNum).padStart(4, '0')}`;
    
    const newStudent = {
      id: generatedId,
      ...studentData
    };

    setStudents(prev => [...prev, newStudent]);
  };

  const deleteStudent = (id) => {
    setStudents(prev => prev.filter(student => student.id !== id));
  };

  const updateStudent = (updatedStudent) => {
    setStudents(prev => prev.map(student => 
      student.id === updatedStudent.id ? updatedStudent : student
    ));
  };

  // Date formatted nicely for header
  const getFormattedDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        theme={theme} 
        setTheme={setTheme}
        portalName={portalName}
      />

      {/* Main View Area */}
      <main className="main-content">
        {/* Dynamic header Banner */}
        <header className="page-header">
          <div className="header-title">
            <h1>
              {activeTab === 'dashboard' && "Dashboard Overview"}
              {activeTab === 'registration' && "Student Registration"}
              {activeTab === 'courses' && "Academic Programs"}
              {activeTab === 'students' && "Student Directory"}
              {activeTab === 'payments' && "Fees & Payments"}
              {activeTab === 'reports' && "Intake & Financial Reports"}
              {activeTab === 'settings' && "System Configuration"}
            </h1>
            <p>
              {activeTab === 'dashboard' && "High-level summary of portal activity, programs, and enrolees."}
              {activeTab === 'registration' && "Enroll a new student. Ensure all credentials align with Ministry of Higher Education."}
              {activeTab === 'courses' && "Manage and inspect available academic degree tracks."}
              {activeTab === 'students' && "View, filter, edit, and manage registered student profiles."}
              {activeTab === 'payments' && "Review transaction records and log fee settlements."}
              {activeTab === 'reports' && "Export official system lists and financial statements."}
              {activeTab === 'settings' && "Change portal branding name or reset local databases."}
            </p>
          </div>
          <div className="header-meta">
            <div className="header-date">
              <span>{getFormattedDate()}</span>
            </div>
          </div>
        </header>

        {/* Tab switcher renderer */}
        {activeTab === 'dashboard' && (
          <DashboardOverview 
            students={students} 
            setActiveTab={setActiveTab}
            setSelectedStudent={setSelectedStudent}
          />
        )}

        {activeTab === 'registration' && (
          <RegistrationForm 
            addStudent={addStudent} 
          />
        )}

        {activeTab === 'courses' && (
          <CoursesPanel 
            students={students}
          />
        )}

        {activeTab === 'students' && (
          <StudentDirectory 
            students={students} 
            deleteStudent={deleteStudent}
            setEditingStudent={setEditingStudent}
            setSelectedStudent={setSelectedStudent}
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsPanel 
            students={students}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsPanel 
            students={students}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel 
            portalName={portalName}
            setPortalName={setPortalName}
            resetDatabase={resetDatabase}
          />
        )}
      </main>

      {/* Overlay Modals */}
      {selectedStudent && (
        <StudentDetailModal 
          student={selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
        />
      )}

      {editingStudent && (
        <StudentEditModal 
          student={editingStudent} 
          onClose={() => setEditingStudent(null)} 
          updateStudent={updateStudent}
        />
      )}
    </div>
  );
}
