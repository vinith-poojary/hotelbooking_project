const pool = require('../config/database');

pool.query('SELECT id, name, address, city, state, mapImage FROM hotels WHERE name LIKE "%kediyoor%" LIMIT 1', (err, rows) => {
  if (err) {
    console.error(err);
  } else {
    console.log(JSON.stringify(rows, null, 2));
  }
  pool.end();
});
