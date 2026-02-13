'use client';

import { useState, useEffect, useCallback } from 'react';
import { POLL_INTERVAL } from '@/lib/constants';

export default function DisplayPage() {
    const [queues, setQueues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    const fetchQueues = useCallback(async () => {
        try {
            const res = await fetch('/api/queue');
            const data = await res.json();
            setQueues(data.queues || []);
        } catch {
            // Silently fail on display page
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchQueues();
        const interval = setInterval(fetchQueues, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchQueues]);

    // Clock
    useEffect(() => {
        const ticker = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(ticker);
    }, []);

    // Group queues by course
    const grouped = queues.reduce((acc, q) => {
        if (!acc[q.course]) acc[q.course] = [];
        acc[q.course].push(q);
        return acc;
    }, {});

    if (loading) {
        return (
            <div className="display-page">
                <div className="loading" style={{ minHeight: '50vh' }}>
                    <div className="spinner" /> Loading display...
                </div>
            </div>
        );
    }

    return (
        <div className="display-page">
            <div className="display-header">
                <h1 className="display-title">Enrollment Queue — Live Display</h1>
                <div className="display-time">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    &nbsp;&nbsp;•&nbsp;&nbsp;
                    {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
            </div>

            {queues.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                    No active queues to display. Queues will appear once students register.
                </div>
            ) : (
                Object.entries(grouped).map(([courseName, courseQueues]) => (
                    <div key={courseName} style={{ marginBottom: '2rem' }}>
                        <h2 style={{
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            color: 'var(--accent)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            marginBottom: '0.75rem',
                            paddingBottom: '0.5rem',
                            borderBottom: '1px solid var(--border-color)',
                        }}>
                            {courseName}
                        </h2>
                        <div className="queue-grid">
                            {courseQueues
                                .sort((a, b) => a.yearLevel.localeCompare(b.yearLevel))
                                .map((q, i) => (
                                    <div key={i} className={`queue-card ${q.enrollmentStatus?.isOpen ? 'queue-open' : ''}`}>
                                        <div className="queue-card-course">{q.course}</div>
                                        <div className="queue-card-year">{q.yearLevel}</div>

                                        <div className="queue-card-number">
                                            <div className="queue-card-number-label">Now Serving</div>
                                            <div className="queue-card-number-value">
                                                {q.nowServing || '—'}
                                            </div>
                                        </div>

                                        <div className="queue-card-footer">
                                            <span>Waiting: {q.totalWaiting}</span>
                                            {q.enrollmentStatus?.isOpen ? (
                                                <span className="badge badge-active">Open</span>
                                            ) : (
                                                <span className="badge badge-inactive">Closed</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                ))
            )}

            <p style={{
                textAlign: 'center',
                marginTop: '2rem',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
            }}>
                Auto-refreshing every {POLL_INTERVAL / 1000} seconds • Holy Angel University — School of Computing
            </p>
        </div>
    );
}
