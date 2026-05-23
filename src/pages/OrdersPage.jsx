import { useState, useEffect, useCallback } from 'react';
import { ordersApi } from '../api/client';

const STATUSES = ['new', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_LABELS = {
  new: 'Новый', confirmed: 'Подтверждён', processing: 'В обработке',
  shipped: 'Отправлен', delivered: 'Доставлен', cancelled: 'Отменён',
};
const STATUS_COLORS = {
  new: { bg: '#e3f2fd', color: '#1565c0' },
  confirmed: { bg: '#e8f5e9', color: '#2e7d32' },
  processing: { bg: '#fff8e1', color: '#e65100' },
  shipped: { bg: '#f3e5f5', color: '#6a1b9a' },
  delivered: { bg: '#e8f5e9', color: '#1b5e20' },
  cancelled: { bg: '#fdecea', color: '#c62828' },
};
const STATUS_TRANSITIONS = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [], cancelled: [],
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [changing, setChanging] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterStatus ? `?status=${filterStatus}` : '';
      const res = await ordersApi.get(`/api/v1/orders${params}`);
      setOrders(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  async function handleStatusChange(order, newStatus) {
    if (!window.confirm(`Изменить статус заказа ${order.order_number} на «${STATUS_LABELS[newStatus]}»?`)) return;
    setChanging(order.id);
    try {
      await ordersApi.patch(`/api/v1/orders/${order.id}/status`, { status: newStatus });
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка смены статуса');
    } finally {
      setChanging(null);
    }
  }

  return (
    <div>
      <div style={s.topBar}>
        <h1 style={s.title}>Заказы</h1>
        <select style={s.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Все статусы</option>
          {STATUSES.map(st => <option key={st} value={st}>{STATUS_LABELS[st]}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={s.center}>Загрузка...</div>
      ) : orders.length === 0 ? (
        <div style={s.center}>Заказы не найдены</div>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Номер</th>
                <th style={s.th}>Клиент</th>
                <th style={s.th}>Email</th>
                <th style={s.th}>Сумма</th>
                <th style={s.th}>Статус</th>
                <th style={s.th}>Дата</th>
                <th style={s.th}>Действие</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const colors = STATUS_COLORS[order.status] || {};
                const transitions = STATUS_TRANSITIONS[order.status] || [];
                return (
                  <tr key={order.id} style={s.tr}>
                    <td style={{ ...s.td, fontWeight: 600 }}>{order.order_number}</td>
                    <td style={s.td}>{order.customer_name}</td>
                    <td style={s.td}>{order.customer_email}</td>
                    <td style={s.td}>{parseFloat(order.total_amount).toFixed(0)} ₽</td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, background: colors.bg, color: colors.color }}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td style={s.td}>{new Date(order.created_at).toLocaleDateString('ru-RU')}</td>
                    <td style={s.td}>
                      {transitions.length > 0 ? (
                        <select
                          style={s.statusSelect}
                          defaultValue=""
                          disabled={changing === order.id}
                          onChange={e => { if (e.target.value) handleStatusChange(order, e.target.value); }}
                        >
                          <option value="">Сменить...</option>
                          {transitions.map(st => (
                            <option key={st} value={st}>{STATUS_LABELS[st]}</option>
                          ))}
                        </select>
                      ) : (
                        <span style={s.noAction}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: 700, color: '#1a1a2e' },
  filter: { padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14 },
  center: { textAlign: 'center', color: '#888', padding: 40 },
  tableWrap: { background: '#fff', borderRadius: 8, overflow: 'hidden', border: '1px solid #e0e0e0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f5f5f5' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#555', borderBottom: '1px solid #e0e0e0' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: 14, color: '#333', verticalAlign: 'middle' },
  badge: { padding: '3px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' },
  statusSelect: { padding: '5px 8px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer' },
  noAction: { color: '#ccc' },
};
