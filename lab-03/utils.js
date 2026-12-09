const alphabeticalOrder = new Intl.Collator("en", { sensitivity: "base" });

export function listCities(users) {
  const cities = new Set(users.map(user => user.address.city));
  return [...cities].sort(alphabeticalOrder.compare);
}

export function filterUsersByCity(users, city) {
  return city ? users.filter(user => user.address.city === city) : users;
}

export function sortUsersByName(users) {
  return [...users].sort((first, second) => alphabeticalOrder.compare(first.name, second.name));
}
