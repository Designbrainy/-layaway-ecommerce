import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('');

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    const fetchOrders = async () => {
        try {
            const url = filter ? `/admin/orders?status=${filter}` : '/admin/orders';
            const res = await api.get(url);
            setOrders(res.data.orders);
        } catch (err) {
            setError('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-NG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const updateStatus = async (orderId, status) => {
        try {
            await api.patch(`/orders/${orderId}/status`, { status });
            fetchOrders();
        } catch (err) {
            setError('Failed to update order status');
        }
    };

    const getStatusClass = (status) => {
        const classes = {
            PENDING: 'status-pending',
            CONFIRMED: 'status-confirmed',
            DELIVERED: 'status-delivered',
            CANCELLED: 'status-cancelled',
        };
        return classes[status] || '';
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center" style={{ minHeight: '40vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-lg">
                <h2 style={{ margin: 0 }}>Orders Management</h2>
                <div className="flex gap-sm">
                    {['', 'PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELLED'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`btn btn-sm ${filter === status ? 'btn-primary' : 'btn-secondary'}`}
                        >
                            {status || 'All'}
                        </button>
                    ))}
                </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {orders.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📦</div>
                    <h3>No orders found</h3>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Product</th>
                                <th>Amount</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id}>
                                    <td>
                                        <code style={{ fontSize: 'var(--font-size-xs)' }}>
                                            {order.id.slice(0, 8)}...
                                        </code>
                                    </td>
                                    <td>
                                        <div>
                                            <p className="font-bold">{order.user?.name}</p>
                                            <p className="text-sm text-muted">{order.user?.email}</p>
                                            {order.user?.phone && (
                                                <p className="text-sm text-muted">{order.user.phone}</p>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-sm">
                                            <img
                                                src={order.product?.imageUrl || 'https://via.placeholder.com/40'}
                                                alt={order.product?.name}
                                                style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                                            />
                                            <span>{order.product?.name}</span>
                                        </div>
                                    </td>
                                    <td className="font-bold">{formatCurrency(order.amount)}</td>
                                    <td className="text-sm text-muted">{formatDate(order.createdAt)}</td>
                                    <td>
                                        <span className={`badge ${getStatusClass(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td>
                                        <select
                                            value={order.status}
                                            onChange={(e) => updateStatus(order.id, e.target.value)}
                                            className="input"
                                            style={{ padding: 'var(--space-sm)', minWidth: 120 }}
                                        >
                                            <option value="PENDING">Pending</option>
                                            <option value="CONFIRMED">Confirmed</option>
                                            <option value="DELIVERED">Delivered</option>
                                            <option value="CANCELLED">Cancelled</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
