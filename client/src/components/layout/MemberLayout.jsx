import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { FiBook, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function MemberLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-secondary-50">
      <header className="bg-secondary-900 px-4 lg:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gold-600 rounded-lg flex items-center justify-center">
            <FiBook size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-display font-semibold text-sm leading-tight">Faculty Library</h1>
            <p className="text-secondary-400 text-[10px] font-mono uppercase tracking-widest">Member Portal</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink
            to="/member"
            end
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-secondary-400 hover:text-white'}`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/member/books"
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-secondary-400 hover:text-white'}`
            }
          >
            Browse Books
          </NavLink>
        </nav>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-white text-sm font-medium">{user?.name}</p>
            <p className="text-secondary-400 text-xs font-mono">{user?.studentId}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gold-600 flex items-center justify-center text-white text-sm font-semibold font-mono">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <button
            onClick={handleLogout}
            className="text-secondary-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <FiLogOut size={18} />
          </button>
        </div>
      </header>

      {/* Mobile nav */}
      <nav className="md:hidden flex items-center gap-1 bg-secondary-900 px-4 pb-3">
        <NavLink
          to="/member"
          end
          className={({ isActive }) =>
            `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-secondary-400'}`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/member/books"
          className={({ isActive }) =>
            `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-secondary-400'}`
          }
        >
          Browse Books
        </NavLink>
      </nav>

      <main className="p-4 lg:p-6 max-w-5xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
}