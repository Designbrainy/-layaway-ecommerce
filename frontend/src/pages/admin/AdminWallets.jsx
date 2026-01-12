import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function AdminWallets() {
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedWallet, setExpandedWallet] = useState(null);

    useEffect(() => {
        const fetchWallets = async () => {
            try {
                const res = await api.get('/admin/wallets');
                setWallets(res.data.wallets);
            } catch (err) {
                setError('Failed to load wallets');
            } finally {
                setLoading(false);
            }
        };
        fetchWallets();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-NG', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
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
            <h2 className="mb-lg">Wallets & Transactions</h2>

            {error && <div className="alert alert-error">{error}</div>}

            {wallets.map((wallet) => (
                <div key={wallet.id} className="card mb-md">
                    <div
                        className="flex justify-between items-center"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setExpandedWallet(expandedWallet === wallet.id ? null : wallet.id)}
                    >
                        <div className="flex items-center gap-md">
                            <div
                                style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: 'var(--font-size-lg)',
                                }}
                            >
                                {wallet.user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-bold">{wallet.user?.name}</p>
                                <p className="text-sm text-muted">{wallet.user?.email}</p>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p
                                className="font-bold"
                                style={{ fontSize: 'var(--font-size-xl)', color: 'var(--color-success)' }}
                            >
                                {formatCurrency(wallet.balance)}
                            </p>
                            <p className="text-sm text-muted">{wallet.transactions?.length || 0} transactions</p>
                        </div>
                    </div>

                    {expandedWallet === wallet.id && wallet.transactions?.length > 0 && (
                        <div style={{ marginTop: 'var(--space-lg)', paddingTop: 'var(--space-lg)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <h5 className="mb-md">Recent Transactions</h5>
                            {wallet.transactions.map((tx) => (
                                <div
                                    key={tx.id}
                                    className="flex justify-between items-center"
                                    style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                                >
                                    <div className="flex items-center gap-sm">
                                        <span style={{ color: tx.type === 'DEPOSIT' ? 'var(--color-success)' : 'var(--color-primary-light)' }}>
                                            {tx.type === 'DEPOSIT' ? '↑' : '↓'}
                                        </span>
                                        <div>
                                            <p className="text-sm">{tx.type}</p>
                                            <p className="text-xs text-muted">{formatDate(tx.createdAt)}</p>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p className="font-bold" style={{ color: tx.type === 'DEPOSIT' ? 'var(--color-success)' : 'var(--text-primary)' }}>
                                            {tx.type === 'DEPOSIT' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </p>
                                        <span className={`badge ${tx.status === 'SUCCESS' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                                            {tx.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
