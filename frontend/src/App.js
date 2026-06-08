import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import StaffManagement from './components/StaffManagement';
import DutyManagement from './components/DutyManagement';
import Schedule from './components/Schedule';
import DutyRouter from './components/DutyRouter';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { resetDatabase, verifyToken } from './api';

function Navigation({ isAuthenticated, logout }) {
    const location = useLocation();

    if (!isAuthenticated) return null;

    return (
        <nav className="navbar">
            <div className="container">
                <div className="nav-brand">🏥 HOSPITAL DUTY ROUTER</div>
                <ul className="nav-links">
                    <li><Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link></li>
                    <li><Link to="/staff" className={location.pathname === '/staff' ? 'active' : ''}>Staff</Link></li>
                    <li><Link to="/duties" className={location.pathname === '/duties' ? 'active' : ''}>Duties</Link></li>
                    <li><Link to="/schedule" className={location.pathname === '/schedule' ? 'active' : ''}>Schedule</Link></li>
                    <li><Link to="/router" className={location.pathname === '/router' ? 'active' : ''}>Router</Link></li>
                </ul>
                <button className="btn" style={{ background: '#dc2626' }} onClick={logout}>Logout</button>
            </div>
        </nav>
    );
}

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    await verifyToken();
                    setIsAuthenticated(true);
                } catch {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
    };

    const handleReset = async () => {
        if (window.confirm('Reset database to default?')) {
            try {
                await resetDatabase();
                alert('Database reset!');
                window.location.reload();
            } catch {
                alert('Reset failed - admin only');
            }
        }
    };

    if (loading) return <div className="card">Loading...</div>;

    return (
        <BrowserRouter>
            <Navigation isAuthenticated={isAuthenticated} logout={logout} />
            <div className="container" style={{ padding: '2rem 0' }}>
                {isAuthenticated && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                        <button onClick={handleReset} className="btn btn-secondary btn-sm">Reset Database</button>
                    </div>
                )}
                <Routes>
                    <Route path="/login" element={<Login setAuthenticated={setIsAuthenticated} />} />
                    <Route path="/dashboard" element={
                        <ProtectedRoute isAuthenticated={isAuthenticated}>
                            <Dashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/staff" element={
                        <ProtectedRoute isAuthenticated={isAuthenticated}>
                            <StaffManagement />
                        </ProtectedRoute>
                    } />
                    <Route path="/duties" element={
                        <ProtectedRoute isAuthenticated={isAuthenticated}>
                            <DutyManagement />
                        </ProtectedRoute>
                    } />
                    <Route path="/schedule" element={
                        <ProtectedRoute isAuthenticated={isAuthenticated}>
                            <Schedule />
                        </ProtectedRoute>
                    } />
                    <Route path="/router" element={<DutyRouter />} />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;