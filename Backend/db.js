const mysql = require('mysql2/promise');

// Settings come from environment variables (see .env.example).
const url = process.env.MYSQL_URL || process.env.DATABASE_URL;

const options = {
  // Objects sent in a request are treated as plain text, never as SQL
  stringifyObjects: true,
};

// Online databases such as TiDB Cloud only accept encrypted connections
if (process.env.DB_SSL === 'true') {
  options.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
}

const db = url
  ? mysql.createPool({ uri: url, ...options })
  : mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'liflow',
      ...options,
    });

module.exports = db;
