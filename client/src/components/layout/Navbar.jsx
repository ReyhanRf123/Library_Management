import { FiMenu, FiLogOut } from 'react-icons/fi';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ onMenuClick }) {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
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

  return (
    <header className="h-16 bg-white border-b border-secondary-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-secondary-500 hover:text-secondary-800 p-1"
      >
        <FiMenu size={22} />
      </button>
      <div className="flex-1" />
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
    </header>
  );
}