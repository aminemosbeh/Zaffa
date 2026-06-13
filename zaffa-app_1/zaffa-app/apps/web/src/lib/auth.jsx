import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem('zaffa_token');
    if (t) api.me().then((r) => setUser(r.user)).catch(() => localStorage.removeItem('zaffa_token')).finally(() => setReady(true));
    else setReady(true);
  }, []);

  const finish = ({ token, user }) => { localStorage.setItem('zaffa_token', token); setUser(user); return user; };
  const login = async (b) => finish(await api.login(b));
  const register = async (b) => finish(await api.register(b));
  const logout = () => { localStorage.removeItem('zaffa_token'); setUser(null); };

  return <Ctx.Provider value={{ user, ready, login, register, logout }}>{children}</Ctx.Provider>;
}
