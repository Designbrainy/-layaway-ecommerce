export default function TransactionItem({ transaction }) {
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

    const isDeposit = transaction.type === 'DEPOSIT';
    const isSuccess = transaction.status === 'SUCCESS';

    return (
        <div className="card animate-slide-in" style={{ marginBottom: 'var(--space-md)' }}>
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-md">
                    <div
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: 'var(--radius-full)',
                            background: isDeposit
                                ? 'rgba(34, 197, 94, 0.2)'
                                : 'rgba(99, 102, 241, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {isDeposit ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2">
                                <path d="M12 19V5M5 12l7-7 7 7" />
                            </svg>
                        ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary-light)" strokeWidth="2">
                                <path d="M12 5v14M19 12l-7 7-7-7" />
                            </svg>
                        )}
                    </div>
                    <div>
                        <p className="font-bold">{isDeposit ? 'Wallet Deposit' : 'Purchase'}</p>
                        <p className="text-sm text-muted">{formatDate(transaction.createdAt)}</p>
                        {transaction.metadata?.productName && (
                            <p className="text-sm text-secondary">{transaction.metadata.productName}</p>
                        )}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <p
                        className="font-bold"
                        style={{
                            fontSize: 'var(--font-size-lg)',
                            color: isDeposit ? 'var(--color-success)' : 'var(--text-primary)',
                        }}
                    >
                        {isDeposit ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </p>
                    <span className={`badge ${isSuccess ? 'badge-success' : 'badge-warning'}`}>
                        {transaction.status}
                    </span>
                </div>
            </div>
        </div>
    );
}
