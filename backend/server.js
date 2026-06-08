const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const pool = require('./db/pool');
const db = require('./data/database');
const { authenticateToken } = require('./middleware/auth');
const authController = require('./controllers/authController');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Health check
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ success: true, message: 'Database connected' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Auth routes
app.post('/api/auth/login', authController.login);
app.get('/api/auth/verify', authenticateToken, authController.verify);

// Staff routes (GET public, others protected)
app.get('/api/staff', async (req, res) => {
    try {
        const data = await db.getStaff();
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/staff', authenticateToken, async (req, res) => {
    try {
        const { name, role, department } = req.body;
        if (!name || !role || !department) {
            return res.status(400).json({ success: false, error: 'All fields required' });
        }
        const newStaff = await db.addStaff({ name, role, department });
        res.json({ success: true, data: newStaff });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.put('/api/staff/:id', authenticateToken, async (req, res) => {
    try {
        const updated = await db.updateStaff(req.params.id, req.body);
        updated ? res.json({ success: true, data: updated }) : res.status(404).json({ success: false });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/staff/:id', authenticateToken, async (req, res) => {
    try {
        const deleted = await db.deleteStaff(req.params.id);
        deleted ? res.json({ success: true }) : res.status(404).json({ success: false });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Duty routes
app.get('/api/duties', async (req, res) => {
    try {
        const data = await db.getDuties();
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/duties', authenticateToken, async (req, res) => {
    try {
        const { name, startTime, endTime, department } = req.body;
        if (!name || !startTime || !endTime) {
            return res.status(400).json({ success: false, error: 'Name, startTime, endTime required' });
        }
        const newDuty = await db.addDuty({ name, startTime, endTime, department: department || 'All' });
        res.json({ success: true, data: newDuty });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.put('/api/duties/:id', authenticateToken, async (req, res) => {
    try {
        const updated = await db.updateDuty(req.params.id, req.body);
        updated ? res.json({ success: true, data: updated }) : res.status(404).json({ success: false });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/duties/:id', authenticateToken, async (req, res) => {
    try {
        const deleted = await db.deleteDuty(req.params.id);
        deleted ? res.json({ success: true }) : res.status(404).json({ success: false });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Assignment routes
app.get('/api/assignments', authenticateToken, async (req, res) => {
    try {
        const { date, department, dutyId, staffId } = req.query;
        let assignments;
        if (date || department || dutyId || staffId) {
            assignments = await db.getAssignmentsByFilters({ date, department, dutyId, staffId });
        } else {
            assignments = await db.getAssignments();
        }
        res.json({ success: true, data: assignments });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/assignments', authenticateToken, async (req, res) => {
    try {
        const { staffId, dutyId, date, department } = req.body;
        if (!staffId || !dutyId || !date || !department) {
            return res.status(400).json({ success: false, error: 'All fields required' });
        }
        const newAssignment = await db.addAssignment({ staffId, dutyId, date, department });
        res.json({ success: true, data: newAssignment });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/assignments/:id', authenticateToken, async (req, res) => {
    try {
        const deleted = await db.deleteAssignment(req.params.id);
        deleted ? res.json({ success: true }) : res.status(404).json({ success: false });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Router (public - no login needed)
app.post('/api/router/find-staff', async (req, res) => {
    try {
        const { department, date, dutyId } = req.body;
        if (!department || !date || !dutyId) {
            return res.status(400).json({ success: false, error: 'Department, date, dutyId required' });
        }
        const result = await db.routeDuty(department, date, dutyId);
        res.json({ 
            success: true, 
            data: result,
            message: result.length ? `Found ${result.length} staff` : 'No staff on duty'
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Departments (public)
app.get('/api/departments', async (req, res) => {
    try {
        const data = await db.getDepartments();
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Reset (protected)
app.post('/api/reset', authenticateToken, async (req, res) => {
    try {
        await db.resetDb();
        res.json({ success: true, message: 'Database reset' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server on http://localhost:${PORT}`);
    console.log(`🔐 Login: admin / admin123`);
});