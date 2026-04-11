import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../config/navigation.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Sidebar({ open = true, onClose }) {
  const { user } = useAuth();

  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
      <div className="sidebar__brand">
        <div className="sidebar__logo"><img src="/logo.png" alt="IM" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /></div>
        <div>
          <strong>Inventory Management</strong>
          <span>Control everything in one place</span>
        </div>
        <button type="button" className="icon-btn sidebar__close" onClick={onClose}>
          ×
        </button>
      </div>

      <nav className="sidebar__nav">
        {NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(user?.role)).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            onClick={onClose}
          >
            <span className="sidebar__icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

