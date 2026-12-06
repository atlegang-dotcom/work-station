const mysql = require('mysql2');
const path = require('path');
const express = require('express');
const ws = express();

ws.use(express.static(path.join(__dirname, 'frontend')));

const sql = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY,
  waitForConnections: true,
  connectionLimit: 10
});

sql.getConnection((err, conn) => {
  if (err) {
    console.log(`error: ${err.message}`);
    return;
  }
  console.log('connected to Workstation(WS.) successfully.');
  conn.release();
});

module.exports = { ws, sql, sqlp: sql.promise() };