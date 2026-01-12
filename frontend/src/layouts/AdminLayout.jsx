/**
 * Admin Layout
 * Layout wrapper for admin panel pages.
 * Includes sidebar navigation and admin-specific styling.
 */

import { useState, useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/api';

export default function AdminLayout() {
    const { isAuthenticated, isAdmin, loading } = useAuth();
    const location = useLocation();
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/admin/stats');
                setStats(res.data.stats);
            } catch (err) {
                console.error('Failed to fetch stats');
            }
        };
        if (isAdmin) {
            fetchStats();
        }
    }, [isAdmin]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: '📊' },
        { path: '/admin/products', label: 'Products', icon: '🛍️' },
        { path: '/admin/orders', label: 'Orders', icon: '📦' },
        { path: '/admin/users', label: 'Users', icon: '👥' },
        { path: '/admin/wallets', label: 'Wallets', icon: '💰' },
    ];

    const isActive = (path) => location.pathname === path;

    if (loading) {
        return (
            <div className="page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return (
        <>
            <Navbar />
            <div className="page">
                <div className="container">
                    <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                        {/* Sidebar */}
                        <aside
                            style={{
                                width: 240,
                                flexShrink: 0,
                                position: 'sticky',
                                top: 90,
                                height: 'fit-content',
                            }}
                        >
                            <div className="card" style={{ padding: 'var(--space-md)' }}>
                                <h4 style={{ margin: 0, marginBottom: 'var(--space-md)', padding: '0 var(--space-sm)' }}>
                                    Admin Panel
                                </h4>
                                <nav>
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 'var(--space-sm)',
                                                padding: 'var(--space-md)',
                                                borderRadius: 'var(--radius-md)',
                                                color: isActive(item.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
                                                background: isActive(item.path) ? 'var(--bg-tertiary)' : 'transparent',
                                                marginBottom: 'var(--space-xs)',
                                                transition: 'all var(--transition-fast)',
                                            }}
                                        >
                                            <span>{item.icon}</span>
                                            {item.label}
                                        </Link>
                                    ))}
                                </nav>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <main style={{ flex: 1, minWidth: 0 }}>
                            {/* Stats Cards - Show on dashboard */}
                            {location.pathname === '/admin' && stats && (
                                <div className="grid grid-4 mb-xl animate-fade-in">
                                    <div className="card" style={{ textAlign: 'center' }}>
                                        <p className="text-muted text-sm">Total Users</p>
                                        <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>{stats.users}</p>
                                    </div>
                                    <div className="card" style={{ textAlign: 'center' }}>
                                        <p className="text-muted text-sm">Total Products</p>
                                        <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>{stats.products}</p>
                                    </div>
                                    <div className="card" style={{ textAlign: 'center' }}>
                                        <p className="text-muted text-sm">Total Orders</p>
                                        <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800 }}>{stats.orders}</p>
                                    </div>
                                    <div className="card" style={{ textAlign: 'center' }}>
                                        <p className="text-muted text-sm">Total Revenue</p>
                                        <p style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)' }}>
                                            {formatCurrency(stats.revenue)}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <Outlet />
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
