const pool = require('../db/pool');

const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
};

// Staff operations
const getStaff = async () => {
    const result = await pool.query('SELECT * FROM staff ORDER BY name');
    return result.rows;
};

const addStaff = async (staffData) => {
    const id = generateId();
    const { name, role, department } = staffData;
    await pool.query(
        'INSERT INTO staff (id, name, role, department) VALUES ($1, $2, $3, $4)',
        [id, name, role, department]
    );
    return { id, name, role, department };
};

const updateStaff = async (id, staffData) => {
    const { name, role, department } = staffData;
    const result = await pool.query(
        'UPDATE staff SET name=$1, role=$2, department=$3 WHERE id=$4 RETURNING *',
        [name, role, department, id]
    );
    return result.rows[0] || null;
};

const deleteStaff = async (id) => {
    const result = await pool.query('DELETE FROM staff WHERE id=$1 RETURNING id', [id]);
    return result.rowCount > 0;
};

// Duty operations
const getDuties = async () => {
    const result = await pool.query('SELECT * FROM duties ORDER BY start_time');
    return result.rows;
};

const addDuty = async (dutyData) => {
    const id = generateId();
    const { name, startTime, endTime, department } = dutyData;
    await pool.query(
        'INSERT INTO duties (id, name, start_time, end_time, department) VALUES ($1, $2, $3, $4, $5)',
        [id, name, startTime, endTime, department || 'All']
    );
    return { id, name, startTime, endTime, department: department || 'All' };
};

const updateDuty = async (id, dutyData) => {
    const { name, startTime, endTime, department } = dutyData;
    const result = await pool.query(
        'UPDATE duties SET name=$1, start_time=$2, end_time=$3, department=$4 WHERE id=$5 RETURNING *',
        [name, startTime, endTime, department, id]
    );
    return result.rows[0] || null;
};

const deleteDuty = async (id) => {
    await pool.query('DELETE FROM assignments WHERE duty_id=$1', [id]);
    const result = await pool.query('DELETE FROM duties WHERE id=$1 RETURNING id', [id]);
    return result.rowCount > 0;
};

// Assignment operations
const getAssignments = async () => {
    const result = await pool.query(`
        SELECT a.*, s.name as staff_name, s.role as staff_role, d.name as duty_name,
               CONCAT(d.start_time, ' - ', d.end_time) as shift_time
        FROM assignments a
        JOIN staff s ON a.staff_id = s.id
        JOIN duties d ON a.duty_id = d.id
        ORDER BY a.date DESC
    `);
    return result.rows;
};

const getAssignmentsByFilters = async (filters) => {
    let query = `
        SELECT a.*, s.name as staff_name, s.role as staff_role, d.name as duty_name,
               CONCAT(d.start_time, ' - ', d.end_time) as shift_time
        FROM assignments a
        JOIN staff s ON a.staff_id = s.id
        JOIN duties d ON a.duty_id = d.id
        WHERE 1=1
    `;
    const values = [];
    let idx = 1;
    
    if (filters.date) {
        query += ` AND a.date = $${idx++}`;
        values.push(filters.date);
    }
    if (filters.department) {
        query += ` AND a.department = $${idx++}`;
        values.push(filters.department);
    }
    if (filters.dutyId) {
        query += ` AND a.duty_id = $${idx++}`;
        values.push(filters.dutyId);
    }
    if (filters.staffId) {
        query += ` AND a.staff_id = $${idx++}`;
        values.push(filters.staffId);
    }
    
    query += ` ORDER BY a.date DESC`;
    const result = await pool.query(query, values);
    return result.rows;
};

const addAssignment = async (assignmentData) => {
    const id = generateId();
    const { staffId, dutyId, date, department } = assignmentData;
    await pool.query(
        `INSERT INTO assignments (id, staff_id, duty_id, date, department)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, staffId, dutyId, date, department]
    );
    return { id, staffId, dutyId, date, department };
};

const deleteAssignment = async (id) => {
    const result = await pool.query('DELETE FROM assignments WHERE id=$1 RETURNING id', [id]);
    return result.rowCount > 0;
};

// Router function (public)
const routeDuty = async (department, date, dutyId) => {
    const query = `
        SELECT s.id, s.name, s.role, s.department, d.name as duty, 
               CONCAT(d.start_time, ' - ', d.end_time) as shift_time
        FROM assignments a
        JOIN staff s ON a.staff_id = s.id
        JOIN duties d ON a.duty_id = d.id
        WHERE a.department = $1 AND a.date = $2 AND a.duty_id = $3
    `;
    const result = await pool.query(query, [department, date, dutyId]);
    return result.rows;
};

const getDepartments = async () => {
    const result = await pool.query('SELECT DISTINCT department FROM staff ORDER BY department');
    return result.rows.map(r => r.department);
};

const resetDb = async () => {
    await pool.query('DELETE FROM assignments');
    await pool.query('DELETE FROM duties');
    await pool.query('DELETE FROM staff');
    
    const defaultStaff = [
        ['1', 'Dr. Sarah Johnson', 'Doctor', 'Cardiology'],
        ['2', 'Dr. Michael Chen', 'Doctor', 'Emergency'],
        ['3', 'Nurse Emily Brown', 'Nurse', 'Cardiology'],
        ['4', 'Nurse David Wilson', 'Nurse', 'Emergency'],
        ['5', 'Dr. Lisa Martinez', 'Doctor', 'Pediatrics'],
        ['6', 'Nurse James Taylor', 'Nurse', 'Pediatrics'],
        ['7', 'Technician Robert Lee', 'Technician', 'Radiology'],
    ];
    for (const s of defaultStaff) {
        await pool.query('INSERT INTO staff (id, name, role, department) VALUES ($1,$2,$3,$4)', s);
    }
    
    const defaultDuties = [
        ['d1', 'Morning Shift', '07:00:00', '15:00:00', 'All'],
        ['d2', 'Evening Shift', '15:00:00', '23:00:00', 'All'],
        ['d3', 'Night Shift', '23:00:00', '07:00:00', 'All'],
        ['d4', 'On-Call Doctor', '00:00:00', '23:59:00', 'Emergency'],
    ];
    for (const d of defaultDuties) {
        await pool.query('INSERT INTO duties (id, name, start_time, end_time, department) VALUES ($1,$2,$3,$4,$5)', d);
    }
    
    const defaultAssignments = [
        ['a1', '1', 'd1', '2026-05-01', 'Cardiology'],
        ['a2', '2', 'd2', '2026-05-01', 'Emergency'],
        ['a3', '3', 'd1', '2026-05-01', 'Cardiology'],
        ['a4', '4', 'd2', '2026-05-01', 'Emergency'],
        ['a5', '5', 'd1', '2026-05-02', 'Pediatrics'],
        ['a6', '6', 'd2', '2026-05-02', 'Pediatrics'],
    ];
    for (const a of defaultAssignments) {
        await pool.query('INSERT INTO assignments (id, staff_id, duty_id, date, department) VALUES ($1,$2,$3,$4,$5)', a);
    }
};

module.exports = {
    getStaff, addStaff, updateStaff, deleteStaff,
    getDuties, addDuty, updateDuty, deleteDuty,
    getAssignments, getAssignmentsByFilters, addAssignment, deleteAssignment,
    routeDuty, getDepartments, resetDb
};