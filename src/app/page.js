import Link from 'next/link';

export default function HomePage() {
    return (
        <div className="page-container">
            <div className="hero">
                <h1 className="hero-title">
                    Enrollment<br />Queuing System
                </h1>
                <p className="hero-subtitle">
                    Holy Angel University — School of Computing.
                    Register for your enrollment slot, track your queue position, and get served faster.
                </p>
                <div className="hero-actions">
                    <Link href="/register" className="btn btn-primary">
                        📝 Register Now
                    </Link>
                    <Link href="/student" className="btn btn-secondary">
                        🔍 Check My Queue
                    </Link>
                    <Link href="/display" className="btn btn-secondary">
                        📺 View Queues
                    </Link>
                </div>
            </div>

            <div className="feature-grid">
                <div className="feature-card">
                    <div className="feature-icon">📝</div>
                    <h3 className="feature-title">Quick Registration</h3>
                    <p className="feature-desc">
                        Enter your details and get a queue number instantly. Register early — your queue activates at your scheduled time.
                    </p>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">📊</div>
                    <h3 className="feature-title">Track Your Position</h3>
                    <p className="feature-desc">
                        See real-time updates on your queue position, the currently serving number, and whether enrollment is open for your year level.
                    </p>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">📺</div>
                    <h3 className="feature-title">Live Queue Display</h3>
                    <p className="feature-desc">
                        View all queues organized by course and year level on a live display board, updated every 5 seconds.
                    </p>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">⚙️</div>
                    <h3 className="feature-title">Admin Dashboard</h3>
                    <p className="feature-desc">
                        Configure enrollment schedules, manage queues, call the next student, and monitor all queues in one place.
                    </p>
                </div>
            </div>
        </div>
    );
}
