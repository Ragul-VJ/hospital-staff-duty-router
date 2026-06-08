import React, { useState, useEffect, useCallback } from 'react';
import Layout from './Layout';
import { getStaff, getDuties, getAssignments, addAssignment, deleteAssignment } from '../api';

const Schedule = () => {
    const [staff, setStaff] = useState([]);
    const [duties, setDuties] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [filters, setFilters] = useState({ date: '', department: '' });
    const [newAssign, setNewAssign] = useState({ staffId: '', dutyId: '', date: '', department: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Load staff and duties on component mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [sRes, dRes] = await Promise.all([getStaff(), getDuties()]);
                setStaff(sRes.data.data);
                setDuties(dRes.data.data);
            } catch (err) {
                console.error('Failed to load data:', err);
            }
        };
        fetchData();
    }, []);

    // Define fetchAssignments using useCallback
    const fetchAssignments = useCallback(async () => {
        try {
            const params = {};
            if (filters.date) params.date = filters.date;
            if (filters.department) params.department = filters.department;
            const res = await getAssignments(params);
            setAssignments(res.data.data);
        } catch (err) {
            console.error('Failed to fetch assignments:', err);
        }
    }, [filters.date, filters.department]);

    // Fetch assignments when filters change
    useEffect(() => {
        fetchAssignments();
    }, [fetchAssignments]);

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newAssign.staffId || !newAssign.dutyId || !newAssign.date || !newAssign.department) {
            setError('All fields required');
            setTimeout(() => setError(''), 3000);
            return;
        }
        try {
            await addAssignment(newAssign);
            setSuccess('✓ Staff assigned successfully');
            setNewAssign({ staffId: '', dutyId: '', date: '', department: '' });
            fetchAssignments();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to create assignment');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Remove this assignment?')) {
            try {
                await deleteAssignment(id);
                setSuccess('✓ Assignment removed');
                fetchAssignments();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError('Failed to delete');
                setTimeout(() => setError(''), 3000);
            }
        }
    };

    const uniqueDepts = [...new Set(staff.map(s => s.department))];

    return (
        <Layout title="📅 Schedule & Assignments">
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            
            {/* Add Assignment Form */}
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '16px', marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>➕ Assign Staff to Duty</h3>
                <form onSubmit={handleAdd}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label>Staff Member</label>
                            <select 
                                className="form-control"
                                value={newAssign.staffId} 
                                onChange={e => setNewAssign({ ...newAssign, staffId: e.target.value })} 
                                required
                            >
                                <option value="">Select Staff</option>
                                {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Duty / Shift</label>
                            <select 
                                className="form-control"
                                value={newAssign.dutyId} 
                                onChange={e => setNewAssign({ ...newAssign, dutyId: e.target.value })} 
                                required
                            >
                                <option value="">Select Duty</option>
                                {duties.map(d => <option key={d.id} value={d.id}>{d.name} ({d.start_time}-{d.end_time})</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Date</label>
                            <input 
                                type="date" 
                                className="form-control"
                                value={newAssign.date} 
                                onChange={e => setNewAssign({ ...newAssign, date: e.target.value })} 
                                required 
                            />
                        </div>
                        <div className="form-group">
                            <label>Department</label>
                            <select 
                                className="form-control"
                                value={newAssign.department} 
                                onChange={e => setNewAssign({ ...newAssign, department: e.target.value })} 
                                required
                            >
                                <option value="">Select Department</option>
                                {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary">Create Assignment</button>
                </form>
            </div>

            {/* Filters */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Filter by Date</label>
                    <input 
                        type="date" 
                        value={filters.date} 
                        onChange={e => setFilters({ ...filters, date: e.target.value })} 
                    />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Filter by Department</label>
                    <select 
                        value={filters.department} 
                        onChange={e => setFilters({ ...filters, department: e.target.value })}
                    >
                        <option value="">All Departments</option>
                        {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <button 
                    className="btn btn-secondary" 
                    onClick={() => setFilters({ date: '', department: '' })}
                >
                    Clear Filters
                </button>
            </div>

            {/* Assignments Table */}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Staff Name</th>
                            <th>Role</th>
                            <th>Department</th>
                            <th>Duty/Shift</th>
                            <th>Shift Time</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {assignments.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center' }}>No assignments found</td>
                            </tr>
                        ) : (
                            assignments.map(a => (
                                <tr key={a.id}>
                                    <td>{a.date}</td>
                                    <td>{a.staff_name}</td>
                                    <td>{a.staff_role}</td>
                                    <td>{a.department}</td>
                                    <td>{a.duty_name}</td>
                                    <td>{a.shift_time}</td>
                                    <td>
                                        <button 
                                            className="btn btn-danger btn-sm" 
                                            onClick={() => handleDelete(a.id)}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
};

export default Schedule;