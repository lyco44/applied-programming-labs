import { fetchUsers } from "./api.js";
import { filterUsersByCity, listCities, sortUsersByName } from "./utils.js";

const cityFilter = document.querySelector("#city-filter");
const status = document.querySelector("#status");
const usersTable = document.querySelector("#users-table");
const userList = document.querySelector("#user-list");
const rowTemplate = document.querySelector("#user-row");
const errorPanel = document.querySelector("#error-panel");
const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry");

let users = [];

function renderUsers() {
  const filteredUsers = filterUsersByCity(users, cityFilter.value);
  const sortedUsers = sortUsersByName(filteredUsers);
  const rows = document.createDocumentFragment();

  for (const user of sortedUsers) {
    const row = rowTemplate.content.cloneNode(true);
    row.querySelector(".user-name").textContent = user.name;
    row.querySelector(".user-email").textContent = user.email;
    row.querySelector(".user-city").textContent = user.address.city;
    rows.append(row);
  }

  userList.replaceChildren(rows);
  usersTable.hidden = sortedUsers.length === 0;
  status.textContent = sortedUsers.length
    ? `Показано ${sortedUsers.length} з ${users.length}`
    : "Користувачів не знайдено.";
}

async function loadUsers() {
  errorPanel.hidden = true;
  errorMessage.textContent = "";
  status.textContent = "Завантаження користувачів…";

  try {
    users = await fetchUsers();
  } catch (error) {
    status.textContent = "";
    errorPanel.hidden = false;
    errorMessage.textContent = error.message;
    return;
  }

  cityFilter.replaceChildren(new Option("Усі міста", ""));
  for (const city of listCities(users)) {
    cityFilter.add(new Option(city, city));
  }

  cityFilter.disabled = users.length === 0;
  renderUsers();
}

cityFilter.addEventListener("change", renderUsers);
retryButton.addEventListener("click", loadUsers);
loadUsers();
