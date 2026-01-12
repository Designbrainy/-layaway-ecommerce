import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="page" style={{ paddingTop: 0 }}>
            {/* Hero Section */}
            <section
                style={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: 'var(--space-2xl)',
                    background: 'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                }}
            >
                <div className="container animate-fade-in">
                    <span
                        className="badge badge-primary mb-lg"
                        style={{ fontSize: 'var(--font-size-sm)', padding: 'var(--space-sm) var(--space-lg)' }}
                    >
                        🌙 Eid 2026 Collection
                    </span>

                    <h1
                        style={{
                            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
                            fontWeight: 800,
                            lineHeight: 1.1,
                            marginBottom: 'var(--space-lg)',
                        }}
                    >
                        Save Now,{' '}
                        <span
                            style={{
                                background: 'var(--gradient-primary)',
                                WebkitBackgroundClip: 'text',
                                backgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            Celebrate Later
                        </span>
                    </h1>

                    <p
                        className="text-secondary"
                        style={{
                            fontSize: 'var(--font-size-xl)',
                            maxWidth: 600,
                            margin: '0 auto var(--space-xl)',
                        }}
                    >
                        No credit. No loans. Save at your pace and unlock your Eid outfit
                        when your wallet hits the goal.
                    </p>

                    <div className="flex justify-center gap-md" style={{ flexWrap: 'wrap' }}>
                        <Link to="/products" className="btn btn-primary btn-lg">
                            Browse Collection
                        </Link>
                        {!isAuthenticated && (
                            <Link to="/register" className="btn btn-outline btn-lg">
                                Create Account
                            </Link>
                        )}
                    </div>

                    {/* Features */}
                    <div
                        className="grid grid-3 mt-xl"
                        style={{ maxWidth: 900, margin: 'var(--space-2xl) auto 0' }}
                    >
                        <div className="card" style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>👁️</div>
                            <h4>Full Visibility</h4>
                            <p className="text-secondary text-sm">
                                Track every naira. See your progress in real-time.
                            </p>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>🔒</div>
                            <h4>Goal-Locked</h4>
                            <p className="text-secondary text-sm">
                                Buy only when ready. No debt, no partial orders.
                            </p>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>🎯</div>
                            <h4>Your Pace</h4>
                            <p className="text-secondary text-sm">
                                Fund whenever. Small or large amounts welcome.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section style={{ padding: 'var(--space-2xl) 0', background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <h2 className="text-center mb-xl">How It Works</h2>

                    <div className="grid grid-4" style={{ maxWidth: 1000, margin: '0 auto' }}>
                        <div className="text-center">
                            <div
                                style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 'var(--font-size-xl)',
                                    fontWeight: 700,
                                    margin: '0 auto var(--space-md)',
                                }}
                            >
                                1
                            </div>
                            <h4>Create Account</h4>
                            <p className="text-secondary text-sm">Sign up in seconds</p>
                        </div>
                        <div className="text-center">
                            <div
                                style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 'var(--font-size-xl)',
                                    fontWeight: 700,
                                    margin: '0 auto var(--space-md)',
                                }}
                            >
                                2
                            </div>
                            <h4>Browse & Choose</h4>
                            <p className="text-secondary text-sm">Find your Eid outfit</p>
                        </div>
                        <div className="text-center">
                            <div
                                style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 'var(--font-size-xl)',
                                    fontWeight: 700,
                                    margin: '0 auto var(--space-md)',
                                }}
                            >
                                3
                            </div>
                            <h4>Save Gradually</h4>
                            <p className="text-secondary text-sm">Fund at your pace</p>
                        </div>
                        <div className="text-center">
                            <div
                                style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-secondary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 'var(--font-size-xl)',
                                    fontWeight: 700,
                                    margin: '0 auto var(--space-md)',
                                }}
                            >
                                ✓
                            </div>
                            <h4>Unlock & Order</h4>
                            <p className="text-secondary text-sm">Purchase when ready!</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{ padding: 'var(--space-2xl) 0' }}>
                <div className="container text-center">
                    <h2 style={{ marginBottom: 'var(--space-md)' }}>Ready to Start Saving?</h2>
                    <p className="text-secondary mb-xl" style={{ maxWidth: 500, margin: '0 auto var(--space-xl)' }}>
                        Join others who are already saving smarter for Eid celebrations.
                    </p>
                    <Link to="/products" className="btn btn-primary btn-lg">
                        Explore Products
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer
                style={{
                    padding: 'var(--space-xl)',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    textAlign: 'center',
                }}
            >
                <p className="text-muted text-sm">
                    © 2026 Layaway Store. Helping you save smarter for Eid.
                </p>
            </footer>
        </div>
    );
}
