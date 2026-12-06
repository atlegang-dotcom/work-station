const { date, time } = require('./dateTime.js');
const express = require('express');
const ping = express.Router();

ping.get('/ping', (req, res) => {

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>WS. Ping</title>
      </head>
      <body>
        <h1>EDG Workstation(WS.)</h1>
        <h3>Pong!</h3>
        <p>${date}</p>
        <p>${time}</p>
      </body>
    </html>
  `);
});

module.exports = ping;