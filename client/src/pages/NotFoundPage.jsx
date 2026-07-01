import { Link } from 'react-router-dom';
import { FiHome, FiBook } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-secondary-50 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Icon */}
        <div className="mx-auto w-20 h-20 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
          <FiBook size={40} className="text-primary-600" />
        </div>

        {/* 404 text */}
        <h1 className="text-7xl font-bold text-secondary-200 leading-none mb-2">404</h1>
        <h2 className="text-2xl font-bold text-secondary-800 mb-3">Page Not Found</h2>
        <p className="text-secondary-500 text-sm mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
          Let's get you back to the library.
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link to="/" className="btn-primary">
            <FiHome size={16} /> Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
