import { createContext, useContext, useState, useCallback } from 'react';
import { FiCheckCircle, FiXCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

const icons = {
  success: <FiCheckCircle className="text-green-500 shrink-0" size={20} />,
  error: <FiXCircle className="text-red-500 shrink-0" size={20} />,
  warning: <FiAlertCircle className="text-yellow-500 shrink-0" size={20} />,
  info: <FiInfo className="text-blue-500 shrink-0" size={20} />,
};

const bgColors = {
  success: 'border-l-green-500',
  error: 'border-l-red-500',
  warning: 'border-l-yellow-500',
  info: 'border-l-blue-500',
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error'),
    warning: (msg) => addToast(msg, 'warning'),
    info: (msg) => addToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`bg-white rounded-lg shadow-lg border border-secondary-200 border-l-4 ${bgColors[t.type]} p-4 flex items-start gap-3 animate-slide-in`}
          >
            {icons[t.type]}
            <p className="text-sm text-secondary-800 flex-1">{t.message}</p>
            <button onClick={() => removeToast(t.id)} className="text-secondary-400 hover:text-secondary-600">
              <FiX size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
