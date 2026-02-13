'use client';

import { useState, useEffect, useCallback } from 'react';
import { COURSES, YEAR_LEVELS, POLL_INTERVAL } from '@/lib/constants';

export default function AdminPage() {
    const [activeTab, setActiveTab] = useState('schedules');

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">Admin Dashboard</h1>
                <p className="page-subtitle">Manage enrollment schedules and queues.</p>
            </div>

            <div className="tabs">
                <button className={`tab ${activeTab === 'schedules' ? 'active' : ''}`} onClick={() => setActiveTab('schedules')}>
                    📅 Schedules
                </button>
                <button className={`tab ${activeTab === 'queues' ? 'active' : ''}`} onClick={() => setActiveTab('queues')}>
                    📋 Queue Management
                </button>
            </div>

            {activeTab === 'schedules' && <ScheduleTab />}
            {activeTab === 'queues' && <QueueTab />}
        </div>
    );
}

/* =============== SCHEDULE TAB =============== */
function ScheduleTab() {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [error, setError] = useState('');

    const fetchSchedules = useCallback(async () => {
        try {
            const res = await fetch('/api/schedule');
            const data = await res.json();
            setSchedules(data.schedules || []);
        } catch {
            setError('Failed to load schedules.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

    async function handleDelete(rowIndex) {
        if (!confirm('Delete this schedule?')) return;
        try {
            await fetch(`/api/schedule?rowIndex=${rowIndex}`, { method: 'DELETE' });
            fetchSchedules();
        } catch {
            setError('Failed to delete.');
        }
    }

    function handleEdit(schedule) {
        setEditData(schedule);
        setShowModal(true);
    }

    function handleAdd() {
        setEditData(null);
        setShowModal(true);
    }

    function handleModalClose() {
        setShowModal(false);
        setEditData(null);
        fetchSchedules();
    }

    if (loading) return <div className="loading"><div className="spinner" /> Loading schedules...</div>;

    return (
        <>
            {error && <div className="alert alert-error">{error}</div>}

            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary btn-sm" onClick={handleAdd}>
                    + Add Schedule
                </button>
            </div>

            <div className="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Course</th>
                            <th>Year Level</th>
                            <th>Date</th>
                            <th>Start</th>
                            <th>End</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {schedules.length === 0 && (
                            <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No schedules configured yet.</td></tr>
                        )}
                        {schedules.map((s, i) => (
                            <tr key={i}>
                                <td>{s.course}</td>
                                <td>{s.yearLevel}</td>
                                <td>{s.date}</td>
                                <td>{s.startTime}</td>
                                <td>{s.endTime}</td>
                                <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>Edit</button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s._rowIndex)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && <ScheduleModal editData={editData} onClose={handleModalClose} />}
        </>
    );
}

/* =============== SCHEDULE MODAL =============== */
function ScheduleModal({ editData, onClose }) {
    const isEdit = !!editData;
    const [form, setForm] = useState({
        course: editData?.course || '',
        yearLevel: editData?.yearLevel || '',
        date: editData?.date || '',
        startTime: editData?.startTime || '',
        endTime: editData?.endTime || '',
        status: editData?.status || 'active',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const url = '/api/schedule';
            const method = isEdit ? 'PUT' : 'POST';
            const body = isEdit ? { ...form, rowIndex: editData._rowIndex } : form;

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to save.');
                setLoading(false);
                return;
            }
            onClose();
        } catch {
            setError('Network error.');
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">{isEdit ? 'Edit Schedule' : 'Add Schedule'}</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="alert alert-error">{error}</div>}

                    <div className="form-group">
                        <label className="form-label">Course</label>
                        <select name="course" className="form-select" value={form.course} onChange={handleChange} required>
                            <option value="">Select course</option>
                            {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Year Level</label>
                        <select name="yearLevel" className="form-select" value={form.yearLevel} onChange={handleChange} required>
                            <option value="">Select year level</option>
                            {YEAR_LEVELS.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Date</label>
                        <input name="date" className="form-input" type="date" value={form.date} onChange={handleChange} required />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Start Time</label>
                            <input name="startTime" className="form-input" type="time" value={form.startTime} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">End Time</label>
                            <input name="endTime" className="form-input" type="time" value={form.endTime} onChange={handleChange} required />
                        </div>
                    </div>

                    {isEdit && (
                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    )}

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Schedule'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* =============== QUEUE TAB =============== */
function QueueTab() {
    const [course, setCourse] = useState('');
    const [yearLevel, setYearLevel] = useState('');
    const [queueStatus, setQueueStatus] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchQueue = useCallback(async () => {
        if (!course || !yearLevel) return;
        try {
            const [statusRes, entriesRes] = await Promise.all([
                fetch(`/api/queue?course=${encodeURIComponent(course)}&yearLevel=${encodeURIComponent(yearLevel)}`),
                fetch(`/api/queue/entries?course=${encodeURIComponent(course)}&yearLevel=${encodeURIComponent(yearLevel)}`),
            ]);
            const statusData = await statusRes.json();
            const entriesData = await entriesRes.json();
            setQueueStatus(statusData);
            setEntries(entriesData.entries || []);
            setError('');
        } catch {
            setError('Failed to load queue.');
        }
    }, [course, yearLevel]);

    useEffect(() => {
        if (course && yearLevel) {
            setLoading(true);
            fetchQueue().finally(() => setLoading(false));
        }
    }, [course, yearLevel, fetchQueue]);

    // Polling
    useEffect(() => {
        if (!course || !yearLevel) return;
        const interval = setInterval(fetchQueue, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [course, yearLevel, fetchQueue]);

    async function handleCallNext() {
        setActionLoading(true);
        try {
            const res = await fetch('/api/queue/next', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ course, yearLevel }),
            });
            const data = await res.json();
            if (!data.success) setError(data.message);
            fetchQueue();
        } catch {
            setError('Failed to call next.');
        } finally {
            setActionLoading(false);
        }
    }

    async function handleSkip() {
        setActionLoading(true);
        try {
            const res = await fetch('/api/queue/skip', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ course, yearLevel }),
            });
            const data = await res.json();
            if (!data.success) setError(data.message);
            fetchQueue();
        } catch {
            setError('Failed to skip.');
        } finally {
            setActionLoading(false);
        }
    }

    async function handleResetAll() {
        if (!confirm('Are you sure you want to RESET ALL QUEUES? This cannot be undone.')) return;
        try {
            await fetch('/api/queue', { method: 'DELETE' });
            setQueueStatus(null);
            setEntries([]);
            alert('All queues have been reset.');
        } catch {
            setError('Failed to reset.');
        }
    }

    return (
        <>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="filter-bar">
                <select className="form-select" value={course} onChange={e => setCourse(e.target.value)}>
                    <option value="">Select Course</option>
                    {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select className="form-select" value={yearLevel} onChange={e => setYearLevel(e.target.value)}>
                    <option value="">Select Year Level</option>
                    {YEAR_LEVELS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <button className="btn btn-danger btn-sm" onClick={handleResetAll}>
                    🔄 Reset All Queues
                </button>
            </div>

            {!course || !yearLevel ? (
                <div className="alert alert-info">Select a course and year level to manage a queue.</div>
            ) : loading ? (
                <div className="loading"><div className="spinner" /> Loading queue...</div>
            ) : (
                <>
                    {/* Queue Action Bar */}
                    <div className="action-bar">
                        <div className="action-bar-serving">
                            Now Serving: <strong>#{queueStatus?.nowServing || '—'}</strong>
                            &nbsp;&nbsp;|&nbsp;&nbsp;
                            Waiting: <strong>{queueStatus?.totalWaiting || 0}</strong>
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={handleCallNext} disabled={actionLoading}>
                            ▶ Call Next
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={handleSkip} disabled={actionLoading}>
                            ⏭ Skip
                        </button>
                    </div>

                    {/* Entries Table */}
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Student Name</th>
                                    <th>Student ID</th>
                                    <th>Status</th>
                                    <th>Registered</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.length === 0 && (
                                    <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No students in this queue.</td></tr>
                                )}
                                {entries.map((entry, i) => (
                                    <tr key={i} style={entry.status === 'serving' ? { background: 'rgba(249,115,22,0.08)' } : {}}>
                                        <td style={{ fontWeight: 700 }}>{entry.queueNumber}</td>
                                        <td>{entry.studentName}</td>
                                        <td>{entry.studentId}</td>
                                        <td><span className={`badge badge-${entry.status}`}>{entry.status}</span></td>
                                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {entry.registeredAt ? new Date(entry.registeredAt).toLocaleString() : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </>
    );
}
