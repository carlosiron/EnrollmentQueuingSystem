'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { POLL_INTERVAL } from '@/lib/constants';

export default function StudentPage() {
    return (
        <Suspense fallback={<div className="loading"><div className="spinner" /> Loading...</div>}>
            <StudentContent />
        </Suspense>
    );
}

function StudentContent() {
    const searchParams = useSearchParams();
    const [studentId, setStudentId] = useState(searchParams.get('id') || '');
    const [inputId, setInputId] = useState(searchParams.get('id') || '');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchStatus = useCallback(async (id) => {
        if (!id) return;
        try {
            const res = await fetch(`/api/queue?studentId=${encodeURIComponent(id)}`);
            const result = await res.json();
            if (!res.ok) {
                setError(result.error || 'Failed to fetch status.');
                setData(null);
                return;
            }
            setData(result);
            setError('');
        } catch {
            setError('Network error.');
        }
    }, []);

    // Initial fetch
    useEffect(() => {
        if (studentId) {
            setLoading(true);
            fetchStatus(studentId).finally(() => setLoading(false));
        }
    }, [studentId, fetchStatus]);

    // Polling
    useEffect(() => {
        if (!studentId || !data?.found) return;
        const interval = setInterval(() => fetchStatus(studentId), POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [studentId, data?.found, fetchStatus]);

    function handleLookup(e) {
        e.preventDefault();
        if (!inputId.trim()) return;
        setStudentId(inputId.trim());
    }

    // Lookup form
    if (!studentId || !data) {
        return (
            <div className="page-container" style={{ maxWidth: 500, margin: '0 auto' }}>
                <div className="page-header">
                    <h1 className="page-title">Check Queue Status</h1>
                    <p className="page-subtitle">Enter your Student ID to see your queue position.</p>
                </div>
                <div className="card">
                    <form onSubmit={handleLookup}>
                        {error && <div className="alert alert-error">{error}</div>}
                        <div className="form-group">
                            <label className="form-label" htmlFor="lookupId">Student ID</label>
                            <input
                                id="lookupId"
                                className="form-input"
                                type="text"
                                placeholder="e.g. 2024-00123"
                                value={inputId}
                                onChange={e => setInputId(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Looking up...' : '🔍 Check Status'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Not found
    if (!data.found) {
        return (
            <div className="page-container" style={{ maxWidth: 500, margin: '0 auto' }}>
                <div className="page-header">
                    <h1 className="page-title">Queue Status</h1>
                </div>
                <div className="alert alert-error">
                    Student ID &quot;{studentId}&quot; was not found in any queue.
                </div>
                <button className="btn btn-secondary" onClick={() => { setStudentId(''); setData(null); }}>
                    ← Try Another ID
                </button>
            </div>
        );
    }

    const { student, nowServing, positionAhead, enrollmentStatus } = data;
    const isServing = student.status === 'serving';
    const isDone = student.status === 'completed';
    const isSkipped = student.status === 'skipped';

    return (
        <div className="page-container" style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="page-header" style={{ textAlign: 'center' }}>
                <h1 className="page-title">{student.course}</h1>
                <p className="page-subtitle">{student.yearLevel} — {student.studentName}</p>
            </div>

            {/* Enrollment Status Banner */}
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                {enrollmentStatus.isOpen ? (
                    <span className="status-badge-open">● Enrollment is Open</span>
                ) : (
                    <span className="status-badge-closed">
                        ⏳ {enrollmentStatus.message}
                    </span>
                )}
            </div>

            {/* Queue Number */}
            <div className="card" style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <div className="status-hero">
                    <div className="status-label">Your Queue Number</div>
                    <div className="status-number">{student.queueNumber}</div>
                    <div style={{ marginTop: '0.75rem' }}>
                        {isServing && <span className="badge badge-serving" style={{ fontSize: '1rem', padding: '0.4rem 1rem' }}>🔔 You are being served!</span>}
                        {isDone && <span className="badge badge-completed" style={{ fontSize: '1rem', padding: '0.4rem 1rem' }}>✅ Completed</span>}
                        {isSkipped && <span className="badge badge-skipped" style={{ fontSize: '1rem', padding: '0.4rem 1rem' }}>⏭ Skipped</span>}
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="status-grid">
                <div className="status-stat">
                    <div className="status-stat-value">{nowServing || '—'}</div>
                    <div className="status-stat-label">Now Serving</div>
                </div>
                <div className="status-stat">
                    <div className="status-stat-value">{student.status === 'waiting' ? positionAhead : '—'}</div>
                    <div className="status-stat-label">Ahead of You</div>
                </div>
                <div className="status-stat">
                    <div className="status-stat-value" style={{ textTransform: 'capitalize' }}>{student.status}</div>
                    <div className="status-stat-label">Your Status</div>
                </div>
            </div>

            <p style={{
                textAlign: 'center',
                marginTop: '2rem',
                fontSize: '0.8rem',
                color: 'var(--text-muted)'
            }}>
                Auto-refreshing every {POLL_INTERVAL / 1000} seconds
            </p>

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => { setStudentId(''); setData(null); setInputId(''); }}>
                    ← Check Another ID
                </button>
            </div>
        </div>
    );
}
