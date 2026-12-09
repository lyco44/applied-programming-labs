const { fetchUsers } = require('./api.js');
const { filterUsersByCity, sortUsersByName } = require('./utils.js');
const { printUsers } = require('./report.cjs');

async function main() {
  const city = process.argv[2] || 'Gwenborough';
  const users = sortUsersByName(await fetchUsers());
  console.log('Отримано користувачів: ' + users.length);
  printUsers('Усі користувачі за ім’ям', users);
  printUsers('Місто ' + city, filterUsersByCity(users, city));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
