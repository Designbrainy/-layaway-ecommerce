import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated, updateWalletBalance } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [purchasing, setPurchasing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await api.get(`/products/${id}`);
                setProduct(res.data.product);
            } catch (err) {
                setError('Product not found');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const canAfford = user?.walletBalance >= (product?.price || 0);
    const progress = isAuthenticated && product
        ? Math.min((user.walletBalance / product.price) * 100, 100)
        : 0;
    const amountNeeded = product ? Math.max(product.price - (user?.walletBalance || 0), 0) : 0;

    const handlePurchase = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (!canAfford) return;

        setPurchasing(true);
        setError('');

        try {
            const res = await api.post('/orders', { productId: product.id, quantity: 1 });
            updateWalletBalance(res.data.newBalance);
            setSuccess('Order placed successfully! Check your orders page.');
            setTimeout(() => navigate('/orders'), 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to place order');
        } finally {
            setPurchasing(false);
        }
    };

    if (loading) {
        return (
            <div className="page">
                <div className="container">
                    <div className="flex justify-center items-center" style={{ minHeight: '50vh' }}>
                        <div className="spinner"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="page">
                <div className="container">
                    <div className="empty-state">
                        <div className="empty-state-icon">❌</div>
                        <h3>Product not found</h3>
                        <Link to="/products" className="btn btn-primary mt-lg">
                            Back to Products
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <Link to="/products" className="btn btn-secondary mb-lg">
                    ← Back to Products
                </Link>

                <div className="grid grid-2" style={{ gap: 'var(--space-2xl)' }}>
                    {/* Product Image */}
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <img
                            src={product.imageUrl || `https://via.placeholder.com/600x400?text=${encodeURIComponent(product.name)}`}
                            alt={product.name}
                            style={{ width: '100%', height: 400, objectFit: 'cover' }}
                        />
                    </div>

                    {/* Product Info */}
                    <div className="animate-fade-in">
                        <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-md)' }}>
                            {product.name}
                        </h1>

                        <p className="text-lg text-secondary mb-lg">
                            {product.description}
                        </p>

                        <div
                            style={{
                                fontSize: 'var(--font-size-4xl)',
                                fontWeight: 800,
                                color: 'var(--color-primary-light)',
                                marginBottom: 'var(--space-xl)',
                            }}
                        >
                            {formatCurrency(product.price)}
                        </div>

                        {/* Stock info */}
                        <div className="flex items-center gap-md mb-xl">
                            <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </span>
                        </div>

                        {error && <div className="alert alert-error">{error}</div>}
                        {success && <div className="alert alert-success">{success}</div>}

                        {/* Progress Section */}
                        {isAuthenticated && (
                            <div className="card mb-lg" style={{ background: 'var(--gradient-card)' }}>
                                <h4 style={{ margin: 0, marginBottom: 'var(--space-md)' }}>Your Savings Progress</h4>
                                <div className="flex justify-between mb-sm">
                                    <span className="text-secondary">Wallet Balance:</span>
                                    <span className="font-bold">{formatCurrency(user.walletBalance)}</span>
                                </div>
                                <div className="flex justify-between mb-md">
                                    <span className="text-secondary">Product Price:</span>
                                    <span className="font-bold">{formatCurrency(product.price)}</span>
                                </div>
                                <div className="progress-bar mb-md">
                                    <div
                                        className="progress-bar-fill"
                                        style={{
                                            width: `${progress}%`,
                                            background: canAfford ? 'var(--gradient-secondary)' : 'var(--gradient-primary)',
                                        }}
                                    />
                                </div>
                                {canAfford ? (
                                    <p className="text-success font-bold">✓ You can afford this item!</p>
                                ) : (
                                    <p className="text-secondary">
                                        You need <span className="text-error font-bold">{formatCurrency(amountNeeded)}</span> more
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-md">
                            {isAuthenticated ? (
                                <>
                                    <button
                                        onClick={handlePurchase}
                                        disabled={!canAfford || product.stock === 0 || purchasing}
                                        className="btn btn-success btn-lg"
                                        style={{ flex: 1 }}
                                    >
                                        {purchasing ? (
                                            <>
                                                <span className="spinner" style={{ width: 20, height: 20 }}></span>
                                                Processing...
                                            </>
                                        ) : canAfford ? (
                                            '🛒 Buy Now'
                                        ) : (
                                            '🔒 Insufficient Balance'
                                        )}
                                    </button>
                                    {!canAfford && (
                                        <Link to="/wallet" className="btn btn-primary btn-lg">
                                            Fund Wallet
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <Link to="/login" className="btn btn-primary btn-lg btn-full">
                                    Login to Purchase
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
