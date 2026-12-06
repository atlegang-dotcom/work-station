const Client = require('ssh2-sftp-client');

const SFTP = async (fn) => {
  const sftp = new Client({
    readyTimeout: 60000
  });

  try {
    await sftp.connect({
      host: process.env.SFTP_HOST,
      port: process.env.SFTP_PORT,
      username: process.env.SFTP_USER,
      password: process.env.SFTP_PASSWORD
    });

    return await fn(sftp);
  } finally {
    await sftp.end().catch(() => {});
  }
}

module.exports = {SFTP};