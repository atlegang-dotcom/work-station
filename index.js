const {ws, sql} = require('./server.js');
const {initTables} = require('./db.js');

const ping = require('./routes/ping.js');
// const add = require('./routes/add.js');
// const pipeline = require('./routes/view.js');
// const rds = require('./routes/R&D/add.js');
// const pm = require('./routes/P&M/add.js');
const auth = require('./routes/auth/auth.js');

const bodyParser = require('body-parser');
const file = require('express-fileupload');
const compress = require('compression');
// const ipHelper = require('request-ip');
const session = require('express-session');
const Storage = require('express-mysql-session')(session); 
const wsStorage = new Storage(
  {
    expiration: 3600000,
    createDatabaseTable: true
  },
  sql
);
// ws.use(ipHelper.mw());
ws.use(session({name: 'EDGCookie', secret: process.env.WSSECRET, store: wsStorage, resave: false, saveUninitialized: false, cookie: {maxAge: 3600000}}));
ws.use(bodyParser.json({limit: "50mb"})); 
ws.use(bodyParser.urlencoded({limit: "50mb", extended: true}));
ws.use(file());
ws.use(compress());

//EDG Workstation
ws.use(ping);

// Auth
ws.use(auth);

// EDG Auth Middleware
let userAuth = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    res.redirect('/login');
  }
};

//Sales Station
// ws.use(userAuth, add);
// ws.use(userAuth, pipeline);
//R&D Station
// ws.use(userAuth, rds);
//P&M Station
// ws.use(userAuth, pm);

initTables().then(() => {
  ws.listen(3000, () => {
    console.log({status: "success", message: "EDG Workstation Live, listening...", version: "1.0.2"});
  });
}).catch((err) => {
    console.error(err.message);
    process.exit(1);
});