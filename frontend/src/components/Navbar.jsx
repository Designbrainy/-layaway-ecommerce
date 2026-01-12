import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const location = useLocation();

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <Link to="/" className="navbar-brand">
                    <span>Layaway</span> Store
                </Link>

                <div className="navbar-links">
                    <Link
                        to="/products"
                        className={`navbar-link ${isActive('/products') ? 'active' : ''}`}
                    >
                        Products
                    </Link>

                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/wallet"
                                className={`navbar-link ${isActive('/wallet') ? 'active' : ''}`}
                            >
                                Wallet
                            </Link>
                            <Link
                                to="/orders"
                                className={`navbar-link ${isActive('/orders') ? 'active' : ''}`}
                            >
                                My Orders
                            </Link>
                            {isAdmin && (
                                <Link
                                    to="/admin"
                                    className={`navbar-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
                                >
                                    Admin
                                </Link>
                            )}
                            <div className="navbar-wallet">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5z" />
                                    <path d="M16 12h4v4h-4z" />
                                </svg>
                                {formatCurrency(user?.walletBalance)}
                            </div>
                            <button onClick={logout} className="btn btn-sm btn-secondary">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-sm btn-secondary">
                                Login
                            </Link>
                            <Link to="/register" className="btn btn-sm btn-primary">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
