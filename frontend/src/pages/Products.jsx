import { useState, useEffect } from 'react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get('/products');
                setProducts(res.data.products);
            } catch (err) {
                setError('Failed to load products');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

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

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Shop for Eid</h1>
                    <p className="page-subtitle">
                        Browse our collection and start saving towards your purchases
                    </p>
                </div>

                {error && (
                    <div className="alert alert-error">{error}</div>
                )}

                {products.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🛍️</div>
                        <h3>No products available</h3>
                        <p>Check back soon for new items!</p>
                    </div>
                ) : (
                    <div className="grid grid-3">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
