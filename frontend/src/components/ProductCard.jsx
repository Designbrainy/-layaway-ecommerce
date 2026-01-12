import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
    const { user, isAuthenticated } = useAuth();

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const canAfford = user?.walletBalance >= product.price;
    const progress = isAuthenticated
        ? Math.min((user.walletBalance / product.price) * 100, 100)
        : 0;

    return (
        <div className="product-card animate-fade-in">
            <img
                src={product.imageUrl || `https://via.placeholder.com/400x300?text=${encodeURIComponent(product.name)}`}
                alt={product.name}
                className="product-card-image"
            />
            <div className="product-card-content">
                <h3 className="product-card-title">{product.name}</h3>
                <p className="product-card-price">{formatCurrency(product.price)}</p>

                {isAuthenticated && (
                    <div style={{ marginTop: 'var(--space-md)' }}>
                        <div className="flex justify-between text-sm mb-sm">
                            <span className="text-muted">Your progress</span>
                            <span className={canAfford ? 'text-success' : 'text-secondary'}>
                                {progress.toFixed(0)}%
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-bar-fill"
                                style={{
                                    width: `${progress}%`,
                                    background: canAfford
                                        ? 'var(--gradient-secondary)'
                                        : 'var(--gradient-primary)'
                                }}
                            />
                        </div>
                    </div>
                )}

                <Link
                    to={`/products/${product.id}`}
                    className="btn btn-primary btn-full"
                    style={{ marginTop: 'var(--space-lg)' }}
                >
                    View Details
                </Link>
            </div>
        </div>
    );
}
