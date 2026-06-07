import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTestCreation } from '../context/TestCreationContext';
import './Header.css';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { currentTest } = useTestCreation();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const path = location.pathname;

  // Generate Breadcrumbs dynamically
  const renderBreadcrumbs = () => {
    if (path === '/dashboard') {
      return (
        <div className="breadcrumbs">
          <span className="breadcrumb-item active">Dashboard</span>
        </div>
      );
    }

    if (path === '/test-tracking') {
      return (
        <div className="breadcrumbs">
          <span className="breadcrumb-item active">Test Tracking</span>
        </div>
      );
    }

    if (path.startsWith('/create-test') || path.startsWith('/add-questions') || path.startsWith('/preview-publish')) {
      let stepName = 'Chapter Wise';
      if (currentTest) {
        if (currentTest.type === 'pyq') stepName = 'PYQ';
        if (currentTest.type === 'mock') stepName = 'Mock Test';
      }

      const subStep = path.startsWith('/add-questions')
        ? 'Add Questions'
        : path.startsWith('/preview-publish')
          ? 'Preview & Publish'
          : stepName;

      return (
        <div className="breadcrumbs">
          <span className="breadcrumb-item">Test Creation</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-item">Create Test</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-item active">{subStep}</span>
        </div>
      );
    }

    return (
      <div className="breadcrumbs">
        <span className="breadcrumb-item active">Preproute</span>
      </div>
    );
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Profile Fallback values if not authenticated
  const displayName = user?.name || 'Alex Wando';
  const displayRole = user?.role || 'Admin';
  const displayAvatar = user?.avatar || '/avatar.png';

  return (
    <header className="header">
      <div className="header-left">{renderBreadcrumbs()}</div>
      <div className="header-right">
        {/* Notification Bell */}
        <button className="notification-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Profile Dropdown */}
        <div className="profile-dropdown" onClick={() => setDropdownOpen(!dropdownOpen)}>
          <img src={displayAvatar} alt="Profile" className="profile-avatar" />
          <div className="profile-info">
            <span className="profile-name">{displayName}</span>
            <span className="profile-role">{displayRole}</span>
          </div>
          <span className="profile-chevron">
            <ChevronDown size={16} />
          </span>

          {dropdownOpen && (
            <div className="dropdown-menu">
              <button className="dropdown-item">
                <User size={14} /> Profile
              </button>
              <button className="dropdown-item" onClick={handleLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
