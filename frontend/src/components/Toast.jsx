import { useState, useEffect, useCallback } from 'react';

let toastFn = null;

export function toast(message, type = 'success') {
  if (toastFn) toastFn(message, type);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastFn = (message, type) => {
      const id = Date.now();
      setToasts(prev => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 3500);
    };
    return () => { toastFn = null; };
  }, []);

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const colors = {
    success: 'bg-farm-800 border-farm-600 text-white',
    error: 'bg-red-700 border-red-500 text-white',
    info: 'bg-blue-700 border-blue-500 text-white',
    warning: 'bg-earth-700 border-earth-500 text-white',
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl text-sm font-medium
            backdrop-blur-sm min-w-[220px] max-w-xs ${colors[t.type]}
            animate-[slideIn_0.25s_ease-out]`}
          style={{ animation: 'slideIn 0.25s ease-out' }}
        >
          <span className="text-base flex-shrink-0">{icons[t.type]}</span>
          <span>{t.message}</span>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
