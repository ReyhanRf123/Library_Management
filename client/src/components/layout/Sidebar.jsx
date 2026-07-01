import { NavLink } from 'react-router-dom';
import {
  FiGrid, FiBook, FiUsers, FiArrowRight, FiArrowLeft, FiBarChart2, FiX
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: <FiGrid size={18} />, exact: true },
  { to: '/books', label: 'Books', icon: <FiBook size={18} /> },
  { to: '/members', label: 'Members', icon: <FiUsers size={18} /> },
  { to: '/borrow', label: 'Borrow', icon: <FiArrowRight size={18} /> },
  { to: '/return', label: 'Return', icon: <FiArrowLeft size={18} /> },
  { to: '/reports', label: 'Reports', icon: <FiBarChart2 size={18} /> },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-secondary-800 z-30 transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-secondary-700">
          <div>
            <h1 className="text-white font-bold text-base leading-tight">Faculty Library</h1>
            <p className="text-secondary-400 text-xs mt-0.5">Science & Technology</p>
          </div>
          <button onClick={onClose} className="lg:hidden text-secondary-400 hover:text-white">
            <FiX size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="px-3 py-4 flex flex-col gap-1">
          {navItems.map(({ to, label, icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150
                ${isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-secondary-300 hover:bg-secondary-700 hover:text-white'
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info at bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-4 border-t border-secondary-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-secondary-400 text-xs capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
