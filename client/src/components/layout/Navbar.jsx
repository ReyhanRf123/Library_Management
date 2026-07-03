import { useState } from 'react';
import { FiMenu, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useNavigate, useLocation } from 'react-router-dom';

const pageTitles = {
  '/': 'Dashboard',
  '/books': 'Books',
  '/members': 'Members',
  '/borrow': 'Borrow',
  '/return': 'Return',
  '/reports': 'Reports',
};

export default function Navbar({ onMenuClick }) {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [confirming, setConfirming] = useState(false);

  const handleLogout = () => {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    logout();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const title = pageTitles[location.pathname] || 'Library System';
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <header className="h-16 bg-white border-b border-secondary-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-secondary-500 hover:text-secondary-800 p-1"
        >
          <FiMenu size={22} />
        </button>
        <div>
          <h2 className="text-lg font-display font-semibold text-secondary-800 leading-tight">{title}</h2>
          <p className="hidden sm:block text-[11px] text-secondary-400 font-mono uppercase tracking-wide">{today}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors
            ${confirming
              ? 'bg-red-600 text-white'
              : 'text-secondary-600 hover:bg-secondary-100'
            }`}
        >
          <FiLogOut size={16} />
          <span className="hidden sm:inline">{confirming ? 'Click again to confirm' : 'Logout'}</span>
        </button>
      </div>
    </header>
  );
}