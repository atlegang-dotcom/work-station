const {sqlp} = require('./server.js');

const tables = [
  "create table if not exists session(id varchar(255) primary key, user text, ip text, time text, country text, city text, timezone text, region text)",
  "create table if not exists users(userId varchar(255) primary key, email text, name text, username text, department text, password text, avatar text, salt text)"
]

const initTables = async () => {
  for (const q of tables) {
    await sqlp.query(q);
  }
}

module.exports = {initTables}