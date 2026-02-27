import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

type Toast = { id: string; type: 'success' | 'error' | 'info'; message: string }
type ToastContextValue = {
  toasts: Toast[]
  addToast: (t: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}
const ToastCtx = createContext<ToastContextValue>(null!)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev, { ...t, id }])
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000)
  }, [])

  const removeToast = useCallback((id: string) =>
    setToasts(prev => prev.filter(x => x.id !== id)), [])

  return (
    <ToastCtx.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      {/* Toast render portal */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9999 }}>
        {toasts.map(toast => (
          <div key={toast.id}
            style={{
              padding: '0.75rem 1.25rem', borderRadius: 8, fontWeight: 600, fontSize: '0.88rem',
              background: toast.type === 'success' ? '#10b981' : toast.type === 'error' ? '#f43f5e' : '#6366f1',
              color: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,.4)', cursor: 'pointer',
            }}
            onClick={() => removeToast(toast.id)}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() { return useContext(ToastCtx) }