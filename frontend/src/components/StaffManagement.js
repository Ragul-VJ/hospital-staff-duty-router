import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { getStaff, addStaff, updateStaff, deleteStaff, getDepartments } from '../api';

const StaffManagement = () => {
    const [staff, setStaff] = useState([]);
    const [departments, setDepartments] = useState([]); // Keep it, it's used in fetchDepartments
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [currentStaff, setCurrentStaff] = useState({ name: '', role: 'Doctor', department: '' });

    useEffect(() => {
        fetchStaff();
        fetchDepartments();
    }, []);

    const fetchStaff = async () => {
        try {
            const res = await getStaff();
            setStaff(res.data.data);
        } catch (err) {
            setError('Failed to load staff');
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await getDepartments();
            setDepartments(res.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentStaff.name || !currentStaff.role || !currentStaff.department) {
            setError('All fields required');
            return;
        }
        try {
            if (isEditing) {
                await updateStaff(currentStaff.id, currentStaff);
                setSuccess('Staff updated');
            } else {
                await addStaff(currentStaff);
                setSuccess('Staff added');
            }
            resetForm();
            fetchStaff();
            fetchDepartments();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Operation failed');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleEdit = (s) => {
        setIsEditing(true);
        setCurrentStaff(s);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this staff?')) {
            await deleteStaff(id);
            setSuccess('Deleted');
            fetchStaff();
            fetchDepartments();
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    const resetForm = () => {
        setIsEditing(false);
        setCurrentStaff({ name: '', role: 'Doctor', department: '' });
        setError('');
    };

    if (loading) return <div className="card">Loading staff...</div>;

    return (
        <Layout title="👩‍⚕️ Staff Management">
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <form onSubmit={handleSubmit}>
                <div className="grid-2">
                    <div className="form-group">
                        <input
                            placeholder="Full Name"
                            value={currentStaff.name}
                            onChange={(e) => setCurrentStaff({ ...currentStaff, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <select value={currentStaff.role} onChange={(e) => setCurrentStaff({ ...currentStaff, role: e.target.value })}>
                            <option>Doctor</option>
                            <option>Nurse</option>
                            <option>Technician</option>
                            <option>Admin</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <input
                            placeholder="Department"
                            value={currentStaff.department}
                            onChange={(e) => setCurrentStaff({ ...currentStaff, department: e.target.value })}
                            required
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="submit" className="btn btn-primary">{isEditing ? 'Update' : 'Add Staff'}</button>
                        {isEditing && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>}
                    </div>
                </div>
            </form>
            <div className="table-container">
                <table>
                    <thead>
                        <tr><th>Name</th><th>Role</th><th>Department</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {staff.map(s => (
                            <tr key={s.id}>
                                <td>{s.name}</td>
                                <td><span className="staff-badge">{s.role}</span></td>
                                <td>{s.department}</td>
                                <td>
                                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>Edit</button>
                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
};

export default StaffManagement;