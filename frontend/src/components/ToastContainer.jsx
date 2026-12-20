import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, removeToast, theme }) {
  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-[#0F766E] dark:text-[#0EA5E9] shrink-0" />;
    }
  };

  const getBorderColor = (type) => {
    switch (type) {
      case 'success':
        return 'border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#161B22] text-emerald-950 dark:text-emerald-200';
      case 'error':
        return 'border-rose-200 dark:border-rose-800/60 bg-white dark:bg-[#161B22] text-rose-950 dark:text-rose-200';
      case 'warning':
        return 'border-amber-200 dark:border-amber-800/60 bg-white dark:bg-[#161B22] text-amber-950 dark:text-amber-200';
      default:
        return 'border-[#E2E6EC] dark:border-[#262E3A] bg-white dark:bg-[#161B22] text-[#111827] dark:text-[#F0F4F8]';
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-50 flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg ${getBorderColor(
              toast.type
            )}`}
          >
            {getIcon(toast.type)}
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-[#111827] dark:text-[#F0F4F8] tracking-tight">
                {toast.title}
              </h4>
              {toast.message && (
                <p className="text-[11px] text-[#525C6B] dark:text-[#8B949E] mt-0.5 leading-relaxed break-words">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#8B949E] hover:text-[#111827] dark:hover:text-[#F0F4F8] transition-colors p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
