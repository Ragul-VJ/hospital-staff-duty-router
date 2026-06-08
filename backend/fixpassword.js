const bcrypt = require('bcrypt');
const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'hospital_duty',
    password: 'Ragul123',
    port: 1802,
});

async function fixAdminPassword() {
    try {
        // Hash the password 'admin123'
        const hash = await bcrypt.hash('admin123', 10);
        console.log('Generated hash:', hash);
        
        // Delete existing admin
        await pool.query("DELETE FROM users WHERE username = 'admin'");
        console.log('Removed old admin user');
        
        // Insert new admin
        await pool.query(
            "INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4)",
            ['admin', 'admin@hospital.com', hash, 'admin']
        );
        console.log('✅ Admin user created successfully!');
        console.log('   Username: admin');
        console.log('   Password: admin123');
        
        // Verify
        const result = await pool.query("SELECT id, username, email, role FROM users WHERE username = 'admin'");
        console.log('✅ Verification:', result.rows[0]);
        
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

fixAdminPassword();