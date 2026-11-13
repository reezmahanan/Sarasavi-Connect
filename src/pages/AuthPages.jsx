import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  ShieldCheck,
  Building2,
  Award,
  GraduationCap,
  Briefcase,
  BookOpen,
  Users
} from 'lucide-react';
import { useAuth, DEMO_PERSONAS } from '../context/AuthContext';

// Shared Left-Side Brand Showcase Panel
function AuthBannerSide() {
  return (
    <div className="auth-banner-side">
      <div className="auth-banner-content">
        <div className="auth-banner-logo">
          <div className="banner-logo-icon">
            <GraduationCap size={28} color="#ffffff" />
          </div>
          <div>
            <h2>Sarasavi Connect</h2>
            <span>Sri Lanka Industrial Training Portal</span>
          </div>
        </div>

        <div className="auth-banner-badge">
          <ShieldCheck size={14} />
          <span>Curriculum Aligned • University of Moratuwa & Sri Lankan Higher Education</span>
        </div>

        <div className="auth-banner-headline">
          <h1>Next-Generation AI-Assisted Internship Platform</h1>
          <p>
            Bridging undergraduate academic cohorts, faculty training coordinators, 
            and accredited industry supervisors into a unified, transparent industrial placement lifecycle.
          </p>
        </div>

        <div className="auth-banner-features">
          <div className="banner-feature-item">
            <div className="feature-item-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <strong>AI CV Match & Readiness Analysis</strong>
              <p>Deterministic skill verification with privacy-preserving PII redaction and guided preparation tasks.</p>
            </div>
          </div>

          <div className="banner-feature-item">
            <div className="feature-item-icon">
              <BookOpen size={18} />
            </div>
            <div>
              <strong>Structured Weekly Training Diaries</strong>
              <p>Factual diary generation, supervisor feedback cycles, and locked approved milestone records.</p>
            </div>
          </div>

          <div className="banner-feature-item">
            <div className="feature-item-icon">
              <Building2 size={18} />
            </div>
            <div>
              <strong>Accredited Employer Network</strong>
              <p>Direct placement pipeline across verified Sri Lankan software, cloud, and engineering organizations.</p>
            </div>
          </div>
        </div>

        <div className="auth-banner-footer">
          <div className="banner-stat">
            <strong>24+ Weeks</strong>
            <span>Training Scope</span>
          </div>
          <div className="banner-stat-divider"></div>
          <div className="banner-stat">
            <strong>100% Verified</strong>
            <span>Partner Registry</span>
          </div>
          <div className="banner-stat-divider"></div>
          <div className="banner-stat">
            <strong>Official PDF</strong>
            <span>Completion Audits</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LoginPage({ onSwitchToRegister }) {
  const { login, switchPersona, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await login(email, password);
    } catch (err) {
      setLocalError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="auth-split-layout">
      {/* Left Column: Visual Brand Showcase */}
      <AuthBannerSide />

      {/* Right Column: Centered Login Form */}
      <div className="auth-form-side">
        <div className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-header">
              <div className="auth-title-badge">
                <GraduationCap size={20} />
              </div>
              <h2>Sign In to Portal</h2>
              <p>Access your training placement dashboard and logbooks</p>
            </div>

            {/* Demo Fast-Login Strip */}
            <div className="demo-accounts-box">
              <span className="demo-box-title">⚡ Instant Demonstration Access (1-Click Login):</span>
              <div className="demo-btn-grid">
                {DEMO_PERSONAS.map(p => (
                  <button 
                    key={p.role}
                    type="button"
                    className="demo-quick-btn"
                    onClick={() => switchPersona(p.email)}
                    title={`Sign in as ${p.name}`}
                  >
                    <span className="demo-role-name">
                      {p.role === 'COMPANY_SUPERVISOR' ? 'Supervisor' : p.role}
                    </span>
                    <small className="demo-person-name">{p.name.split(' ')[0]}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="auth-divider">
              <span>OR SIGN IN WITH CREDENTIALS</span>
            </div>

            {(localError || error) && (
              <div className="alert-banner alert-error">
                <AlertCircle size={16} />
                <span>{localError || error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={16} />
                  <input 
                    type="email" 
                    required
                    className="form-input" 
                    placeholder="student@sarasavi.lk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input 
                    type="password" 
                    required
                    className="form-input" 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block btn-lg"
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Sign In to Portal'}
              </button>
            </form>

            <div className="auth-footer-link">
              <span>Higher education student without an account? </span>
              <button type="button" className="btn-text-link" onClick={onSwitchToRegister}>
                Register Here
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage({ onSwitchToLogin }) {
  const { register, loading, error } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    studentId: '',
    phone: '',
    nic: '',
    institute: 'University of Moratuwa',
    program: 'BSc (Hons) in Software Engineering',
    studyYear: 'Year 3 - Semester 1',
    district: 'Colombo',
    province: 'Western'
  });
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await register(formData);
    } catch (err) {
      setLocalError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-split-layout">
      {/* Left Column: Visual Brand Showcase */}
      <AuthBannerSide />

      {/* Right Column: Centered Register Form */}
      <div className="auth-form-side">
        <div className="auth-card-wrap auth-card-wrap-wide">
          <div className="auth-card">
            <div className="auth-header">
              <div className="auth-title-badge">
                <User size={20} />
              </div>
              <h2>Student Registration</h2>
              <p>Create your student account to apply for verified industrial placements</p>
            </div>

            <div className="notice-banner-gold">
              <ShieldCheck size={16} />
              <p>
                Public registration creates verified <strong>STUDENT</strong> accounts only. 
                Coordinator and supervisor credentials are administrator-provisioned.
              </p>
            </div>

            {(localError || error) && (
              <div className="alert-banner alert-error">
                <AlertCircle size={16} />
                <span>{localError || error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input 
                    type="text" 
                    required
                    className="form-input" 
                    placeholder="e.g. Kasun Perera"
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input 
                    type="email" 
                    required
                    className="form-input" 
                    placeholder="e.g. student@sarasavi.lk"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password * (Min 6 chars)</label>
                  <input 
                    type="password" 
                    required
                    className="form-input" 
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Student ID (Optional - auto-generated if blank)</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="SAR-2026-XXXX"
                    value={formData.studentId}
                    onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Degree Program</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.program}
                    onChange={(e) => setFormData({...formData, program: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Home District</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.district}
                    onChange={(e) => setFormData({...formData, district: e.target.value})}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block btn-lg mt-3"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Complete Student Registration'}
              </button>
            </form>

            <div className="auth-footer-link">
              <span>Already registered with Sarasavi Connect? </span>
              <button type="button" className="btn-text-link" onClick={onSwitchToLogin}>
                Sign In Here
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
