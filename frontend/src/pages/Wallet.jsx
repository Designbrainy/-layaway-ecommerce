import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import TransactionItem from '../components/TransactionItem';

export default function Wallet() {
    const { user, updateWalletBalance } = useAuth();
    const [searchParams] = useSearchParams();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fundingLoading, setFundingLoading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [showFundModal, setShowFundModal] = useState(false);
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchTransactions();

        // Check for Paystack callback
        const reference = searchParams.get('reference');
        if (reference) {
            verifyPayment(reference);
        }
    }, [searchParams]);

    const fetchTransactions = async () => {
        try {
            const res = await api.get('/wallet/transactions');
            setTransactions(res.data.transactions);
        } catch (err) {
            console.error('Failed to fetch transactions');
        } finally {
            setLoading(false);
        }
    };

    const verifyPayment = async (reference) => {
        setVerifying(true);
        try {
            const res = await api.post('/wallet/verify', { reference });
            updateWalletBalance(res.data.balance);
            setSuccess('Wallet funded successfully!');
            fetchTransactions();
            // Clear URL params
            window.history.replaceState({}, '', '/wallet');
        } catch (err) {
            setError(err.response?.data?.error || 'Payment verification failed');
        } finally {
            setVerifying(false);
        }
    };

    const handleFund = async (e) => {
        e.preventDefault();
        setError('');

        const fundAmount = parseFloat(amount);
        if (!fundAmount || fundAmount < 100) {
            setError('Minimum amount is ₦100');
            return;
        }

        setFundingLoading(true);

        try {
            const res = await api.post('/wallet/fund', { amount: fundAmount });
            // Redirect to Paystack
            window.location.href = res.data.authorization_url;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to initialize payment');
            setFundingLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const quickAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">My Wallet</h1>
                    <p className="page-subtitle">Add funds and track your savings progress</p>
                </div>

                {verifying && (
                    <div className="card mb-lg" style={{ textAlign: 'center' }}>
                        <div className="spinner" style={{ margin: '0 auto var(--space-md)' }}></div>
                        <p>Verifying payment...</p>
                    </div>
                )}

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {/* Wallet Balance Card */}
                <div className="wallet-balance mb-xl animate-fade-in">
                    <p className="wallet-balance-label">Available Balance</p>
                    <p className="wallet-balance-amount">{formatCurrency(user?.walletBalance)}</p>
                    <button
                        onClick={() => setShowFundModal(true)}
                        className="btn btn-success btn-lg mt-lg"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Add Funds
                    </button>
                </div>

                {/* Transaction History */}
                <div>
                    <h3 className="mb-lg">Transaction History</h3>
                    {loading ? (
                        <div className="flex justify-center">
                            <div className="spinner"></div>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">💳</div>
                            <h4>No transactions yet</h4>
                            <p className="text-muted">Add funds to start saving for your purchases</p>
                        </div>
                    ) : (
                        transactions.map((tx) => (
                            <TransactionItem key={tx.id} transaction={tx} />
                        ))
                    )}
                </div>

                {/* Fund Modal */}
                {showFundModal && (
                    <div className="modal-overlay" onClick={() => setShowFundModal(false)}>
                        <div className="modal animate-fade-in" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3 className="modal-title">Add Funds to Wallet</h3>
                                <button className="modal-close" onClick={() => setShowFundModal(false)}>
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleFund}>
                                <div className="input-group">
                                    <label>Enter Amount (NGN)</label>
                                    <input
                                        type="number"
                                        className="input"
                                        placeholder="Enter amount"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        min="100"
                                        required
                                    />
                                </div>

                                <div className="mb-lg">
                                    <p className="text-sm text-muted mb-sm">Quick select:</p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                                        {quickAmounts.map((amt) => (
                                            <button
                                                key={amt}
                                                type="button"
                                                className={`btn btn-sm ${amount === String(amt) ? 'btn-primary' : 'btn-secondary'}`}
                                                onClick={() => setAmount(String(amt))}
                                            >
                                                {formatCurrency(amt)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-success btn-full btn-lg"
                                    disabled={fundingLoading}
                                >
                                    {fundingLoading ? (
                                        <>
                                            <span className="spinner" style={{ width: 20, height: 20 }}></span>
                                            Redirecting to Paystack...
                                        </>
                                    ) : (
                                        <>Pay with Paystack</>
                                    )}
                                </button>

                                <p className="text-sm text-muted text-center mt-md">
                                    Secure payment powered by Paystack
                                </p>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
