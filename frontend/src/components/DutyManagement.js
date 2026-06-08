import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { getDuties, addDuty, updateDuty, deleteDuty } from '../api';

const DutyManagement = () => {
    const [duties, setDuties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [currentDuty, setCurrentDuty] = useState({ name: '', startTime: '09:00', endTime: '17:00', department: 'All' });

    useEffect(() => { fetchDuties(); }, []);

    const fetchDuties = async () => {
        try {
            const res = await getDuties();
            setDuties(res.data.data);
        } catch {
            setError('Failed to load duties');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await updateDuty(currentDuty.id, currentDuty);
                setSuccess('Duty updated');
            } else {
                await addDuty(currentDuty);
                setSuccess('Duty added');
            }
            resetForm();
            fetchDuties();
            setTimeout(() => setSuccess(''), 3000);
        } catch {
            setError('Operation failed');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleEdit = (d) => {
        setIsEditing(true);
        setCurrentDuty(d);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete duty?')) {
            await deleteDuty(id);
            setSuccess('Deleted');
            fetchDuties();
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    const resetForm = () => {
        setIsEditing(false);
        setCurrentDuty({ name: '', startTime: '09:00', endTime: '17:00', department: 'All' });
        setError('');
    };

    if (loading) return <div className="card">Loading duties...</div>;

    return (
        <Layout title="⏰ Duty / Shift Management">
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <form onSubmit={handleSubmit}>
                <div className="grid-2">
                    <div className="form-group">
                        <input placeholder="Shift Name" value={currentDuty.name} onChange={(e) => setCurrentDuty({ ...currentDuty, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <input placeholder="Department" value={currentDuty.department} onChange={(e) => setCurrentDuty({ ...currentDuty, department: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <input type="time" value={currentDuty.startTime} onChange={(e) => setCurrentDuty({ ...currentDuty, startTime: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <input type="time" value={currentDuty.endTime} onChange={(e) => setCurrentDuty({ ...currentDuty, endTime: e.target.value })} required />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="submit" className="btn btn-primary">{isEditing ? 'Update' : 'Add Duty'}</button>
                        {isEditing && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>}
                    </div>
                </div>
            </form>
            <div className="table-container">
                <table>
                    <thead>
                        <tr><th>Shift</th><th>Department</th><th>Start</th><th>End</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {duties.map(d => (
                            <tr key={d.id}>
                                <td>{d.name}</td>
                                <td>{d.department}</td>
                                <td>{d.start_time}</td>
                                <td>{d.end_time}</td>
                                <td>
                                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(d)}>Edit</button>
                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
};

export default DutyManagement;