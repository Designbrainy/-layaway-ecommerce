/**
 * User Layout
 * Common layout wrapper for authenticated user pages.
 * Separates user UI concerns from admin UI.
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function UserLayout() {
    const { isAuthenticated, loading } = useAuth();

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

    return (
        <>
            <Navbar />
            <main className="page">
                <div className="container">
                    <Outlet />
                </div>
            </main>
        </>
    );
}
