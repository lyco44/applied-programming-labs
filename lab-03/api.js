const USERS_URL = "https://jsonplaceholder.typicode.com/users";

function isUser(user) {
  return typeof user?.name === "string" && user.name.trim() !== ""
    && typeof user.email === "string"
    && typeof user.address?.city === "string" && user.address.city.trim() !== "";
}

export async function fetchUsers() {
  let response;
  try {
    response = await fetch(USERS_URL);
  } catch (error) {
    throw new Error("Не вдалося з’єднатися з JSONPlaceholder. Перевірте підключення до інтернету.", { cause: error });
  }

  if (!response.ok) {
    throw new Error(`JSONPlaceholder повернув помилку HTTP ${response.status}.`);
  }

  let users;
  try {
    users = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("API повернув невалідний JSON.", { cause: error });
    }
    throw new Error("Не вдалося прочитати відповідь API.", { cause: error });
  }

  if (!Array.isArray(users) || !users.every(isUser)) {
    throw new Error("Відповідь API має неочікувану структуру.");
  }

  return users;
}
