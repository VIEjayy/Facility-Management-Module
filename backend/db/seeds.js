import bcrypt from 'bcryptjs';
import db, { run, initDB } from './db.js';

const seed = async () => {
  console.log('Starting database seeding...');
  
  // Make sure tables exist
  await initDB();

  // Clear existing data
  await run('DELETE FROM date_blocks');
  await run('DELETE FROM facilities');
  await run('DELETE FROM users');
  console.log('Cleared existing database tables.');

  // Hash standard password "password123"
  const passwordHash = await bcrypt.hash('password123', 10);

  // Seed Users
  const users = [
    { id: 'u1', name: 'Maria Santos', email: 'maria@school.edu', password_hash: passwordHash, role: 'admin', subtype: 'gbmo', department: 'Administration', is_verified: 1, created_at: '2025-01-05' },
    { id: 'u2', name: 'Juan dela Cruz', email: 'juan@school.edu', password_hash: passwordHash, role: 'faculty', subtype: 'regular', department: 'Engineering', is_verified: 1, created_at: '2025-01-08' },
    { id: 'u3', name: 'Ana Reyes', email: 'ana@school.edu', password_hash: passwordHash, role: 'student', subtype: 'college', department: 'BSIT', is_verified: 1, created_at: '2025-02-10' },
    { id: 'u4', name: 'Pedro Lim', email: 'pedro@school.edu', password_hash: passwordHash, role: 'staff', subtype: 'venue_coordinator', department: 'Operations', is_verified: 1, created_at: '2025-02-14' },
    { id: 'u5', name: 'Rosa Flores', email: 'rosa@school.edu', password_hash: passwordHash, role: 'student', subtype: 'college', department: 'BSBA', is_verified: 0, created_at: '2025-03-01' },
    { id: 'u6', name: 'Carlos Tan', email: 'carlos@school.edu', password_hash: passwordHash, role: 'faculty', subtype: 'advisor', department: 'Science', is_verified: 1, created_at: '2025-03-05' },
    { id: 'u7', name: 'Elena Cruz', email: 'elena@school.edu', password_hash: passwordHash, role: 'staff', subtype: 'security', department: 'Security', is_verified: 1, created_at: '2025-03-12' },
    { id: 'u8', name: 'Miguel Bautista', email: 'miguel@school.edu', password_hash: passwordHash, role: 'guest', subtype: 'external_client', department: '', is_verified: 1, created_at: '2025-04-01' },
  ];

  for (const u of users) {
    await run(
      `INSERT INTO users (id, name, email, password_hash, role, subtype, department, is_verified, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [u.id, u.name, u.email, u.password_hash, u.role, u.subtype, u.department, u.is_verified, u.created_at]
    );
  }
  console.log(`Seeded ${users.length} users with standard password: password123`);

  // Seed Facilities
  const facilities = [
    { id: 'f1', name: 'Main Auditorium', type: 'hall', capacity: 800, created_at: '2025-01-10' },
    { id: 'f2', name: 'Chapel', type: 'hall', capacity: 400, created_at: '2025-01-10' },
    { id: 'f3', name: 'Gymnasium', type: 'court', capacity: 600, created_at: '2025-01-10' },
    { id: 'f4', name: 'Conference Room A', type: 'room', capacity: 30, created_at: '2025-02-01' },
    { id: 'f5', name: 'Conference Room B', type: 'room', capacity: 25, created_at: '2025-02-01' },
    { id: 'f6', name: 'Computer Lab 1', type: 'lab', capacity: 40, created_at: '2025-02-15' },
    { id: 'f7', name: 'Sports Field', type: 'field', capacity: 200, created_at: '2025-03-01' },
    { id: 'f8', name: 'AVR Room', type: 'room', capacity: 60, created_at: '2025-03-10' },
  ];

  for (const f of facilities) {
    await run(
      `INSERT INTO facilities (id, name, type, capacity, created_at) 
       VALUES (?, ?, ?, ?, ?)`,
      [f.id, f.name, f.type, f.capacity, f.created_at]
    );
  }
  console.log(`Seeded ${facilities.length} facilities.`);

  // Seed Blocks
  const blocks = [
    { id: 'b1', facility_id: 'f1', date_start: '2026-06-01', date_end: '2026-06-03', reason: 'Annual maintenance and deep cleaning', blocked_by: 'maria@school.edu', created_at: '2026-05-20' },
    { id: 'b2', facility_id: 'f3', date_start: '2026-05-28', date_end: '2026-05-30', reason: 'Graduation ceremony setup', blocked_by: 'maria@school.edu', created_at: '2026-05-15' },
    { id: 'b3', facility_id: 'f7', date_start: '2025-12-20', date_end: '2025-12-26', reason: 'Christmas holiday closure', blocked_by: 'maria@school.edu', created_at: '2025-12-15' },
  ];

  for (const b of blocks) {
    await run(
      `INSERT INTO date_blocks (id, facility_id, date_start, date_end, reason, blocked_by, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [b.id, b.facility_id, b.date_start, b.date_end, b.reason, b.blocked_by, b.created_at]
    );
  }
  console.log(`Seeded ${blocks.length} date blocks.`);
  console.log('Database seeding successfully finished.');
  
  db.close();
};

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
