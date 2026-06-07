import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TrendingUp, Edit3, ClipboardList } from 'lucide-react';
import logoImg from '../assets/logo.png';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  // Check if current path belongs to the Test Creation flow
  const isTestCreationActive = 
    path.startsWith('/create-test') || 
    path.startsWith('/add-questions') || 
    path.startsWith('/preview-publish');

  const menuItems = [
    {
      name: 'Dashboard',
      icon: <TrendingUp size={18} />,
      active: path === '/dashboard' || path === '/',
      onClick: () => navigate('/dashboard')
    },
    {
      name: 'Test Creation',
      icon: <Edit3 size={18} />,
      active: isTestCreationActive,
      onClick: () => navigate('/create-test')
    },
    {
      name: 'Test Tracking',
      icon: <ClipboardList size={18} />,
      active: path === '/test-tracking',
      onClick: () => navigate('/test-tracking')
    }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-text">
          <img src={logoImg} alt="Preproute Logo" style={{ height: '36px', objectFit: 'contain' }} />
        </div>
      </div>
      <nav className="sidebar-menu">
        {menuItems.map((item, index) => (
          <button
            key={index}
            className={`sidebar-item ${item.active ? 'active' : ''}`}
            onClick={item.onClick}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
