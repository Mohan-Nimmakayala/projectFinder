import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Code2, FolderKanban, LogOut, Menu, Plus, Search, ShieldCheck, X } from 'lucide-react';
import * as api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { cx, initials, statusLabel } from '../../utils';

function NavItem({ to, icon: Icon, label, end = false }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => cx('nav-item', isActive && 'active')}>
      <Icon size={17} />
      <span>{label}</span>
    </NavLink>
  );
}

export default function TopNav() {
  const { user, isAuthed, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = useCallback(async () => {
    if (!isAuthed) return;
    try {
      setNotifications(await api.listNotifications());
    } catch {
      setNotifications([]);
    }
  }, [isAuthed]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unread = notifications.filter((item) => !item.read).length;

  const logout = () => {
    signOut();
    setOpen(false);
    navigate('/');
  };

  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="Project Finder home">
        <span className="brand-mark"><Code2 size={19} /></span>
        <span>Project<span>Finder</span></span>
      </Link>

      <button className="icon-button mobile-only" onClick={() => setOpen((value) => !value)} aria-label="Open menu">
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <nav className={cx('nav-links', open && 'is-open')}>
        <NavItem to="/" icon={Search} label="Browse" end />
        {isAuthed && (
          <>
            {user?.role !== 'ADMIN' && (
              <>
                <NavItem to="/projects/new" icon={Plus} label="Post" />
                <NavItem to="/work" icon={FolderKanban} label="My Work" />
              </>
            )}
            {user?.role === 'ADMIN' && <NavItem to="/admin" icon={ShieldCheck} label="Admin" />}
          </>
        )}
      </nav>

      <div className="nav-actions">
        {isAuthed ? (
          <>
            <div className="notif-wrap">
              <button className="icon-button" onClick={() => setNotifOpen((value) => !value)} aria-label="Notifications">
                <Bell size={19} />
                {unread > 0 && <span className="count-dot">{unread > 9 ? '9+' : unread}</span>}
              </button>
              {notifOpen && (
                <div className="popover notifications">
                  <div className="popover-head">
                    <strong>Notifications</strong>
                    <button
                      className="ghost tiny"
                      onClick={async () => {
                        await api.markAllNotificationsRead();
                        await loadNotifications();
                      }}
                    >
                      Mark read
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="muted pad">Nothing new yet.</p>
                  ) : (
                    notifications.slice(0, 8).map((item) => (
                      <button
                        key={item.id}
                        className={cx('notification-row', !item.read && 'unread')}
                        onClick={async () => {
                          await api.markNotificationRead(item.id);
                          await loadNotifications();
                          setNotifOpen(false);
                          navigate('/work');
                        }}
                      >
                        <span>{item.message}</span>
                        <small>{statusLabel(item.type)}</small>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="profile-pill">
              <Link to="/profile" className="avatar">{initials(user?.name)}</Link>
              <div>
                <strong>{user?.name}</strong>
                <span>{user?.role === 'ADMIN' ? 'Admin' : user?.profileComplete ? 'Profile ready' : 'Setup needed'}</span>
              </div>
              <button className="icon-button" onClick={logout} aria-label="Log out"><LogOut size={18} /></button>
            </div>
          </>
        ) : (
          <div className="auth-links">
            <Link to="/login" className="ghost">Log in</Link>
            <Link to="/register" className="primary">Sign up</Link>
          </div>
        )}
      </div>
    </header>
  );
}
