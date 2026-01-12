import { Link } from 'react-router-dom';

export default function OrderCard({ order }) {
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
        });
    };

    const getStatusClass = (status) => {
        const classes = {
            PENDING: 'status-pending',
            CONFIRMED: 'status-confirmed',
            DELIVERED: 'status-delivered',
            CANCELLED: 'status-cancelled',
        };
        return classes[status] || 'badge-primary';
    };

    return (
        <div className="card animate-fade-in" style={{ marginBottom: 'var(--space-md)' }}>
            <div className="flex gap-lg">
                <img
                    src={order.product?.imageUrl || 'https://via.placeholder.com/120x120'}
                    alt={order.product?.name}
                    style={{
                        width: 120,
                        height: 120,
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-md)',
                    }}
                />
                <div style={{ flex: 1 }}>
                    <div className="flex justify-between items-center mb-sm">
                        <h4 style={{ margin: 0 }}>{order.product?.name}</h4>
                        <span className={`badge ${getStatusClass(order.status)}`}>
                            {order.status}
                        </span>
                    </div>
                    <p className="text-secondary mb-sm">
                        Quantity: {order.quantity} × {formatCurrency(order.product?.price || order.amount / order.quantity)}
                    </p>
                    <p className="font-bold" style={{ color: 'var(--color-primary-light)', fontSize: 'var(--font-size-lg)' }}>
                        Total: {formatCurrency(order.amount)}
                    </p>
                    <p className="text-sm text-muted mt-sm">
                        Ordered on {formatDate(order.createdAt)}
                    </p>
                </div>
            </div>
        </div>
    );
}
