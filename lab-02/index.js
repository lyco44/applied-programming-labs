const library = [
  { title: '1984', author: 'Джордж Орвелл', year: 1949, genre: 'Антиутопія', available: true },
  { title: 'Колгосп тварин', author: 'Джордж Орвелл', year: 1945, genre: 'Сатира', available: true },
  { title: 'Володар перснів', author: 'Дж. Р. Р. Толкін', year: 1954, genre: 'Фентезі', available: true },
  { title: 'Код да Вінчі', author: 'Ден Браун', year: 2003, genre: 'Детектив', available: true },
  { title: 'Маленький принц', author: 'Антуан де Сент-Екзюпері', year: 1943, genre: 'Казка', available: false },
];

function addBook(books, newBook) {
  if (typeof newBook?.title !== 'string' || !newBook.title.trim()) {
    console.log('Потрібно передати книгу з назвою.');
    return;
  }
  // Назва береться з об'єкта книги, який передано другим аргументом.
  books.push(newBook);
  console.log('Книга "' + newBook.title + '" додана до бібліотеки.');
}

function removeBook(books, title) {
  const index = books.findIndex(book => book.title === title);
  if (index === -1) {
    console.log('Книгу не знайдено.');
    return;
  }
  books.splice(index, 1);
  console.log('Видалено книгу "' + title + '".');
}

const findBooksByAuthor = (books, author) =>
  books.filter(book => book.author === author);

const getTotalBooks = books => books.length;

function toggleAvailability(books, title) {
  const book = books.find(item => item.title === title);
  if (!book) {
    console.log('Книгу не знайдено.');
    return;
  }
  book.available = !book.available;
  console.log(title + ' — ' + (book.available ? 'доступна' : 'видана'));
}

async function showBooksByAuthor(books, author) {
  // Затримка імітує асинхронне отримання даних.
  await new Promise(resolve => setTimeout(resolve, 150));
  const found = findBooksByAuthor(books, author);
  console.log('Пошук за автором: ' + author);
  if (!found.length) console.log('Книг не знайдено.');
  found.forEach(book => console.log('  ' + book.title));
}

async function main() {
  let total = getTotalBooks(library);
  console.log('Книг на початку: ' + total);
  addBook(library, {
    title: 'Відьмак', author: 'Анджей Сапковський', year: 1993,
    genre: 'Фентезі', available: true,
  });
  console.log('Після додавання: ' + getTotalBooks(library));
  await showBooksByAuthor(library, 'Джордж Орвелл');
  toggleAvailability(library, 'Маленький принц');
  toggleAvailability(library, 'Маленький принц');
  removeBook(library, '1984');
  total = getTotalBooks(library);
  console.log('Після видалення: ' + total);
  removeBook(library, 'Невідома книга');
}

main().catch(error => console.error(error.message));
