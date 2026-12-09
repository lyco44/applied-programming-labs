function printUsers(label, users) {
  console.log(label + ':');
  for (const user of users) {
    console.log('  ' + user.name + ' — ' + user.address.city);
  }
  if (!users.length) console.log('  Користувачів не знайдено.');
}

module.exports = { printUsers };
