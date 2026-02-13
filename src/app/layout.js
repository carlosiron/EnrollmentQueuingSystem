import './globals.css';
import Link from 'next/link';

export const metadata = {
    title: 'HAU SOC Enrollment Queue',
    description: 'Enrollment Queuing System — Holy Angel University, School of Computing',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <nav className="nav">
                    <div className="nav-inner">
                        <Link href="/" className="nav-brand">
                            <span className="nav-brand-icon">Q</span>
                            HAU SOC Queue
                        </Link>
                        <div className="nav-links">
                            <Link href="/register" className="nav-link">Register</Link>
                            <Link href="/student" className="nav-link">My Queue</Link>
                            <Link href="/display" className="nav-link">Display</Link>
                            <Link href="/admin" className="nav-link">Admin</Link>
                        </div>
                    </div>
                </nav>
                {children}
            </body>
        </html>
    );
}
