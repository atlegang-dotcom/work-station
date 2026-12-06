const mysql = require('mysql2');
const express = require('express');
const ws = express();

const sql = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

sql.getConnection((err, conn) => {
  if (err) {
    console.log(`EDG Workstation(WS.) database error: ${err.message}`);
    return;
  }
  console.log('index.js connected to EDG Workstation(WS.) successfully.');
  conn.release();
});

module.exports = { ws, sql };