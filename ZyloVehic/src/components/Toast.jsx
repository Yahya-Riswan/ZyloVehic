import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const ToastContext = createContext();

// 1. Context Provider
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  // Helper to remove toast
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  // Main add function
  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  // Public API similar to react-toastify
  const toast = {
    success: (msg, duration) => addToast(msg, 'success', duration),
    error: (msg, duration) => addToast(msg, 'error', duration),
    info: (msg, duration) => addToast(msg, 'info', duration),
    warning: (msg, duration) => addToast(msg, 'warning', duration),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      
      {/* 2. The Toast Container (Fixed Overlay) */}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} {...t} onClose={() => removeToast(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

// 3. Custom Hook to use it
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

// 4. The UI Component for a Single Toast
const ToastItem = ({ type, message, onClose }) => {
  const styles = {
    success: { icon: CheckCircle, color: 'text-teal-600', border: 'border-teal-500', bg: 'bg-white' },
    error:   { icon: AlertCircle, color: 'text-red-500',  border: 'border-red-500',  bg: 'bg-white' },
    info:    { icon: Info,        color: 'text-blue-500', border: 'border-blue-500', bg: 'bg-white' },
    warning: { icon: AlertTriangle, color: 'text-amber-500', border: 'border-amber-500', bg: 'bg-white' },
  };

  const style = styles[type] || styles.info;
  const Icon = style.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg shadow-2xl border-l-4 ${style.border} ${style.bg} backdrop-blur-sm`}
    >
      <div className={`mt-0.5 ${style.color}`}>
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-700 leading-tight">
          {message}
        </p>
      </div>
      <button 
        onClick={onClose} 
        className="text-slate-400 hover:text-slate-600 transition-colors"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};