# EDG Workstation

Client management system for the Sales, R&D, Marketing and Web Development departments.

Sales staff capture clients, move them through a pipeline (Make Contact, Unreachable, Callback, Appointment Made, Not Interested), add notes and book appointments. Each user sees only the clients they own.

> **Status:** pre-production. Not hardened for internet exposure. Run it on a trusted network only. See [Security](#security).

## Tech stack

- Node.js 24 or newer (a dependency requires it)
- Express 4, server-rendered HTML (template strings)
- MySQL 8 or newer through `mysql2`
- `express-session` with `express-mysql-session` (sessions stored in MySQL)
- `express-fileupload` for profile images, stored on an SFTP server through `ssh2-sftp-client`

## Requirements

- Node.js 24+ and npm
- A running MySQL server and an empty database
- An SFTP server the app can write profile images to
- The static front-end assets in a `frontend/` folder (CSS, JS, images, vendor libraries)

## Project structure

```
index.js              App entry: middleware, sessions, route wiring, listen on 3000
server.js             Express app, static files, MySQL pool (exports ws, sql, sqlp)
db.js                 Creates the users table on startup
components/
  dashData.js         Sidebar menu entries (client, pipeline, park)
  head.js             Sidebar HTML for each page
  footer.js           Shared footer
  fileHandler.js      SFTP helper: SFTP((client) => ...)
routes/
  auth/auth.js        Register, login, logout, session middleware
  add.js              Add client, update status, create appointment
  view.js             Dashboard, client lists per pipeline, search
  ping.js             Health check
  dateTime.js         Date and time helper (Africa/Johannesburg)
frontend/             Static assets served at / (not in the repository)
```

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/atlegang-dotcom/work-station.git
cd work-station
npm install
```

### 2. Create the database and a dedicated user

Do not connect the app as `root`.

```sql
CREATE DATABASE edg_workstation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'edg_app'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON edg_workstation.* TO 'edg_app'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configure the environment

Create a `.env` file in the project root. Each line is a plain `KEY=value` pair: do not write `process.env.` in front of the key, and wrap values containing `#` or spaces in double quotes. Never commit this file.

```dotenv
# Database
DB_HOST=127.0.0.1
DB_USER=edg_app
DB_PASSWORD="choose-a-strong-password"
DB_NAME=edg_workstation
DB_ALLOW_PUBLIC_KEY=true      # local development only; leave unset elsewhere

# Sessions
WSSECRET="a-long-random-string-at-least-32-bytes"

# SFTP (profile images)
SFTP_HOST=127.0.0.1
SFTP_PORT=22
SFTP_USER=sftp-user
SFTP_PASSWORD="sftp-password"
authFilePath=/path/on/sftp/server/to/frontend/assets/pictures/
```

| Variable | Purpose |
|---|---|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection. The pool uses the default port 3306. |
| `DB_ALLOW_PUBLIC_KEY` | Lets the driver fetch the server’s RSA key over an unencrypted connection. The current code treats any non-empty value, including `false`, as on. Leave it unset outside a single local machine. |
| `WSSECRET` | Secret used to sign the session cookie. Required, or the app will not start. |
| `SFTP_HOST`, `SFTP_PORT`, `SFTP_USER`, `SFTP_PASSWORD` | SFTP server for profile images. |
| `authFilePath` | Remote folder for avatars. Must end with `/` and map to `frontend/assets/pictures/`, because avatars are served from `/assets/pictures/<username>.jpg`. |

### 4. Run

```bash
npm start
```

`npm start` runs `node --env-file=.env index.js`. The server listens on port 3000 (hard-coded in `index.js`). Check it with `http://localhost:3000/ping`.

> `npm test` only runs `node index.js` without loading `.env`. There is no test suite yet.

## Database

Tables created by the app on startup:

- `users` (`db.js`)
- `session` (`db.js`; currently unused)
- `sessions` (created by `express-mysql-session`)

Tables the code reads and writes but **does not create**. Create them before first use:

| Table | Columns used by the code |
|---|---|
| `clients` | `id`, `clientId`, `userId`, `name`, `contact`, `email`, `business`, `timestamp`, `industry`, `proposition`, `source`, `status` |
| `notes` | `clientId`, `userId`, `date`, `time`, `note`, `block` |
| `appointments` | `clientId`, `userId`, `date`, `venue`, `status` |

The column list comes from reading the queries. Column types and keys are not defined anywhere in the code, so confirm them against your existing database before relying on them. A starting point:

```sql
CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clientId VARCHAR(64) NOT NULL UNIQUE,
  userId VARCHAR(255) NOT NULL,
  name TEXT, contact TEXT, email TEXT, business TEXT,
  timestamp TEXT, industry TEXT, proposition TEXT, source TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'MakeContact',
  INDEX (userId), INDEX (status)
);

CREATE TABLE IF NOT EXISTS notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clientId VARCHAR(64) NOT NULL, userId VARCHAR(255) NOT NULL,
  date TEXT, time TEXT, note TEXT, block VARCHAR(32)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clientId VARCHAR(64) NOT NULL, userId VARCHAR(255) NOT NULL,
  date TEXT, venue TEXT, status VARCHAR(32) DEFAULT 'pending'
);
```

## Routes

**Public**

| Method | Path | Description |
|---|---|---|
| GET | `/ping` | Health check |
| GET | `/login` | Login form |
| POST | `/auth/login` | Log in |
| GET | `/user/register-umuntuuu` | Registration form |
| POST | `/auth/register` | Create an account (multipart, includes profile image) |
| GET | `/logout` | Destroy the session |
| GET | `/logged/muntu` | Shows the current session user |

**Requires login**

| Method | Path | Description |
|---|---|---|
| GET | `/` | Dashboard |
| GET | `/clients` | All of your clients |
| GET | `/clients/makecontact` | Clients with status `MakeContact` |
| GET | `/clients/unreachable` | Clients with status `Unreachable` |
| GET | `/clients/callback` | Clients with status `Callback` |
| GET | `/clients/appointment` | Clients with status `AppointmentMade` |
| GET | `/clients/notinterested` | Clients with status `NotInterested` |
| GET | `/search?name=` | Search your clients by name |
| GET / POST | `/forms/addclient`, `/client` | Add a client (starts as `MakeContact`) |
| GET / POST | `/forms/updateclient`, `/client/update` | Change a client’s status and add a note |
| GET / POST | `/forms/createappointment`, `/client/appointment` | Book an appointment |

Registration offers three departments: `Sales`, `R&D` and `P&M`. The department is stored on the user but does not yet restrict access to anything.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `ECONNREFUSED` to the database | MySQL is not running, or the host or port is wrong. |
| `Access denied for user` | Wrong credentials, or `.env` is not loaded. Start with `npm start`, and check that keys have no `process.env.` prefix. |
| `Server requested authentication using caching_sha2_password, which needs the server’s RSA public key` | Set `DB_ALLOW_PUBLIC_KEY=true` for local development, or connect over TLS. |
| `ER_BAD_DB_ERROR` | The database in `DB_NAME` does not exist yet. |
| `connect: Invalid username` from SFTP | `SFTP_USER` is undefined in the running process. Check the `.env` key names and the start command. |
| SFTP `ECONNREFUSED` | No SFTP server is listening. FTP servers (port 21) do not work with this client. |
| `Cannot find module 'nodemailer'` | `auth.js` requires it but `package.json` does not list it. Run `npm install nodemailer` or remove the import. |
| Pages load without styling | The `frontend/` folder is missing, or asset links do not resolve to `/assets/...`. |

## Security

This project has had a security review, and findings are tracked privately. Until they are closed:

- Run it on a trusted internal network only, behind HTTPS.
- Do not expose the registration route to untrusted users.
- Do not commit `.env`, and keep `node_modules` out of version control.

Report security concerns to the maintainer directly, not in a public issue.

## Known limitations

- The port (3000) is hard-coded.
- Timestamps on clients and notes are computed once at startup, not per request.
- Commit `package-lock.json` and install with `npm ci` for reproducible builds.