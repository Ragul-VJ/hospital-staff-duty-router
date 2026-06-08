import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { getDepartments, getDuties, routeFindStaff } from '../api';

const DutyRouter = () => {
    const [departments, setDepartments] = useState([]);
    const [duties, setDuties] = useState([]);
    const [criteria, setCriteria] = useState({ department: '', date: '', dutyId: '' });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            const [deptRes, dutyRes] = await Promise.all([getDepartments(), getDuties()]);
            setDepartments(deptRes.data.data);
            setDuties(dutyRes.data.data);
        };
        fetchData();
    }, []);

    const handleRoute = async (e) => {
        e.preventDefault();
        if (!criteria.department || !criteria.date || !criteria.dutyId) {
            setError('Please select all fields');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const res = await routeFindStaff(criteria);
            setResult(res.data);
            if (res.data.data.length === 0) setError('No staff on duty');
        } catch {
            setError('Routing failed');
        } finally {
            setLoading(false);
        }
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <Layout title="🔍 Duty Router – Find Staff On Duty">
            <div className="alert alert-info">Select department, date, and shift to see who is scheduled.</div>
            <form onSubmit={handleRoute}>
                <div className="grid-2">
                    <select className="form-group" value={criteria.department} onChange={e => setCriteria({ ...criteria, department: e.target.value })} required>
                        <option value="">Select Department</option>
                        {departments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <input type="date" className="form-group" min={today} value={criteria.date} onChange={e => setCriteria({ ...criteria, date: e.target.value })} required />
                    <select className="form-group" value={criteria.dutyId} onChange={e => setCriteria({ ...criteria, dutyId: e.target.value })} required>
                        <option value="">Select Duty/Shift</option>
                        {duties.map(d => <option key={d.id} value={d.id}>{d.name} ({d.start_time}-{d.end_time})</option>)}
                    </select>
                    <div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Searching...' : 'Route & Find Staff'}</button>
                        <button type="button" className="btn btn-secondary" style={{ marginLeft: '0.5rem' }} onClick={() => setCriteria({ department: '', date: '', dutyId: '' })}>Clear</button>
                    </div>
                </div>
            </form>
            {error && <div className="alert alert-error">{error}</div>}
            {result && result.data.length > 0 && (
                <div className="router-result">
                    <h3>✅ Staff on duty for {criteria.department} on {criteria.date}</h3>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr><th>Name</th><th>Role</th><th>Department</th><th>Duty</th><th>Shift</th></tr>
                            </thead>
                            <tbody>
                                {result.data.map(s => (
                                    <tr key={s.id}>
                                        <td>{s.name}</td>
                                        <td><span className="staff-badge">{s.role}</span></td>
                                        <td>{s.department}</td>
                                        <td>{s.duty}</td>
                                        <td>{s.shift_time}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default DutyRouter;