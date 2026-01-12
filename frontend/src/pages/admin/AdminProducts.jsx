import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        imageUrl: '',
        stock: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/admin/products');
            setProducts(res.data.products);
        } catch (err) {
            setError('Failed to load products');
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

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                description: product.description,
                price: product.price.toString(),
                imageUrl: product.imageUrl || '',
                stock: product.stock.toString(),
            });
        } else {
            setEditingProduct(null);
            setFormData({ name: '', description: '', price: '', imageUrl: '', stock: '' });
        }
        setShowModal(true);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, formData);
            } else {
                await api.post('/products', formData);
            }
            setShowModal(false);
            fetchProducts();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (err) {
            setError('Failed to delete product');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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
                <h2 style={{ margin: 0 }}>Products Management</h2>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    + Add Product
                </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Orders</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => (
                            <tr key={product.id}>
                                <td>
                                    <div className="flex items-center gap-md">
                                        <img
                                            src={product.imageUrl || 'https://via.placeholder.com/50'}
                                            alt={product.name}
                                            style={{ width: 50, height: 50, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                                        />
                                        <div>
                                            <p className="font-bold">{product.name}</p>
                                            <p className="text-sm text-muted" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {product.description}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="font-bold">{formatCurrency(product.price)}</td>
                                <td>
                                    <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td>{product._count?.orders || 0}</td>
                                <td>
                                    <span className={`badge ${product.isActive ? 'badge-success' : 'badge-error'}`}>
                                        {product.isActive ? 'Active' : 'Hidden'}
                                    </span>
                                </td>
                                <td>
                                    <div className="flex gap-sm">
                                        <button
                                            onClick={() => handleOpenModal(product)}
                                            className="btn btn-sm btn-secondary"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className="btn btn-sm btn-outline"
                                            style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)' }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Product Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {editingProduct ? 'Edit Product' : 'Add New Product'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label>Product Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="input"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    className="input"
                                    rows={3}
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    style={{ resize: 'vertical' }}
                                />
                            </div>

                            <div className="grid grid-2">
                                <div className="input-group">
                                    <label>Price (NGN)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        className="input"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Stock</label>
                                    <input
                                        type="number"
                                        name="stock"
                                        className="input"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Image URL</label>
                                <input
                                    type="url"
                                    name="imageUrl"
                                    className="input"
                                    value={formData.imageUrl}
                                    onChange={handleChange}
                                    placeholder="https://..."
                                />
                            </div>

                            {error && <div className="alert alert-error">{error}</div>}

                            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                                {saving ? 'Saving...' : (editingProduct ? 'Update Product' : 'Add Product')}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
