import { Link } from 'react-router-dom';

export default function AdminDashboard() {
    return (
        <div className="animate-fade-in">
            <h2 className="mb-lg">Welcome to Admin Dashboard</h2>

            <div className="grid grid-2">
                <Link to="/admin/products" className="card" style={{ display: 'block' }}>
                    <h3>🛍️ Manage Products</h3>
                    <p className="text-secondary">Add, edit, or remove products from your store</p>
                </Link>
                <Link to="/admin/orders" className="card" style={{ display: 'block' }}>
                    <h3>📦 Manage Orders</h3>
                    <p className="text-secondary">View and update order statuses</p>
                </Link>
                <Link to="/admin/users" className="card" style={{ display: 'block' }}>
                    <h3>👥 View Users</h3>
                    <p className="text-secondary">See registered users and their activity</p>
                </Link>
                <Link to="/admin/wallets" className="card" style={{ display: 'block' }}>
                    <h3>💰 View Wallets</h3>
                    <p className="text-secondary">Monitor wallet balances and transactions</p>
                </Link>
            </div>
        </div>
    );
}
