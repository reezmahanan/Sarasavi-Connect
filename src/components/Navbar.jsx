import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  User as UserIcon, 
  LogOut, 
  Layers
} from 'lucide-react';
import { useAuth, DEMO_PERSONAS } from '../context/AuthContext';
import { api } from '../services/api';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar({ onOpenMigration }) {
  const { currentUser, role, logout, switchPersona } = useAuth();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = async () => {
    try {
      const res = await api.getUnreadNotificationCount();
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Ignored if unauthenticated
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchUnread();
      const interval = setInterval(fetchUnread, 15000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const getRoleBadge = (r) => {
    switch (r) {
      case 'STUDENT':
        return { label: 'Trainee Student', class: 'badge-role-student' };
      case 'COORDINATOR':
        return { label: 'Coordinator', class: 'badge-role-coordinator' };
      case 'COMPANY_SUPERVISOR':
        return { label: 'Supervisor', class: 'badge-role-supervisor' };
      case 'ADMIN':
        return { label: 'Administrator', class: 'badge-role-admin' };
      default:
        return { label: 'Guest', class: 'badge-role-guest' };
    }
  };

  const badge = getRoleBadge(role);

  return (
    <header className="top-navbar">
      {/* Demo Persona Quick Switcher */}
      <div className="persona-bar">
        <span className="persona-bar-label">
          <Layers size={15} /> Switch Persona:
        </span>
        <div className="persona-buttons">
          {DEMO_PERSONAS.map(p => (
            <button
              key={p.role}
              type="button"
              className={`persona-btn ${role === p.role ? 'active' : ''}`}
              onClick={() => switchPersona(p.email)}
              title={`${p.name} (${p.desc})`}
            >
              <span className="persona-dot"></span>
              {p.role === 'COMPANY_SUPERVISOR' ? 'Supervisor' : p.role.charAt(0) + p.role.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="navbar-actions">
        {/* Legacy LocalStorage Data Migration button if records detected */}
        {onOpenMigration && (
          <button 
            type="button" 
            className="btn-legacy-migration"
            onClick={onOpenMigration}
            title="Import or view legacy portal data"
          >
            Import Old Data
          </button>
        )}

        {/* Notifications Bell */}
        <div className="notif-wrapper">
          <button 
            type="button" 
            className="nav-icon-btn" 
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            title="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>

          {showNotifDropdown && (
            <NotificationDropdown 
              onClose={() => setShowNotifDropdown(false)}
              onRefreshCount={fetchUnread}
            />
          )}
        </div>

        {/* User Info & Role Badge */}
        <div className="user-profile-widget">
          <div className="user-avatar-circle">
            <UserIcon size={18} />
          </div>
          <div className="user-info-text">
            <span className="user-name">{currentUser?.fullName || 'User'}</span>
            <span className={`role-badge ${badge.class}`}>{badge.label}</span>
          </div>
          <button 
            type="button" 
            onClick={logout} 
            className="nav-icon-btn btn-logout" 
            title="Sign Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
