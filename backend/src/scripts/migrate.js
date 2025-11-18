import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || 'jack';
const DB_NAME = process.env.DB_NAME || 'college_event_hub';

const createTables = async () => {
  let connection;

  try {
    // First, create database if it doesn't exist
    const tempConnection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
    });

    await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    console.log(`✓ Database '${DB_NAME}' created or already exists`);
    await tempConnection.end();

    // Connect to the database
    connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
    });

    // Create Users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(255),
        college VARCHAR(255),
        department VARCHAR(100),
        year VARCHAR(50),
        role ENUM('student', 'admin', 'superadmin') DEFAULT 'student',
        profile_image VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      )
    `);
    console.log('✓ Users table created');

    // Create Events table (image stored in LONGTEXT to allow base64 payloads)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS events (
        id VARCHAR(36) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description LONGTEXT,
        image LONGTEXT,
        image_name VARCHAR(255),
        image_type VARCHAR(100),
        date DATE NOT NULL,
        time TIME NOT NULL,
        location VARCHAR(255),
        category VARCHAR(100),
        organizer_id VARCHAR(36),
        status ENUM('pending', 'pending_superadmin', 'approved', 'rejected') DEFAULT 'pending',
        max_participants INT DEFAULT 100,
        current_participants INT DEFAULT 0,
        requirements LONGTEXT,
        tags JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_status (status),
        INDEX idx_date (date),
        INDEX idx_category (category)
      )
    `);
    console.log('✓ Events table created');

    // Create Approvals table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS approvals (
        id VARCHAR(36) PRIMARY KEY,
        event_id VARCHAR(36) NOT NULL,
        type VARCHAR(100) DEFAULT 'event_create',
        name VARCHAR(255),
        submitted_by VARCHAR(255),
        source_type VARCHAR(100) DEFAULT 'Event',
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        level ENUM('admin', 'superadmin') DEFAULT 'admin',
        comments LONGTEXT,
        reviewed_by VARCHAR(36),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_status (status),
        INDEX idx_level (level),
        INDEX idx_event_id (event_id)
      )
    `);
    console.log('✓ Approvals table created');

    // Create Registrations table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS registrations (
        id VARCHAR(36) PRIMARY KEY,
        event_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        student_email VARCHAR(255),
        department VARCHAR(100),
        year VARCHAR(50),
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        checked_in BOOLEAN DEFAULT FALSE,
        check_in_time TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_registration (event_id, user_id),
        INDEX idx_status (status),
        INDEX idx_event_id (event_id),
        INDEX idx_user_id (user_id)
      )
    `);
    console.log('✓ Registrations table created');

    // Create Feedback table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS feedback (
        id VARCHAR(36) PRIMARY KEY,
        event_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        rating INT CHECK (rating >= 1 AND rating <= 5),
        comment LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_feedback (event_id, user_id),
        INDEX idx_event_id (event_id),
        INDEX idx_user_id (user_id),
        INDEX idx_rating (rating)
      )
    `);
    console.log('✓ Feedback table created');

    // Create Comments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS comments (
        id VARCHAR(36) PRIMARY KEY,
        event_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        comment LONGTEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_event_id (event_id),
        INDEX idx_user_id (user_id)
      )
    `);
    console.log('✓ Comments table created');

    console.log('\n✓ All tables created successfully!');
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Migration Error:', error.message);
    console.error('Full Error:', error);
    if (connection) await connection.end();
    process.exit(1);
  }
};

createTables();
