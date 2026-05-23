import { useState, useEffect, useCallback } from 'react';
import { productsApi } from '../api/client';

const EMPTY_FORM = { name: '', slug: '', price: '', stock: '', category_id: '', description: '' };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | { mode: 'add'|'edit', product? }
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        productsApi.get('/api/v1/products/admin-list'),
        productsApi.get('/api/v1/categories'),
      ]);
      setProducts(pRes.data.data);
      setCategories(cRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setForm(EMPTY_FORM);
    setFormError('');
    setModal({ mode: 'add' });
  }

  function openEdit(product) {
    setForm({
      name: product.name,
      slug: product.slug,
      price: String(product.price),
      stock: String(product.stock),
      category_id: String(product.category?.id || ''),
      description: product.description || '',
    });
    setFormError('');
    setModal({ mode: 'edit', product });
  }

  async function handleSave() {
    if (!form.name || !form.slug || !form.price || !form.category_id) {
      setFormError('Заполните обязательные поля: название, slug, цена, категория');
      return;
    }
    setSaving(true);
    setFormError('');
    const body = {
      name: form.name,
      slug: form.slug,
      price: parseFloat(form.price),
      stock: parseInt(form.stock || 0),
      category_id: parseInt(form.category_id),
      description: form.description || null,
    };
    try {
      if (modal.mode === 'add') {
        await productsApi.post('/api/v1/products', body);
      } else {
        await productsApi.put(`/api/v1/products/${modal.product.id}`, body);
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Ошибка сервера');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Скрыть товар «${product.name}»?`)) return;
    try {
      await productsApi.delete(`/api/v1/products/${product.id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка удаления');
    }
  }

  return (
    <div>
      <div style={s.topBar}>
        <h1 style={s.title}>Товары</h1>
        <button style={s.addBtn} onClick={openAdd}>+ Добавить товар</button>
      </div>

      {loading ? (
        <div style={s.center}>Загрузка...</div>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>ID</th>
                <th style={s.th}>Название</th>
                <th style={s.th}>Категория</th>
                <th style={s.th}>Цена</th>
                <th style={s.th}>Остаток</th>
                <th style={s.th}>Статус</th>
                <th style={s.th}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={s.tr}>
                  <td style={s.td}>{p.id}</td>
                  <td style={s.td}>{p.name}</td>
                  <td style={s.td}>{p.category?.name || '—'}</td>
                  <td style={s.td}>{p.price} ₽</td>
                  <td style={s.td}>{p.stock} шт.</td>
                  <td style={s.td}>
                    <span style={{ ...s.badge, background: p.is_active ? '#e8f5e9' : '#fdecea', color: p.is_active ? '#2e7d32' : '#c62828' }}>
                      {p.is_active ? 'Активен' : 'Скрыт'}
                    </span>
                  </td>
                  <td style={s.td}>
                    <button style={s.editBtn} onClick={() => openEdit(p)}>Изменить</button>
                    {p.is_active && (
                      <button style={s.delBtn} onClick={() => handleDelete(p)}>Скрыть</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div style={s.modal}>
            <h2 style={s.modalTitle}>{modal.mode === 'add' ? 'Добавить товар' : 'Редактировать товар'}</h2>
            <div style={s.formGrid}>
              <Field label="Название *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
              <Field label="Slug *" value={form.slug} onChange={v => setForm(f => ({ ...f, slug: v }))} placeholder="led-e27-10w" />
              <Field label="Цена (₽) *" type="number" value={form.price} onChange={v => setForm(f => ({ ...f, price: v }))} />
              <Field label="Остаток (шт.)" type="number" value={form.stock} onChange={v => setForm(f => ({ ...f, stock: v }))} />
              <div style={s.fieldFull}>
                <label style={s.label}>Категория *</label>
                <select style={s.input} value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                  <option value="">Выберите категорию</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={s.fieldFull}>
                <label style={s.label}>Описание</label>
                <textarea style={{ ...s.input, height: 72, resize: 'vertical' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            {formError && <div style={s.formError}>{formError}</div>}
            <div style={s.modalActions}>
              <button style={s.cancelBtn} onClick={() => setModal(null)}>Отмена</button>
              <button style={s.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div style={s.field}>
      <label style={s.label}>{label}</label>
      <input style={s.input} type={type} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

const s = {
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: 700, color: '#1a1a2e' },
  addBtn: { background: '#1a1a2e', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  center: { textAlign: 'center', color: '#888', padding: 40 },
  tableWrap: { background: '#fff', borderRadius: 8, overflow: 'hidden', border: '1px solid #e0e0e0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f5f5f5' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#555', borderBottom: '1px solid #e0e0e0' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: 14, color: '#333', verticalAlign: 'middle' },
  badge: { padding: '3px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500 },
  editBtn: { background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '5px 10px', borderRadius: 4, cursor: 'pointer', fontSize: 12, marginRight: 6 },
  delBtn: { background: '#fdecea', color: '#c62828', border: 'none', padding: '5px 10px', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', borderRadius: 12, padding: '32px', width: 560, maxHeight: '90vh', overflow: 'auto' },
  modalTitle: { fontSize: 20, fontWeight: 700, color: '#1a1a2e', marginBottom: 24 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  field: {},
  fieldFull: { gridColumn: '1 / -1' },
  label: { display: 'block', fontSize: 13, fontWeight: 500, color: '#555', marginBottom: 5 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' },
  formError: { background: '#fdecea', color: '#c62828', padding: '10px 12px', borderRadius: 6, fontSize: 13, marginTop: 12 },
  modalActions: { display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 },
  cancelBtn: { padding: '10px 20px', background: '#f5f5f5', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
  saveBtn: { padding: '10px 20px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 14 },
};
