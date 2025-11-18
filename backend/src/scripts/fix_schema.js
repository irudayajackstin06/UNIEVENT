import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'college_event_hub';

async function fixSchema() {
  let connection;
  try {
    connection = await mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASSWORD, database: DB_NAME });
    console.log(`Connected to ${DB_NAME} as ${DB_USER}`);

    // Check current column type for `image`
    const [cols] = await connection.execute(
      `SHOW COLUMNS FROM events LIKE 'image'`
    );

    if (!cols || (Array.isArray(cols) && cols.length === 0)) {
      console.warn('events table or image column not found. Make sure migrations have been run.');
    } else {
      const col = cols[0];
      const type = col.Type || col.type || '';
      console.log('Current `events.image` column type:', type);
      // If it is VARCHAR or similar short type, alter to LONGTEXT
      if (/^varchar\(/i.test(type) || /^(text|tinytext|mediumtext)/i.test(type) === false) {
        console.log('Altering `events.image` column to LONGTEXT...');
        await connection.execute(`ALTER TABLE events MODIFY COLUMN image LONGTEXT`);
        console.log('✓ Column altered to LONGTEXT');
      } else {
        console.log('No alteration needed for `events.image`.');
      }
    }

    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error('Error while fixing schema:', err && err.message ? err.message : err);
    if (connection) await connection.end();
    process.exit(1);
  }
}

fixSchema();
