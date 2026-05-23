import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { adminApi } from '../api/client';

export default function AdminLayout() {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await adminApi.post('/api/v1/admin/logout');
    } catch {}
    localStorage.removeItem('admin_token');
    navigate('/login');
  }

  const login = (() => {
    try {
      const token = localStorage.getItem('admin_token');
      if (!token) return 'admin';
      return JSON.parse(atob(token.split('.')[1])).login;
    } catch { return 'admin'; }
  })();

  return (
    <div style={s.root}>
      <aside style={s.sidebar}>
        <div style={s.logo}>ЛюксЛамп</div>
        <div style={s.logoSub}>Панель управления</div>
        <nav style={s.nav}>
          <NavLink to="/admin/products" style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}>
            📦 Товары
          </NavLink>
          <NavLink to="/admin/orders" style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}>
            📋 Заказы
          </NavLink>
        </nav>
        <div style={s.bottom}>
          <div style={s.adminName}>👤 {login}</div>
          <button style={s.logoutBtn} onClick={handleLogout}>Выйти</button>
        </div>
      </aside>
      <main style={s.main}>
        <Outlet />
      </main>
    </div>
  );
}

const s = {
  root: { display: 'flex', minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  sidebar: { width: 220, background: '#1a1a2e', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0 },
  logo: { color: '#f0c040', fontWeight: 700, fontSize: 20, padding: '0 20px', marginBottom: 4 },
  logoSub: { color: '#888', fontSize: 12, padding: '0 20px', marginBottom: 32 },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  link: { color: '#ccc', textDecoration: 'none', padding: '10px 20px', fontSize: 14, borderLeft: '3px solid transparent' },
  linkActive: { color: '#f0c040', background: 'rgba(240,192,64,0.1)', borderLeft: '3px solid #f0c040' },
  bottom: { padding: '16px 20px', borderTop: '1px solid #333' },
  adminName: { color: '#888', fontSize: 13, marginBottom: 10 },
  logoutBtn: { background: 'none', border: '1px solid #555', color: '#ccc', padding: '6px 12px', borderRadius: 4, cursor: 'pointer', fontSize: 13, width: '100%' },
  main: { flex: 1, background: '#f5f5f5', padding: 32, overflow: 'auto' },
};
