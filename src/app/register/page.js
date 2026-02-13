'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { COURSES, YEAR_LEVELS } from '@/lib/constants';

export default function RegisterPage() {
    const router = useRouter();
    const [form, setForm] = useState({
        studentName: '',
        studentId: '',
        yearLevel: '',
        course: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null);

    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.studentName || !form.studentId || !form.yearLevel || !form.course) {
            setError('All fields are required.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/queue/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Registration failed.');
                setLoading(false);
                return;
            }

            setSuccess(data);
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    // Success Screen
    if (success) {
        return (
            <div className="page-container">
                <div className="success-screen">
                    <div className="success-checkmark">✓</div>
                    <h1 className="page-title" style={{ textAlign: 'center' }}>Registration Successful!</h1>
                    <p className="page-subtitle" style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        You have been added to the {form.course} — {form.yearLevel} queue.
                    </p>

                    <div className="card" style={{ maxWidth: 400, margin: '0 auto', textAlign: 'center' }}>
                        <div className="status-label">Your Queue Number</div>
                        <div className="status-number">{success.queueNumber}</div>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontSize: '0.9rem' }}>
                            Keep your Student ID handy to check your position.
                        </p>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            className="btn btn-primary"
                            onClick={() => router.push(`/student?id=${encodeURIComponent(form.studentId)}`)}
                        >
                            🔍 Check My Queue Status
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={() => {
                                setSuccess(null);
                                setForm({ studentName: '', studentId: '', yearLevel: '', course: '' });
                            }}
                        >
                            Register Another
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container" style={{ maxWidth: 560, margin: '0 auto' }}>
            <div className="page-header">
                <h1 className="page-title">Queue Registration</h1>
                <p className="page-subtitle">Enter your details to join the enrollment queue.</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit}>
                    {error && <div className="alert alert-error">{error}</div>}

                    <div className="form-group">
                        <label className="form-label" htmlFor="studentName">Full Name</label>
                        <input
                            id="studentName"
                            name="studentName"
                            className="form-input"
                            type="text"
                            placeholder="e.g. Juan Dela Cruz"
                            value={form.studentName}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="studentId">Student ID</label>
                        <input
                            id="studentId"
                            name="studentId"
                            className="form-input"
                            type="text"
                            placeholder="e.g. 2024-00123"
                            value={form.studentId}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="yearLevel">Year Level</label>
                        <select
                            id="yearLevel"
                            name="yearLevel"
                            className="form-select"
                            value={form.yearLevel}
                            onChange={handleChange}
                        >
                            <option value="">Select year level</option>
                            {YEAR_LEVELS.map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="course">Course</label>
                        <select
                            id="course"
                            name="course"
                            className="form-select"
                            value={form.course}
                            onChange={handleChange}
                        >
                            <option value="">Select course</option>
                            {COURSES.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Registering...' : '📝 Join Queue'}
                    </button>
                </form>
            </div>
        </div>
    );
}
