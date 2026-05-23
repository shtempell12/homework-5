import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../api/client';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.post('/api/v1/admin/login', form);
      localStorage.setItem('admin_token', res.data.data.token);
      navigate('/admin/products');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка сервера');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>ЛюксЛамп</div>
        <h1 style={s.title}>Вход в панель управления</h1>
        <form onSubmit={handleSubmit}>
          <div style={s.field}>
            <label style={s.label}>Логин</label>
            <input
              style={s.input}
              type="text"
              placeholder="admin"
              value={form.login}
              onChange={e => setForm(f => ({ ...f, login: e.target.value }))}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Пароль</label>
            <input
              style={s.input}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>
          {error && <div style={s.error}>{error}</div>}
          <button type="submit" style={s.btn} disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        <div style={s.hint}>Логин: admin / Пароль: admin123</div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif' },
  card: { background: '#fff', borderRadius: 12, padding: '40px 36px', width: 360 },
  logo: { color: '#f0c040', fontWeight: 700, fontSize: 22, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 700, color: '#1a1a2e', marginBottom: 28 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 500, color: '#555', marginBottom: 6 },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' },
  error: { background: '#fdecea', color: '#c62828', padding: '10px 12px', borderRadius: 6, fontSize: 13, marginBottom: 12 },
  btn: { width: '100%', padding: '12px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 8 },
  hint: { textAlign: 'center', color: '#aaa', fontSize: 12, marginTop: 16 },
};
