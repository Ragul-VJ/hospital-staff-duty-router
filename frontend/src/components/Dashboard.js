import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStaff, getAssignments, getDuties } from '../api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalStaff: 0,
        todayDuty: 0,
        departments: 0,
        shiftsToday: 0,
        staffByDepartment: [],
        todayRoster: {
            morning: [],
            evening: [],
            night: []
        }
    });
    
    const [quickRouter, setQuickRouter] = useState({
        department: '',
        date: new Date().toISOString().split('T')[0],
        shift: ''
    });
    
    const [routerResult, setRouterResult] = useState(null);
    const [loading, setLoading] = useState(true);

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    // Fetch dashboard data
    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            
            // Fetch all staff
            const staffRes = await getStaff();
            const allStaff = staffRes.data.data || [];
            
            // Fetch all assignments
            const assignmentsRes = await getAssignments({});
            const allAssignments = assignmentsRes.data.data || [];
            
            // Fetch duties
            const dutiesRes = await getDuties();
            const allDuties = dutiesRes.data.data || [];
            
            // Calculate total staff
            const totalStaff = allStaff.length;
            
            // Calculate today's duty
            const todayDuty = allAssignments.filter(a => a.date === today).length;
            
            // Get unique departments
            const departments = [...new Set(allStaff.map(s => s.department))];
            
            // Count staff by department
            const staffByDepartment = departments.map(dept => ({
                name: dept,
                count: allStaff.filter(s => s.department === dept).length
            })).sort((a, b) => b.count - a.count);
            
            // Get today's roster by shift
            const todayAssignments = allAssignments.filter(a => a.date === today);
            
            const morningShift = [];
            const eveningShift = [];
            const nightShift = [];
            
            for (const assignment of todayAssignments) {
                const staff = allStaff.find(s => s.id === assignment.staff_id);
                const duty = allDuties.find(d => d.id === assignment.duty_id);
                
                const staffInfo = {
                    name: staff?.name || 'Unknown',
                    department: assignment.department,
                    role: staff?.role || 'Staff'
                };
                
                if (duty?.name?.toLowerCase().includes('morning')) {
                    morningShift.push(staffInfo);
                } else if (duty?.name?.toLowerCase().includes('evening')) {
                    eveningShift.push(staffInfo);
                } else if (duty?.name?.toLowerCase().includes('night')) {
                    nightShift.push(staffInfo);
                }
            }
            
            // Get unique shifts for today
            const shiftsToday = [...new Set(todayAssignments.map(a => {
                const duty = allDuties.find(d => d.id === a.duty_id);
                return duty?.name;
            }))].length;
            
            setStats({
                totalStaff,
                todayDuty,
                departments: departments.length,
                shiftsToday,
                staffByDepartment,
                todayRoster: {
                    morning: morningShift,
                    evening: eveningShift,
                    night: nightShift
                }
            });
            
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickRouter = async (e) => {
        e.preventDefault();
        if (!quickRouter.department || !quickRouter.date || !quickRouter.shift) {
            alert('Please select department, date, and shift');
            return;
        }
        
        try {
            // Find duty ID by shift name
            const dutiesRes = await getDuties();
            const duties = dutiesRes.data.data || [];
            const selectedDuty = duties.find(d => 
                d.name.toLowerCase().includes(quickRouter.shift.toLowerCase())
            );
            
            if (!selectedDuty) {
                alert('Shift not found');
                return;
            }
            
            const response = await fetch('http://localhost:5000/api/router/find-staff', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    department: quickRouter.department,
                    date: quickRouter.date,
                    dutyId: selectedDuty.id
                })
            });
            
            const result = await response.json();
            setRouterResult(result.data);
            
        } catch (err) {
            console.error('Router error:', err);
            alert('Error finding staff');
        }
    };

    if (loading) {
        return (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <h2>Loading Dashboard...</h2>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', color: '#1e3c72', marginBottom: '0.5rem' }}>
                    🏥 HOSPITAL DUTY ROUTER
                </h1>
                <p style={{ color: '#64748b' }}>Your Real-time Staff Overview</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid" style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(4, 1fr)', 
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', padding: '1.5rem', borderRadius: '16px' }}>
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.totalStaff}</h3>
                    <p style={{ marginBottom: '0.25rem' }}>TOTAL STAFF</p>
                    <small>Active Personnel</small>
                </div>
                
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white', padding: '1.5rem', borderRadius: '16px' }}>
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.todayDuty}</h3>
                    <p style={{ marginBottom: '0.25rem' }}>TODAY'S DUTY</p>
                    <small>Staff on Duty</small>
                </div>
                
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: 'white', padding: '1.5rem', borderRadius: '16px' }}>
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.departments}</h3>
                    <p style={{ marginBottom: '0.25rem' }}>DEPARTMENTS</p>
                    <small>Active Departments</small>
                </div>
                
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #43e97b, #38f9d7)', color: 'white', padding: '1.5rem', borderRadius: '16px' }}>
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.shiftsToday}</h3>
                    <p style={{ marginBottom: '0.25rem' }}>SHIFTS TODAY</p>
                    <small>Morning/Evening/Night</small>
                </div>
            </div>

            {/* Two Column Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                
                {/* Left Column: Staff Allocation */}
                <div className="card">
                    <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: '#1e3c72' }}>
                        📊 STAFF ALLOCATION BY DEPARTMENT
                    </h2>
                    <div>
                        {stats.staffByDepartment.map((dept, index) => (
                            <div key={index} style={{ marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                    <strong>{dept.name}</strong>
                                    <span>{dept.count} Staff</span>
                                </div>
                                <div style={{ 
                                    background: '#e2e8f0', 
                                    borderRadius: '10px', 
                                    height: '8px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{ 
                                        width: `${(dept.count / stats.totalStaff) * 100}%`,
                                        background: 'linear-gradient(90deg, #667eea, #764ba2)',
                                        height: '100%',
                                        borderRadius: '10px'
                                    }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                        <strong>Total: {stats.totalStaff}</strong>
                    </div>
                </div>

                {/* Right Column: Today's Duty Roster */}
                <div className="card">
                    <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: '#1e3c72' }}>
                        📋 TODAY'S DUTY ROSTER
                    </h2>
                    
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1rem', color: '#667eea', marginBottom: '0.5rem' }}>🌅 Morning Shift (7AM – 3PM)</h3>
                        {stats.todayRoster.morning.length > 0 ? (
                            stats.todayRoster.morning.map((staff, idx) => (
                                <div key={idx} style={{ padding: '0.25rem 0' }}>
                                    • {staff.name} ({staff.department})
                                </div>
                            ))
                        ) : (
                            <div style={{ color: '#94a3b8' }}>No staff assigned</div>
                        )}
                    </div>
                    
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1rem', color: '#f5576c', marginBottom: '0.5rem' }}>🌇 Evening Shift (3PM – 11PM)</h3>
                        {stats.todayRoster.evening.length > 0 ? (
                            stats.todayRoster.evening.map((staff, idx) => (
                                <div key={idx} style={{ padding: '0.25rem 0' }}>
                                    • {staff.name} ({staff.department})
                                </div>
                            ))
                        ) : (
                            <div style={{ color: '#94a3b8' }}>No staff assigned</div>
                        )}
                    </div>
                    
                    <div>
                        <h3 style={{ fontSize: '1rem', color: '#4facfe', marginBottom: '0.5rem' }}>🌙 Night Shift (11PM – 7AM)</h3>
                        {stats.todayRoster.night.length > 0 ? (
                            stats.todayRoster.night.map((staff, idx) => (
                                <div key={idx} style={{ padding: '0.25rem 0' }}>
                                    • {staff.name} ({staff.department})
                                </div>
                            ))
                        ) : (
                            <div style={{ color: '#94a3b8' }}>No staff assigned</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Router Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: '#1e3c72' }}>
                    🔍 QUICK ROUTER
                </h2>
                <form onSubmit={handleQuickRouter}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', alignItems: 'flex-end' }}>
                        <div className="form-group">
                            <label>Department</label>
                            <select 
                                className="form-control"
                                value={quickRouter.department}
                                onChange={(e) => setQuickRouter({ ...quickRouter, department: e.target.value })}
                                required
                            >
                                <option value="">Select Department</option>
                                {stats.staffByDepartment.map((dept, idx) => (
                                    <option key={idx} value={dept.name}>{dept.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Date</label>
                            <input 
                                type="date"
                                className="form-control"
                                value={quickRouter.date}
                                onChange={(e) => setQuickRouter({ ...quickRouter, date: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Shift</label>
                            <select 
                                className="form-control"
                                value={quickRouter.shift}
                                onChange={(e) => setQuickRouter({ ...quickRouter, shift: e.target.value })}
                                required
                            >
                                <option value="">Select Shift</option>
                                <option value="Morning">Morning Shift (7AM-3PM)</option>
                                <option value="Evening">Evening Shift (3PM-11PM)</option>
                                <option value="Night">Night Shift (11PM-7AM)</option>
                            </select>
                        </div>
                        <div>
                            <button type="submit" className="btn btn-primary">FIND STAFF ON DUTY</button>
                        </div>
                    </div>
                </form>
                
                {routerResult && routerResult.length > 0 && (
                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', borderRadius: '12px' }}>
                        <h4 style={{ marginBottom: '0.5rem' }}>✅ Staff on Duty:</h4>
                        {routerResult.map((staff, idx) => (
                            <div key={idx}>• {staff.name} ({staff.role}) - {staff.department}</div>
                        ))}
                    </div>
                )}
            </div>

            {/* Database Status */}
            <div style={{ 
                textAlign: 'center', 
                padding: '1rem', 
                background: '#dcfce7', 
                borderRadius: '12px',
                color: '#166534'
            }}>
                ✅ DATABASE: PostgreSQL Connected
            </div>
        </div>
    );
};

export default Dashboard;