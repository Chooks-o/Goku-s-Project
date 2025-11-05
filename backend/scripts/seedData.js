const db = require('../config/database');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    console.log('Starting database seeding...');

    // Create admin user with hashed password
    const password_hash = await bcrypt.hash('admin123', 10);

    const [adminResult] = await db.execute(
      `
      INSERT INTO users (employee_id, name, email, password_hash, role, department, position) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [
        'ADMIN001',
        'System Administrator',
        'admin@school.com',
        password_hash,
        'admin',
        'Administration',
        'System Admin',
      ]
    );

    console.log('Admin user created');

    // Create sample teacher
    const teacherPassword = await bcrypt.hash('teacher123', 10);
    await db.execute(
      `
      INSERT INTO users (employee_id, name, email, password_hash, role, department, position) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [
        'TCH001',
        'John Teacher',
        'teacher@school.com',
        teacherPassword,
        'teacher',
        'Mathematics',
        'Senior Teacher',
      ]
    );

    // Create sample staff
    const staffPassword = await bcrypt.hash('staff123', 10);
    await db.execute(
      `
      INSERT INTO users (employee_id, name, email, password_hash, role, department, position) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [
        'STF001',
        'Jane Staff',
        'staff@school.com',
        staffPassword,
        'staff',
        'Administration',
        'Office Assistant',
      ]
    );

    console.log('Sample users created');

    console.log('Database seeding completed successfully!');
    console.log('=== DEFAULT LOGINS ===');
    console.log('Admin: admin@school.com / admin123');
    console.log('Teacher: teacher@school.com / teacher123');
    console.log('Staff: staff@school.com / staff123');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    process.exit();
  }
};

seedData();
