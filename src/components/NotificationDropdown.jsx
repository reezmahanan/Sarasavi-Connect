import React, { useState, useEffect } from 'react';
import { Bell, Check, ExternalLink, X } from 'lucide-react';
import { api } from '../services/api';

export default function NotificationDropdown({ onClose, onRefreshCount }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications(0, 10);
      setNotifications(data.content || []);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      if (onRefreshCount) onRefreshCount();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      if (onRefreshCount) onRefreshCount();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="notif-dropdown" onClick={(e) => e.stopPropagation()}>
      <div className="notif-header">
        <div className="notif-title">
          <Bell size={16} />
          <h4>Notifications</h4>
        </div>
        <div className="notif-actions">
          <button type="button" className="btn-text-sm" onClick={handleMarkAllRead}>
            Mark all read
          </button>
          <button type="button" className="btn-icon-xs" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="notif-list">
        {loading ? (
          <div className="notif-empty">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="notif-empty">No notifications right now</div>
        ) : (
          notifications.map(n => (
            <div 
              key={n.id} 
              className={`notif-item ${!n.read ? 'unread' : ''}`}
            >
              <div className="notif-item-content">
                <span className="notif-item-title">{n.title}</span>
                <p className="notif-item-msg">{n.message}</p>
                <span className="notif-item-time">{new Date(n.createdAt).toLocaleDateString()}</span>
              </div>
              {!n.read && (
                <button 
                  type="button" 
                  className="btn-mark-read"
                  onClick={(e) => handleMarkRead(n.id, e)}
                  title="Mark as read"
                >
                  <Check size={14} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
