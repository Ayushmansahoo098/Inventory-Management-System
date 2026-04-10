import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import StatusPill from './StatusPill.jsx';
import { initials } from '../utils/format.js';

export default function Topbar({ title, onMenuToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button type="button" className="icon-btn topbar__menu" onClick={onMenuToggle}>
          ☰
        </button>
        <div>
          <span className="topbar__eyebrow">Workspace</span>
          <h2>{title}</h2>
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__user">
          <div className="topbar__avatar">{initials(user?.name)}</div>
          <div>
            <strong>{user?.name}</strong>
            <StatusPill value={user?.role} />
          </div>
        </div>
        <button type="button" className="btn btn--ghost" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

