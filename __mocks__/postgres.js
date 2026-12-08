// Unit tests never open a database connection (hasPostgres() is false under
// NODE_ENV=test). This stub only keeps Jest from parsing the ESM driver.
module.exports = function postgres() {
  throw new Error('postgres is not available in unit tests')
}
