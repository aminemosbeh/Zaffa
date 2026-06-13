import { createContext, useContext, useState, useCallback } from 'react';
const Ctx = createContext(null);
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const toast = useCallback((msg, ms = 3400) => {
    const id = Math.random().toString(36).slice(2);
    setList((l) => [...l, { id, msg }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), ms);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="toasts">{list.map((t) => <div key={t.id} className="toast"><span className="ti">✦</span>{t.msg}</div>)}</div>
    </Ctx.Provider>
  );
}
